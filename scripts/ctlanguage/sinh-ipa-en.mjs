/**
 * DỰNG TỆP BỔ SUNG IPA tiếng Anh: content/ctlanguage/phien-am/en-bo-sung.json, cho mục thiếu `doc` ở chu-de-tu/en và so-chuyen-nganh/en.
 *   node scripts/ctlanguage/sinh-ipa-en.mjs --nguon <thư mục misaki/data>           # chỉ in thống kê
 *   node scripts/ctlanguage/sinh-ipa-en.mjs --nguon <thư mục misaki/data> --ghi     # ghi tệp bổ sung (không đụng kho từ); chạy khi kho CHƯA điền, không thì mục đã điền sẽ bị rút khỏi tệp (script tự dừng)
 * Nguồn: gói misaki 0.9.4 (Apache-2.0), us_gold.json và us_silver.json, giọng Mỹ. Xem content/ctlanguage/phien-am/NGUON.md.
 * Từ nào nguồn không có, hoặc đọc khác nhau theo từ loại mà chưa quyết được, thì vào `canXem` chứ không tự đoán.
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { doiMisaki, docChuCai, gan, ghepCum, kiemIpa, soAmTiet, themDuoi, theoSach } from './ipaEn.mjs';
import { DOC_DU, GOI_Y_MUC, GOI_Y_TU, LA_CHU_CAI, NGUOI_XEM, NGUON_SAI, TACH_GACH, THEO_KHO, THEO_NGUON, THEO_SO, TRONG_AM, TU_LOAI, TU_LOAI_CHUNG, VIET_RA } from './ipaEnChon.mjs';

const args = process.argv.slice(2), NGUON = args[args.indexOf('--nguon') + 1];
if (!args.includes('--nguon') || !NGUON) { console.error('Thiếu --nguon <thư mục misaki/data>'); process.exit(2); }
const GOC = path.join(process.cwd(), 'content', 'ctlanguage'), RA = path.join(GOC, 'phien-am', 'en-bo-sung.json');
const doc = (f) => JSON.parse(readFileSync(f, 'utf8'));
const VANG = doc(path.join(NGUON, 'us_gold.json')), BAC = doc(path.join(NGUON, 'us_silver.json'));
const kho = ['chu-de-tu', 'so-chuyen-nganh'].flatMap((d) => readdirSync(path.join(GOC, d, 'en')).filter((f) => f.endsWith('.json')).sort()
  .flatMap((f) => doc(path.join(GOC, d, 'en', f)).tu.map((t) => ({ tep: `${d}/en/${f}`, ...t }))));

/** Phiên âm soạn tay của từ đơn ở sổ chuyên ngành (giọng Mỹ), để cụm ghi giống từ đơn khi hai bên khớp nhau. */
const tay = new Map();
for (const t of kho) {
  if (!t.tep.startsWith('so-chuyen-nganh') || !t.doc || !/^[A-Za-z]+$/.test(t.chu)) continue;
  const d = t.doc.slice(1, -1).replaceAll('ɛ', 'e').replaceAll('ɒ', 'ɑː').replaceAll('.', '').replace(/([ʃʒ])ən$/, '$1n');
  if (!/\s/.test(d) && !kiemIpa(`/${d}/`).length && !/ɑːː|əʊ/.test(d)) tay.set(t.chu.toLowerCase(), d);
}
const trong = (tu, D) => D[tu] ?? D[tu.toLowerCase()] ?? D[tu[0].toUpperCase() + tu.slice(1).toLowerCase()];
/** { ipa } | { nhieu } (đọc khác theo từ loại) | null */
function traGoc(w, D, loai) {
  const v = trong(w, D);
  if (!v) return null;
  if (typeof v === 'string') return { ipa: theoSach(w, doiMisaki(v)) };
  if (loai) { const p = v[loai] ?? v.DEFAULT; return p ? { ipa: theoSach(w, doiMisaki(p)) } : null; }
  const cach = [...new Set(Object.entries(v).filter(([k, p]) => p && k !== 'None').map(([, p]) => theoSach(w, doiMisaki(p))))];
  return cach.length === 1 ? { ipa: cach[0] } : { nhieu: cach };
}
const GOC_TU = (w) => [
  ...(/'s$/.test(w) ? [[w.slice(0, -2), 's']] : []), ...(/ies$/.test(w) ? [[`${w.slice(0, -3)}y`, 's']] : []), ...(/[^s]s$/.test(w) ? [[w.slice(0, -1), 's']] : []), ...(/es$/.test(w) ? [[w.slice(0, -2), 's']] : []),
  ...(/ed$/.test(w) ? [[w.slice(0, -1), 'ed'], [w.slice(0, -2), 'ed'], [w.slice(0, -3), 'ed']] : []), ...(/ing$/.test(w) ? [[w.slice(0, -3), 'ing'], [`${w.slice(0, -3)}e`, 'ing'], [w.slice(0, -4), 'ing']] : []),
];
/** Từ gạch nối: nguồn có cả cụm, hoặc có dạng viết liền ("pick-up" → "pickup"), thì lấy một trọng âm chính cho cả từ. */
function traGach(w) {
  const k = w.toLowerCase();
  if (TACH_GACH.has(k)) return null;
  if (THEO_KHO[k]) return { ipa: THEO_KHO[k], nguon: 'kho' };
  const v = traGoc(k, VANG) ?? traGoc(k.replaceAll('-', ''), VANG);
  return v?.ipa ? { ipa: v.ipa, nguon: 'vang' } : null;
}
function traTu(w, loai) {
  if (w.includes('-')) return traGach(w);
  if (NGUON_SAI.has(w.toLowerCase())) return null;
  const v = traGoc(w, VANG, loai);
  if (v) {
    const t = tay.get(w.toLowerCase());
    if (v.nhieu || !t || t === v.ipa) return { ...v, nguon: 'vang' };
    const k = w.toLowerCase();
    if (THEO_NGUON.has(k)) return { ...v, nguon: 'vang' };
    return THEO_SO.has(k) || gan(t, v.ipa) ? { ipa: t, nguon: 'vang' } : { ...v, nguon: 'vang', khac: t };
  }
  for (const [g, duoi] of GOC_TU(w)) {
    if (g.length < 3) continue;
    const x = traTu(g, loai ?? (duoi === 's' ? undefined : 'VERB'));
    if (x?.ipa && x.nguon === 'vang') return { ipa: themDuoi(x.ipa, duoi), nguon: 'duoi', khac: x.khac };
  }
  const b = traGoc(w, BAC, loai);
  return b && { ...b, nguon: 'bac' };
}

const muc = [], canXem = [], daCo = new Set();
for (const t of kho) {
  if (t.doc?.trim() || daCo.has(t.chu)) continue;
  daCo.add(t.chu);
  const noi = kho.filter((x) => x.chu === t.chu && !x.doc?.trim()).map((x) => x.tep);
  const xem = (lyDo, goi) => {
    const goiY = GOI_Y_MUC[t.chu] ?? goi;
    canXem.push({ chu: t.chu, nghia: t.nghia, tep: noi, lyDo, ...(goiY ? { goiY } : {}) });
  };
  if (NGUOI_XEM[t.chu]) { xem(NGUOI_XEM[t.chu].lyDo, NGUOI_XEM[t.chu].goiY); continue; }
  const tu = (VIET_RA[t.chu] ?? t.chu).replaceAll('’', "'").match(/[A-Za-z]+(?:['-][A-Za-z]+)*/g)?.flatMap((w) => (w.includes('-') && !traGach(w) ? w.split('-') : [w])) ?? [];
  const la = (VIET_RA[t.chu] ?? t.chu).replace(/[A-Za-z' ’.,!?()/-]/g, '');
  if (la || !tu.length) { xem(`có ký hiệu chưa biết cách đọc: ${la}`); continue; }
  const loai = { ...TU_LOAI_CHUNG, ...TU_LOAI[t.chu] }, nguon = new Set(), ds = [], vuong = [], ghiChu = [];
  for (const w of tu) {
    if (LA_CHU_CAI.has(w)) { ds.push({ chu: w, ipa: docChuCai(w), giu: true }); nguon.add('chu-cai'); continue; }
    const l = loai[w.toLowerCase()], x = traTu(w, l);
    if (!x) {
      vuong.push(`nguồn không có "${w}"`);
      const goi = GOI_Y_TU[w.toLowerCase()] ?? tay.get(w.toLowerCase());
      ds.push(goi ? { chu: w, ipa: goi } : null);
      continue;
    }
    if (x.nhieu) { vuong.push(`"${w}" đọc khác theo từ loại: ${x.nhieu.map((y) => `/${y}/`).join(', ')}`); continue; }
    if (x.khac) { vuong.push(`"${w}": nguồn ghi /${x.ipa}/, sổ chuyên ngành đang ghi /${x.khac}/`); continue; }
    if (l) ghiChu.push(`${w}: ${{ NOUN: 'danh từ', VERB: 'động từ', ADJ: 'tính từ', DEFAULT: 'cách đọc thường gặp' }[l]}`);
    ds.push({ chu: w, ipa: x.ipa, giu: DOC_DU[t.chu] === w }); nguon.add(x.nguon);
  }
  if (vuong.length) { xem(vuong.join('; '), ds.length === tu.length && ds.every(Boolean) ? `/${ghepCum(ds)}/` : undefined); continue; }
  const d = `/${ghepCum(ds)}/`, loi = kiemIpa(d);
  if (loi.length) { xem(`chưa qua phép kiểm: ${loi.join('; ')}`, d); continue; }
  if (/^[A-Za-z]+-[A-Za-z]+$/.test(t.chu) && tu.length > 1) { xem('từ có gạch nối, nguồn không ghi chỗ nhấn của cả từ'); continue; }
  muc.push({ chu: t.chu, doc: d, nguon: [...nguon].sort(), ...(ghiChu.length ? { tuLoai: ghiChu.join('; ') } : {}) });
}

// Từ đơn đã có IPA, từ hai âm tiết trở lên mà không có dấu trọng âm nào.
const trongAm = [], giuNguyen = [];
for (const t of kho) {
  if (!t.doc || t.doc.includes('ˈ') || /\s/.test(t.chu.trim())) continue;
  if (t.doc.slice(1, -1).replaceAll('ɛ', 'e').replace(/[()ˌ]/g, '').split(/[ .]/).reduce((n, x) => n + soAmTiet(x), 0) < 2) continue;
  const c = TRONG_AM[t.chu];
  if (c) trongAm.push({ tep: t.tep, chu: t.chu, cu: t.doc, moi: c[0], nguon: c[1] });
  else giuNguyen.push({ tep: t.tep, chu: t.chu, dangGhi: t.doc });
}
const dem = (f) => { const s = new Set(f.map((x) => x.chu)); return kho.filter((t) => !t.doc?.trim() && s.has(t.chu)).length; };
console.log(`Thiếu IPA: ${daCo.size} chữ (${kho.filter((t) => !t.doc?.trim()).length} mục). Có nguồn: ${muc.length} chữ (${dem(muc)} mục). Cần người xem: ${canXem.length} chữ (${dem(canXem)} mục).`);
console.log(`Thiếu trọng âm: ${trongAm.length + giuNguyen.length} mục. Sửa được: ${trongAm.length}. Để nguyên (tên hàm, thẻ, tệp; nguồn không có): ${giuNguyen.length}.`);
if (args.includes('--xem')) { for (const x of canXem) console.log(`XEM ${x.chu} | ${x.nghia} | ${x.lyDo} | ${x.goiY ?? ''}`); for (const x of muc) console.log(`${x.chu} | ${x.doc} | ${x.nguon.join(',')}${x.tuLoai ? ` | ${x.tuLoai}` : ''}`); }
if (args.includes('--ghi')) {
  const co = new Set(muc.map((x) => x.chu)), mat = (existsSync(RA) ? doc(RA).muc : []).filter((x) => !co.has(x.chu));
  if (mat.length && !args.includes('--thay')) { console.error(`Dừng: ${mat.length} mục đang có trong tệp sẽ mất (${mat.slice(0, 5).map((x) => x.chu).join(', ')}…). Thường là vì kho đã được điền rồi. Chắc chắn thì thêm --thay.`); process.exit(1); }
  const dong = (ds) => `[\n${ds.map((x) => `  ${JSON.stringify(x)}`).join(',\n')}\n ]`;
  writeFileSync(RA, `{\n "nn": "en",\n "giong": "Mỹ",\n "nguon": "misaki 0.9.4 (Apache-2.0), xem NGUON.md",\n "muc": ${dong(muc)},\n "trongAm": ${dong(trongAm)},\n "canXem": ${dong(canXem)},\n "giuNguyen": ${dong(giuNguyen)}\n}\n`);
  console.log(`Đã ghi ${path.relative(process.cwd(), RA)}`);
}
