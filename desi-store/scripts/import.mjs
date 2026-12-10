// Big catalog import from the command line:  npm run import -- products_export.csv [priceFactor] [map.csv]
import fs from 'node:fs';
import { connect } from '../server/db.js';
import { migrate } from '../server/schema.js';
import { seed, rebuildMainMenu } from '../server/seed.js';
import { importShopify, importBrands, seedFile } from '../server/importer.js';

const [file, fx = '1', map] = process.argv.slice(2);
if (!file) { console.log('Usage: npm run import -- products_export.csv [priceFactor] [map.csv]'); process.exit(1); }
await connect(); await migrate(); await seed();
console.log('Brands:', await importBrands(seedFile('brands.csv')));
const t = Date.now();
const r = await importShopify(fs.readFileSync(file, 'utf8'), map ? fs.readFileSync(map, 'utf8') : seedFile('product-map.csv'), Number(fx), (n, all) => console.log(`  ${n} / ${all}`));
await rebuildMainMenu(true);
console.log(r, `${((Date.now() - t) / 1000).toFixed(1)} s`);
console.log('Restart the app (or save anything in the admin) so the store shows the new products.');
process.exit(0);
