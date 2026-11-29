/**
 * ĐO % PHỦ THẬT của kho từ CT Language so với danh sách chuẩn công khai (giấy phép mở) ở `content/ctlanguage/chuan/`
 * (nguồn + giấy phép: `content/ctlanguage/chuan/NGUON.md`). Chỉ ĐỌC, không sửa nội dung học.
 *
 * Kho được đo (đúng nguồn của lượt đếm 29/11/2026):
 *   EN  content/ctlanguage/chu-de-tu/en + tu-vung/en                 ↔ NGSL 1.2 (1k/2k/3k) + NAWL 1.2
 *   JA  content/ctlanguage/chu-de-tu/ja + sách Dekiru on-the.json     ↔ JLPT N5–N1 (danh sách cộng đồng, gốc tanos)
 *       bảng kanji Dekiru chu-han.json + kanji trong mọi từ            ↔ kanji JLPT (kanji-data)
 *   ZH  content/ctlanguage/chu-de-tu/zh + tu-vung/zh                  ↔ HSK 3.0 GF0025-2021 (từ + chữ, cấp 1–6, 7–9)
 *
 * Khớp CHẶT = đúng mặt chữ (hoặc một biến thể chuẩn ghi). Khớp LỎNG (JA) = thêm khớp theo cách đọc khi một bên chỉ
 * viết kana, hoặc cùng cách đọc + chung ít nhất một kanji. % trong bảng là khớp chặt; cột "+lỏng" là thêm phần lỏng.
 * Lệch cấp: mục kho có cấp cách cấp chuẩn ≥ 2 bậc (EN: NGSL không có CEFR ⇒ quy đổi ƯỚC 1k≈A2, 2k≈B1, 3k≈B2, NAWL≈C1).
 *
 *   npx tsx scripts/ctlanguage-do-phu.mts            # in bảng + ghi content/ctlanguage/chuan/bao-cao-phu.json
 *   npx tsx scripts/ctlanguage-do-phu.mts --khong-ghi
 *   npx tsx scripts/ctlanguage-do-phu.mts --ca-sach     # kho chính gồm cả sách học (mặc định: sách chỉ ở bảng phụ)
 */
import fs from 'node:fs';
import path from 'node:path';

const GOC = process.cwd();
const CT = path.join(GOC, 'content', 'ctlanguage');
const CHUAN = path.join(CT, 'chuan');
const khongGhi = process.argv.includes('--khong-ghi');
const caSachChinh = process.argv.includes('--ca-sach');

type Muc = { chu: string; doc?: string; cap?: string; capUoc?: boolean; nguon: string; ansJp?: string[] };
type Dong = { cap: string; chuan: number; co: number; coLong: number; pct: number; pctLong: number };

const docJson = <T,>(p: string): T => JSON.parse(fs.readFileSync(p, 'utf8')) as T;
const tepTrong = (d: string) => (fs.existsSync(d) ? fs.readdirSync(d).filter((f) => f.endsWith('.json')).sort().map((f) => path.join(d, f)) : []);
const pct = (a: number, b: number) => (b ? Math.round((1000 * a) / b) / 10 : 0);

/** Sách học kèm (chỉ tính khi --ca-sach): khoá từ của khối `tu` trong on-the.json. */
const SACH: Record<string, string[]> = { en: ['ielts', 'ielts-tap2', 'ielts-tap3', 'ielts-tap4', 'ielts-tap5', 'en-giao-tiep'], ja: ['jp'], zh: ['ch'] };
function khoSach(nn: string): Muc[] {
  const out: Muc[] = [];
  for (const k of SACH[nn] ?? []) {
    const p = path.join(GOC, 'frontend', 'public', 'sach-hoc', k, 'on-the.json');
    if (!fs.existsSync(p)) continue;
    for (const t of docJson<{ the: Array<{ loai: string; n: number; jp: string; kana?: string; ansJp?: string[] }> }>(p).the) {
      if (t.loai !== 'tu') continue;
      out.push({ chu: boFurigana(t.jp), doc: t.kana || undefined, nguon: `sach-hoc/${k}/B${t.n}`, ansJp: nn === 'en' ? undefined : t.ansJp });
    }
  }
  return out;
}
let CA_SACH = false;
function khoTu(nn: string): Muc[] {
  const out: Muc[] = CA_SACH ? khoSach(nn) : [];
  for (const thuMuc of ['chu-de-tu', 'tu-vung']) {
    for (const f of tepTrong(path.join(CT, thuMuc, nn))) {
      const d = docJson<{ tu?: Array<Record<string, unknown>> }>(f);
      for (const t of d.tu ?? []) {
        out.push({ chu: String(t.chu ?? ''), doc: t.doc as string | undefined, cap: t.cap as string | undefined, capUoc: Boolean(t.capUoc), nguon: `${thuMuc}/${nn}/${path.basename(f)}` });
      }
    }
  }
  return out;
}

