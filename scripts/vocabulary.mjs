// Only public author keywords go to Wikimedia. The checked-in cache includes misses,
// so an unchanged collection needs no network requests. Wikidata labels are CC0.
import { readFile, writeFile } from 'node:fs/promises';

const read = async path => JSON.parse(await readFile(path, 'utf8'));
const file = 'src/data/vocabulary.json';
const previous = await read(file);
const languages = Object.keys(await read('src/i18n/reader.json'));
const names = [...new Set((await read('src/data/records.json')).flatMap(p => p.keywords))].sort();
const pending = names.filter(name => !Object.hasOwn(previous.terms, name));
const refresh = process.argv.includes('--refresh-labels');
const key = value => value.normalize('NFKC').toLowerCase().replace(/[‐‑‒–—-]/g, ' ').replace(/\s+/g, ' ').trim();

function candidates(name) {
  const singular = name.replace(/sses$/, 'ss').replace(/ies$/, 'y').replace(/([^sui])s$/, '$1');
  return new Set([name, singular, name.replaceAll('–', '-'), singular.replaceAll('–', '-')]);
}

async function request(host, args) {
  const url = new URL('https://' + host + '/w/api.php');
  url.search = new URLSearchParams({ format: 'json', formatversion: '2', maxlag: host === 'www.wikidata.org' ? '15' : '5', ...args });
  const response = await fetch(url, {
    headers: { 'User-Agent': 'AstrmiraLibrary/1.0 (https://astrmira.org/; contact@astrmira.com)' },
  });
  if (!response.ok) throw new Error(host + ' HTTP ' + response.status);
  const data = await response.json();
  if (data.error) throw new Error(data.error.info);
  return data;
}

// Ordinary MediaWiki clients can query 50 titles or entity IDs per request.
async function batches(values, run) {
  const items = [...new Set(values)];
  for (let i = 0; i < items.length; i += 50) await run(items.slice(i, i + 50));
}

async function vocabulary() {
  const pages = new Map();
  const variants = pending.flatMap(name => [...candidates(name)]);
  await batches(variants, async batch => {
    const { query } = await request('en.wikipedia.org', {
      action: 'query', titles: batch.join('|'), prop: 'pageprops', ppprop: 'wikibase_item|disambiguation',
    });
    for (const page of query.pages) {
      const props = page.pageprops;
      if (page.ns === 0 && props?.wikibase_item && !('disambiguation' in props))
        pages.set(key(page.title), props.wikibase_item);
    }
  });
  const labels = { ...previous.entities };
  const aliases = { ...previous.aliases };
  const ids = [...pages.values(), ...Object.values(previous.terms)].filter(id => id && (refresh || !labels[id]));
  await batches(ids, async batch => {
    const { entities } = await request('www.wikidata.org', {
      action: 'wbgetentities', ids: batch.join('|'), props: 'labels|descriptions|sitelinks|aliases',
      languages: [...languages, 'zh-hans', 'zh-cn', 'zh-tw'].join('|'),
      sitefilter: languages.map(lang => lang + 'wiki').join('|'),
    });
    for (const [id, item] of Object.entries(entities)) {
      if (!item.labels?.en || /Wikimedia disambiguation/i.test(item.descriptions.en?.value)) continue;
      const localized = {};
      for (const lang of languages) {
        const label = item.labels[lang]?.value;
        const title = item.sitelinks[lang + 'wiki']?.title;
        const alternative = lang === 'zh' ? (item.labels['zh-hans'] ?? item.labels['zh-cn'])?.value
          : lang === 'zh-hant' ? item.labels['zh-tw']?.value : undefined;
        const value = alternative || label || title;
        if (value) localized[lang] = value;
      }
      labels[id] = localized;
      // Keep alternate spellings sharing the term's suffix, and technical
      // initialisms formed from the English label, not arbitrary nicknames.
      const initials = localized.en.split(/[\s-]+/).map(w => w[0]).join('').toUpperCase();
      const variants = new Set();
      for (const lang of languages) {
        const term = localized[lang];
        if (!term) continue;
        for (const { value } of item.aliases?.[lang] ?? []) {
          if ((lang === 'en' && value === initials && /^[A-Z]{3,}$/.test(value)) ||
              (/\p{Script=Han}/u.test(term) && value.endsWith(term.slice(-2)) && value.length === term.length && value !== term))
            variants.add(value);
        }
      }
      aliases[id] = [...variants];
    }
  });
  const terms = {};
  for (const name of names) {
    if (Object.hasOwn(previous.terms, name)) {
      terms[name] = previous.terms[name];
      continue;
    }
    // Match an exact term on both services. Fuzzy results and redirects can
    // turn a technical term into an unrelated everyday word.
    const forms = [...candidates(name)].map(key);
    const matches = new Set(forms.map(f => pages.get(f)).filter(id => id && labels[id]?.en && forms.includes(key(labels[id].en))));
    terms[name] = matches.size === 1 ? [...matches][0] : null;
  }
  const used = [...new Set(Object.values(terms).filter(id => id && labels[id]))].sort();
  return {
    terms,
    entities: Object.fromEntries(used.map(id => [id, labels[id]])),
    aliases: Object.fromEntries(used.filter(id => aliases[id]?.length).map(id => [id, aliases[id]])),
  };
}

try {
  const next = await vocabulary();
  if (JSON.stringify(previous) !== JSON.stringify(next)) await writeFile(file, JSON.stringify(next, null, 2) + '\n');
  console.log('Vocabulary:', pending.length, 'new keywords,', Object.keys(next.entities).length, 'concepts.');
} catch (error) {
  console.warn('Vocabulary update skipped. Using the existing snapshot.', error.message);
}
