/**
 * CT Language — ⭐ CẦU HÁN VIỆT "một chữ, ba ngôn ngữ" (29/11/2026): dựng dữ liệu tĩnh `content/ctlanguage/han-viet/`.
 *
 *   npx tsx scripts/ctlanguage-han-viet.mts --unihan <thư mục Unihan đã giải nén>   # dựng lại chu.json + tu-ghep.json + bao-cao.json
 *   npx tsx scripts/ctlanguage-han-viet.mts --kiem                                  # chỉ KIỂM tệp đã dựng (không cần Unihan)
 *
 * Unihan tải trần từ https://www.unicode.org/Public/UCD/latest/ucd/Unihan.zip (Unicode License v3), giải nén vào một thư mục
 * RỖNG riêng; script CHỈ ĐỌC các tệp .txt trong đó (không chạy gì kèm theo). Nguồn + giấy phép: content/ctlanguage/han-viet/NGUON.md.
 *
 * Dữ liệu:
 *  • NHÓM CHỮ (chu.json) — khoá = dạng phồn thể. Một nhóm gom dạng Nhật (shinjitai, `kJapaneseOldVariant`) + dạng giản thể
 *    (`kSimplifiedVariant`): 経 · 经 · 經 = KINH. Giản thể có nhiều phồn thể (发 → 發 / 髮) thì nằm ở mọi nhóm tương ứng.
 *  • ÂM HÁN VIỆT, ưu tiên: sua-am.json (soạn tay) > thẻ chữ Hán Dekiru (soạn tay, hanTu*.ts + bảng chữ Hán của bài) >
 *    Unihan `kVietnamese` (trộn âm Nôm ⇒ sắp bằng tương ứng thanh điệu Phổ thông ↔ Hán Việt, `sapHanViet`).
 *  • TỪ GHÉP CHUNG (tu-ghep.json) — từ Nhật (JLPT + kho từ của repo) và từ Trung (HSK 3.0 + kho từ) có CÙNG chuỗi chữ sau quy
 *    đổi biến thể. Âm HV của từ chọn theo từng âm tiết pinyin (行: háng ⇒ HÀNG trong 銀行). ban-gia.json (soạn tay) gắn
 *    cờ "bạn giả" / "khác một phần" / "đã soát: giống" — từ KHÔNG có trong đó thì hiện "chưa soát nghĩa", không khẳng định giống.
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { hopThanh, khoaAmHV, khoaTra, laChuHan, sapHanViet } from '../src/services/ctlanguage/tuDienChuan.ts';
import { chuanAm, kiemKho } from '../src/services/ctlanguage/hanVietThuan.ts';

/** Chính tả âm HV (hoà/thuỷ, kỳ/lý) — một hàm chung với API tra (`hanVietThuan.chuanAm`). */

const GOC = process.cwd();
const RA = join(GOC, 'content/ctlanguage/han-viet');
const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const KIEM = process.argv.includes('--kiem');
const docJson = <T,>(p: string): T => JSON.parse(readFileSync(join(GOC, p), 'utf8')) as T;

// ─── Kiểu dữ liệu ra (cùng khuôn `src/services/ctlanguage/hanVietThuan.ts`) ───────────────────────────────────────────

interface NhomChu {
  k: string; ja?: string[]; zh?: string[]; hv: string[]; hvNguon: 'sua' | 'dekiru' | 'unihan' | 'quoc-tu';
  nghia?: string; en?: string; py?: string[]; on?: string[]; kun?: string[]; jlpt?: string; hsk?: string; net?: number;
  quocTu?: boolean; canSoat?: boolean; bg?: { loai: 'ban-gia' | 'mot-phan'; ja: string; zh: string; vi?: string };
}
interface TuGhep {
  ja: string; jaDoc?: string; jlpt?: string; zh: string; py?: string; hsk?: string; hv: string;
  nghiaJa?: string; nghiaZh?: string; dc?: 'ban-gia' | 'mot-phan' | 'giong'; gc?: string; tay?: boolean; hvChuaSoat?: boolean;
}
interface BanGia {
  ghiChu: string;
  tu: { ja: string; jaDoc?: string; zh: string; py?: string; hv: string; dc: 'ban-gia' | 'mot-phan' | 'giong'; nghiaJa: string; nghiaZh: string; gc?: string }[];
  chu: { c: string; loai: 'ban-gia' | 'mot-phan'; ja: string; zh: string; vi?: string }[];
}
interface SuaAm { ghiChu: string; chu: Record<string, string>; nghia: Record<string, string>; tu: Record<string, string> }

/** Chữ chưa chắc âm Hán Việt (tên riêng hiếm, chữ mới) — CỐ Ý để trống thay vì đoán. */
const CHU_CHUA_RO = new Set(['亘', '偲', '傻', '冴', '槙']);

// ─── Chế độ KIỂM ────────────────────────────────────────────────────────────────────────────────────────────────────