const CO_KANJI = /[㐀-鿿豈-﫿]/;
const laKana = (s: string) => s.length > 0 && !CO_KANJI.test(s) && /^[぀-ヿ・ー～〜]+$/.test(s);
const boFurigana = (s: string) => s.replace(/\{([^|}]*)\|[^}]*\}/g, '$1');
const boVienJa = (s: string) => s.replace(/[～〜~]/g, '').replace(/[。、！？!?\s]/g, '').trim();
/**
 * Các mặt chữ JA của một chuỗi: tách 「A［B］」 (Dekiru ghi thể ます + thể từ điển trong ［］) và 「A／B」, bỏ số nhóm
 * động từ ở cuối, bỏ （…） và giữ （…） (vd "（お）名前" ⇒ 名前, お名前), bỏ ～, thêm "Xする" cho "Xします".
 */
function matJa(s: string): string[] {
  const goc = boFurigana(s).replace(/[0-9０-９]+$/, '');
  const phan = new Set<string>();
  const ngoac = goc.match(/［([^］]*)］/g) ?? [];
  phan.add(goc.replace(/［[^］]*］/g, ''));
  for (const x of ngoac) phan.add(x.slice(1, -1));
  const kq = new Set<string>();
  for (const p of phan) {
    for (const q of p.split(/[／/]/)) {
      const coNgoac = q.replace(/（[^）]*）|\([^)]*\)/g, '');
      const giuNgoac = q.replace(/[（）()]/g, '');
      for (const x of [q, coNgoac, giuNgoac]) {
        const y = boVienJa(x.replace(/[0-9０-９]+$/, ''));
        if (!y) continue;
        kq.add(y);
        if (y.endsWith('します') && y.length > 3) kq.add(y.slice(0, -3) + 'する');
      }
    }
  }
  return [...kq];
}

// ---------------------------------------------------------------- EN
function doEn() {
  const ngsl = docJson<{ tu: Array<{ w: string; cap: string; forms?: string[]; rank: number }> }>(path.join(CHUAN, 'en', 'ngsl.json')).tu;
  const nawl = docJson<{ tu: Array<{ w: string; cap: string; forms?: string[]; rank: number }> }>(path.join(CHUAN, 'en', 'nawl.json')).tu;
  const kho = khoTu('en');
  // khoá: viết thường, bỏ "to " đầu động từ, tách "a / b", bỏ dấu câu cuối
  const khoa = new Map<string, Muc[]>();
  const them = (k: string, m: Muc) => { k = k.trim(); if (!k) return; const a = khoa.get(k) ?? []; a.push(m); khoa.set(k, a); };
  for (const m of kho) {
    const s = m.chu.toLowerCase().replace(/[!?.…]+$/g, '').trim();
    for (const phan of s.split(/\s+\/\s+/)) {
      them(phan, m);
      if (phan.startsWith('to ')) them(phan.slice(3), m);
      if (phan.startsWith('be ')) them(phan.slice(3), m);
    }
  }
  const CEFR = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const uocCefr: Record<string, number> = { '1k': 1, '2k': 2, '3k': 3, NAWL: 4 };
  const ketQua: Record<string, Dong> = {};
  const thieu: Record<string, Array<{ w: string; rank: number }>> = {};
  const lech: Array<Record<string, unknown>> = [];
  for (const [ten, ds] of [['NGSL', ngsl], ['NAWL', nawl]] as const) {
    for (const e of ds) {
      const cap = ten === 'NAWL' ? 'NAWL' : `NGSL ${e.cap}`;
      const r = (ketQua[cap] ??= { cap, chuan: 0, co: 0, coLong: 0, pct: 0, pctLong: 0 });
      r.chuan++;
      const trung = [e.w, ...(e.forms ?? [])].flatMap((k) => khoa.get(k) ?? []);
      if (trung.length) {
        r.co++; r.coLong++;
        const thap = trung.filter((m) => m.cap && CEFR.includes(m.cap)).sort((a, b) => CEFR.indexOf(a.cap!) - CEFR.indexOf(b.cap!))[0];
        if (thap && Math.abs(CEFR.indexOf(thap.cap!) - uocCefr[e.cap]) >= 2) {
          lech.push({ chu: thap.chu, capKho: thap.cap, capChuan: `${cap} (≈${CEFR[uocCefr[e.cap]]}, ước)`, nguon: thap.nguon });
        }
      } else (thieu[cap] ??= []).push({ w: e.w, rank: e.rank });
    }
  }
  for (const r of Object.values(ketQua)) { r.pct = pct(r.co, r.chuan); r.pctLong = r.pct; }
  return { kho: kho.length, khoKhongTrung: new Set(kho.map((m) => m.chu.toLowerCase())).size, bang: Object.values(ketQua), thieu, lech, ghiChu: 'EN: NGSL/NAWL không gắn CEFR ⇒ lệch cấp là ƯỚC theo bậc tần suất; chỉ dùng để soát tay.' };
}

