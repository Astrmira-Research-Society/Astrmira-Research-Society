// Run with node design/figures.cjs. Each subject has its own set of paper IDs.
const fs = require('node:fs');
const { join } = require('node:path');
const covers = require('../src/data/covers.json');
const { render } = require('./collection.cjs');
const output = join(__dirname, '../public/figures');
fs.mkdirSync(output, { recursive: true });

for (const file of fs.readdirSync(join(__dirname, 'plates'))) {
  if (!file.endsWith('.cjs')) continue;
  const drawings = require('./plates/' + file);
  for (const [id, draw] of Object.entries(drawings)) {
    const key = covers[id]?.figure ?? id;
    fs.writeFileSync(join(output, key + '.svg'), render(draw));
  }
}
