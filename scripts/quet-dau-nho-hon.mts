#!/usr/bin/env npx tsx
/**
 * Quét dấu "<" bị trình duyệt đọc nhầm thành thẻ (WEB-48) — chỉ đọc, không sửa gì.
 *   npx tsx scripts/quet-dau-nho-hon.mts exams [academy courses …] [--ds]
 * Đếm chuỗi mà trình duyệt nuốt mất chữ sau "<", và chuỗi có vẻ đã CỤT TỪ NGUỒN (số dấu `$` lẻ, `\(` không đóng).
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { thoatDauNhoHon } from '../frontend/src/lib/dauNhoHon.js';

/** Số chỗ trình duyệt THẬT SỰ nuốt chữ: "<" liền chữ cái, "/", "!" hoặc "?". "a < b", "3<4" thì trình duyệt vẫn hiện. */
const dem = (s: string) => s.match(/&lt;[a-zA-Z/!?]/g)?.length ?? 0;
const nuot = (s: string) => s.includes('<') && dem(thoatDauNhoHon(s)) > dem(s);

const ds = process.argv.includes('--ds');
const BO = new Set(['starterCode', 'sampleSolution', 'expectedOutput', 'schemaCode', 'code', 'testsJson', 'solution', 'language', 'text_plain']);
for (const thuMuc of process.argv.slice(2).filter((x) => !x.startsWith('-'))) {
  const goc = path.resolve('content', thuMuc);
  const loai = new Map<string, { chuoi: number; doi: number; muc: Set<string> }>();
  const cut: string[] = []; const mau: string[] = []; let tep = 0; let hong = 0;
  // LO=<tệp danh sách> ⇒ chỉ các tệp đó (thư mục bài học nặng hàng trăm MB, chạy từng lô).
  const lo = process.env.LO ? new Set(fs.readFileSync(process.env.LO, 'utf8').split('\n')) : null;
  for (const f of fs.readdirSync(goc).filter((x) => /^[^_].*\.mjs$/.test(x) && (!lo || lo.has(x))).sort()) {
    let spec: unknown;
    try { spec = (await import(pathToFileURL(path.join(goc, f)).href)).default; } catch { hong++; continue; }
    tep++;
    const di = (v: unknown, duong: string, khoa: string): void => {
      if (typeof v === 'string') {
        const l = loai.get(khoa) ?? { chuoi: 0, doi: 0, muc: new Set<string>() }; loai.set(khoa, l); l.chuoi++;
        if (nuot(v)) { l.doi++; l.muc.add(`${f}${duong.replace(/\.(prompt|explanation|options.*|content)$/, '')}`); if (mau.length < 5000) mau.push(`${f}${duong}: ${/&lt;[a-zA-Z/!?].{0,50}/s.exec(thoatDauNhoHon(v))?.[0].replace(/\n/g, ' ')}`); }
        if (['prompt', 'explanation', 'text'].includes(khoa) && /\\[a-zA-Z]/.test(v)) for (const nua of v.split('|||')) {
          const sach = nua.replace(/<span>\$<\/span>/g, '').replace(/\\\$/g, '').replace(/<(pre|code)[\s\S]*?<\/\1>/g, '');
          if ((sach.match(/\$/g)?.length ?? 0) % 2 || (sach.match(/\\\(/g)?.length ?? 0) !== (sach.match(/\\\)/g)?.length ?? 0)) cut.push(`${f}${duong}: …${nua.slice(-90).replace(/\n/g, ' ')}`);
        }
      } else if (Array.isArray(v)) v.forEach((x, i) => di(x, `${duong}[${i}]`, khoa));
      else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (!BO.has(k)) di(x, `${duong}.${k}`, k);
    };
    di(spec, '', '');
  }
  const doi = [...loai].filter(([, l]) => l.doi);
  console.log(`\n== ${thuMuc}: ${tep} tệp (${hong} không đọc được) · ${doi.reduce((n, [, l]) => n + l.doi, 0)} chuỗi có "<" bị nuốt · ${new Set(doi.flatMap(([, l]) => [...l.muc])).size} mục · nghi cụt từ nguồn: ${cut.length}`);
  for (const [k, l] of doi.sort((a, b) => b[1].doi - a[1].doi)) console.log(`   ${k || '(gốc)'}: ${l.doi}/${l.chuoi}`);
  if (ds) { console.log(mau.join('\n')); console.log('-- cụt nguồn'); console.log(cut.join('\n')); }
}
