#!/usr/bin/env node
/** Chạy mọi khối `chay`/`repl`/`vet` của khoá AI Agents bằng Python thật rồi ghi `_ket-qua.json`. --py <đường dẫn python3.14 trong môi trường có sẵn gói> [--het chạy lại tất cả] */
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url';
process.env.PY_CHAY = '1';
const DAY = path.dirname(fileURLToPath(import.meta.url)); const a = process.argv.slice(2);
const PY = a.includes('--py') ? a[a.indexOf('--py') + 1] : 'python3';
const { VIEC } = await import('./_chung.mjs');
for (const f of fs.readdirSync(DAY).filter((x) => /^s\d\d.*\.mjs$/.test(x)).sort()) await import(pathToFileURL(path.join(DAY, f)).href);
const TEP = path.join(DAY, '_ket-qua.json'); const cu = fs.existsSync(TEP) ? JSON.parse(fs.readFileSync(TEP, 'utf8')) : {};
const can = VIEC.filter((v) => a.includes('--het') || cu[v.id]?.bam !== v.bam);
const tam = path.join(os.tmpdir(), `agents-viec-${process.pid}.json`); fs.writeFileSync(tam, JSON.stringify(can));
const r = spawnSync(PY, [path.join(DAY, '_chay.py'), tam], { encoding: 'utf8', maxBuffer: 1 << 28 }); fs.rmSync(tam);
if (r.status !== 0) { console.error(r.stderr); process.exit(1); }
if (process.env.HAI_LAN) console.error(r.stderr);
const moi = JSON.parse(r.stdout);
const ra = {}; for (const v of VIEC) { const x = moi.kq[v.id]; ra[v.id] = x ? { bam: v.bam, ra: x } : cu[v.id]; }
fs.writeFileSync(TEP, JSON.stringify(ra, null, 1) + '\n');
console.log(`${VIEC.length} khối · chạy ${can.length} · ${moi.py}`);
if (a.includes('--xem')) for (const v of can) console.log(`\n### ${v.id}\n${moi.kq[v.id][a.includes('--vi') ? 1 : 0]}`);
