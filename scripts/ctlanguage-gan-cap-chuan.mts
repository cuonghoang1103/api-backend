/**
 * GẮN LẠI CẤP kho từ CT Language theo danh sách chuẩn ở `content/ctlanguage/chuan/` (29/11/2026). Đo trước/sau bằng
 * `scripts/ctlanguage-do-phu.mts`. Nguồn + giấy phép danh sách: `content/ctlanguage/chuan/NGUON.md`.
 *
 *   ZH  HSK 3.0 GF0025-2021 (chuẩn CHÍNH THỨC ⇒ tin được): MỌI mục khớp chặt mặt chữ được gắn đúng cấp chuẩn (từ đa âm:
 *       ưu tiên mục chuẩn cùng pinyin). Thang của kho chỉ tới HSK6 (`CAP_CUA.zh`) ⇒ chuẩn 7–9 gắn HSK6 (ghi ở tệp phụ).
 *       Mục khớp ⇒ bỏ `capUoc`. Mục NGOÀI chuẩn: giữ cấp; kho chủ đề gắn `capUoc: true`; mọi mục ghi vào tệp phụ.
 *   JA  JLPT (danh sách CỘNG ĐỒNG, không chính thức): chỉ gắn lại khi lệch ≥ 2 bậc. Mục ngoài danh sách đang gắn N5/N4
 *       mà chứa kanji cấp N2/N1 (hoặc kanji ngoài 2.211 kanji JLPT) ⇒ nâng lên N2/N1 theo kanji khó nhất; còn lại giữ
 *       cấp. Mọi mục ngoài danh sách ⇒ `capUoc: true` + tệp phụ. Dekiru (cấp theo bài) KHÔNG đụng.
 *   EN  NGSL/NAWL không có CEFR ⇒ KHÔNG gắn lại; chỉ liệt kê mục nghi lệch (ước) vào tệp phụ để soát tay.
 *
 * KHÔNG đụng `tu-vung/<nn>/chuan-*.json` (bộ soạn bù của làn khác). Tệp phụ: `content/ctlanguage/chuan/gan-cap.json`.
 *
 *   npx tsx scripts/ctlanguage-gan-cap-chuan.mts          # chạy thử, in số
 *   npx tsx scripts/ctlanguage-gan-cap-chuan.mts --ghi    # ghi tệp nội dung + tệp phụ
 */
import fs from 'node:fs';
import path from 'node:path';

const GOC = process.cwd();
const CT = path.join(GOC, 'content', 'ctlanguage');
const CHUAN = path.join(CT, 'chuan');
const ghi = process.argv.includes('--ghi');

type Tu = Record<string, unknown> & { chu: string; doc?: string; cap?: string; capUoc?: boolean };
type Tep = { p: string; goc: string; j: { tu: Tu[] } & Record<string, unknown>; thuMuc: 'chu-de-tu' | 'tu-vung'; doi: boolean };

const docJson = <T,>(p: string): T => JSON.parse(fs.readFileSync(p, 'utf8')) as T;
function napTep(nn: string): Tep[] {
  const out: Tep[] = [];
  for (const thuMuc of ['chu-de-tu', 'tu-vung'] as const) {
    const d = path.join(CT, thuMuc, nn);
    if (!fs.existsSync(d)) continue;
    for (const f of fs.readdirSync(d).filter((x) => x.endsWith('.json') && !x.startsWith('_') && !x.startsWith('chuan-')).sort()) {
      const p = path.join(d, f);
      const goc = fs.readFileSync(p, 'utf8');
      out.push({ p, goc, j: JSON.parse(goc), thuMuc, doi: false });
    }
  }
  return out;
}

