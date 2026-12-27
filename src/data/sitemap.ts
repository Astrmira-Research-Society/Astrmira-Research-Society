import { execFileSync, spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { isDeepStrictEqual } from 'node:util';
import { workPath, topicPath } from './indexing';
import records from './records.json';
import { languages, url } from './site';
import { categories, featuredBooks, homeSelection, papers, worksOf } from './research';
import { members } from './members';

const catalogue = 'src/data/records.json';
const profiles = 'src/data/members.ts';
const selections = 'src/data/research.ts';
const subjectIndex = 'src/data/topics.ts';
const sky = 'src/data/sky.ts';
const vocabulary = 'src/data/vocabulary.json';
const questions = 'src/pages/questions.astro';
const sources = [catalogue, profiles, selections, subjectIndex, sky, vocabulary, questions, 'content', 'public/papers',
  ...languages.map(lang => 'src/i18n/' + lang + '.json')];

function git(...args: string[]) {
  return execFileSync('git', args, { encoding: 'utf8', maxBuffer: Infinity, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

// Stream one JSON revision at a time. A raw @ at the start of a line
// cannot appear in JSON. No historic PDF or manuscript needs to be read.
type Revision = { path: string; date: string; hash: string };
async function* snapshots(revisions: Revision[]) {
  if (!revisions.length) return;
  const child = spawn('git', ['cat-file', '--batch=@%(objectname)'], {
    stdio: ['pipe', 'pipe', 'inherit'],
  });
  const lines = createInterface({ input: child.stdout, crlfDelay: Infinity });
  child.stdin.end(revisions.map(r => r.hash).join('\n') + '\n');
  let json = '';
  let index = 0;
  try {
    for await (const line of lines) {
      if (line.startsWith('@')) {
        if (json) yield { ...revisions[index - 1], data: JSON.parse(json) };
        if (line.slice(1) !== revisions[index++]?.hash) throw new Error('Unexpected Git object');
        json = '';
      } else json += line + '\n';
    }
    if (index !== revisions.length) throw new Error('Missing Git objects');
    yield { ...revisions[index - 1], data: JSON.parse(json) };
  } finally {
    lines.close();
    if (child.exitCode === null) child.kill();
  }
}

async function history() {
  // A shallow boundary would make every existing file look newly added.
  if (git('rev-parse', '--is-shallow-repository') === 'true') {
    if (!process.env.WORKERS_CI) throw new Error('Incomplete Git history');
    git('fetch', '--unshallow', '--no-tags', 'origin', git('rev-parse', 'HEAD'));
  }
  const log = git('log', '--first-parent', '--reverse', '--no-renames', '--raw', '--no-abbrev',
    '--format=@%cI', '--', ...sources);
  const dates = new Map<string, string>();
  const revisions: Revision[] = [];
  let date = '';
  for (const line of log.split('\n')) {
    if (line.startsWith('@')) date = new Date(line.slice(1)).toISOString();
    if (!line.startsWith(':')) continue;
    const [info, path] = line.split('\t');
    const [, , , hash, status] = info.split(' ');
    const paper = path.match(/^(?:content|public\/papers)\/([^/]+)\//);
    if (paper) dates.set('text/' + paper[1], date);
    else if (path !== vocabulary && path.endsWith('.json') && status !== 'D') revisions.push({ path, date, hash });
    else dates.set(path, date);
  }

  // Compare the individual records in shared files, not their formatting
  // or the time at which the entire collection was checked out.
  const previous = new Map<string, unknown>();
  function track(key: string, value: unknown, when: string) {
    if (!isDeepStrictEqual(previous.get(key), value)) dates.set(key, when);
    previous.set(key, value);
  }
  for await (const { path, date, data } of snapshots(revisions)) {
    if (path === catalogue) {
      const items: (Omit<typeof records[number], 'topic'> & { topic?: string })[] = data;
      const list = items.map(p => {
        track('record/' + p.id, p, date);
        const entry = [p.id, p.original, p.date, p.doi, p.authors.map(a => a.name), !!p.pages, p.form, p.topic, p.keywords];
        track('entry/' + p.id, entry, date);
        return entry;
      });
      track('list', list, date);
      track('questions', items.filter(p => p.original.endsWith('?') || p.abstract?.includes('?') || p.form === 'monograph')
        .map(p => [p.id, p.topic, p.doi, p.original, p.abstract?.split('?')[0]]), date);
      track('sky-links', items.map(p => [p.id, p.relations]), date);
      const groups = new Map<string, string[]>();
      for (const {id, topic = 'other'} of items) {
        if (!groups.has(topic)) groups.set(topic, []);
        groups.get(topic)!.push(id);
      }
      for (const [topic, ids] of groups) track('topic/' + topic, ids.sort(), date);
      track('topics', [...groups.keys()].sort(), date);
    } else {
      const lang = path.split('/').pop()!.slice(0, -5);
      const t = data;
      track(lang + '/', [t.society, t.text?.welcome, t.text?.membership, t.home], date);
      track(lang + '/about', [t.text?.intro, t.chapters, t.about], date);
      track(lang + '/join', [t.join, t.letter, t.chapters?.activities], date);
      track(lang + '/members', t.members, date);
      track(lang + '/research', [t.library, t.fields], date);
    }
  }
  return dates;
}

export async function sitemapDates() {
  let dates: Map<string, string>;
  try {
    dates = await history();
  } catch (error) {
    console.warn('Sitemap dates unavailable, omitting lastmod.', (error as Error).message);
    return new Map<string, string>();
  }
  const pages = new Map<string, string>();
  function add(path: string, ...keys: string[]) {
    const latest = keys.map(key => dates.get(key)).filter(Boolean).sort().at(-1);
    if (latest) pages.set(path, latest);
  }
  for (const p of records) add(workPath(p), 'text/' + p.id, 'record/' + p.id);
  add('/papers/', 'list');
  add('/questions/', questions, 'questions', subjectIndex, ...featuredBooks.map(p => 'text/' + p.id));
  for (const lang of languages) {
    add(lang === 'en' ? '/' : url(lang), lang + '/', selections, profiles, ...homeSelection.map(p => 'entry/' + p.id),
      ...featuredBooks.flatMap(p => ['entry/' + p.id, 'text/' + p.id]));
    add(url(lang, 'about'), lang + '/about', lang + '/research', 'topics');
    add(url(lang, 'join'), lang + '/join');
    add(url(lang, 'members'), lang + '/members', profiles);
    for (const m of members) {
      add(url(lang, 'members/' + m.slug), lang + '/members', profiles, subjectIndex,
        ...worksOf(m.slug).map(p => 'record/' + p.id));
    }
    add(url(lang, 'research'), lang + '/research', 'list', 'topics', subjectIndex, vocabulary);
    add(url(lang, 'research/topics'), 'topics', 'list', subjectIndex, sky, 'sky-links');
  }
  for (const topic of categories) {
    const entries = papers.filter(p => p.topic === topic).flatMap(p => ['record/' + p.id, 'text/' + p.id]);
    add(topicPath(topic), 'topic/' + topic, subjectIndex, ...entries);
  }
  return pages;
}

export function paperSitemap(site: URL, dates: Map<string, string>) {
  const entries = records.map(p => {
    const path = workPath(p);
    const loc = new URL(path, site).href.replaceAll('&', '&amp;');
    const date = dates.get(path);
    const lastmod = date ? '<lastmod>' + date + '</lastmod>' : '';
    return '<url><loc>' + loc + '</loc>' + lastmod + '</url>';
  });
  return '<?xml version="1.0" encoding="UTF-8"?>' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + entries.join('') + '</urlset>';
}
