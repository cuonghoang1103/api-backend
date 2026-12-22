#!/usr/bin/env node
/**
 * KHÔNG BỊA: đối chiếu từng dòng log, lệnh, con số của phần soạn tay (`content/lesson-preview/*.json`) với chính bài học
 * (mục 4b). Sai một chuỗi là ĐỎ. Chạy: `node scripts/kiem-giao-trinh.mjs [khoá]`; cũng là một test của `npm test`.
 *
 *  • Dòng log, lệnh, kết quả: mọi mẩu (cách nhau bởi khoảng trắng) phải nằm ĐÚNG THỨ TỰ trên cùng một dòng của bài —
 *    được bỏ bớt phần đầu, phần đuôi hay ngày tháng, không được thêm hay đổi.
 *  • Dòng không có nguyên văn (bài chỉ ghi số đếm) phải kê `suyTu`: từng chuỗi trong đó có thật trong bài.
 *  • Con số trong lời giải: phải có trong bài. Số từ 0 tới 3 bỏ qua ("hai", "ba" viết bằng số).
 *  • ĐỦ HAI THỨ TIẾNG: thiếu bản `en` là ĐỎ; bản `en` cùng khung với bản `vi` (cùng khối, bước, đáp án đúng), không sót chữ Việt,
 *    và đối chiếu với phần tiếng Anh của bài. Chữ do chương trình của bài in ra bằng tiếng Việt thì được dịch, nhưng phải kê
 *    `dichTu: { "dòng tiếng Anh": "dòng gốc" }` — dòng gốc có trong bài và hai dòng mang cùng những con số.
 *    `dichTu: { "Lan": "Lan" }` — tên người hay tên biến giữ nguyên, đã có người xác nhận không phải quên dịch.
 *  • Chữ lỗi: thẻ thô, `&amp;`, `**`, ký tự thay thế, dấu ngược lẻ.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseFragment, serialize } from 'parse5';
import { chuVietLot, CO_DAU, coDauViet, giongHet } from './chu-viet-khong-dau.mjs';
import { soiDapAn } from './xep-dap-an.mjs';

const giaiMa = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&nbsp;/g, ' ').replace(/&hellip;/g, '…').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&amp;/g, '&');
/** Chữ của bài theo từng dòng; thẻ khối tính là xuống dòng. */
export function dongCuaBai(html) {
  return giaiMa(html.replace(/<(?:br|\/?(?:p|div|li|ul|ol|tr|td|th|table|h[1-6]|pre|dt|dd|section|details|summary)\b[^>]*)>/gi, '\n').replace(/<[^>]+>/g, '')).split('\n').map((d) => d.trim()).filter(Boolean);
}
/** Bài chỉ còn một thứ tiếng: gỡ mọi thẻ của thứ tiếng kia. */
export function motNgon(html, ngon) {
  const bo = ngon === 'en' ? 'ml-vi' : 'ml-en';
  const cay = parseFragment(html);
  const di = (n) => { n.childNodes = n.childNodes.filter((c) => !c.attrs?.some((a) => a.name === 'class' && a.value.split(/\s+/).includes(bo))); for (const c of n.childNodes) if (c.childNodes) di(c); };
  di(cay);
  return serialize(cay);
}
export { CO_DAU };
/** Khung của phần soạn, bỏ hết chữ: hai thứ tiếng phải ra cùng một khung. */
export function khung(d) {
  const di = (o, k) => (Array.isArray(o) ? o.map((x) => di(x, k)) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).filter(([a]) => a !== 'dichTu' && a !== 'gioiThieu').sort(([a], [b]) => (a < b ? -1 : 1)).map(([a, v]) => [a, di(v, a)])) : typeof o !== 'string' || ['kieu', 'id', 'tu', 'den', 'sac', 'v', 'url', 'loai', 'ma'].includes(k) ? o : o.trim() ? '…' : '');
  return JSON.stringify(di(d));
}
/** Chữ hiện ra mà hỏng định dạng. */
export function loiChu(s) {
  const ra = [];
  const van = s.replace(/`[^`]*`/g, ' ');
  if (/\uFFFD|[\u0080-\u009F\uE000-\uF8FF]|Ã[\u0080-\u00BF]|â€/.test(s)) ra.push('ký tự lỗi');
  if (/&(?:amp|lt|gt|quot|nbsp|#\d+);/.test(van)) ra.push('mã HTML thô');
  if (/<\/?(?:strong|b|em|i|span|p|div|br|code|a|ul|li|h[1-6])(?:\s[^<>]*)?>/i.test(van)) ra.push('thẻ thô');
  if (/(?:^|\s)\*\*[\p{L}\d][^*\n]*\*\*(?=[\s.,:;!?)]|$)/u.test(van)) ra.push('dấu **');
  if ((s.match(/`/g) ?? []).length % 2) ra.push('dấu ngược lẻ');
  if (s !== s.normalize('NFC')) ra.push('dấu tiếng Việt tách rời');
  return ra;
}
const nen = (s) => s.replace(/\s+/g, '');
/** Mọi mẩu của `cau` nằm đúng thứ tự trong `dong`. */
export function namTrong(cau, dong) {
  let i = 0;
  for (const m of cau.split(/\s+/).filter(Boolean)) {
    const j = dong.indexOf(m, i);
    if (j < 0) return false;
    i = j + m.length;
  }
  return true;
}
const soTrong = (s) => [...String(s).matchAll(/(?<![\p{L}\d.,])\d+(?:[.,]\d+)*/gu)].map((m) => m[0].replace(/[.,]$/, '')).filter((x) => Number(x) > 3 || /[.,]/.test(x));
const THEO_CHO = /(?:cách|câu|phương án|đáp án|ý|lựa chọn) (?:thứ (?:nhất|hai|ba)|đầu tiên|cuối cùng|[ABC123](?![\p{L}\d]))|(?:hai|2) (?:cái|cách|phương án|đáp án) (?:đầu|sau|cuối)|\b(?:option|answer|choice) [ABC123]\b|\bthe (?:first|second|third|last) (?:option|answer|choice|one|is|are)\b|\bthe (?:first|last) two\b/iu;
const chuMau = (m) => (typeof m === 'string' ? m : m.map((x) => x.t).join(''));