/** Ghi lại GIỮ kiểu gốc (như `scripts/hinh/tu-vung-ai.mts › vietLai`). */
function vietLai(goc: string, j: Record<string, unknown>): string {
  if (goc.startsWith('{"ma"') && goc.includes('"tu":[\n')) {
    const { tu, ...dau } = j as { tu: unknown[] };
    const duoi = /\n( *)\]\}\n?$/.exec(goc)?.[1] ?? '  ';
    return JSON.stringify(dau).slice(0, -1) + ',"tu":[\n' + tu.map((e) => '    ' + JSON.stringify(e)).join(',\n') + `\n${duoi}]}` + (goc.endsWith('\n') ? '\n' : '');
  }
  const thut = /\n( +|\t)"/.exec(goc)?.[1] ?? 2;
  return JSON.stringify(j, null, thut) + (goc.endsWith('\n') ? '\n' : '');
}

/** Đặt cap / capUoc, giữ thứ tự khoá (capUoc ngay sau cap). Trả về true nếu có đổi. */
function datCap(t: Tu, cap: string, uoc: boolean | undefined, choUoc: boolean): boolean {
  const truoc = JSON.stringify(t);
  const moi: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(t)) {
    if (k === 'capUoc') continue;
    if (k === 'cap') {
      moi.cap = cap;
      if (choUoc && uoc) moi.capUoc = true;
    } else moi[k] = v;
  }
  if (!('cap' in moi)) { moi.cap = cap; if (choUoc && uoc) moi.capUoc = true; }
  if (!choUoc && t.capUoc !== undefined) moi.capUoc = t.capUoc;
  for (const k of Object.keys(t)) delete t[k];
  Object.assign(t, moi);
  return JSON.stringify(t) !== truoc;
}

const dem = (a: string[]) => { const o: Record<string, number> = {}; for (const x of a) o[x] = (o[x] ?? 0) + 1; return o; };

