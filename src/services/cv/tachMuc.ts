/**
 * Tách thân mục Kinh nghiệm / Dự án / Học vấn thành từng mục (WEB-53).
 *
 * Bản cũ coi MỌI dòng không có dấu đầu dòng là một mục mới, nên kiểu viết phổ biến nhất — chức danh một dòng, ngày một
 * dòng — thành hai mục, và các dòng thành tích dính vào mục tên "06/2026". Bản này phân loại từng dòng trước (ngày, tiêu
 * đề, tiêu đề kèm ngày, thành tích, thông tin phụ) rồi mới ghép, có nhìn dòng kế tiếp.
 */
import type { CvItemKind } from '@prisma/client';
import type { DraftItem } from './import.service.js';
import { CHI_LA_NOI } from './diaDanh.js';
import { BANNED_OPENERS_VI, STRONG_OPENER_VI, STRONG_VERBS, WEAK_OPENER_VI, WEAK_VERBS } from './rules/lexicon.js';

export const BULLET_RE = /^\s*[-•·*▪▫◦‣–●○■□►➢➤✓✔+]\s+/;

const THANG_EN = 'jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec';
const NAM = "(?:19|20)\\d{2}";
/** Một mốc: 06/2026 · 6-2026 · 15/06/2026 · 2026-06 · Tháng 6/2026 · T6/2026 · tháng 6 năm 2026 · Jun 2026 · 2026. */
const MOC = `(?:(?:tháng|thg|t)\\.?\\s*)?(?:\\d{1,2}\\s*[/.-]\\s*)?\\d{1,2}\\s*(?:[/.-]|\\s+năm\\s+)\\s*${NAM}|${NAM}[/.-]\\d{1,2}(?![\\d/])|(?:${THANG_EN})[a-z]*\\.?,?\\s*(?:'\\d{2}|${NAM})|(?:năm\\s+)?${NAM}`;
const NAY = 'present|now|current|ongoing|hiện tại|hiện nay|nay';
const TRUOC = '(?<![\\p{L}\\p{N}/.-])';
const KHOANG = new RegExp(`${TRUOC}(?:từ\\s+|from\\s+)?(${MOC})\\s*(?:[-–—→~]+|đến|tới|to|until)\\s*(?:đến\\s+)?(${NAY}|${MOC})(?![\\p{L}\\d/])`, 'iu');
const TU_NAY = new RegExp(`${TRUOC}(?:từ|since)\\s+(${MOC})(?![\\p{L}\\d/])`, 'iu');
const MOT_MOC = new RegExp(`^[(\\[]?\\s*(${MOC})\\s*[)\\]]?$`, 'iu');
const TOT_NGHIEP = new RegExp(`^(?:dự kiến\\s+)?(?:tốt nghiệp|ra trường|expected(?: graduation)?|graduat\\w*)(?:\\s+dự kiến)?\\s*[:(]?\\s*(${MOC})\\)?$`, 'iu');

