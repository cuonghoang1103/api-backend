#!/usr/bin/env node
/**
 * Dựng `content/exams/_lich-su-de.json` — đề nào đã ĐỔI GÌ và ĐỔI LÚC NÀO, đọc từ git (WEB-47, 22/12/2026).
 *
 * Lượt thi nộp trước 09/11/2026 lưu đáp án theo mã câu cũ (seed khi đó xoá rồi tạo lại câu). Muốn ghép lại theo thứ tự
 * câu mà KHÔNG đoán thì phải biết câu thứ i có còn là câu đó, phương án có còn đứng chỗ đó không. Git giữ mọi bản đề.
 *
 * Mỗi đề: `h` = dấu vân tay từng câu của bản hiện tại (đề sửa thêm mà quên chạy lại script này ⇒ vân tay lệch ⇒ trang xem
 * lại coi là không chắc); `d` = các lần đổi [thời điểm (giây), số câu trước đó, {câu: 0 | "p" | [hoán vị cũ→mới] | "k"}]:
 * 0 = câu khác hẳn, "p" = vẫn câu đó nhưng phương án viết lại, mảng = chỉ đổi thứ tự phương án, "k" = chỉ sửa đáp án.
 *
 *   node scripts/exam-lich-su-de.mjs            # in thống kê
 *   node scripts/exam-lich-su-de.mjs --ghi      # ghi tệp
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { soSanhDe, vanTayCau } from './_exam-lich-su.mjs';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const git = (...a) => execFileSync('git', a, { cwd: GOC, maxBuffer: 1 << 30 }).toString();
const TAM = fs.mkdtempSync(path.join(os.tmpdir(), 'exam-lich-su-'));

// sha → { luc, tệp[] }, cũ trước mới sau. Bỏ commit gộp (nội dung đã nằm ở hai nhánh cha).
const lan = [];
for (const dong of git('log', '--reverse', '--no-merges', '--topo-order', '--diff-filter=AM', '--format=@%H %ct', '--name-only', '--', 'content/exams').split('\n')) {
  if (dong.startsWith('@')) { const [sha, ct] = dong.slice(1).split(' '); lan.push({ sha, luc: Number(ct), tep: [] }); }
  else if (/^content\/exams\/[^/_][^/]*\.mjs$/.test(dong)) lan.at(-1).tep.push(dong);
}
lan.sort((a, b) => a.luc - b.luc);

const de = new Map(); // khoá đề → { ban: [{luc, cau}], hong }
const khoa = (spec, e) => `${spec.course.slug || spec.course.courseCode}|${e.kind}|${e.code || ''}`;
// Cùng thứ tự với trang thi: sortOrder (seed tự đánh số khi thiếu), rồi thứ tự tạo.
const xepCau = (qs) => { let n = 0; return qs.map((q, i) => ({ q, i, so: q.sortOrder ?? n++ })).sort((a, b) => a.so - b.so || a.i - b.i).map((x) => x.q); };
const rut = (q) => ({ kind: q.kind ?? 'MCQ', prompt: q.prompt ?? '', options: (q.options ?? []).map((o) => String(o?.text ?? '')), key: [...(q.correctIndexes ?? [])] });
let hong = 0;
const tepCua = new Map(); // khoá đề → tệp
const banHong = []; // [tệp, lúc]: có một bản không đọc được ⇒ không biết bản đó khác gì
const nap = async (thuMuc, tep, luc) => {
  try {
    const spec = (await import(pathToFileURL(path.join(thuMuc, tep)).href)).default;
    for (const e of spec.exams) {
      const k = khoa(spec, e);
      if (!de.has(k)) de.set(k, []);
      tepCua.set(k, tep);
      de.get(k).push({ luc, cau: xepCau(e.questions ?? []).map(rut) });
    }
  } catch (err) { hong++; banHong.push([tep, luc]); console.error(`  ! ${tep} @${luc}: ${String(err.message).split('\n')[0]}`); }
};

for (const { sha, luc, tep } of lan) {
  if (!tep.length) continue;
  const thuMuc = path.join(TAM, sha.slice(0, 10));
  fs.mkdirSync(path.join(thuMuc, 'content/exams'), { recursive: true });
  // Bộ dựng dùng chung lấy theo ĐÚNG commit đó (không có thì tệp nào cần sẽ báo hỏng ⇒ đề coi là không chắc).
  const phu = git('ls-tree', '-r', '--name-only', sha, '--', 'content/exams/_lib').split('\n').filter(Boolean);
  for (const f of [...tep, ...phu]) { const d = path.join(thuMuc, f); fs.mkdirSync(path.dirname(d), { recursive: true }); fs.writeFileSync(d, git('show', `${sha}:${f}`)); }
  fs.symlinkSync(path.join(GOC, 'content/codelab'), path.join(thuMuc, 'content/codelab'));
  for (const f of tep) await nap(thuMuc, f, luc);
  fs.rmSync(thuMuc, { recursive: true, force: true });
}
// Bản trên đĩa là bản cuối — chính là thứ seed sẽ ghi.
const hienTai = new Set();
for (const f of fs.readdirSync(path.join(GOC, 'content/exams')).filter((x) => /^[^_].*\.mjs$/.test(x))) {
  const truoc = new Map([...de].map(([k, v]) => [k, v.length]));
  await nap(GOC, `content/exams/${f}`, Math.floor(Date.now() / 1000));
  for (const [k, v] of de) if (v.length !== (truoc.get(k) ?? 0)) hienTai.add(k);
}

const ra = {};
const dem = { de: 0, coDoi: 0, khac: 0, vietLai: 0, hoanVi: 0, suaDapAn: 0 };
for (const k of [...hienTai].sort()) {
  const ban = de.get(k); const cuoi = ban.at(-1);
  const d = [];
  for (let i = 1; i < ban.length; i++) {
    const a = ban[i - 1].cau; const b = ban[i].cau;
    const doi = soSanhDe(a, b);
    for (const s of Object.values(doi)) {
      dem[s === 0 ? 'khac' : s === 'p' ? 'vietLai' : s === 'k' ? 'suaDapAn' : 'hoanVi']++;
    }
    if (Object.keys(doi).length || a.length !== b.length) d.push([ban[i].luc, a.length, doi]);
  }
  for (const [t, luc] of banHong) if (t === tepCua.get(k)) d.push([luc, cuoi.cau.length, Object.fromEntries(cuoi.cau.map((_, j) => [j, 0]))]);
  d.sort((x, y) => x[0] - y[0]);
  dem.de++; if (d.length) dem.coDoi++;
  ra[k] = { h: cuoi.cau.map(vanTayCau).join(''), ...(d.length ? { d } : {}) };
}
fs.rmSync(TAM, { recursive: true, force: true });
const chuoi = `{\n${Object.entries(ra).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n')}\n}\n`;
console.log(`${dem.de} đề · ${dem.coDoi} đề từng đổi · ${dem.khac} lượt câu đổi hẳn · ${dem.vietLai} lượt viết lại phương án · ${dem.hoanVi} lượt đổi thứ tự · ${dem.suaDapAn} lượt sửa đáp án · ${hong} bản không đọc được · ${Math.round(chuoi.length / 1024)} KB`);
if (process.argv.includes('--ghi')) fs.writeFileSync(path.join(GOC, 'content/exams/_lich-su-de.json'), chuoi);