// ------------------------------------------------------------------ ZH
const CAP_ZH = ['1', '2', '3', '4', '5', '6', '7-9'];
const khoaPy = (s: string) => s.normalize('NFC').toLowerCase().replace(/[\s'’\-·]/g, '');
function lamZh() {
  const ht = docJson<{ tu: Array<{ w: string; py: string; cap: string; alt?: string[] }> }>(path.join(CHUAN, 'zh', 'hsk30-tu.json')).tu;
  const chuan = (s: string) => s.replace(/[…\.。，,！？!?\s～〜]/g, '');
  const theoMat = new Map<string, typeof ht>();
  for (const e of ht) for (const m of new Set([e.w, ...(e.alt ?? [])].map(chuan))) theoMat.set(m, [...(theoMat.get(m) ?? []), e]);
  const teps = napTep('zh');
  const doiCap: Array<Record<string, unknown>> = [];
  const ngoai: Array<Record<string, unknown>> = [];
  const len79: Array<Record<string, unknown>> = [];
  let khop = 0;
  for (const tp of teps) {
    const nguon = `${tp.thuMuc}/zh/${path.basename(tp.p)}`;
    for (const t of tp.j.tu) {
      const ung = theoMat.get(chuan(String(t.chu))) ?? [];
      if (!ung.length) {
        ngoai.push({ chu: t.chu, doc: t.doc, cap: t.cap, nguon });
        if (tp.thuMuc === 'chu-de-tu' && t.cap && datCap(t, t.cap, true, true)) tp.doi = true;
        continue;
      }
      khop++;
      const cungAm = t.doc ? ung.filter((e) => khoaPy(e.py) === khoaPy(String(t.doc))) : [];
      const ds = cungAm.length ? cungAm : ung;
      const capC = ds.map((e) => e.cap).sort((a, b) => CAP_ZH.indexOf(a) - CAP_ZH.indexOf(b))[0]!;
      const capMoi = capC === '7-9' ? 'HSK6' : `HSK${capC}`;
      if (capC === '7-9') len79.push({ chu: t.chu, capCu: t.cap, nguon });
      const cu = t.cap;
      if (datCap(t, capMoi, false, tp.thuMuc === 'chu-de-tu')) {
        tp.doi = true;
        if (cu !== capMoi) doiCap.push({ chu: t.chu, doc: t.doc, capCu: cu ?? null, capMoi, capChuan: `HSK${capC}`, nguon });
      }
    }
  }
  return { teps, khop, doiCap, ngoai, len79 };
}

// ------------------------------------------------------------------ JA
const CAP_JA = ['N5', 'N4', 'N3', 'N2', 'N1'];
const CO_KANJI = /[㐀-鿿豈-﫿]/;
const laKana = (s: string) => s.length > 0 && !CO_KANJI.test(s) && /^[぀-ヿ・ー～〜]+$/.test(s);
const boVienJa = (s: string) => s.replace(/[～〜~]/g, '').replace(/[。、！？!?\s]/g, '').trim();
const khoaKana = (s: string) => s.normalize('NFKC').replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60)).replace(/[\s・～〜~]/g, '');
/** Như `ctlanguage-do-phu.mts › matJa` (kho chủ đề không có furigana / ［］ của Dekiru nhưng giữ cho chắc). */
function matJa(s: string): string[] {
  const goc = s.replace(/\{([^|}]*)\|[^}]*\}/g, '$1').replace(/[0-9０-９]+$/, '');
  const phan = new Set<string>();
  const ngoac = goc.match(/［([^］]*)］/g) ?? [];
  phan.add(goc.replace(/［[^］]*］/g, ''));
  for (const x of ngoac) phan.add(x.slice(1, -1));
  const kq = new Set<string>();
  for (const p of phan) for (const q of p.split(/[／/]/)) {
    for (const x of [q, q.replace(/（[^）]*）|\([^)]*\)/g, ''), q.replace(/[（）()]/g, '')]) {
      const y = boVienJa(x.replace(/[0-9０-９]+$/, ''));
      if (!y) continue;
      kq.add(y);
      if (y.endsWith('します') && y.length > 3) kq.add(y.slice(0, -3) + 'する');
    }
  }
  return [...kq];
}
function lamJa() {
  const jt = docJson<{ tu: Array<{ w: string; r: string; cap: string; alt?: string[]; ralt?: string[] }> }>(path.join(CHUAN, 'ja', 'jlpt-tu.json')).tu;
  const jk = docJson<{ kanji: Record<string, string> }>(path.join(CHUAN, 'ja', 'jlpt-kanji.json')).kanji;
  const capKanji = new Map<string, string>();
  for (const [cap, s] of Object.entries(jk)) for (const c of s) capKanji.set(c, cap);
  // Từ JLPT có ≥ 2 ký tự và có kanji (cấp dễ nhất nếu trùng) — để nhận ra từ ghép của từ đã biết.
  const tuConKanji = new Map<string, string>();
  for (const e of jt) for (const m of [e.w, ...(e.alt ?? [])].flatMap(matJa)) {
    if (m.length < 2 || !CO_KANJI.test(m)) continue;
    const cu = tuConKanji.get(m);
    if (!cu || CAP_JA.indexOf(e.cap) < CAP_JA.indexOf(cu)) tuConKanji.set(m, e.cap);
  }
  // Chỉ mục chuẩn → khoá mặt chữ (như do-phu: mục chuẩn toàn kana thì khớp thêm bằng cách đọc).
  const theoMat = new Map<string, typeof jt>();
  const add = (k: string, e: (typeof jt)[number]) => theoMat.set(k, [...(theoMat.get(k) ?? []), e]);
  for (const e of jt) {
    const mats = [e.w, ...(e.alt ?? [])].flatMap(matJa);
    for (const m of new Set(mats)) add(m, e);
    if (mats.every(laKana)) for (const d of new Set([e.r, ...(e.ralt ?? [])].flatMap(matJa))) if (!mats.includes(d)) add(d, e);
  }
  const teps = napTep('ja').filter((t) => t.thuMuc === 'chu-de-tu');
  const doiCap: Array<Record<string, unknown>> = [];
  const nangKanji: Array<Record<string, unknown>> = [];
  const giuNgoaiLe: Array<Record<string, unknown>> = [];
  const ngoai: Array<Record<string, unknown>> = [];
  let khop = 0;
  for (const tp of teps) {
    const nguon = `chu-de-tu/ja/${path.basename(tp.p)}`;
    for (const t of tp.j.tu) {
      const ung = [...new Set(matJa(String(t.chu)).flatMap((k) => theoMat.get(k) ?? []))];
      if (!ung.length) {
        // ngoài danh sách: độ khó = cấp khó nhất trong (từ JLPT có kanji nằm TRONG từ này — 結婚式 ⊃ 結婚 N4) và (kanji còn
        // lại không thuộc từ con nào — cấp kanji JLPT; kanji ngoài 2.211 chữ ⇒ "N1+").
        const s = String(t.chu);
        const phu = new Array<boolean>(s.length).fill(false);
        const capPhan: number[] = [];
        for (const [w, cap] of tuConKanji) {
          let i = s.indexOf(w);
          if (i < 0) continue;
          capPhan.push(CAP_JA.indexOf(cap));
          while (i >= 0) { for (let k = i; k < i + w.length; k++) phu[k] = true; i = s.indexOf(w, i + 1); }
        }
        for (let k = 0; k < s.length; k++) if (!phu[k] && CO_KANJI.test(s[k]!)) capPhan.push(capKanji.has(s[k]!) ? CAP_JA.indexOf(capKanji.get(s[k]!)!) : 5);
        const kiMax = capPhan.length ? Math.max(...capPhan) : -1;
        const kho = kiMax < 0 ? undefined : kiMax === 5 ? 'N1+' : CAP_JA[kiMax];
        let capMoi = t.cap;
        const ci = t.cap ? CAP_JA.indexOf(t.cap) : -1;
        if (kho && ci >= 0) {
          const ki = kho === 'N1+' ? 4 : CAP_JA.indexOf(kho);
          if (ci <= 1 && ki >= 3 && ki - ci >= 2) capMoi = CAP_JA[ki]!;
        }
        if (capMoi !== t.cap) nangKanji.push({ chu: t.chu, doc: t.doc, nghia: t.nghia, capCu: t.cap, capMoi, kanjiKhoNhat: kho, nguon });
        ngoai.push({ chu: t.chu, doc: t.doc, cap: capMoi, capCu: capMoi !== t.cap ? t.cap : undefined, nguon });
        if (capMoi && datCap(t, capMoi, true, true)) tp.doi = true;
        continue;
      }
      khop++;
      const kd = t.doc ? khoaKana(String(t.doc)) : '';
      const cungDoc = kd ? ung.filter((e) => [e.r, ...(e.ralt ?? [])].some((r) => khoaKana(r) === kd)) : [];
      const ds = cungDoc.length ? cungDoc : ung;
      const capC = ds.map((e) => e.cap).sort((a, b) => CAP_JA.indexOf(a) - CAP_JA.indexOf(b))[0]!;
      const ci = t.cap ? CAP_JA.indexOf(t.cap) : -1;
      const lech = ci >= 0 && Math.abs(ci - CAP_JA.indexOf(capC)) >= 2;
      // Lời chào / cụm cố định (loai intj|phr): danh sách cộng đồng (gốc tanos) xếp ありがとう・すみません・おはよう… ở N3
      // ⇒ KHÔNG nâng mấy mục này lên (người mới học cần ngay từ đầu); ghi vào tệp phụ để soát tay.
      if (lech && CAP_JA.indexOf(capC) > ci && (t.loai === 'intj' || t.loai === 'phr')) {
        giuNgoaiLe.push({ chu: t.chu, doc: t.doc, capKho: t.cap, capChuan: capC, nguon });
        continue;
      }
      if (lech) {
        doiCap.push({ chu: t.chu, doc: t.doc, capCu: t.cap, capMoi: capC, nguon });
        datCap(t, capC, false, true);
        tp.doi = true;
      } else if (t.capUoc) {
        // khớp danh sách ⇒ cấp không còn là "ước"
        if (datCap(t, t.cap!, false, true)) tp.doi = true;
      }
    }
  }
  return { teps, khop, doiCap, nangKanji, ngoai, giuNgoaiLe };
}