// ---------------------------------------------------------------- JA
const CAP_JA = ['N5', 'N4', 'N3', 'N2', 'N1'];
const capDekiru = (n: number) => (n === 56 ? 'N3' : n === 57 ? 'N2' : n <= 15 ? 'N5' : n <= 25 ? 'N4' : n <= 40 ? 'N3' : n <= 55 ? 'N2' : 'N1');
function doJa() {
  const jt = docJson<{ tu: Array<{ w: string; r: string; cap: string; alt?: string[]; ralt?: string[] }> }>(path.join(CHUAN, 'ja', 'jlpt-tu.json')).tu;
  const jk = docJson<{ kanji: Record<string, string> }>(path.join(CHUAN, 'ja', 'jlpt-kanji.json')).kanji;
  const kho: Muc[] = khoTu('ja');
  const dk = docJson<{ the: Array<{ loai: string; n: number; jp: string; kana?: string; ansJp?: string[] }> }>(path.join(GOC, 'frontend', 'public', 'sach-hoc', 'dekiru', 'on-the.json'));
  for (const t of dk.the) if (t.loai === 'tu') kho.push({ chu: boFurigana(t.jp), doc: t.kana, cap: capDekiru(t.n), nguon: `dekiru/B${t.n}`, ansJp: t.ansJp });
  const theoMat = new Map<string, Muc[]>();
  const theoDoc = new Map<string, Muc[]>();
  const push = (mp: Map<string, Muc[]>, k: string, m: Muc) => { if (!k) return; const a = mp.get(k) ?? []; a.push(m); mp.set(k, a); };
  for (const m of kho) {
    for (const s of new Set([...matJa(m.chu), ...(m.ansJp ?? []).flatMap(matJa)])) push(theoMat, s, m);
    if (m.doc) for (const s of matJa(m.doc)) push(theoDoc, s, m);
  }
  const ketQua: Record<string, Dong> = Object.fromEntries(CAP_JA.map((c) => [c, { cap: c, chuan: 0, co: 0, coLong: 0, pct: 0, pctLong: 0 }]));
  const thieu: Record<string, Array<{ w: string; r: string }>> = {};
  const lech: Array<Record<string, unknown>> = [];
  const capChuanCuaMuc = new Map<Muc, string>();
  for (const e of jt) {
    const r = ketQua[e.cap]; r.chuan++;
    const mats = [e.w, ...(e.alt ?? [])].flatMap(matJa);
    const docs = [e.r, ...(e.ralt ?? [])].flatMap(matJa);
    let trung = mats.flatMap((k) => theoMat.get(k) ?? []);
    if (!trung.length && mats.every(laKana)) trung = docs.flatMap((k) => theoMat.get(k) ?? []);
    let long: Muc[] = [];
    if (!trung.length) {
      const kanjiChuan = new Set([...mats.join('')].filter((c) => CO_KANJI.test(c)));
      // kho viết bằng kana đúng cách đọc chuẩn, hoặc cùng cách đọc + chung ≥ 1 kanji
      long = [...docs.flatMap((k) => theoMat.get(k) ?? []), ...docs.flatMap((k) => theoDoc.get(k) ?? []).filter((m) => [...m.chu].some((c) => kanjiChuan.has(c)))];
    }
    if (trung.length) { r.co++; r.coLong++; } else if (long.length) r.coLong++;
    else (thieu[e.cap] ??= []).push({ w: e.w, r: e.r });
    for (const m of trung) {
      const cu = capChuanCuaMuc.get(m);
      if (!cu || CAP_JA.indexOf(e.cap) < CAP_JA.indexOf(cu)) capChuanCuaMuc.set(m, e.cap);
    }
  }
  for (const [m, capC] of capChuanCuaMuc) {
    if (!m.cap || !CAP_JA.includes(m.cap)) continue;
    if (Math.abs(CAP_JA.indexOf(m.cap) - CAP_JA.indexOf(capC)) >= 2) lech.push({ chu: m.chu, doc: m.doc, capKho: m.cap, capChuan: capC, capUoc: m.capUoc || undefined, nguon: m.nguon });
  }
  for (const r of Object.values(ketQua)) { r.pct = pct(r.co, r.chuan); r.pctLong = pct(r.coLong, r.chuan); }
  const daKhop = new Set(capChuanCuaMuc.keys());
  const ngoai = kho.filter((m) => !daKhop.has(m) && m.nguon.startsWith('chu-de-tu'));
  // kanji
  const ch = docJson<{ bang: Record<string, { n: number }> }>(path.join(GOC, 'frontend', 'public', 'sach-hoc', 'dekiru', 'chu-han.json'));
  const bang = new Set(Object.keys(ch.bang));
  const moiKanji = new Set<string>();
  for (const m of kho) for (const c of m.chu) if (CO_KANJI.test(c)) moiKanji.add(c);
  const bangKanji: Array<Dong & { trongTu: number }> = [];
  const thieuKanji: Record<string, string> = {};
  const capKanji: Record<string, string> = {};
  for (const [cap, s] of Object.entries(jk)) {
    const ds = [...s];
    for (const c of ds) capKanji[c] = cap;
    const co = ds.filter((c) => bang.has(c)).length;
    bangKanji.push({ cap, chuan: ds.length, co, coLong: co, pct: pct(co, ds.length), pctLong: pct(co, ds.length), trongTu: ds.filter((c) => moiKanji.has(c)).length });
    thieuKanji[cap] = ds.filter((c) => !bang.has(c) && !moiKanji.has(c)).join('');
  }
  const lechKanji = Object.entries(ch.bang).filter(([c, v]) => capKanji[c] && Math.abs(CAP_JA.indexOf(capDekiru(v.n)) - CAP_JA.indexOf(capKanji[c])) >= 2)
    .map(([c, v]) => ({ kanji: c, baiDekiru: v.n, capDay: capDekiru(v.n), capChuan: capKanji[c] }));
  return {
    kho: kho.length, khoKhongTrung: theoMat.size, bang: Object.values(ketQua), thieu, lech,
    ngoaiChuan: { soMuc: ngoai.length, theoCapKho: dem(ngoai.map((m) => m.cap ?? '?')), mau: ngoai.slice(0, 40).map((m) => `${m.chu} (${m.cap})`) },
    kanji: { bangDekiru: bang.size, kanjiTrongMoiTu: moiKanji.size, bang: bangKanji, thieu: thieuKanji, lechThuTuDay: { soMuc: lechKanji.length, mau: lechKanji.slice(0, 30) } },
  };
}

