#!/usr/bin/env node
/**
 * Dựng `content/exams/_de-anh.json` (số phương án, số phải chọn, đáp án, chỗ che của từng trang) và
 * `content/exams/_de-anh-chu/<MÃ>.json` (chữ đọc được, chỉ cho gia sư AI) từ kết quả OCR (EX-02).
 *
 *   1. swiftc -O scripts/exam-de-anh/ocr.swift -o /tmp/ocr && /tmp/ocr < anh.tsv > ocr.jsonl      # macOS, chạy tại máy, không tốn tiền
 *      anh.tsv mỗi dòng: mã môn ⇥ mã đề ⇥ số trang ⇥ URL ảnh ⇥ (tuỳ chọn) đường dẫn ảnh trên máy — in bằng `--in-tsv`
 *   2. node scripts/exam-de-anh/quet-net.mjs --ocr <tệp.jsonl …> --ra quet.jsonl
 *   3. node scripts/exam-de-anh/dung.mjs --ocr <tệp.jsonl …> --quet quet.jsonl [--khac lech.json] --ghi --truoc-pa
 *   4. npx tsx scripts/exam-de-anh/doc-phuong-an.mts --chu … --ra pa.json, rồi chạy lại bước 3 với --pa pa.json thay cho --truoc-pa
 *   5. npx tsx scripts/exam-de-anh/do-lo.mts --quet quet.jsonl     # máy đoán đáp án từ nét và màu phải không hơn đoán bừa
 *
 * Đáp án lấy theo thứ tự tin cậy: (T) người/AI đọc tay ở `_de-anh-tay.json` → (I) in sẵn trên trang đề → (D) phương án in đậm → (G) câu cùng môn đã có
 * đáp án, đề bài và mọi phương án khớp. Số đáp án khác số "Choose N answers" ghi trên trang thì BỎ, để trống. Không đoán.
 */
import fs from 'node:fs';
import { DE, docOcr, dsDeAnh, nap, tepDe } from './_kho.mjs';
import { chuanChu, docTrang, ghepDapAn, giong } from './_doc-trang.mjs';
import { docCham, timDam, vungXoa } from './_vung-xoa.mjs';

const co = (ten) => { const i = process.argv.indexOf(ten); return i < 0 ? null : process.argv[i + 1]; };
const GHI = process.argv.includes('--ghi');
const tep = tepDe();
const deAnh = await dsDeAnh();
if (process.argv.includes('--in-tsv')) { fs.writeSync(1, deAnh.flatMap((d) => d.anh.map((u, i) => [d.ma, d.code, i + 1, u].join('\t'))).join('\n') + '\n'); process.exit(0); }
const ocr = docOcr(process.argv);
if (!ocr.size) { console.error('Thiếu --ocr <tệp.jsonl …>'); process.exit(2); }
/** Độ dày nét và chỗ có màu của từng trang (quet-net.mjs). */
const quet = new Map(co('--quet') ? fs.readFileSync(co('--quet'), 'utf8').split('\n').filter(Boolean).flatMap((l) => { try { const q = JSON.parse(l); return [[q.k, q]]; } catch { return []; } }) : []);
if (GHI && !quet.size) { console.error('Thiếu --quet <tệp>: không có nó thì ảnh trong phòng thi sẽ lộ phương án in đậm.'); process.exit(2); }

// Kho câu chữ đã có đáp án, theo môn.
const boThe = (s) => String(s ?? '').split('|||')[0].replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ');
const kho = new Map();
for (const f of tep.filter((x) => !x.endsWith('-DE-GOC.mjs'))) {
  let s; try { s = await nap(f); } catch { continue; }
  const ma = s?.course?.courseCode; if (!ma) continue;
  for (const e of s.exams ?? []) for (const q of e.questions ?? []) if ((q.kind ?? 'MCQ') === 'MCQ' && q.correctIndexes?.length && q.options?.length) {
    (kho.get(ma) ?? kho.set(ma, []).get(ma)).push({ hoi: boThe(/ml-en/.test(q.prompt) ? q.prompt.replace(/<div class="ml-vi">[\s\S]*$/, '') : q.prompt), luaChon: q.options.map((o) => boThe(o.text)), dung: q.correctIndexes });
  }
}
/** Chữ phương án của trang in đậm hoặc có dải xanh (doc-phuong-an.mts). */
const paChu = co('--pa') ? JSON.parse(fs.readFileSync(co('--pa'), 'utf8')) : {};
if (GHI && !co('--pa') && !process.argv.includes('--truoc-pa')) { console.error('Thiếu --pa <tệp> (lượt đầu, trước khi chạy doc-phuong-an.mts, thì thêm --truoc-pa).'); process.exit(2); }
const tay = fs.existsSync(`${DE}/_de-anh-tay.json`) ? JSON.parse(fs.readFileSync(`${DE}/_de-anh-tay.json`, 'utf8')) : {};