// ------------------------------------------------------------------ EN (chỉ báo cáo)
function lamEn() {
  const bc = docJson<{ en: { lech: Array<Record<string, unknown>> } }>(path.join(CHUAN, 'bao-cao-phu.json'));
  const lech = bc.en.lech.filter((x) => !String(x.nguon).includes('/chuan-'));
  // Nghi mạnh: kho A1/A2 mà NAWL (từ học thuật), hoặc kho C1/C2 mà NGSL 1k (từ thông dụng nhất).
  const manh = lech.filter((x) => (/^A[12]$/.test(String(x.capKho)) && String(x.capChuan).startsWith('NAWL'))
    || (/^C[12]$/.test(String(x.capKho)) && String(x.capChuan).startsWith('NGSL 1k')));
  return { lech, manh };
}

const zh = lamZh();
const ja = lamJa();
const en = lamEn();

console.log(`ZH: khớp HSK 3.0 ${zh.khop} mục · đổi cấp ${zh.doiCap.length} · trong đó chuẩn 7–9 ⇒ HSK6 ${zh.doiCap.filter((x) => x.capChuan === 'HSK7-9').length} · ngoài chuẩn ${zh.ngoai.length}`);
console.log('    đổi theo (cũ→mới):', JSON.stringify(dem(zh.doiCap.map((x) => `${x.capCu}→${x.capMoi}`))));
console.log(`JA: khớp JLPT ${ja.khop} mục · gắn lại (lệch ≥ 2) ${ja.doiCap.length} · ngoài danh sách ${ja.ngoai.length} (nâng theo kanji ${ja.nangKanji.length}) · giữ lời chào/cụm cố định ${ja.giuNgoaiLe.length}`);
console.log('    gắn lại theo (cũ→mới):', JSON.stringify(dem(ja.doiCap.map((x) => `${x.capCu}→${x.capMoi}`))));
console.log('    nâng theo kanji:', JSON.stringify(dem(ja.nangKanji.map((x) => `${x.capCu}→${x.capMoi}`))));
console.log('    ngoài danh sách theo cấp (sau):', JSON.stringify(dem(ja.ngoai.map((x) => String(x.cap)))));
console.log(`EN: nghi lệch (ước) ${en.lech.length} · nghi mạnh ${en.manh.length} — KHÔNG gắn lại`);
const tepDoi = [...zh.teps, ...ja.teps].filter((t) => t.doi);
console.log(`Tệp sẽ đổi: ${tepDoi.length}`);