function kiem() {
  const chu = docJson<{ chu: NhomChu[] }>('content/ctlanguage/han-viet/chu.json').chu;
  const tu = docJson<{ tu: TuGhep[] }>('content/ctlanguage/han-viet/tu-ghep.json').tu;
  const loi: string[] = kiemKho({ phienBan: '', chu: chu as never, tu: tu as never });
  for (const n of chu) {
    // Chữ thường gặp (JLPT, HSK 1–6) phải có âm; HSK 7–9 chỉ báo độ phủ. Còn thiếu cố ý: CHU_CHUA_RO (chưa chắc âm ⇒ để trống).
    if (!n.quocTu && !n.hv.length && (n.jlpt || (n.hsk && n.hsk !== '7-9')) && !CHU_CHUA_RO.has(n.k)) loi.push(`nhóm ${n.k} (cấp ${n.jlpt ?? ''}${n.hsk ?? ''}) thiếu âm HV`);
  }
  const bg = docJson<BanGia>('content/ctlanguage/han-viet/ban-gia.json');
  for (const b of bg.tu) if (!tu.some((t) => t.ja === b.ja && t.zh === b.zh && t.dc === b.dc)) loi.push(`ban-gia.json: ${b.ja}/${b.zh} không có trong tu-ghep.json`);
  if (loi.length) { console.error(`✗ ${loi.length} lỗi:\n  ` + loi.slice(0, 40).join('\n  ')); process.exit(1); }
  const bc = baoCao(chu, tu);
  console.log(JSON.stringify(bc, null, 1));
  console.log(`✓ han-viet: ${chu.length} nhóm chữ, ${tu.length} từ ghép chung — khuôn sạch`);
}

/** Độ phủ âm HV theo cấp JLPT / HSK + số từ ghép. */
function baoCao(chu: NhomChu[], tu: TuGhep[]) {
  const theoCap = (lay: (n: NhomChu) => string | undefined, cap: string[]) => Object.fromEntries(cap.map((c) => {
    const ds = chu.filter((n) => lay(n) === c);
    const co = ds.filter((n) => n.hv.length || n.quocTu);
    return [c, { chu: ds.length, coHV: co.length, phanTram: ds.length ? Math.round((co.length / ds.length) * 1000) / 10 : 0, canSoat: ds.filter((n) => n.canSoat).length }];
  }));
  return {
    nhomChu: chu.length,
    nhomCoCaHai: chu.filter((n) => n.ja?.length && n.zh?.length).length,
    nguonHV: Object.fromEntries(['sua', 'dekiru', 'unihan', 'quoc-tu'].map((k) => [k, chu.filter((n) => n.hvNguon === k).length])),
    jlpt: theoCap((n) => n.jlpt, ['N5', 'N4', 'N3', 'N2', 'N1']),
    hsk: theoCap((n) => n.hsk, ['1', '2', '3', '4', '5', '6', '7-9']),
    tuGhep: tu.length,
    tuGhepTheoJlpt: Object.fromEntries(['N5', 'N4', 'N3', 'N2', 'N1'].map((c) => [c, tu.filter((t) => t.jlpt === c).length])),
    banGia: tu.filter((t) => t.dc === 'ban-gia').length,
    motPhan: tu.filter((t) => t.dc === 'mot-phan').length,
    daSoatGiong: tu.filter((t) => t.dc === 'giong').length,
    coNghiaJa: tu.filter((t) => t.nghiaJa).length,
    coNghiaZh: tu.filter((t) => t.nghiaZh).length,
  };
}

if (KIEM) { kiem(); process.exit(0); }

// ─── Unihan ─────────────────────────────────────────────────────────────────────────────────────────────────────────

const UH = arg('--unihan');
if (!UH || !existsSync(join(UH, 'Unihan_Readings.txt'))) {
  console.error('Thiếu --unihan <thư mục có Unihan_Readings.txt> (giải nén Unihan.zip vào thư mục rỗng). Chỉ kiểm: --kiem');
  process.exit(1);
}
type U = { hv?: string[]; py?: string; pyAll?: string[]; en?: string; jaDoc?: string[]; simp?: string[]; trad?: string[]; jaCu?: string[]; jaMoi?: string[]; net?: number };
const unihan = new Map<string, U>();
const cp = (u: string) => String.fromCodePoint(parseInt(u.slice(2), 16));
const cps = (v: string) => v.split(' ').map((x) => cp(x.split('<')[0]));
const PHIEN_BAN = (/Unicode Version ([\d.]+)/.exec(readFileSync(join(UH, 'Unihan_Readings.txt'), 'utf8').slice(0, 400)) ?? [])[1] ?? '?';
for (const ten of ['Unihan_Readings.txt', 'Unihan_Variants.txt', 'Unihan_IRGSources.txt']) {
  for (const dong of readFileSync(join(UH, ten), 'utf8').split('\n')) {
    if (!dong.startsWith('U+')) continue;
    const [u, k, v] = dong.split('\t');
    const ch = cp(u);
    let h = unihan.get(ch);
    const lay = () => { if (!h) { h = {}; unihan.set(ch, h); } return h; };
    switch (k) {
      case 'kVietnamese': lay().hv = v.split(' ').filter(Boolean).map((a) => a.normalize('NFC').toLowerCase()); break;
      case 'kMandarin': lay().py = v.split(' ')[0]; break;
      case 'kHanyuPinyin': lay().pyAll = [...new Set(v.split(' ').flatMap((x) => (x.split(':')[1] ?? '').split(',')).filter(Boolean))]; break;
      case 'kDefinition': lay().en = v; break;
      case 'kJapanese': lay().jaDoc = v.split(' ').filter(Boolean); break;
      case 'kSimplifiedVariant': lay().simp = cps(v); break;
      case 'kTraditionalVariant': lay().trad = cps(v); break;
      case 'kJapaneseOldVariant': lay().jaCu = cps(v); break;
      case 'kJapaneseNewVariant': lay().jaMoi = cps(v); break;
      case 'kTotalStrokes': lay().net = Number(v.split(' ')[0]); break;
      default: break;
    }
  }
}
console.log(`Unihan ${PHIEN_BAN}: ${unihan.size} chữ, ${[...unihan.values()].filter((x) => x.hv).length} có kVietnamese`);