// ---------------------------------------------------------------- ZH
const CAP_ZH = ['1', '2', '3', '4', '5', '6', '7-9'];
const capZhSo = (c: string) => CAP_ZH.indexOf(c.replace(/^HSK/i, ''));
function doZh() {
  const ht = docJson<{ tu: Array<{ w: string; py: string; cap: string; alt?: string[] }> }>(path.join(CHUAN, 'zh', 'hsk30-tu.json')).tu;
  const hc = docJson<{ chu: Record<string, string> }>(path.join(CHUAN, 'zh', 'hsk30-chu.json')).chu;
  const kho = khoTu('zh');
  const theoMat = new Map<string, Muc[]>();
  const chuan = (s: string) => s.replace(/[…\.。，,！？!?\s～〜]/g, '');
  for (const m of kho) { const k = chuan(m.chu); const a = theoMat.get(k) ?? []; a.push(m); theoMat.set(k, a); }
  const boNhi = (s: string) => (s.length > 1 && s.endsWith('儿') ? s.slice(0, -1) : s);
  const theoMatNhi = new Map<string, Muc[]>();
  for (const [k, v] of theoMat) { const kk = boNhi(k); theoMatNhi.set(kk, [...(theoMatNhi.get(kk) ?? []), ...v]); }
  const ketQua: Record<string, Dong> = Object.fromEntries(CAP_ZH.map((c) => [c, { cap: `HSK${c}`, chuan: 0, co: 0, coLong: 0, pct: 0, pctLong: 0 }]));
  const thieu: Record<string, Array<{ w: string; py: string }>> = {};
  const capChuanCuaMuc = new Map<Muc, string>();
  for (const e of ht) {
    const r = ketQua[e.cap]; r.chuan++;
    const mats = [e.w, ...(e.alt ?? [])].map(chuan);
    const trung = mats.flatMap((k) => theoMat.get(k) ?? []);
    const long = trung.length ? [] : mats.flatMap((k) => theoMatNhi.get(boNhi(k)) ?? []);
    if (trung.length) { r.co++; r.coLong++; } else if (long.length) r.coLong++;
    else (thieu[`HSK${e.cap}`] ??= []).push({ w: e.w, py: e.py });
    for (const m of trung) { const cu = capChuanCuaMuc.get(m); if (!cu || CAP_ZH.indexOf(e.cap) < CAP_ZH.indexOf(cu)) capChuanCuaMuc.set(m, e.cap); }
  }
  const lech: Array<Record<string, unknown>> = [];
  for (const [m, capC] of capChuanCuaMuc) {
    if (!m.cap || capZhSo(m.cap) < 0) continue;
    if (Math.abs(capZhSo(m.cap) - CAP_ZH.indexOf(capC)) >= 2) lech.push({ chu: m.chu, doc: m.doc, capKho: m.cap, capChuan: `HSK${capC}`, capUoc: m.capUoc || undefined, nguon: m.nguon });
  }
  for (const r of Object.values(ketQua)) { r.pct = pct(r.co, r.chuan); r.pctLong = pct(r.coLong, r.chuan); }
  const daKhop = new Set(capChuanCuaMuc.keys());
  const ngoai = kho.filter((m) => !daKhop.has(m));
  // cấp ước gắn đúng/sai so với chuẩn
  const uoc = [...capChuanCuaMuc].filter(([m]) => m.capUoc && m.cap);
  const uocDung = uoc.filter(([m, c]) => capZhSo(m.cap!) === CAP_ZH.indexOf(c)).length;
  // chữ
  const moiChu = new Set<string>();
  for (const m of kho) for (const c of m.chu) if (CO_KANJI.test(c)) moiChu.add(c);
  const bangChu: Dong[] = [];
  const thieuChu: Record<string, string> = {};
  const tatCaChu = new Set(Object.values(hc).join(''));
  for (const [cap, s] of Object.entries(hc)) {
    const ds = [...s]; const co = ds.filter((c) => moiChu.has(c)).length;
    bangChu.push({ cap: `HSK${cap}`, chuan: ds.length, co, coLong: co, pct: pct(co, ds.length), pctLong: pct(co, ds.length) });
    thieuChu[`HSK${cap}`] = ds.filter((c) => !moiChu.has(c)).join('');
  }
  return {
    kho: kho.length, khoKhongTrung: theoMat.size, bang: Object.values(ketQua), thieu, lech,
    capUoc: { daKhop: uoc.length, dungCap: uocDung, pctDung: pct(uocDung, uoc.length) },
    ngoaiChuan: { soMuc: ngoai.length, theoCapKho: dem(ngoai.map((m) => m.cap ?? '?')), mau: ngoai.slice(0, 40).map((m) => `${m.chu} (${m.cap})`) },
    chu: { chuTrongTu: moiChu.size, ngoaiDanhSach: [...moiChu].filter((c) => !tatCaChu.has(c)).length, bang: bangChu, thieu: thieuChu },
  };
}