/** Khoá kỹ thuật và mã nguồn: không phải chữ cho người đọc. */
const KHONG_HIEN = new Set(['dichTu', 'suyTu', 'hien', 'id', 'tu', 'den', 'kieu', 'v', 'url', 'sac', 'sacKetQua', 'ma', 'loai']);

export function kiemBai(d, html, ngon = null) {
  const loi = [];
  const caHai = nen(dongCuaBai(html).join('\n'));
  const dong = dongCuaBai(ngon ? motNgon(html, ngon) : html);
  const toan = dong.join('\n');
  const toanNen = nen(toan);
  // Số liền dấu chấm ("10.10.2.10.80", "8.3") tính cả từng phần: cổng 80 viết dính sau địa chỉ vẫn là có trong bài.
  const so = new Set([...toan.matchAll(/\d+(?:[.,]\d+)*/g)].flatMap((m) => [m[0], ...(/^\d{1,3}([.,]\d{3})+$/.test(m[0]) ? [m[0].replace(/[.,]/g, '')] : []), ...m[0].split(/[.,]/)]));
  const soThapPhan = new Set([...so].filter((x) => /^\d+\.\d+$/.test(x)).map(Number)); // bài ghi 8.30, biểu đồ nhận 8.3
  const coSo = (x) => (/^\d+\.\d+$/.test(x) && soThapPhan.has(Number(x))) || so.has(x) || so.has(x.replace(/[.,](?=\d{3}\b)/g, '')) || so.has(x.replace('.', ',')) || so.has(x.replace(',', '.'));
  const coDong = (cho, cau, suyTu) => {
    const c = cau.replace(/…/g, ' ').trim();
    const goc = d.dichTu?.[c];
    if (goc) {
      if (suyTu?.length) { for (const x of suyTu) if (!caHai.includes(nen(x))) loi.push(`${cho}: suyTu không có trong bài: ${x}`); } else if (!caHai.includes(nen(goc)) && !dongCuaBai(html).some((x) => namTrong(goc, x))) loi.push(`${cho}: dòng gốc của bản dịch không có trong bài: ${goc}`);
      const cacSo = (s) => (s.match(/\d+/g) ?? []).join();
      if (cacSo(goc) !== cacSo(c)) loi.push(`${cho}: bản dịch đổi con số: ${c}`);
      return;
    }
    if (!c || dong.some((x) => namTrong(c, x)) || toanNen.includes(nen(c))) return;
    if (suyTu?.length) { for (const x of suyTu) if (!caHai.includes(nen(x))) loi.push(`${cho}: suyTu không có trong bài: ${x}`); return; }
    loi.push(`${cho}: không có dòng nào trong bài khớp: ${c}`);
  };
  const loiVan = (cho, s) => {
    if (!s) return;
    for (const x of soTrong(s)) if (!coSo(x)) loi.push(`${cho}: con số ${x} không có trong bài — "${String(s).slice(0, 70)}"`);
    for (const m of String(s).matchAll(/`([^`]+)`/g)) if (!toanNen.includes(nen(m[1])) && !dong.some((x) => namTrong(m[1].replace(/…/g, ' '), x))) loi.push(`${cho}: mã \`${m[1]}\` không có trong bài`);
  };
  const khoi = (cho, k) => {
    switch (k.kieu) {
      case 'mo-xe': for (const m of k.muc) {
        for (const x of chuMau(m.mau).split('\n')) coDong(`${cho}/${m.ten}`, x);
        for (const t of m.truong) { if (!chuMau(m.mau).includes(t.t.replace(/…$/, ''))) loi.push(`${cho}/${m.ten}: mảnh "${t.t}" không nằm trong dòng mẫu`); loiVan(`${cho}/${m.ten}/${t.t}`, t.nghia); }
      } break;
      case 'lenh':
        // Lệnh có thể bỏ bớt đuôi: đối chiếu theo mẩu; lệnh awk/sql nhiều nhánh viết liền thì so khi đã bỏ khoảng trắng.
        for (const x of k.lenh.split('\n')) coDong(`${cho}/lệnh`, x, k.suyTu);
        for (const l of k.ketQua) for (const x of l) coDong(`${cho}/kết quả`, x);
        loiVan(`${cho}/giải thích`, k.giaiThich); break;
      case 'buoc':
        for (const b of k.buoc) { coDong(`${cho}/bước ${b.nhan}`, b.dong, b.suyTu); for (const d2 of [b.tu, b.den]) if (!k.nut.some((n) => n.id === d2)) loi.push(`${cho}: bước trỏ tới nút lạ "${d2}"`); }
        if (k.nut.length < 2 || k.nut.length > 4) loi.push(`${cho}: cần 2 tới 4 nút, đang có ${k.nut.length}`);
        // Nút chỉ rộng chừng 10 chữ trên điện thoại: từ dài hơn bị bẻ đôi giữa chừng.
        for (const n of k.nut) for (const [chu, tran] of [[n.ten, 11], [n.phu, 10]]) for (const w of String(chu ?? '').split(/[\s\-/.]+/)) if (w.length > tran) loi.push(`${cho}: chữ "${w}" quá dài cho nút ${n.id}`);
        loiVan(`${cho}/kết luận`, k.ketLuan); break;
      case 'dem': loiVan(`${cho}/đếm`, `${k.tieuDe ?? ''} ${k.moTa ?? ''}`); for (const n of k.nhom) { if (!coSo(String(n.so))) loi.push(`${cho}: ${n.ten} = ${n.so} không có trong bài`); if (d.dichTu?.[n.ten] ? !caHai.includes(nen(d.dichTu[n.ten])) : !toanNen.includes(nen(n.ten))) loi.push(`${cho}: tên "${n.ten}" không có trong bài`); } break;
      case 'truong': for (const t of k.muc) { coDong(`${cho}/trường`, t.t); loiVan(`${cho}/${t.t}`, t.nghia); } break;
      case 'chu': loiVan(cho, k.chu); break;
      default: loi.push(`${cho}: kiểu khối lạ ${k.kieu}`);
    }
  };
  for (const c of d.noiLienTuong?.cau ?? []) coDong('nối liên tưởng', c.mau);
  for (const p of ['moXe', 'moPhong', 'lenh']) if (d[p]) { loiVan(p, `${d[p].tieuDe} ${d[p].gioiThieu ?? ''}`); d[p].khoi.forEach((k, i) => khoi(`${p}[${i}]`, k)); }
  loiVan('câu mở', d.cauHoi);
  for (const [i, x] of (d.namDuoc ?? []).entries()) loiVan(`nắm được ${i + 1}`, x);
  for (const x of d.khaiNiem ?? []) loiVan(`khái niệm ${x.ten}`, x.nghia);
  for (const x of d.chuyenThat ?? []) loiVan(`chuyện ${x.ten}`, `${x.ten} ${x.chu}`);
  for (const [i, c] of (d.cauHoi3 ?? []).entries()) {
    if (!(c.dung >= 0 && c.dung < c.dapAn.length) || c.dapAn.length < 2) loi.push(`câu hỏi ${i + 1}: đáp án đúng ngoài danh sách`);
    if (new Set(c.dapAn).size !== c.dapAn.length) loi.push(`câu hỏi ${i + 1}: hai phương án trùng nhau`);
    loiVan(`câu hỏi ${i + 1}`, `${c.hoi} ${c.dapAn[c.dung]} ${c.vi}`);
    // Phương án bị xáo chỗ (xep-dap-an.mjs), nên lời giải không được gọi theo thứ tự.
    const theoCho = String(c.vi).match(THEO_CHO); if (theoCho) loi.push(`câu hỏi ${i + 1}: lời giải gọi phương án theo chỗ đứng ("${theoCho[0]}"), hãy nêu tên nó`);
  }
  for (const n of d.nguon ?? []) if (!html.includes(n.url.replace(/&/g, '&amp;')) && !html.includes(n.url)) loi.push(`nguồn không có trong bài: ${n.url}`);
  // Tiêu đề và nhãn hiện ra là chữ trơn: dấu ngược sẽ lòi nguyên hình.
  for (const m of JSON.stringify([d.moXe, d.moPhong, d.lenh]).matchAll(/"(?:tieuDe|nhan|phu)":"([^"]*`[^"]*)"/g)) loi.push(`tiêu đề có dấu ngược: ${m[1]}`);
  if (/—/.test(JSON.stringify([d.moXe?.tieuDe, d.moPhong?.tieuDe, d.lenh?.tieuDe]))) loi.push('tiêu đề phần có dấu gạch dài');
  const chuHien = (o, k) => (Array.isArray(o) ? o.flatMap((x) => chuHien(x, k)) : o && typeof o === 'object' ? Object.entries(o).flatMap(([a, v]) => (KHONG_HIEN.has(a) || v === 'duoc' || v === 'hong' ? [] : chuHien(v, a))) : typeof o === 'string' ? [[k, o]] : []);
  for (const [k, s] of chuHien(d)) {
    if (!['lenh', 'hien', 'dong', 'mau', 'ketQua', 't'].includes(k)) for (const x of loiChu(s)) loi.push(`${x} ở ${k}: ${s.slice(0, 80)}`);
    const lot = ngon === 'en' && k !== 'lenh' && d.dichTu?.[s.trim()] !== s.trim() ? chuVietLot(s, { ma: ['dong', 'mau', 'ketQua', 't'].includes(k) && s.length > 24 }) : [];
    if (lot.length) loi.push(`chữ Việt không dấu trong bản tiếng Anh, ${k}: ${lot.join(' ')} — "${s.slice(0, 80)}"`);
    if (ngon === 'en' && coDauViet(s)) loi.push(`còn chữ Việt trong bản tiếng Anh, ${k}: ${s.slice(0, 80)}`);
  }
  return loi;
}
/** Một bài soạn: cả hai thứ tiếng, cùng khung. */
export function kiemHaiNgon(b, html) {
  const loi = [];
  for (const n of ['vi', 'en']) {
    if (!b[n]) loi.push(`[${n}] thiếu bản này`); else loi.push(...kiemBai(b[n], html, n).map((x) => `[${n}] ${x}`));
  }
  for (const x of giongHet(b.vi, b.en, [...KHONG_HIEN])) if (x.nghi && b.en.dichTu?.[x.chu.trim()] !== x.chu.trim() && !/^(?:duoc|hong)$/.test(x.chu) && !/\.lenh$/.test(x.duong)) loi.push(`quên dịch ${x.duong}: "${x.chu}"`);
  if (b.vi && b.en && khung(b.vi) !== khung(b.en)) loi.push('hai thứ tiếng khác khung (số khối, số bước, đáp án đúng hoặc màu)');
  return loi;
}

export async function kiemTatCa(goc = process.cwd(), chi = null) {
  const thu = path.join(goc, 'content/lesson-preview');
  const kq = { bai: 0, daSoat: 0, loi: [] };
  for (const f of fs.existsSync(thu) ? fs.readdirSync(thu).filter((x) => x.endsWith('.json') && !x.startsWith('_')) : []) {
    const t = JSON.parse(fs.readFileSync(path.join(thu, f), 'utf8'));
    if (chi && t.khoa !== chi) continue;
    const spec = (await import(pathToFileURL(path.join(goc, 'content/courses', `${t.khoa}.mjs`)).href)).default;
    const bai = new Map(spec.sections.flatMap((x) => x.lessons ?? []).map((l) => [l.slug, l]));
    for (const x of soiDapAn(t.bai)) kq.loi.push(`${t.khoa} ${x}`);
    for (const [slug, b] of Object.entries(t.bai)) {
      const l = bai.get(slug);
      if (!l) { kq.loi.push(`${t.khoa}/${slug}: không có bài này`); continue; }
      kq.bai += 1;
      if (b.trangThai !== 'da-soat') continue; // bản nháp không hiện ra ngoài
      kq.daSoat += 1;
      for (const x of kiemHaiNgon(b, l.content)) kq.loi.push(`${t.khoa}/${slug} ${x}`);
    }
  }
  return kq;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const kq = await kiemTatCa(process.cwd(), process.argv[2] ?? null);
  for (const x of kq.loi) console.log(`✗ ${x}`);
  console.log(`${kq.bai} bài soạn, ${kq.daSoat} đã soát; ${kq.loi.length ? `${kq.loi.length} chỗ sai` : 'đủ hai thứ tiếng, mọi dòng log, lệnh, con số đều có trong bài'}`);
  process.exit(kq.loi.length ? 1 : 0);
}