// ─── Nguồn chữ + từ trong repo (CHỈ ĐỌC) ────────────────────────────────────────────────────────────────────────────

const laHan = (c: string) => laChuHan(c) && c !== '々' && c !== '〇';
const toanHan = (w: string) => [...w].length >= 2 && [...w].length <= 4 && [...w].every(laHan);
const boFuri = (t: string) => t.replace(/\{([^|}]+)\|[^}]+\}/g, '$1');
const docFuri = (t: string) => t.replace(/\{[^|}]+\|([^}]+)\}/g, '$1');

// JA: cấp JLPT của chữ
const jlptKanji = docJson<{ kanji: Record<string, string> }>('content/ctlanguage/chuan/ja/jlpt-kanji.json').kanji;
const capJaChu = new Map<string, string>();
for (const cap of ['N1', 'N2', 'N3', 'N4', 'N5']) for (const c of jlptKanji[cap] ?? '') capJaChu.set(c, cap);

// JA: thẻ chữ Hán Dekiru (soạn tay) + bảng chữ Hán từng bài + chỉ mục từ
const DK = 'frontend/src/app/language/[code]/dekiru/bai';
type HanTu = { hv: string; nghia: string; on: string[]; kun: string[] };
const hanTu: Record<string, HanTu> = {
  ...((await import(join(GOC, DK, 'hanTuTiep.ts'))) as { HAN_TU_TIEP: Record<string, HanTu> }).HAN_TU_TIEP,
  ...((await import(join(GOC, DK, 'hanTu.ts'))) as { HAN_TU: Record<string, HanTu> }).HAN_TU,
};
const kanjiIndex = ((await import(join(GOC, DK, 'kanjiIndex.ts'))) as {
  KANJI_INDEX: { tu: Record<string, { w: string; ro: string; vi: string; n: number }[]>; bang: Record<string, { hv?: string; on?: string; kun?: string; nghia?: string }> };
}).KANJI_INDEX;

/** "SỨ, SỬ" · "CHIẾM / CHIÊM" · "TI (TƯ)" · "(KHUNG — 国字)" ⇒ danh sách âm thường; quốc tự ⇒ null. */
function amDekiru(hv: string | undefined): string[] | null | undefined {
  if (!hv) return undefined;
  if (/国字|quốc tự/i.test(hv)) return null;
  // Chỉ nhận chữ IN HOA (âm); chữ thường trong ngoặc là nghĩa ("NHAN (mặt)", "MẠO (mũ)").
  const ds = hv.replace(/[()]/g, ',').split(/[,/、・;]|\s+-\s+|\s{2,}/).map((x) => x.trim().normalize('NFC'))
    .filter((x) => x && !/\s/.test(x) && /^[a-zà-ỹđ]+$/i.test(x) && x === x.toUpperCase()).map((x) => x.toLowerCase());
  return ds.length ? [...new Set(ds)] : undefined;
}