/** "06/2026" ⇒ "2026-06"; "2026" ⇒ "2026"; "nay" ⇒ null. */
export function chuanThang(raw: string): string | null {
  const s = raw.trim().toLowerCase();
  if (new RegExp(`^(?:${NAY})$`, 'iu').test(s)) return null;
  const nam = s.match(new RegExp(NAM))?.[0] ?? (/'(\d{2})/.test(s) ? `20${/'(\d{2})/.exec(s)![1]}` : null);
  if (!nam) return null;
  const en = new RegExp(`^(${THANG_EN})`).exec(s);
  const so = en ? THANG_EN.split('|').indexOf(en[1]) + 1
    : Number((new RegExp(`${NAM}[/.-](\\d{1,2})`).exec(s) ?? new RegExp(`(\\d{1,2})\\s*(?:[/.-]|\\s+năm\\s+)\\s*${NAM}`).exec(s))?.[1] ?? 0);
  return so >= 1 && so <= 12 ? `${nam}-${String(so).padStart(2, '0')}` : nam;
}

/** Sau khi bỏ ngày / GPA khỏi dòng: dọn ngoặc rỗng, "từ tháng" cụt và dấu ngăn thừa. */
export const donDong = (s: string) => s.replace(/\s{2,}/g, ' ')
  .replace(/[([{]\s*(?:từ|tháng|từ tháng)?\s*[,;|–—-]?\s*[)\]}]/giu, ' ')
  .replace(/(?<!\s)\s+(?:từ tháng|từ|tháng)\s*$/iu, '')
  .replace(/(?<!\s)\s+([,;)])/g, '$1').replace(/([,;|])(?:\s*[,;|])+/g, '$1').replace(/\s{2,}/g, ' ')
  .replace(/^[\s|,;:–—-]+/, '').replace(/(?<![\s|,;:–—-])[\s|,;:–—-]+$/, '').trim();

export interface Ngay { batDau: string | null; ketThuc: string | null; dangLam: boolean }
/** Tìm khoảng thời gian trong dòng; `con` = phần còn lại của dòng. */
export function timNgay(dong: string): (Ngay & { con: string }) | null {
  const k = KHOANG.exec(dong);
  if (k) return { batDau: chuanThang(k[1]), ketThuc: chuanThang(k[2]), dangLam: new RegExp(`^(?:${NAY})$`, 'iu').test(k[2].trim()), con: donDong(dong.replace(k[0], ' ')) };
  const t = TU_NAY.exec(dong);
  return t ? { batDau: chuanThang(t[1]), ketThuc: null, dangLam: true, con: donDong(dong.replace(t[0], ' ')) } : null;
}

/** Chữ đi kèm dòng ngày mà không phải tiêu đề: nhãn, thời lượng, hình thức làm việc, "dự kiến". */
const DEM_NGAY = /^(?:thời gian(?: làm việc| học| thực hiện)?|time|period|duration|dates?)\s*:?\s*|\(?\s*(?:khoảng\s*)?(?<!\d)\d+\s*(?:tháng|năm|months?|years?|mos?|yrs?)(?:\s*\d+\s*(?:tháng|months?|mos?))?\s*\)?|\(?\s*(?:dự kiến|expected|full[- ]?time|part[- ]?time|toàn thời gian|bán thời gian|remote|hybrid|onsite|on-site|từ xa)\s*\)?/giu;
const TO_CHUC = /(?<!\p{L})(?:công ty|cty|tnhh|cổ phần|tập đoàn|ngân hàng|trung tâm|viện|bệnh viện|đại học|cao đẳng|trường|học viện|thpt|thcs|khoa|câu lạc bộ|clb|co\.|ltd|jsc|llc|inc|corp(?:oration)?|company|group|gmbh|studio|labs?|bank|university|college|institute|school|academy|club)(?!\p{L})/iu;
const TRUONG = /(?<!\p{L})(?:đại học|cao đẳng|trường|học viện|thpt|thcs|university|college|institute|school|academy)(?!\p{L})/iu;
const CHUC_DANH = /(?<!\p{L})(?:intern|internship|developer|engineer|tester|qa|qc|analyst|designer|manager|lead|leader|assistant|freelancer?|devops|consultant|trainee|fresher|thực tập|thực tập sinh|lập trình viên|kỹ sư|nhân viên|chuyên viên|trưởng nhóm|trợ giảng|cộng tác viên|tình nguyện viên|gia sư|kiểm thử viên)(?!\p{L})/iu;
const NHAN_CHUC = /^(?:vị trí|chức danh|chức vụ|vai trò|position|role|title|chuyên ngành|ngành(?: học)?|major|degree|bằng cấp)\s*:\s*/iu;
const NHAN_NOI = /^(?:công ty|đơn vị|nơi làm việc|company|employer|trường|school|university|khách hàng|client)\s*:\s*/iu;
const GPA = /^(?:gpa|cpa|điểm(?: trung bình| tb)?)(?:\s*\([^)]*\))?[:\s]*([0-9.,]+(?:\s*\/\s*[0-9.,]+)?)\s*$/iu;
const CONG_NGHE = /^(?:công nghệ(?: sử dụng)?|công cụ|tech(?:nolog(?:y|ies))?(?:\s*stack)?|stack|tools?|built with)\s*:\s*(.+)$/iu;
const DUONG_DAN = /^(?:(?:link|demo|github|source(?: code)?|repo|url|website|mã nguồn)\s*:?\s*)?((?:https?:\/\/|www\.|github\.com\/|gitlab\.com\/)\S+)$/iu;
const NHAN_MO_TA = /^(?:mô tả|nhiệm vụ|thành tích|kết quả|trách nhiệm|description|responsibilities|achievements?)\s*:\s*(.*)$/iu;

/** Câu mô tả / thành tích viết không có dấu đầu dòng (không phải tiêu đề mục). */
function laCau(s: string): boolean {
  const tu = s.split(/\s+/);
  if (s.length > 110 || (/[.;!]$/.test(s) && tu.length >= 5)) return true;
  if (tu.length < 3) return false;
  const dau = tu[0].toLowerCase();
  return STRONG_OPENER_VI.test(s) || WEAK_OPENER_VI.test(s) || BANNED_OPENERS_VI.some((b) => s.toLowerCase().startsWith(b))
    || STRONG_VERBS.includes(dau) || WEAK_VERBS.includes(dau) || /^(?:responsible for|in charge of)\b/i.test(s);
}

type Dong =
  | { loai: 'TRONG' }
  | { loai: 'Y'; chu: string }
  | { loai: 'NGAY'; ngay: Ngay; noi: string | null }
  | { loai: 'TOT_NGHIEP'; luc: string | null }
  | { loai: 'PHU'; gan: (m: DraftItem) => void }
  | { loai: 'DAU'; chu: string; ngay: Ngay | null };

function phanLoai(raw: string): Dong {
  const s = raw.trim();
  if (!s) return { loai: 'TRONG' };
  if (BULLET_RE.test(raw)) return { loai: 'Y', chu: raw.replace(BULLET_RE, '').trim() };
  const gpa = GPA.exec(s);
  if (gpa) return { loai: 'PHU', gan: (m) => { m.gpa = gpa[1].replace(/\s/g, ''); } };
  const cn = CONG_NGHE.exec(s);
  if (cn) return { loai: 'PHU', gan: (m) => { m.techStack = [...(m.techStack ?? []), ...cn[1].split(/[,;|•·]/).map((x) => x.trim()).filter((x) => x && x.length <= 40)]; } };
  const dd = DUONG_DAN.exec(s);
  if (dd) return { loai: 'PHU', gan: (m) => { m.url ??= /^https?:/i.test(dd[1]) ? dd[1] : `https://${dd[1]}`; } };
  if (CHI_LA_NOI.test(s)) return { loai: 'PHU', gan: (m) => { m.location ??= s; } };
  const mt = NHAN_MO_TA.exec(s);
  if (mt) return { loai: 'Y', chu: mt[1].trim() };
  const tn = TOT_NGHIEP.exec(s);
  if (tn) return { loai: 'TOT_NGHIEP', luc: chuanThang(tn[1]) };
  const n = timNgay(s);
  const bo = (x: string) => donDong(x.replace(DEM_NGAY, ' '));
  if (n) {
    const con = bo(n.con);
    if (!con || CHI_LA_NOI.test(con)) return { loai: 'NGAY', ngay: n, noi: con || null };
    return { loai: 'DAU', chu: n.con, ngay: n };
  }
  const mot = MOT_MOC.exec(bo(s));
  if (mot) return { loai: 'NGAY', ngay: { batDau: chuanThang(mot[1]), ketThuc: null, dangLam: false }, noi: null };
  return { loai: 'DAU', chu: s, ngay: null };
}

