// Builds the storefront (browser + server render), the admin app and the theme CSS.  Run: npm run build
import * as esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'public', 'build');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
// use the local node_modules; fall back to a global copy when building in a sandbox
const nodePaths = [path.join(root, 'node_modules'), ...(process.env.EXTRA_NODE_PATH ? [process.env.EXTRA_NODE_PATH] : [])];
const common = { bundle: true, jsx: 'automatic', loader: { '.js': 'jsx' }, nodePaths, logLevel: 'warning', define: { 'process.env.NODE_ENV': '"production"' }, legalComments: 'none' };

await esbuild.build({ ...common, entryPoints: { shop: path.join(root, 'src/shop/client.jsx') }, outdir: out, entryNames: '[name]-[hash]', format: 'esm', minify: true, target: 'es2020', metafile: true });
await esbuild.build({ ...common, entryPoints: { admin: path.join(root, 'src/admin/main.jsx') }, outdir: out, entryNames: '[name]-[hash]', format: 'esm', minify: true, target: 'es2020' });
await esbuild.build({ ...common, entryPoints: [path.join(root, 'src/shop/server.jsx')], outfile: path.join(root, 'dist/ssr.mjs'), platform: 'node', format: 'esm', target: 'node18', minify: false,
  banner: { js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" } });

// theme css (Shopify theme styles + a few extra rules for the custom store)
const css = fs.readFileSync(path.join(root, 'scripts/theme.src.css'), 'utf8') + '\n' + fs.readFileSync(path.join(root, 'src/shop/extra.css'), 'utf8') + '\n' + fs.readFileSync(path.join(root, 'src/shop/ds.css'), 'utf8');
const min = (await esbuild.transform(css, { loader: 'css', minify: true, target: ['chrome100', 'safari15', 'firefox100'] })).code;
fs.writeFileSync(path.join(root, 'public/t/theme.css'), min);

const files = fs.readdirSync(out);
const manifest = {
  shop: files.find((f) => /^shop-.*\.js$/.test(f)), admin: files.find((f) => /^admin-.*\.js$/.test(f)), admincss: files.find((f) => /^admin-.*\.css$/.test(f)),
  css: crypto.createHash('md5').update(min).digest('hex').slice(0, 10),
};
fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify(manifest, null, 1));
for (const f of files) console.log(`  ${f.padEnd(34)} ${(fs.statSync(path.join(out, f)).size / 1024).toFixed(0)} KB`);
console.log('  theme.css'.padEnd(36), (min.length / 1024).toFixed(0), 'KB');