type TuNguon = { w: string; doc?: string; cap?: string; nghia?: string; hv?: string };
const tuJa = new Map<string, TuNguon>();
const themJa = (t: TuNguon) => {
  if (!toanHan(t.w)) return;
  const co = tuJa.get(t.w);
  if (!co) { tuJa.set(t.w, { ...t }); return; }
  co.doc ??= t.doc; co.cap ??= t.cap; co.nghia ??= t.nghia; co.hv ??= t.hv;
};
for (const t of docJson<{ tu: { w: string; r: string; cap: string; alt?: string[] }[] }>('content/ctlanguage/chuan/ja/jlpt-tu.json').tu) {
  themJa({ w: t.w, doc: t.r, cap: t.cap });
  for (const a of t.alt ?? []) themJa({ w: a, doc: t.r, cap: t.cap });
}
const docThuMuc = (p: string) => { try { return readdirSync(join(GOC, p)).filter((f) => f.endsWith('.json') && !f.startsWith('_')).sort(); } catch { return []; } };
const nghiaGon = (s: string) => s.replace(/\s+/g, ' ').trim().slice(0, 160);
for (const dir of ['content/ctlanguage/so-chuyen-nganh/ja', 'content/ctlanguage/chu-de-tu/ja']) {
  for (const f of docThuMuc(dir)) {
    for (const t of docJson<{ tu: { chu: string; doc?: string; nghia?: string; cap?: string; hanViet?: string }[] }>(`${dir}/${f}`).tu ?? []) {
      themJa({ w: t.chu, doc: t.doc, cap: /^N[1-5]$/.test(t.cap ?? '') ? t.cap : undefined, nghia: t.nghia ? nghiaGon(t.nghia) : undefined, hv: t.hanViet });
    }
  }
}
// Dekiru: nghĩa soạn tay, đọc lấy từ furigana. Bỏ cụm có ～, câu, ngoặc.
for (const ds of Object.values(kanjiIndex.tu)) {
  for (const t of ds) {
    if (/[（(〜～。、？]/.test(t.w)) continue;
    themJa({ w: boFuri(t.w), doc: docFuri(t.w), nghia: nghiaGon(t.vi.replace(/\{([^|}]+)\|[^}]+\}/g, '$1')) });
  }
}
for (const h of Object.values(hanTu)) {
  for (const t of (h as unknown as { tu?: { w: string; vi: string }[] }).tu ?? []) {
    if (/[（(〜～。、？]/.test(t.w)) continue;
    themJa({ w: boFuri(t.w), doc: docFuri(t.w), nghia: nghiaGon(t.vi.replace(/\{([^|}]+)\|[^}]+\}/g, '$1')) });
  }
}

// ZH: cấp HSK của chữ + từ
const hskChu = docJson<{ chu: Record<string, string> }>('content/ctlanguage/chuan/zh/hsk30-chu.json').chu;
const capZhChu = new Map<string, string>();
for (const cap of ['7-9', '6', '5', '4', '3', '2', '1']) for (const c of hskChu[cap] ?? '') capZhChu.set(c, cap);
const tuZh = new Map<string, TuNguon>();
const themZh = (t: TuNguon) => {
  if (!toanHan(t.w)) return;
  const co = tuZh.get(t.w);
  if (!co) { tuZh.set(t.w, { ...t }); return; }
  co.doc ??= t.doc; co.cap ??= t.cap; co.nghia ??= t.nghia;
};
for (const t of docJson<{ tu: { w: string; py?: string; cap: string }[] }>('content/ctlanguage/chuan/zh/hsk30-tu.json').tu) themZh({ w: t.w, doc: t.py, cap: t.cap });
for (const dir of ['content/ctlanguage/so-chuyen-nganh/zh', 'content/ctlanguage/chu-de-tu/zh', 'content/ctlanguage/tu-vung/zh']) {
  for (const f of docThuMuc(dir)) {
    for (const t of docJson<{ tu: { chu: string; doc?: string; nghia?: string; cap?: string }[] }>(`${dir}/${f}`).tu ?? []) {
      const cap = /^HSK(\d)$/.exec(t.cap ?? '')?.[1];
      themZh({ w: t.chu, doc: t.doc, cap, nghia: t.nghia ? nghiaGon(t.nghia) : undefined });
    }
  }
}

// Chữ dùng ở mỗi bên = chữ trong danh sách cấp + chữ trong từ.
const chuJa = new Set<string>([...capJaChu.keys(), ...Object.keys(hanTu), ...Object.keys(kanjiIndex.bang)].filter(laHan));
for (const w of tuJa.keys()) for (const c of w) chuJa.add(c);
const chuZh = new Set<string>([...capZhChu.keys()].filter(laHan));
for (const w of tuZh.keys()) for (const c of w) chuZh.add(c);

// ─── Soạn tay: sửa âm + bạn giả ────────────────────────────────────────────────────────────────────────────────────

const suaAm = docJson<SuaAm>('content/ctlanguage/han-viet/sua-am.json');
const banGia = docJson<BanGia>('content/ctlanguage/han-viet/ban-gia.json');

// ─── Nhóm chữ ──────────────────────────────────────────────────────────────────────────────────────────────────────

/** Chữ "tương thích" (U+F900–FAFF, U+2F800–2FA1F): Unihan ghi 社 → 社 (U+FA4C) là dạng cũ — chỉ là bản sao mã hoá, bỏ. */
const laTuongThich = (c: string) => { const x = c.codePointAt(0)!; return (x >= 0xf900 && x <= 0xfaff) || (x >= 0x2f800 && x <= 0x2fa1f); };
/** Dạng phồn thể của chữ Nhật: 経 → 經; không có biến thể cũ ⇒ chính nó. */
const phonJa = (c: string) => { const t = (unihan.get(c)?.jaCu ?? []).filter((x) => !laTuongThich(x)); return t.length ? t : [c]; };
/** Dạng phồn thể của chữ giản thể: 发 → 發, 髮. Unihan hay ghi cả CHÍNH NÓ (两 → 两 兩; 会 → 会 會): chỉ giữ chính nó
 *  khi tiếng Nhật dùng nó làm chữ gốc với nghĩa riêng (机 "cái bàn" ≠ 機 "máy"; 干 "phơi khô" ≠ 幹/乾). */
