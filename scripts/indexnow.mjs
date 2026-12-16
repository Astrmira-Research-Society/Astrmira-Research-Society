// Explicit post-deploy notification. Only submit changed, live URLs.
import { readFile } from 'node:fs/promises';
const root = 'https://astrmira.org/';
const key = process.env.INDEXNOW_KEY;
if (!key || !/^[A-Za-z0-9-]{8,128}$/.test(key)) throw Error('Provide INDEXNOW_KEY to build and notify.');
const records = JSON.parse(await readFile('src/data/records.json', 'utf8'));
const changed = process.argv.slice(2);
if (!changed.length) throw Error('Pass updated paper IDs after deployment.');
const urls = new Set([root + 'papers/', root + 'en/research/', root + 'zh/research/']);
for (const id of changed) {
  const paper = records.find((p) => p.id === id);
  if (!paper) throw Error('Unknown work ' + id);
  if (paper.pages) urls.add(root + 'papers/' + paper.id + '/');
  for (const lang of ['zh', 'en']) urls.add(root + lang + '/research/' + paper.id + '/');
}
const check = await fetch(root + key + '.txt');
if (!check.ok || (await check.text()).trim() !== key)
  throw Error('No matching verification file on the public site.');
const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ key, host: new URL(root).hostname, urlList: [...urls] }),
});
console.log('IndexNow', response.status, urls.size, 'URLs');
if (!response.ok) process.exitCode = 1;
