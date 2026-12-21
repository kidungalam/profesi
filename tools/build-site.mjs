/**
 * build-site.mjs - menyusun folder site/ (yang dipublikasikan ke GitHub Pages) dari apps-script/Index.html.
 * Dijalankan lokal:   REKAM_API_URL="https://script.google.com/macros/s/XXXX/exec" node tools/build-site.mjs
 * Dijalankan otomatis oleh .github/workflows/pages.yml (URL diambil dari Settings > Variables > REKAM_API_URL).
 * Tanpa dependensi (hanya Node 18+).
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'apps-script', 'Index.html');
const out = path.join(root, 'site');
const apiUrl = (process.env.REKAM_API_URL || '').trim();

let html = fs.readFileSync(src, 'utf8');
if (!html.includes('<!--CONFIG-->')) throw new Error('Penanda <!--CONFIG--> tidak ditemukan di Index.html');
html = html.replace('<!--CONFIG-->', '<script src="config.js"></script>');

/* Pemeriksaan sintaks: skrip terbesar harus bisa dikompilasi. */
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).sort((a, b) => b.length - a.length);
try { new vm.Script(scripts[0], { filename: 'index.html:script' }); }
catch (e) { throw new Error('Sintaks JavaScript di Index.html tidak valid: ' + e.message); }

fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'index.html'), html);
fs.writeFileSync(path.join(out, '.nojekyll'), '');

const cfgPath = path.join(out, 'config.js');
if (apiUrl) {
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(apiUrl))
    throw new Error('REKAM_API_URL harus berbentuk https://script.google.com/macros/s/<ID>/exec');
  fs.writeFileSync(cfgPath, 'window.REKAM_CONFIG = ' + JSON.stringify({ apiUrl }, null, 2) + ';\n');
  console.log('config.js ditulis dari REKAM_API_URL');
} else if (!fs.existsSync(cfgPath)) {
  fs.writeFileSync(cfgPath, 'window.REKAM_CONFIG = { apiUrl: "" };\n');
}
const cfg = fs.readFileSync(cfgPath, 'utf8');
if (!/apiUrl"?\s*:\s*"https:/.test(cfg)) console.warn('PERINGATAN: apiUrl di site/config.js masih kosong. Situs akan tampil tetapi tidak bisa login.');
console.log('Selesai:', path.relative(root, path.join(out, 'index.html')), (html.length / 1024).toFixed(0) + ' KB');