const phonZh = (c: string) => {
  const t = unihan.get(c)?.trad?.filter((x) => !laTuongThich(x));
  if (!t?.length) return [c];
  if (t.length < 2 || !t.includes(c)) return t;
  const dungRieng = chuJa.has(c) && phonJa(c).includes(c);
  return dungRieng ? t : t.filter((x) => x !== c);
};
/** Dạng giản thể của một chữ phồn thể (kèm chính nó nếu Unihan không ghi). */
const gianCua = (t: string) => unihan.get(t)?.simp ?? [t];

const nhom = new Map<string, { k: string; ja: Set<string>; zh: Set<string> }>();
const layNhom = (k: string) => { let n = nhom.get(k); if (!n) { n = { k, ja: new Set(), zh: new Set() }; nhom.set(k, n); } return n; };
for (const c of chuJa) for (const t of phonJa(c)) layNhom(t).ja.add(c);
for (const c of chuZh) for (const t of phonZh(c)) layNhom(t).zh.add(c);

/** Mọi pinyin có thể của nhóm (để chấm thanh điệu). */
const pyNhom = (n: { k: string; zh: Set<string> }) =>
  [...new Set([n.k, ...n.zh].flatMap((c) => [unihan.get(c)?.py, ...(unihan.get(c)?.pyAll ?? [])]).filter(Boolean) as string[])];

const CAP_JA = ['N5', 'N4', 'N3', 'N2', 'N1'];
const CAP_ZH = ['1', '2', '3', '4', '5', '6', '7-9'];
const minCap = (ds: (string | undefined)[], thuTu: string[]) => ds.filter(Boolean).sort((a, b) => thuTu.indexOf(a!) - thuTu.indexOf(b!))[0];
const tachAm = (s: string) => s.split(/[,\s]+/).map((x) => x.trim().normalize('NFC').toLowerCase()).filter(Boolean);
const chuBg = new Map(banGia.chu.map((b) => [b.c, b]));