if (ghi) {
  for (const t of tepDoi) fs.writeFileSync(t.p, vietLai(t.goc, t.j));
  const phu = {
    thoiDiem: new Date().toISOString(),
    ghiChu: 'Sinh bởi scripts/ctlanguage-gan-cap-chuan.mts. Danh sách chuẩn + giấy phép: NGUON.md. '
      + '"ngoaiChuan" = mục kho không có trong danh sách chuẩn (cấp giữ nguyên/ước; kho chủ đề gắn capUoc). '
      + 'ZH: thang kho chỉ tới HSK6 ⇒ từ chuẩn HSK 7–9 gắn HSK6 (xem zh.chuan79). EN: không gắn lại, chỉ liệt kê.',
    zh: { khop: zh.khop, doiCap: zh.doiCap, chuan79: zh.len79, ngoaiChuan: zh.ngoai },
    ja: { khop: ja.khop, doiCap: ja.doiCap, giuLoiChaoCumCoDinh: ja.giuNgoaiLe, nangTheoKanji: ja.nangKanji, ngoaiChuan: ja.ngoai },
    en: { nghiLech: en.lech, nghiManh: en.manh },
  };
  fs.writeFileSync(path.join(CHUAN, 'gan-cap.json'), JSON.stringify(phu, null, 1) + '\n');
  console.log(`Đã ghi ${tepDoi.length} tệp + content/ctlanguage/chuan/gan-cap.json`);
}