const trai = []; const ra = {}; const chu = {}; const dem = { trang: 0, thieuOcr: 0, tracNghiem: 0, T: 0, I: 0, D: 0, G: 0, boLech: 0, trai: 0, soCung: 0, damLech: 0, tranhCai: 0, xoa: 0, manh: 0, dai: 0, chuPa: 0, khongCham: 0 };
const trangTheoMon = new Map();
for (const d of deAnh) {
  d.trang = d.anh.map((_, i) => { const o = ocr.get(`${d.ma}|${d.code}|${i + 1}`); return o ? docTrang(o) : null; });
  d.quet = d.anh.map((_, i) => quet.get(`${d.ma}|${d.code}|${i + 1}`) ?? null);
  d.dai = d.quet.map((q) => (q?.dai ? { chu: q.dai.chu, vung: [...q.dai.hop.map((h) => [...h, 1]), ...(q.dai.khac ?? []).map((h) => [...h, 0])].sort((x, y) => x[1] - y[1]).map(([a, b, c, e, n]) => [...[a / q.W, b / q.H, (c - a) / q.W, (e - b) / q.H].map((v) => Math.round(v * 1e4) / 1e4), n]) } : null));
  d.cham = d.quet.map((q, i) => (q ? docCham(q, ocr.get(`${d.ma}|${d.code}|${i + 1}`)) : ''));
  d.dam = d.quet.map((q, i) => (q && !d.dai[i] && !d.cham[i] ? timDam(q, ocr.get(`${d.ma}|${d.code}|${i + 1}`)) : null));
  d.trang.forEach((t, i) => { if (t) { t.dam = d.dai[i]?.chu || d.cham[i] || d.dam[i]?.chu || ''; t.damLech = !!t.dap && !!t.dam && t.dap !== t.dam; } });
  // Đề khác cùng môn có đáp án in sẵn cũng là nguồn ghép.
  for (const t of d.trang) if (t?.dap && !t.damLech && t.luaChon.length >= 2 && (!t.chon || t.chon === t.dap.length)) {
    (trangTheoMon.get(d.ma) ?? trangTheoMon.set(d.ma, []).get(d.ma)).push({ hoi: t.hoi, luaChon: t.luaChon, dung: [...t.dap].map((c) => c.charCodeAt(0) - 65), cua: d.code });
  }
}
for (const d of deAnh) {
  const k = `${d.ma}|${d.code}`; const nguonCau = [...(kho.get(d.ma) ?? []), ...(trangTheoMon.get(d.ma) ?? []).filter((x) => x.cua !== d.code)];
  const dau = new Map(); for (const c of nguonCau) { const h = chuanChu(c.hoi).slice(0, 12); (dau.get(h) ?? dau.set(h, []).get(h)).push(c); }
  let pa = ''; let chon = ''; let nguon = ''; const dap = []; const che = {}; const manh = {}; const dai = {}; const chuPa = {};
  const oDap = d.trang.map((t) => t?.che).filter(Boolean);
  // Cả đề thường cùng một số phương án: trang đọc ít hơn số phổ biến của đề thì lấy số phổ biến (trừ câu đúng/sai).
  const pho = Number(Object.entries(d.trang.reduce((m, t) => { if (t?.pa) m[t.pa] = (m[t.pa] ?? 0) + 1; return m; }, {})).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 4);
  d.trang.forEach((t, i) => {
    dem.trang += 1; if (!t) dem.thieuOcr += 1;
    const n = t?.pa ? (t.pa === 2 ? 2 : Math.max(t.pa, pho)) : 0; if (n) dem.tracNghiem += 1;
    let x = ''; let s = '-';
    const hop = (v) => !!v && (!t?.chon || t.chon === v.length) && [...v].every((c) => c.charCodeAt(0) - 65 < (n || 8));
    const thay = new Set();
    if (t && t.hoi) for (const c of dau.get(chuanChu(t.hoi).slice(0, 12)) ?? []) { const g = ghepDapAn(t, c); if (g) thay.add(g); }
    const ghep = thay.size === 1 ? [...thay][0] : '';
    const nhieu = thay.size > 1 || (!!t?.dap && thay.size === 1 && ghep !== t.dap);
    if (t?.dap && thay.size) dem.soCung += 1;
    if (nhieu) { dem.trai += 1; trai.push({ de: k, trang: i + 1, inSan: t.dap || null, trongWeb: [...thay].join(' / '), hoi: t.hoi.slice(0, 160), anh: d.anh[i] }); }
    const cai = nhieu;
    if (t?.damLech) dem.damLech += 1;
    if (cai) dem.tranhCai += 1;
    // Nghi ngờ (hai nguồn nói khác nhau, chữ in khác dòng in đậm, số đáp án không khớp đề) ⇒ coi là chưa có đáp án.
    if (tay[k]?.dap?.[i]) { x = tay[k].dap[i]; s = 'T'; }
    else if (hop(t?.dap) && !cai && !t.damLech) { x = t.dap; s = 'I'; }
    else if (!t?.dap && hop(t?.dam) && !cai && (!ghep || ghep === t.dam)) { x = t.dam; s = 'D'; }
    else if (!t?.dap && !t?.dam && hop(ghep)) { x = ghep; s = 'G'; }
    else if (t?.dap || cai) dem.boLech += 1;
    if (s !== '-') dem[s] += 1;
    pa += String(n); chon += String(Math.min(t?.chon ?? 0, 9)); dap.push(x); nguon += s;
    const v = vungXoa(t, d.quet[i], ocr.get(`${d.ma}|${d.code}|${i + 1}`), oDap);
    if (v.length) { che[i] = v; dem.xoa += 1; }
    if (d.dam[i]) { manh[i] = d.dam[i].vung; dem.manh += 1; }
    if (tay[k]?.che?.[i + 1]) che[i] = tay[k].che[i + 1]; // khoanh tay: đáp án câu ghép cặp in ngay trên trang
    if (d.dai[i]) { dai[i] = d.dai[i].vung; dem.dai += 1; }
    // Phương án in đậm hoặc tô dải: cắt khỏi ảnh và in bằng chữ; không đọc chắc chữ thì câu không tính điểm.
    const noi = dai[i] ?? manh[i];
    if (noi) {
      const c = paChu[`${k}|${i + 1}`];
      if (c && c.length === noi.length) {
        const tren = Math.min(...noi.map((h) => h[1])); const duoi = Math.max(...noi.map((h) => h[1] + h[3])); const lui = dai[i] ? 0.004 : 0;
        che[i] = [...(che[i] ?? []), [Math.max(0, Math.min(...noi.map((h) => h[0])) - lui), Math.max(0, tren - lui), dai[i] ? 0.857 : 0.94 - noi[0][0], Math.min(0.99, duoi + lui) - Math.max(0, tren - lui)].map((v) => Math.round(v * 1e4) / 1e4)];
        delete dai[i]; delete manh[i]; chuPa[i] = c; dem.chuPa += 1; pa = pa.slice(0, i) + c.length + pa.slice(i + 1);
        if ([...dap[i]].some((x) => x.charCodeAt(0) - 65 >= c.length)) { dap[i] = ''; nguon = `${nguon.slice(0, i)}-${nguon.slice(i + 1)}`; }
      } else if (dap[i] && nguon[i] !== 'T') { dap[i] = ''; nguon = `${nguon.slice(0, i)}-${nguon.slice(i + 1)}`; dem.khongCham += 1; }
    }
  });
  ra[k] = { pa, chon, dap, nguon, ...(Object.keys(che).length ? { che } : {}), ...(Object.keys(manh).length ? { manh } : {}), ...(Object.keys(dai).length ? { dai } : {}), ...(Object.keys(chuPa).length ? { chuPa } : {}) };
  (chu[d.ma] ??= {})[d.code] = d.trang.map((t) => (t ? t.chu.join('\n').slice(0, 1800) : ''));
}
const du = Object.values(ra).map((x) => x.dap.filter(Boolean).length / x.dap.length);
console.log(`${deAnh.length} đề · ${dem.trang} trang (thiếu OCR ${dem.thieuOcr}) · trắc nghiệm ${dem.tracNghiem}`);
console.log(`đáp án: đọc tay ${dem.T}, in sẵn ${dem.I}, chỉ tô màu hoặc in đậm ${dem.D}, ghép câu cùng môn ${dem.G}`);
console.log(`bỏ vì nghi ngờ ${dem.boLech}: khác câu cùng môn ${dem.tranhCai}, chữ in khác chỗ tô màu ${dem.damLech}, còn lại do số đáp án không khớp`);
console.log(`ảnh: xoá đáp án ở ${dem.xoa} trang, làm mảnh dòng in đậm ở ${dem.manh} trang, bỏ dải tô xanh ở ${dem.dai} trang; trong đó ${dem.chuPa} trang cắt phương án khỏi ảnh và in bằng chữ, ${dem.khongCham} trang không tính điểm`);
console.log(`đối chiếu in sẵn với câu cùng môn: ${dem.soCung} trang in sẵn so được; ${dem.trai} trang có đáp án khác nhau giữa các nguồn`);
console.log(`đề đủ đáp án: ${du.filter((x) => x === 1).length} · từ 90%: ${du.filter((x) => x >= 0.9).length} · có một phần: ${du.filter((x) => x > 0 && x < 0.9).length} · chưa có câu nào: ${du.filter((x) => x === 0).length}`);
const iTrai = process.argv.indexOf('--khac'); // danh sách để người soát: đáp án in trên trang đề khác đáp án trong web
if (iTrai > 0) fs.writeFileSync(process.argv[iTrai + 1], JSON.stringify(trai, null, 1));
if (GHI) {
  fs.writeFileSync(`${DE}/_de-anh.json`, `{\n${Object.entries(ra).sort((a, b) => a[0].localeCompare(b[0])).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n')}\n}\n`);
  fs.mkdirSync(`${DE}/_de-anh-chu`, { recursive: true });
  for (const [ma, v] of Object.entries(chu)) fs.writeFileSync(`${DE}/_de-anh-chu/${ma}.json`, JSON.stringify(v));
  console.log('Đã ghi.');
}