const ketQuaNhom: NhomChu[] = [];
for (const n of nhom.values()) {
  const ja = [...n.ja]; const zh = [...n.zh];
  const ho = [n.k, ...ja, ...zh];
  const py = pyNhom(n);
  // Ứng viên Unihan: phồn thể trước, rồi các dạng khác (艺 có "ớt" — âm Nôm — nên đứng sau 藝 "nghệ").
  const uh = [...new Set(ho.flatMap((c) => unihan.get(c)?.hv ?? []))];
  const sapUh = uh.length ? sapHanViet([], uh, py) : [];
  const dk = ja.map((c) => amDekiru(hanTu[c]?.hv) ?? amDekiru(kanjiIndex.bang[c]?.hv));
  const quocTu = ja.some((c) => amDekiru(hanTu[c]?.hv) === null || amDekiru(kanjiIndex.bang[c]?.hv) === null) && !uh.length;
  const dkAm = dk.find((x) => Array.isArray(x) && x.length) as string[] | undefined;
  // Khoá soạn tay áp cho nhóm: chính khoá + dạng Nhật + dạng giản thể CHỈ thuộc riêng nhóm này (机 ∈ 机/機 ⇒ âm "kỷ" của
  // 机 không được dán sang nhóm 機).
  const hoRieng = [n.k, ...ja, ...zh.filter((c) => phonZh(c).length === 1)];
  const sua = hoRieng.map((c) => suaAm.chu[c]).find(Boolean);
  let hv: string[]; let hvNguon: NhomChu['hvNguon'];
  if (sua === '-') { hv = []; hvNguon = 'quoc-tu'; }
  else if (sua === '?') { hv = []; hvNguon = 'unihan'; } // Unihan chỉ có âm Nôm (垮 "khoai") hoặc các nguồn không khớp ⇒ để trống
  else if (sua) { hv = tachAm(sua); hvNguon = 'sua'; }
  else if (dkAm) { hv = dkAm; hvNguon = 'dekiru'; }
  else if (quocTu) { hv = []; hvNguon = 'quoc-tu'; }
  else { hv = sapUh; hvNguon = 'unihan'; }
  // KHÔNG tự ghép âm phụ của Unihan vào âm soạn tay: Unihan trộn âm Nôm (説 "nói", 角 "góc", 強 "càng") — chữ nhiều âm
  // (行 HÀNH/HÀNG, 楽 NHẠC/LẠC) khai đủ trong sua-am.json.
  // Âm cần soát: chỉ có Unihan, và (không âm nào hợp thanh, hoặc chỉ một âm — hay là âm Nôm như 強 "càng").
  const canSoat = hvNguon === 'unihan' && (!hv.length || !hv.some((a) => py.some((p) => hopThanh(a, p))) || uh.length === 1);
  const jaChinh = ja.find((c) => hanTu[c]) ?? ja[0];
  const nghia = hoRieng.map((c) => suaAm.nghia[c]).find(Boolean) ?? (jaChinh ? hanTu[jaChinh]?.nghia ?? kanjiIndex.bang[jaChinh]?.nghia : undefined);
  const on = jaChinh ? ((hanTu[jaChinh]?.on?.length ? hanTu[jaChinh].on : undefined) ?? (unihan.get(jaChinh)?.jaDoc ?? unihan.get(n.k)?.jaDoc ?? []).filter((x) => /^[\u30a0-\u30ff]+$/.test(x)).slice(0, 4)) : undefined;
  const kun = jaChinh ? ((hanTu[jaChinh]?.kun?.length ? hanTu[jaChinh].kun : undefined) ?? (unihan.get(jaChinh)?.jaDoc ?? unihan.get(n.k)?.jaDoc ?? []).filter((x) => /^[\u3040-\u309f]+$/.test(x)).slice(0, 4)) : undefined;
  const zhChinh = zh[0];
  const pyHien = zhChinh ? [...new Set([unihan.get(zhChinh)?.py, unihan.get(n.k)?.py].filter(Boolean) as string[])] : undefined;
  const bgc = [n.k, ...ja].map((c) => chuBg.get(c)).find(Boolean);
  hv = [...new Map(hv.map((a) => [khoaAmHV(chuanAm(a)), chuanAm(a)])).values()];
  const muc: NhomChu = {
    k: n.k,
    ...(ja.length ? { ja } : {}),
    ...(zh.length ? { zh } : {}),
    hv: hv.slice(0, 5),
    hvNguon,
    ...(nghia ? { nghia: nghiaGon(nghia) } : {}),
    ...((unihan.get(n.k)?.en ?? unihan.get(ja[0] ?? zh[0])?.en) ? { en: (unihan.get(n.k)?.en ?? unihan.get(ja[0] ?? zh[0])?.en)!.slice(0, 140) } : {}),
    ...(pyHien?.length ? { py: pyHien } : {}),
    ...(on?.length ? { on } : {}),
    ...(kun?.length ? { kun } : {}),
    ...(minCap(ja.map((c) => capJaChu.get(c)), CAP_JA) ? { jlpt: minCap(ja.map((c) => capJaChu.get(c)), CAP_JA) } : {}),
    ...(minCap(zh.map((c) => capZhChu.get(c)), CAP_ZH) ? { hsk: minCap(zh.map((c) => capZhChu.get(c)), CAP_ZH) } : {}),
    ...(unihan.get(ja[0] ?? zh[0] ?? n.k)?.net ? { net: unihan.get(ja[0] ?? zh[0] ?? n.k)!.net } : {}),
    ...(quocTu || hvNguon === 'quoc-tu' ? { quocTu: true } : {}),
    ...(canSoat ? { canSoat: true } : {}),
    ...(bgc ? { bg: { loai: bgc.loai, ja: bgc.ja, zh: bgc.zh, ...(bgc.vi ? { vi: bgc.vi } : {}) } } : {}),
  };
  ketQuaNhom.push(muc);
}
// Chỉ giữ nhóm có cấp (JLPT/HSK) hoặc thuộc một từ ghép — loại chữ hiếm chỉ có trong một từ lạ.
const theoChu = new Map<string, NhomChu[]>();
for (const n of ketQuaNhom) for (const c of new Set([n.k, ...(n.ja ?? []), ...(n.zh ?? [])])) theoChu.set(c, [...(theoChu.get(c) ?? []), n]);

// ─── Chọn âm HV theo âm tiết pinyin ────────────────────────────────────────────────────────────────────────────────