function dem(a: string[]) { const o: Record<string, number> = {}; for (const x of a) o[x] = (o[x] ?? 0) + 1; return o; }
function inBang(tieuDe: string, rows: Dong[], coLong: boolean) {
  console.log(`\n${tieuDe}`);
  console.log(`  ${'Cấp'.padEnd(10)}${'Chuẩn'.padStart(7)}${'Có'.padStart(7)}${'% phủ'.padStart(8)}${coLong ? '+lỏng'.padStart(8) : ''}${'Thiếu'.padStart(7)}`);
  let a = 0, b = 0, c = 0;
  for (const r of rows) {
    a += r.chuan; b += r.co; c += r.coLong;
    console.log(`  ${r.cap.padEnd(10)}${String(r.chuan).padStart(7)}${String(r.co).padStart(7)}${(r.pct + '%').padStart(8)}${coLong ? (r.pctLong + '%').padStart(8) : ''}${String(r.chuan - r.co).padStart(7)}`);
  }
  console.log(`  ${'Tổng'.padEnd(10)}${String(a).padStart(7)}${String(b).padStart(7)}${(pct(b, a) + '%').padStart(8)}${coLong ? (pct(c, a) + '%').padStart(8) : ''}${String(a - b).padStart(7)}`);
}

// Lượt phụ: kể cả sách học (ielts/en-giao-tiep · jp · ch) — chỉ lấy bảng tổng để so.
CA_SACH = !caSachChinh;
const phu = { en: doEn().bang, ja: doJa().bang, zh: doZh().bang };
CA_SACH = caSachChinh;
const en = doEn(), ja = doJa(), zh = doZh();
inBang(`EN — kho ${en.kho} mục (${en.khoKhongTrung} khoá) ↔ NGSL 1.2 + NAWL 1.2`, en.bang, false);
inBang(`JA — kho ${ja.kho} mục (chủ đề + Dekiru) ↔ JLPT (danh sách cộng đồng)`, ja.bang, true);
inBang(`JA kanji — bảng Dekiru ${ja.kanji.bangDekiru} chữ ↔ kanji JLPT  (kanji có trong mọi từ: ${ja.kanji.kanjiTrongMoiTu})`, ja.kanji.bang, false);
console.log('  kanji xuất hiện trong từ (không cần có trong bảng): ' + ja.kanji.bang.map((r) => `${r.cap} ${r.trongTu}/${r.chuan}`).join(' · '));
inBang(`ZH — kho ${zh.kho} mục (${zh.khoKhongTrung} khoá) ↔ HSK 3.0 GF0025-2021`, zh.bang, true);
inBang(`ZH chữ — ${zh.chu.chuTrongTu} chữ trong từ vựng (${zh.chu.ngoaiDanhSach} ngoài 3.000 chữ) ↔ chữ HSK 3.0`, zh.chu.bang, false);
console.log(`\n${caSachChinh ? 'KHÔNG kể' : 'KỂ CẢ'} sách học (ielts 1–5, en-giao-tiep · jp · ch) — % phủ chặt:`);
for (const nn of ['en', 'ja', 'zh'] as const) console.log(`  ${nn.toUpperCase()}: ` + phu[nn].map((r) => `${r.cap} ${r.pct}%`).join(' · '));
const jaCdt = ja.lech.filter((x) => String(x.nguon).startsWith('chu-de-tu'));
const uniq = (a: Array<Record<string, unknown>>) => new Set(a.map((x) => x.chu)).size;
console.log(`\nLệch cấp ≥ 2 bậc (mục · từ khác nhau): EN ${en.lech.length} · ${uniq(en.lech)} (ƯỚC, NGSL không có CEFR) · JA kho chủ đề ${jaCdt.length} · ${uniq(jaCdt)} + Dekiru (cấp theo bài) ${ja.lech.length - jaCdt.length} · ZH ${zh.lech.length} · ${uniq(zh.lech)}`);
console.log(`Mục kho NGOÀI danh sách chuẩn: JA (kho chủ đề) ${ja.ngoaiChuan.soMuc} ${JSON.stringify(ja.ngoaiChuan.theoCapKho)} · ZH ${zh.ngoaiChuan.soMuc} ${JSON.stringify(zh.ngoaiChuan.theoCapKho)}`);
console.log(`ZH cấp ước (capUoc) khớp được chuẩn: ${zh.capUoc.daKhop} mục, đúng cấp ${zh.capUoc.dungCap} (${zh.capUoc.pctDung}%)`);
console.log(`Thứ tự dạy kanji Dekiru lệch cấp JLPT ≥ 2: ${ja.kanji.lechThuTuDay.soMuc} chữ (thông tin, không phải lỗi)`);

if (!khongGhi) {
  const out = { thoiDiem: new Date().toISOString(), ghiChu: 'Sinh bởi scripts/ctlanguage-do-phu.mts — nguồn/giấy phép ở NGUON.md', khoGomSach: caSachChinh, en, ja, zh, [caSachChinh ? 'khongKeSach' : 'keCaSach']: phu };
  fs.writeFileSync(path.join(CHUAN, 'bao-cao-phu.json'), JSON.stringify(out, null, 1) + '\n');
  console.log(`\nĐã ghi ${path.relative(GOC, path.join(CHUAN, 'bao-cao-phu.json'))}`);
}