interface DangGhep { m: DraftItem; dau: string[]; coNgay: boolean; coDau: boolean } // coDau: mục đã có dòng thành tích có dấu đầu dòng

/** "Chức danh — Công ty", "Chức danh tại Công ty": tách ở dấu ngăn có khoảng trắng hai bên. */
const tachDoi = (s: string) => { const p = s.split(/(?<!\s)\s+(?:[-–—|@]|at|tại)\s+/iu); return p.length >= 2 ? [p[0].trim(), p.slice(1).join(' ').trim()] : null; };

/** Các dòng tiêu đề đã gom ⇒ tên mục, nơi, địa điểm, GPA. */
function chotDau(g: DangGhep, kind: CvItemKind): DraftItem {
  const { m, dau } = g;
  const hai = dau.length >= 2 ? [dau[0], dau[1]] : null;
  if (hai) {
    const [a, b] = hai;
    const nguoc = NHAN_NOI.test(a) || NHAN_CHUC.test(b) ? true : NHAN_NOI.test(b) || NHAN_CHUC.test(a) ? false
      : kind === 'EDUCATION' ? TRUONG.test(a) && !TRUONG.test(b) : (TO_CHUC.test(a) && !TO_CHUC.test(b)) || (CHUC_DANH.test(b) && !CHUC_DANH.test(a) && !TO_CHUC.test(b));
    [m.title, m.organization] = (nguoc ? [b, a] : [a, b]).map((x, i) => x.replace(i ? NHAN_NOI : NHAN_CHUC, '').trim()) as [string, string];
  } else m.title = (dau[0] ?? '').replace(NHAN_CHUC, '').trim() || '(chưa rõ tiêu đề)';
  // GPA trên dòng học vấn có ô riêng ⇒ lấy ra khỏi tên trường (trước đây hiện hai lần).
  if (kind === 'EDUCATION') for (const o of ['title', 'organization'] as const) {
    const x = (m[o] ?? '').match(/(?<![(\s,|–—-])[(\s,|–—-]*(?:gpa|cpa|điểm(?: trung bình| tb)?)[:\s]*([0-9]+(?:[.,][0-9]+)?(?:\s*\/\s*[0-9]+(?:[.,][0-9]+)?)?)\)?/iu);
    if (x) { m.gpa ??= x[1].replace(/\s/g, ''); const con = donDong((m[o] ?? '').replace(x[0], ' ')); if (con) m[o] = con; }
  }
  if (!hai) { const p = tachDoi(m.title); if (p) [m.title, m.organization] = p; }
  // "Công ty Ví Dụ, Hà Nội" ⇒ địa điểm là của mục này, không phải của tên công ty.
  for (const o of ['organization', 'title'] as const) {
    const x = m.location ? null : /^(.+?)\s*(?:[,|]|\(|\s[-–—]\s)\s*([^,|()]+)\)?$/u.exec(m[o] ?? '');
    if (x && CHI_LA_NOI.test(x[2].trim())) { m[o] = x[1].trim(); m.location = x[2].trim(); }
  }
  return m;
}

export function tachMuc(body: string[], kind: CvItemKind): DraftItem[] {
  const tatCa = body.map(phanLoai);
  // PDF/Word hay chèn dòng trống giữa MỌI dòng: khi đó dòng trống không ngăn mục nào cả.
  const chu = tatCa.filter((d) => d.loai !== 'TRONG').length;
  const boTrong = tatCa.filter((d, i) => d.loai === 'TRONG' && tatCa[i - 1] && tatCa[i - 1].loai !== 'TRONG').length > chu * 0.6;
  const ds: Array<{ d: Exclude<Dong, { loai: 'TRONG' }>; sauTrong: boolean }> = [];
  let trong = false;
  for (const d of tatCa) { if (d.loai === 'TRONG') { trong = true; continue; } ds.push({ d, sauTrong: trong && !boTrong && ds.length > 0 }); trong = false; }

  const ngayDungTruoc = ds[0]?.d.loai === 'NGAY';
  const ra: DraftItem[] = [];
  let g: DangGhep | null = null;
  const chot = () => { if (g) ra.push(chotDau(g, kind)); g = null; };
  const moMuc = (): DangGhep => { chot(); g = { m: { kind, title: '', bullets: [] }, dau: [], coNgay: false, coDau: false }; return g; };
  const ganNgay = (x: DangGhep, n: Ngay) => { x.m.startDate = n.batDau; x.m.endDate = n.ketThuc; x.m.isCurrent = n.dangLam; x.coNgay = true; };
  /** Dòng có nghĩa kế tiếp, bỏ qua thông tin phụ (địa điểm, GPA, công nghệ…). */
  const keTiep = (i: number) => { for (let k = i + 1; k < ds.length; k++) if (ds[k].d.loai !== 'PHU') return ds[k].sauTrong && ds[k].d.loai === 'DAU' ? null : ds[k].d; return null; };

  ds.forEach(({ d, sauTrong }, i) => {
    const x = g as DangGhep | null;
    if (d.loai === 'Y') { const y = x ?? moMuc(); if (d.chu) { y.m.bullets.push({ text: d.chu }); y.coDau = true; } return; }
    if (d.loai === 'PHU') { d.gan((x ?? moMuc()).m); return; }
    if (d.loai === 'TOT_NGHIEP') { const y = x ?? moMuc(); y.m.endDate ??= d.luc; return; }
    if (d.loai === 'NGAY') {
      const moi = !x || x.coNgay || (ngayDungTruoc && x.dau.length > 0);
      const y = moi ? moMuc() : x; // ngày sau tiêu đề, kể cả khi đã lỡ có vài dòng mô tả ở giữa
      ganNgay(y, d.ngay); if (d.noi) y.m.location ??= d.noi;
      return;
    }
    const themDau = (y: DangGhep) => { y.dau.push(d.chu); if (d.ngay) ganNgay(y, d.ngay); };
    if (!x) { themDau(moMuc()); return; }
    if (!x.dau.length && !x.m.bullets.length && !(d.ngay && x.coNgay)) { themDau(x); return; } // ngày đứng trước, giờ mới tới tiêu đề
    if (d.ngay) {
      // "Công ty X" rồi "Backend Intern (06/2026 - nay)": hai nửa của một tiêu đề. Dự án thì hai dòng là hai dự án.
      const ghep = !x.coNgay && !x.m.bullets.length && x.dau.length === 1 && !sauTrong && !tachDoi(x.dau[0]) && kind !== 'PROJECT' && TO_CHUC.test(x.dau[0]) !== TO_CHUC.test(d.chu);
      themDau(ghep ? x : moMuc());
      return;
    }
    const sau = keTiep(i);
    const sapCoNgay = sau?.loai === 'NGAY' && !ngayDungTruoc;
    if (x.m.bullets.length) {
      // Dòng thành tích dài bị PDF bẻ xuống hàng: phần sau bắt đầu bằng chữ thường hoặc con số.
      if (!sauTrong && !sapCoNgay && /^[\p{Ll}\d(%]/u.test(d.chu) && !tachDoi(d.chu)) { const b = x.m.bullets.at(-1)!; b.text = `${b.text} ${d.chu}`; return; }
      // Mục đã dùng dấu đầu dòng thì "Phát triển ứng dụng đặt lịch" không dấu là tên mục sau, trừ khi rõ là câu.
      if (!sauTrong && !sapCoNgay && (x.coDau ? d.chu.length > 110 || /[.;!]$/.test(d.chu) : laCau(d.chu))) { x.m.bullets.push({ text: d.chu }); return; }
      themDau(moMuc());
      return;
    }
    if (x.coNgay && !sapCoNgay && laCau(d.chu) && kind !== 'EDUCATION') { x.m.bullets.push({ text: d.chu }); return; }
    const conCho = x.dau.length === 1 && !sauTrong && !tachDoi(x.dau[0]) && !tachDoi(d.chu);
    const boSung = NHAN_CHUC.test(d.chu) || NHAN_NOI.test(d.chu) || NHAN_CHUC.test(x.dau[0] ?? '') || NHAN_NOI.test(x.dau[0] ?? '');
    const haiNua = kind !== 'PROJECT' && (TO_CHUC.test(x.dau[0] ?? '') !== TO_CHUC.test(d.chu) || (kind === 'EDUCATION' && TRUONG.test(x.dau[0] ?? '') !== TRUONG.test(d.chu)));
    if (conCho && (x.coNgay ? !sapCoNgay : sapCoNgay || boSung || haiNua)) { themDau(x); return; }
    if (x.dau.length === 1 && !sauTrong && sapCoNgay && !x.coNgay && tachDoi(x.dau[0])) { x.m.bullets.push({ text: d.chu }); return; } // "Chức danh - Công ty" / "Dự án: …" / ngày
    themDau(moMuc());
  });
  chot();
  return ra;
}