const NGUYEN_AM = 'aeiouüvāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ';
const RE_AM_TIET = new RegExp(`(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?[${NGUYEN_AM}]+(?:ng(?![${NGUYEN_AM}])|n(?![${NGUYEN_AM}])|r(?![${NGUYEN_AM}]))?`, 'gi');
/** "jīng jì" / "jīngjì" ⇒ ["jīng","jì"]; không khớp số chữ ⇒ []. */
export function tachPinyin(py: string | undefined, soChu: number): string[] {
  if (!py) return [];
  const thuong = py.normalize('NFC').toLowerCase().replace(/[’'·\-]/g, ' ').trim();
  const cach = thuong.split(/\s+/).filter(Boolean);
  if (cach.length === soChu) return cach;
  const m = thuong.replace(/\s+/g, '').match(RE_AM_TIET) ?? [];
  return m.length === soChu ? m : [];
}
const DAU_PHU: Record<string, string[]> = {
  b: ['b', 'ph'], p: ['ph', 'b', 'bh'], m: ['m', 'v'], f: ['ph', 'v'], d: ['đ', 'đ'], t: ['th', 'đ'], n: ['n', 'nh'], l: ['l'],
  g: ['c', 'k', 'qu', 'gi', 'ng'], k: ['kh', 'kh', 'kh'], h: ['h', 'kh', 'ho'], j: ['c', 'k', 'gi', 'kh', 't', 'tr', 'ch'],
  q: ['kh', 'th', 't', 'c', 'k', 'ch', 'tr'], x: ['h', 't', 'th', 'kh', 's'], zh: ['ch', 'tr', 'đ'], ch: ['x', 'tr', 'th', 's', 'ch'],
  sh: ['th', 's', 'x', 'ch', 'tr'], r: ['nh', 'nh'], z: ['t', 'tr', 'ch'], c: ['th', 't', 's', 'x'], s: ['t', 's', 'tr'],
  y: ['d', 'nh', 'ngh', 'ng', 'v', 'h', 'ư', 'a', 'â', 'y', 'u', 'ô', 'o', 'i', 'e', 'ê'], w: ['v', 'ng', 'o', 'u', 'ô', 'h', 'qu', 'a'],
};
const dauViet = (am: string) => /^(ngh|ng|nh|ph|th|tr|ch|kh|gi|qu|đ|[a-zđ]?)/.exec(khoaTra(am).replace(/^d/, khoaTra(am).startsWith('d') && am.normalize('NFC').startsWith('đ') ? 'đ' : 'd'))?.[1] ?? '';
const dauPy = (py: string) => /^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?/.exec(khoaTra(py))?.[1] ?? '';
function diemAm(am: string, py: string, hang: number): number {
  let d = hopThanh(am, py) ? 3 : 0;
  const dv = am.normalize('NFC').toLowerCase().startsWith('đ') ? 'đ' : dauViet(am);
  const dp = dauPy(py);
  if (dp && (DAU_PHU[dp] ?? []).some((x) => dv === x || (x.length === 1 && dv === '' && khoaTra(am).startsWith(x)))) d += 1;
  if (!dp && /^[aeiouyư]/.test(khoaTra(am))) d += 0.5;
  const kp = khoaTra(py); const kv = khoaTra(am);
  if (/ng$/.test(kp)) d += /(ng|nh)$/.test(kv) ? 1 : 0;
  else if (/n$/.test(kp)) d += /(n|m)$/.test(kv) ? 1 : 0;
  else d += /(ng|nh|n|m)$/.test(kv) ? -1 : 0.5;
  if (/ang$/.test(kp) && /(ang|uong)$/.test(kv)) d += 0.5;
  if (/ing$/.test(kp) && /(inh|anh)$/.test(kv)) d += 0.5;
  if (/ong$/.test(kp) && /(ong|ung)$/.test(kv)) d += 0.5;
  return d + (hang === 0 ? 0.6 : hang === 1 ? 0.3 : 0);
}
/** Âm HV của MỘT chữ trong một từ: chấm theo âm tiết pinyin tương ứng; không pinyin ⇒ âm chính. */
function amTrongTu(c: string, py: string | undefined, zhC?: string): string | undefined {
  const ds = theoChu.get(c) ?? [];
  // Chữ thuộc nhiều nhóm (机 ∈ 機 / 机): ưu tiên nhóm có dạng ZH đúng chữ ZH ở cùng vị trí.
  const n = (zhC ? ds.find((x) => x.zh?.includes(zhC) && x.ja?.includes(c)) : undefined) ?? ds.find((x) => x.ja?.includes(c)) ?? ds[0];
  if (!n?.hv.length) return undefined;
  if (!py || n.hvNguon === 'sua' && n.hv.length === 1) return n.hv[0];
  return n.hv.map((a, i) => ({ a, d: diemAm(a, py, i) })).sort((x, y) => y.d - x.d)[0].a;
}

// ─── Từ ghép chung ─────────────────────────────────────────────────────────────────────────────────────────────────

/** Dạng giản thể ứng với một chữ Nhật (経 → 经; 機 → 机; 学 → 学). */
const zhCua = (c: string) => {
  const z = [...new Set(phonJa(c).flatMap((t) => [...gianCua(t), t]))].filter((x) => chuZh.has(x));
  return z.length ? z : chuZh.has(c) ? [c] : [];
};
function bienTheZh(w: string): string[] {
  let ds = [''];
  for (const c of w) {
    const z = zhCua(c);
    if (!z.length) return [];
    ds = ds.flatMap((p) => z.map((x) => p + x)).slice(0, 64);
  }
  return ds;
}
const bgTu = new Map(banGia.tu.map((b) => [`${b.ja}|${b.zh}`, b]));
const tuGhep: TuGhep[] = [];
const daCo = new Set<string>();
for (const [w, j] of tuJa) {
  for (const z of bienTheZh(w)) {
    const zt = tuZh.get(z);
    if (!zt) continue;
    const khoa = `${w}|${z}`;
    if (daCo.has(khoa)) continue;
    daCo.add(khoa);
    const b0 = bgTu.get(khoa);
    const am = tachPinyin(b0?.py ?? zt.doc, [...z].length);
    const zc = [...z];
    const hvTung = [...w].map((c, i) => amTrongTu(c, am[i], zc[i]));
    const tay = suaAm.tu[w] ?? suaAm.tu[z] ?? bgTu.get(khoa)?.hv ?? (j.hv && j.hv.split(/\s+/).length === [...w].length ? j.hv : undefined);
    if (!tay && hvTung.some((x) => !x)) continue;
    const b = bgTu.get(khoa);
    const chuaSoat = !tay && [...w].some((c) => (theoChu.get(c) ?? []).some((x) => x.canSoat && x.ja?.includes(c)));
    tuGhep.push({
      ja: w, ...((b0?.jaDoc ?? j.doc) ? { jaDoc: b0?.jaDoc ?? j.doc } : {}), ...(j.cap ? { jlpt: j.cap } : {}),
      // Pinyin/kana soạn tay (ban-gia.json) thắng danh sách chuẩn: HSK OCR ghi 便宜 là "biàn yi" (đúng phải piányi khi = "rẻ").
      zh: z, ...((b0?.py ?? zt.doc) ? { py: (b0?.py ?? zt.doc)!.normalize('NFC').toLowerCase() } : {}), ...(zt.cap ? { hsk: zt.cap } : {}),
      hv: (tay ?? hvTung.join(' ')).split(/\s+/).map(chuanAm).join(' ').toUpperCase(),
      ...(b?.nghiaJa ?? j.nghia ? { nghiaJa: b?.nghiaJa ?? j.nghia } : {}),
      ...(b?.nghiaZh ?? zt.nghia ? { nghiaZh: b?.nghiaZh ?? zt.nghia } : {}),
      ...(b ? { dc: b.dc, ...(b.gc ? { gc: b.gc } : {}) } : {}),
      ...(tay ? { tay: true } : {}),
      ...(chuaSoat ? { hvChuaSoat: true } : {}),
    });
  }
}
// Bạn giả soạn tay mà danh sách chuẩn không có (vd. 手紙 không thuộc HSK) — vẫn đưa vào, đánh dấu soạn tay.
for (const b of banGia.tu) {
  if (daCo.has(`${b.ja}|${b.zh}`)) continue;
  const j = tuJa.get(b.ja); const zt = tuZh.get(b.zh);
  tuGhep.push({
    ja: b.ja, jaDoc: b.jaDoc ?? j?.doc, ...(j?.cap ? { jlpt: j.cap } : {}), zh: b.zh, py: b.py ?? zt?.doc, ...(zt?.cap ? { hsk: zt.cap } : {}),
    hv: b.hv.split(/\s+/).map(chuanAm).join(' ').toUpperCase(), nghiaJa: b.nghiaJa, nghiaZh: b.nghiaZh, dc: b.dc, ...(b.gc ? { gc: b.gc } : {}), tay: true,
  });
}
const hangCap = (t: TuGhep) => Math.min(t.jlpt ? CAP_JA.indexOf(t.jlpt) : 9, t.hsk ? CAP_ZH.indexOf(t.hsk) : 9);
tuGhep.sort((a, b) => hangCap(a) - hangCap(b) || a.ja.localeCompare(b.ja));

// Giữ nhóm có cấp hoặc có mặt trong từ ghép.
const chuTrongTu = new Set(tuGhep.flatMap((t) => [...t.ja, ...t.zh]));
const nhomRa = ketQuaNhom.filter((n) => n.jlpt || n.hsk || [n.k, ...(n.ja ?? []), ...(n.zh ?? [])].some((c) => chuTrongTu.has(c)) || n.hvNguon === 'dekiru' || n.hvNguon === 'sua');
const hangNhom = (n: NhomChu) => Math.min(n.jlpt ? CAP_JA.indexOf(n.jlpt) : 9, n.hsk ? CAP_ZH.indexOf(n.hsk) : 9);
nhomRa.sort((a, b) => hangNhom(a) - hangNhom(b) || a.k.localeCompare(b.k));

const phienBan = new Date().toISOString().slice(0, 10);
writeFileSync(join(RA, 'chu.json'), `${JSON.stringify({ phienBan, nguon: `Unihan ${PHIEN_BAN} (Unicode License v3) + soạn tay — xem NGUON.md`, chu: nhomRa })}\n`);
writeFileSync(join(RA, 'tu-ghep.json'), `${JSON.stringify({ phienBan, nguon: 'JLPT (Waller, CC BY) · HSK 3.0 (MIT/CC BY-SA) · kho từ CT Language · soạn tay — xem NGUON.md', tu: tuGhep })}\n`);
const bc = { phienBan, unihan: PHIEN_BAN, ...baoCao(nhomRa, tuGhep), tuJa: tuJa.size, tuZh: tuZh.size,
  canSoatMau: nhomRa.filter((n) => n.canSoat && (n.jlpt || n.hsk)).slice(0, 400).map((n) => `${n.k}${n.ja?.[0] && n.ja[0] !== n.k ? `/${n.ja[0]}` : ''}${n.zh?.[0] && n.zh[0] !== n.k ? `/${n.zh[0]}` : ''}:${n.hv.join(',')}:${(n.py ?? []).join(',')}`) };
writeFileSync(join(RA, 'bao-cao.json'), `${JSON.stringify(bc, null, 1)}\n`);
console.log(JSON.stringify({ ...bc, canSoatMau: `${bc.canSoatMau.length} mục (xem bao-cao.json)` }, null, 1));
