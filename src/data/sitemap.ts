import { execFileSync, spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { isDeepStrictEqual } from 'node:util';
import { workPath, topicLanguages } from './indexing';
import records from './records.json';
import { languages, url } from './site';
import { categories, featuredBook, homeSelection, papers, worksOf } from './research';
import { members } from './members';

const catalogue = 'src/data/records.json';
const covers = 'src/data/covers.json';
const profiles = 'src/data/members.ts';
const selections = 'src/data/research.ts';
const introductions = 'src/data/introductions.ts';
const sky = 'src/data/sky.ts';
const sources = [catalogue, covers, profiles, selections, introductions, sky, 'content', 'public/papers',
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
    else if (path.endsWith('.json') && status !== 'D') revisions.push({ path, date, hash });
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
      const items: typeof records = data;
      const list = items.map(p => {
        track('record/' + p.id, p, date);
        const entry = [p.id, p.original, p.date, p.doi, p.authors.map(a => a.name), !!p.pages, p.form];
        track('entry/' + p.id, entry, date);
        return entry;
      });
      track('list', list, date);
      track('sky-links', items.map(p => [p.id, p.relations]), date);
    } else if (path === covers) {
      const bindings: Record<string, { topic: string }> = data;
      const groups = new Map<string, string[]>();
      for (const [id, { topic }] of Object.entries(bindings)) {
        if (!groups.has(topic)) groups.set(topic, []);
        groups.get(topic)!.push(id);
      }
      for (const [topic, ids] of groups) track('topic/' + topic, ids.sort(), date);
      track('topics', [...groups.keys()].sort(), date);
    } else {
      const lang = path.split('/').pop()!.slice(0, -5);
      const t = data;
      track(lang + '/', [t.text?.welcome, t.text?.membership, t.home], date);
      track(lang + '/about', [t.text?.intro, t.chapters, t.about], date);
      track(lang + '/join', [t.join?.heading, t.letter], date);
      track(lang + '/members', [t.members, t.profiles], date);
      track(lang + '/research', [t.library?.description, t.titles], date);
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
  for (const lang of languages) {
    add(url(lang), lang + '/', selections, profiles, ...homeSelection.map(p => 'entry/' + p.id),
      ...(featuredBook ? ['entry/' + featuredBook.id, 'text/' + featuredBook.id] : []));
    add(url(lang, 'about'), lang + '/about');
    add(url(lang, 'join'), lang + '/join');
    add(url(lang, 'members'), lang + '/members', profiles);
    for (const m of members) {
      add(url(lang, 'members/' + m.slug), lang + '/members', profiles,
        ...worksOf(m.slug).map(p => 'entry/' + p.id));
    }
    add(url(lang, 'research'), lang + '/research', 'list', 'topics');
    add(url(lang, 'research/topics'), 'topics', 'list', sky, 'sky-links');
  }
  for (const lang of topicLanguages) {
    for (const topic of categories) {
      const entries = papers.filter(p => p.topic === topic).map(p => 'entry/' + p.id);
      add(url(lang, 'research/topics/' + topic), 'topic/' + topic, introductions, ...entries);
    }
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
