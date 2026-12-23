/**
 * Trang có phương án in đậm hoặc dải tô xanh: vẽ lại kiểu gì máy vẫn đoán được đáp án từ hình thức (do-lo.mts), nên CẮT vùng phương
 * án khỏi ảnh và in phương án bằng chữ trên nút. Chữ đọc bằng Vision hai lượt độc lập (ảnh gốc phóng to · ảnh đã chuẩn hoá mực); chỉ
 * nhận khi hai lượt giống hệt nhau và không có dấu hiệu công thức. Trang không nhận thì đề vẫn hiện ảnh vẽ lại nhưng câu không tính điểm.
 *   swiftc -O scripts/exam-de-anh/chu.swift -o /tmp/chu
 *   npx tsx scripts/exam-de-anh/doc-phuong-an.mts --chu /tmp/chu --tam <thư mục> --ra phuong-an.json
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { docAnh, docDong } from '../../src/services/exam/anhDe.js';
import { latin } from './_doc-trang.mjs';
import { dsDeAnh } from './_kho.mjs';

const co = (t: string) => { const i = process.argv.indexOf(t); return i < 0 ? '' : process.argv[i + 1]; };
const TAM = co('--tam'); fs.mkdirSync(TAM, { recursive: true });
const D = JSON.parse(fs.readFileSync('content/exams/_de-anh.json', 'utf8'));
const ngon = (ma: string) => (/^(JPD|JIT|JFE|JIS)/.test(ma) ? 'ja-JP,en-US' : /^(CHN|CHI)/.test(ma) ? 'zh-Hans,vi-VN,en-US' : /^KOR/.test(ma) ? 'ko-KR,en-US' : /^(MLN|VNR|HCM|VNC)/.test(ma) ? 'vi-VN,en-US' : 'en-US');
type Viec = { k: string; url: string; hop: number[][]; dai: boolean; ma: string };
const viec: Viec[] = [];
for (const d of await dsDeAnh()) { const v = D[`${d.ma}|${d.code}`]; d.anh.forEach((url: string, i: number) => { const h = v?.dai?.[i] ?? v?.manh?.[i]; if (h) viec.push({ k: `${d.ma}|${d.code}|${i + 1}`, url, hop: h, dai: !!v.dai?.[i], ma: d.ma }); }); }
const sot = new Set<string>(); const tat = [...viec]; const dong: string[] = []; const so = new Map<string, number>();
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let v = viec.shift(); v; v = viec.shift()) {
    const a = await docAnh(Buffer.from(await (await fetch(v.url)).arrayBuffer())); const id0 = v.k.replace(/[^A-Za-z0-9]+/g, '_'); so.set(v.k, v.hop.length);
    // OCR lượt đầu có thể sót phương án cuối: còn mực ở cột nhãn ngay dưới phương án cuối thì không nhận.
    { const n = v.hop.length; const c = v.hop[n - 1]; const buoc = n > 1 ? (c[1] - v.hop[0][1]) / (n - 1) : 0.06; const cotNhan = v.dai ? 0.0985 : c[0]; const tu = v.dai ? c[1] + c[3] + 0.004 : c[1] + Math.min(c[3], buoc);
      const X0 = Math.round(cotNhan * a.W); const X1 = Math.round((cotNhan + 0.02) * a.W); const Y0 = Math.round(tu * a.H); const Y1 = Math.min(Math.round(0.992 * a.H), Math.round((tu + buoc * 1.25) * a.H));
      let toi = 0; for (let yy = Y0; yy < Y1; yy++) for (let xx = X0; xx < X1; xx++) { const i = (yy * a.W + xx) * 3; if (a.d[i] * 0.3 + a.d[i + 1] * 0.59 + a.d[i + 2] * 0.11 < 130 && Math.max(a.d[i], a.d[i + 1], a.d[i + 2]) - Math.min(a.d[i], a.d[i + 1], a.d[i + 2]) < 60) toi++; }
      if (toi > 12) sot.add(v.k); }
    for (let j = 0; j < v.hop.length; j++) {
      const [x, y, w, h] = v.hop[j]; const le = v.dai ? 0.006 * a.W : 0;
      const x0 = Math.round((v.dai ? 0.1265 : x) * a.W); const x1 = Math.min(a.W, Math.round((v.dai ? 0.86 : x + w) * a.W)); const y0 = Math.max(0, Math.round(y * a.H + le)); const y1 = Math.min(a.H, Math.round((y + h) * a.H - le));
      const o = docDong(a, x0, y0, x1, y1); if (!o) continue;
      const cx = Math.max(0, o.x - 4); const cy = Math.max(0, o.y - 4); const cw = Math.min(a.W - cx, o.w + 8); const ch = Math.min(a.H - cy, o.h + 8);
      await sharp(a.d, { raw: { width: a.W, height: a.H, channels: 3 } }).extract({ left: cx, top: cy, width: cw, height: ch }).greyscale().normalise().resize({ width: cw * 3, kernel: 'cubic' }).extend({ top: 60, bottom: 60, left: 60, right: 60, extendWith: 'copy' }).png().toFile(path.join(TAM, `${id0}_${j}_a.png`));
      await sharp(Buffer.from(o.t.map((t) => 255 - Math.max(0, Math.min(1, (t - 0.2) / 0.6)) * 255)), { raw: { width: o.w, height: o.h, channels: 1 } }).resize({ width: o.w * 4, kernel: 'lanczos3' }).extend({ top: 90, bottom: 90, left: 90, right: 90, background: '#ffffff' }).png().toFile(path.join(TAM, `${id0}_${j}_b.png`));
      for (const l of ['a', 'b']) dong.push([`${v.k}#${j}#${l}`, path.join(TAM, `${id0}_${j}_${l}.png`), ngon(v.ma), '0'].join('\t'));
    }
  }
}));
const ra = new Map<string, any[]>();
const THO = path.join(TAM, 'tho.jsonl'); // giữ kết quả đọc để chỉnh luật mà không phải đọc lại
if (!fs.existsSync(THO)) fs.writeFileSync(THO, execFileSync(co('--chu'), { input: dong.join('\n') + '\n', maxBuffer: 1 << 28 }));
for (const l of fs.readFileSync(THO, 'utf8').split('\n')) if (l) { const o = JSON.parse(l); ra.set(o.id, o.d); }

const CJK = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/;
const gop = (d: any[] | undefined) => {
  if (!d?.length) return null;
  const ds = [...d].sort((p, q) => p[0] - q[0]); const hang: any[][] = [];
  for (const x of ds) { const c = hang[hang.length - 1]; if (c && Math.abs(c[0][0] + c[0][2] / 2 - x[0] - x[2] / 2) < Math.max(c[0][2], x[2]) * 0.5) c.push(x); else hang.push([x]); }
  // Phân số, ma trận: nhiều hàng mà hàng ngắn.
  const ngan = hang.length > 1 && hang.slice(0, -1).some((c) => Math.max(...c.map((x) => x[1] + x[5])) < 0.55);
  return { chu: hang.map((c) => c.sort((p, q) => p[1] - q[1]).map((x) => x[3]).join(' ')).join(' ').replace(/\s+/g, ' ').trim(), tin: Math.min(...ds.map((x) => x[4])), ngan };
};
const chuan = (s: string) => s.replace(/[‘’`´′]/g, "'").replace(/[“”″]/g, '"').replace(/[–—−]/g, '-').replace(/：/g, ':').replace(/（/g, '(').replace(/）/g, ')').replace(/\s+/g, ' ').trim();
const CONG_THUC = /[\^_√∑∫∏∞≤≥≠≈±×÷πθαβγλμσωφ∈∉⊂∪∩∀∃→↔¬∧∨�|\\{}]|[A-Za-z)\]]\d(?![\d.])|\d[a-z](?![a-z])|\b[a-zA-Z]'|[°²³]/;
const kq: Record<string, string[]> = {}; const bo: Record<string, number> = {}; const lyDo: Record<string, string> = {};
for (const v of tat) {
  const chu: string[] = []; let ly = v.hop.length < 2 ? 'một dòng' : sot.has(v.k) ? 'còn phương án bên dưới' : '';
  for (let j = 0; j < v.hop.length && !ly; j++) {
    const A = gop(ra.get(`${v.k}#${j}#a`)); const B = gop(ra.get(`${v.k}#${j}#b`));
    if (!A || !B) { ly = 'không đọc được'; break; }
    let s = chuan(A.chu); const s2 = chuan(B.chu); const c = CJK.test(s + s2); const kk = (x: string) => (c ? x.replace(/\s+/g, '') : x);
    if (kk(s) !== kk(s2)) { ly = 'hai lượt khác nhau'; break; }
    if (A.ngan || B.ngan) { ly = 'nhiều tầng'; break; }
    if (Math.min(A.tin, B.tin) < 0.3) { ly = 'độ tin thấp'; break; }
    if (!v.dai) { const m = /^(\S)\s?[.):,]\s*(.+)$/.exec(s); if (!m || latin(m[1]).toUpperCase() !== String.fromCharCode(65 + j)) { ly = 'nhãn lệch'; break; } s = m[2]; }
    if (c) s = s.replace(/\s+/g, '');
    // Đề tiếng Trung có phương án tiếng Việt: Vision bỏ dấu. Ba mẫu cố định thì trả dấu, chữ Việt khác không dấu thì không nhận.
    else if (/^(CHN|CHI)/.test(v.ma)) { const g = /^Dap ?an ?([A-H])$/i.exec(s); const m = /^Hinh ?(\d)$/i.exec(s); s = g ? `Đáp án ${g[1].toUpperCase()}` : m ? `Hình ${m[1]}` : /^Dung$/i.test(s) ? 'Đúng' : /^Sai$/i.test(s) ? 'Sai' : ''; }
    if (!s || CONG_THUC.test(s)) { ly = 'công thức hoặc ký hiệu'; break; }
    chu.push(s);
  }
  if (!ly && new Set(chu).size !== chu.length) ly = 'hai phương án trùng chữ';
  if (ly) { bo[ly] = (bo[ly] ?? 0) + 1; lyDo[v.k] = ly; } else kq[v.k] = chu;
}
fs.writeFileSync(co('--ra'), JSON.stringify(kq)); fs.writeFileSync(co('--ra').replace(/\.json$/, '-bo.json'), JSON.stringify(lyDo));
console.log(`${tat.length} trang: nhận ${Object.keys(kq).length}, bỏ`, bo);
process.exit(0);
