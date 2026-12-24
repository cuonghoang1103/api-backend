/**
 * WEB CÓ BAO NHIÊU, CHIA THẾ NÀO, CHƯƠNG NÀO NÓI GÌ — dữ kiện đếm và mục lục cho CuongMini (24/12/2026).
 *
 * Trước đó CuongMini chỉ nhận vài mục khớp nhất, nên hỏi "Code Lab React có mấy bài", "Academy chia những khối nào", "chương 5 khoá Docker nói gì" thì hoặc
 * chịu, hoặc đếm vài mục đó, hoặc tự đoán cách chia. Nay tổng số lấy từ phép ĐẾM trong CSDL (cùng nguồn với trang tương ứng), cách chia lấy từ đúng tệp mà
 * trang đang dùng, mục lục lấy từ kho tên bài. Không có dữ liệu thì khối dặn nói là chưa chắc kèm link. Không gọi AI, không ném.
 */
import { KHOI_NGANH, type NganhHoc } from '../../config/duongWeb.gen.js';
import { MO_PHONG } from '../../config/moPhong.js';
import { logger } from '../../utils/logger.js';
import { pickLang } from '../../utils/songNgu.js';
import { boDauThuong } from './bm25.js';
import { khoaTheoTen, laMaMon, layKhoChuDe, linkKhoa, maMonTrong, phanTichCauHoi, type Khoa, type KhoChuDe, type NguonTim } from './khoaTheoChuDe.js';
import { HOI_DAP_KHOA } from '../kienThucCuongThai/hoiDapKhoa.js';
import { dongSoLieu, laySoLieu, type SoLieuKhoa } from './soLieuKhoa.js';

export interface SoDem {
  codeLab: { bai: number; bo: Array<{ slug: string; ten: string; bai: number; nhom: string[] }>; nhom: string[] };
  /** Mã môn (chữ hoa) ⇒ số đề mỗi loại. */
  de: { tong: number; mon: Record<string, { ten: string; loai: Record<string, number> }> };
  loTrinh: { nghe: Array<{ slug: string; ten: string }>; kyNang: Array<{ slug: string; ten: string }> };
  baiViet: number;
}

/** Đếm đúng như các trang: Code Lab (`getGroupsTree`, `getStats`), phòng thi (`deHien`), lộ trình, blog. */
async function docSoDem(): Promise<SoDem> {
  const [{ prisma }, { getGroupsTree, getStats }, { deHien }] = await Promise.all([import('../../config/database.js'), import('../codeLab.service.js'), import('../exam/deAn.js')]);
  const [cay, tk, de, rm, baiViet] = await Promise.all([
    getGroupsTree(), getStats(),
    deHien().then((where) => prisma.exam.findMany({ where, select: { kind: true, course: { select: { courseCode: true, title: true } } } })),
    prisma.$queryRaw<Array<{ slug: string; ten: string; type: string }>>`SELECT slug, title AS ten, type::text AS type FROM roadmaps WHERE status = 'PUBLISHED' ORDER BY id`,
    prisma.techTrendArticle.count({ where: { status: 'PUBLISHED', kind: 'ARTICLE' } }),
  ]);
  const mon: SoDem['de']['mon'] = {};
  for (const { kind, course: c } of de) { const m = (mon[(c.courseCode ?? c.title).toUpperCase()] ??= { ten: c.title, loai: {} }); m.loai[kind] = (m.loai[kind] ?? 0) + 1; }
  const nhom = (x: string) => rm.filter((r) => r.type.toLowerCase() === x).map(({ slug, ten }) => ({ slug, ten }));
  return { codeLab: gomCodeLab(cay, tk.exercises), de: { tong: de.length, mon }, loTrinh: { nghe: nhom('role'), kyNang: nhom('skill') }, baiViet };
}
/** THUẦN: một bộ có thể nằm ở nhiều nhóm, chỉ đếm một lần. */
export function gomCodeLab(cay: ReadonlyArray<{ name: string; tracks?: ReadonlyArray<{ slug: string; name: string; exerciseCount: number }> }>, tong?: number): SoDem['codeLab'] {
  const bo = new Map<string, SoDem['codeLab']['bo'][number]>();
  for (const g of cay) for (const t of g.tracks ?? []) { const b = bo.get(t.slug); if (b) b.nhom.push(g.name); else bo.set(t.slug, { slug: t.slug, ten: t.name, bai: t.exerciseCount, nhom: [g.name] }); }
  const ds = [...bo.values()].filter((b) => b.bai > 0); return { bai: tong ?? ds.reduce((n, b) => n + b.bai, 0), bo: ds, nhom: cay.filter((g) => g.tracks?.length).map((g) => g.name) };
}

const HAN_MS = 10 * 60_000; let bang: { d: SoDem; luc: number } | null = null; let dang: Promise<SoDem | null> | null = null; let hongToi = 0;
/** Quá hạn thì trả bản cũ và làm mới ở nền. Lần đầu chờ tối đa `choMs`. Không ném. */
export async function laySoDem(choMs = 2500): Promise<SoDem | null> {
  const nay = Date.now(); if (bang && nay - bang.luc < HAN_MS) return bang.d;
  if (!dang && nay >= hongToi) dang = docSoDem().then((d) => { bang = { d, luc: Date.now() }; return d; }).catch((e: unknown) => { hongToi = Date.now() + 60_000; logger.warn('số đếm của web: không đọc được', { error: e instanceof Error ? e.message : String(e) }); return null; }).finally(() => { dang = null; });
  if (bang) return bang.d; if (!dang) return null;
  let hen: NodeJS.Timeout | undefined; return Promise.race([dang, new Promise<null>((r) => { hen = setTimeout(() => r(null), choMs); })]).finally(() => clearTimeout(hen));
}
export const soDemHienCo = (): SoDem | null => bang?.d ?? null;
/** Chỉ cho test và bộ đo. */
export const datSoDem = (d: SoDem | null): void => { bang = d ? { d, luc: Date.now() } : null; hongToi = 0; };

// ─── Nhận diện (chữ đã bỏ dấu) ───────────────────────────────────────────────

const chuan = (s: string) => boDauThuong(s.slice(0, 600)).replace(/[^\p{L}\p{N}+#.]+/gu, ' ').replace(/\s+/g, ' ').trim();
const DEM = /\b(bao nhieu|may (bai|cau|de|bo|khoa|lo trinh|mo phong|nhom|loai|mon|nganh|khoi|ky|cap)|co may|tong (so|cong)|so luong|how many|number of|total|count)\b/;
const CHIA = /\b(chia|xep|sap|phan (loai|nhom)|nhom|danh muc|gom (nhung|may)|nhung (nhom|loai|khoi|nganh|bo|muc) (gi|nao)|(khoi )?nganh|chuyen nganh|to chuc|dat ten|(cap|muc) do|categor\w+|groups?|grouped|majors?|organi[sz]ed|divided|sections?)\b/;
const VE = {
  codeLab: /\bcode ?lab\b|\b(bai luyen|bai tap code|bo (bai|luyen)|exercises?)\b/, de: /\b(de thi|bao nhieu de|may de|phong thi|exams?|papers?|de (fe|pe|pt))\b/, loTrinh: /\b(lo trinh|roadmaps?)\b/,
  moPhong: /\b(mo phong|simulations?|os lab|net lab|dev lab|cpu lab)\b/, baiViet: /\b(bai viet|blog|articles?)\b/, academy: /\b(academy|fptu?|dai hoc|khung chuong trinh|chuyen nganh|nganh)\b/,
};
const so = (n: number) => n.toLocaleString('vi-VN');
const LUAT = 'Tổng số, cách chia nhóm và tên nhóm: chỉ nói đúng như trên. Điều người hỏi muốn biết mà ở đây không có thì nói là bạn chưa có số liệu chắc chắn và đưa link trang để họ xem, KHÔNG tự đếm từ các mục tìm được, KHÔNG tự đặt ra nhóm, cấp độ hay tên gọi.\n';

const dongNganh = (n: NganhHoc, en: boolean) => `${en ? n.en : n.vi}${n.hep.length ? ` (${en ? 'tracks' : 'ngành hẹp'}: ${n.hep.join(', ')})` : ''}`;
/** Tên hay gọi ⇒ ngành. */
const GOI_NGANH: ReadonlyArray<[RegExp, string]> = [
  [/\b(ky thuat phan mem|ktpm|software engineering|nganh se|se)\b/, 'Software Engineering'], [/\b(an toan thong tin|attt|information assurance|nganh ia)\b/, 'Information Assurance'], [/\b(tri tue nhan tao|artificial intelligence|nganh ai)\b/, 'Artificial Intelligence'],
];
const timNganh = (t: string): NganhHoc | undefined => {
  const ds = KHOI_NGANH.flatMap((k) => k.nganh); const g = GOI_NGANH.find(([re]) => re.test(t))?.[1];
  return ds.find((n) => n.en === g) ?? ds.find((n) => { const v = chuan(n.vi); return t.includes(v) || t.includes(chuan(n.en)); });
};

/** THUẦN: "bao nhiêu", "chia thế nào". */
export function khoiDemVaChia(cau: string, d: SoDem | null, o: { en?: boolean } = {}): string {
  const t = chuan(cau); const hoiDem = DEM.test(t); const hoiChia = CHIA.test(t); if (!hoiDem && !hoiChia) return '';
  const en = !!o.en; const L = (s: string) => pickLang(s, en ? 'en' : 'vi'); const dong: string[] = []; let co = false;
  if (VE.codeLab.test(t)) {
    co = true; if (d) {
      dong.push(`- Code Lab (https://cuongthai.com/code-lab): ${so(d.codeLab.bai)} bài luyện trong ${d.codeLab.bo.length} bộ, xếp thành các nhóm: ${d.codeLab.nhom.join(', ')}.`);
      const chu = new Set(t.split(' ')); const trung = d.codeLab.bo.map((b) => { const w = [...new Set(chuan(`${b.ten} ${b.slug.replace(/-/g, ' ')}`).split(' '))].filter((x) => x.length > 1 && !CHUNG.has(x)); return { b, n: w.filter((x) => chu.has(x) || (x === 'nodejs' && chu.has('node'))).length }; }).filter((x) => x.n > 0); const dinh = Math.max(0, ...trung.map((x) => x.n));
      for (const { b } of trung.filter((x) => x.n === dinh).slice(0, 6)) dong.push(`  - Bộ "${L(b.ten)}": ${so(b.bai)} bài, nhóm ${b.nhom.join(' và ')}, https://cuongthai.com/code-lab/${b.slug}`);
      if (hoiChia) for (const n of d.codeLab.nhom) dong.push(`  - ${n}: ${d.codeLab.bo.filter((b) => b.nhom.includes(n)).map((b) => `${L(b.ten)} (${b.bai})`).slice(0, 40).join(', ')}`);
    }
  }
  if (VE.de.test(t)) {
    co = true; if (d) {
      dong.push(`- Phòng thi (https://cuongthai.com/exam): ${so(d.de.tong)} đề của ${Object.keys(d.de.mon).length} môn.`);
      for (const ma of maMonTrong(cau)) { const m = d.de.mon[ma.toUpperCase()] ?? Object.entries(d.de.mon).find(([k]) => k.toLowerCase() === ma || (k.length === ma.length + 1 && k.toLowerCase().startsWith(ma)))?.[1]; dong.push(m ? `  - ${ma.toUpperCase()} (${L(m.ten)}): ${Object.values(m.loai).reduce((a, b) => a + b, 0)} đề, gồm ${Object.entries(m.loai).map(([k, n]) => `${n} đề ${k}`).join(', ')}` : `  - ${ma.toUpperCase()}: chưa tìm ra đề nào.`); }
    }
  }
  if (VE.loTrinh.test(t)) { co = true; if (d) dong.push(`- Lộ trình (https://cuongthai.com/roadmap): ${d.loTrinh.nghe.length + d.loTrinh.kyNang.length} lộ trình, chia hai nhóm: theo nghề (${d.loTrinh.nghe.length}: ${d.loTrinh.nghe.map((x) => L(x.ten)).join(', ')}) và theo kỹ năng (${d.loTrinh.kyNang.length}: ${d.loTrinh.kyNang.map((x) => L(x.ten)).join(', ')}).`); }
  if (VE.baiViet.test(t)) { co = true; if (d) dong.push(`- Blog (https://cuongthai.com/tech-trends): ${so(d.baiViet)} bài viết, chưa kể bản tin.`); }
  if (VE.moPhong.test(t)) {
    co = true; const dem = new Map<string, number>(); for (const m of MO_PHONG) { const k = m.link.split('?')[0]!; dem.set(k, (dem.get(k) ?? 0) + 1); }
    dong.push(`- Mô phỏng chạy từng bước: ${MO_PHONG.length} cái, nằm ở ${[...dem].map(([k, n]) => `https://cuongthai.com${k} (${n})`).join(', ')}. Không có thông tin nào về cấp độ khó của mô phỏng.`);
  }
  if (VE.academy.test(t) && (hoiChia || /\b(nganh|khoi|chuyen nganh|majors?)\b/.test(t))) {
    co = true; dong.push(`- Academy (https://cuongthai.com/academy) theo chương trình Đại học FPT, chia ${KHOI_NGANH.length} khối ngành; mỗi khối có ngành, rồi ngành hẹp, rồi khung 9 kỳ (kỳ 6 là kỳ thực tập OJT):`);
    for (const k of KHOI_NGANH) dong.push(`  - ${en ? k.en : k.vi} (${k.nganh.length} ${en ? 'majors' : 'ngành'}): ${k.nganh.map((n) => dongNganh(n, en)).join('; ')}`);
  } else if (VE.academy.test(t) && /\bky\b|\bterms?\b|\bsemesters?\b/.test(t)) { co = true; dong.push('- Academy (https://cuongthai.com/academy) xếp môn theo 9 kỳ của Đại học FPT, kỳ 6 là kỳ thực tập (OJT). Đừng lẫn với 15 kỳ của trang Khoá học.'); }
  if (!co) return '';
  return `\n## Số lượng và cách chia (máy chủ vừa đếm, khớp trang tương ứng)\n${dong.join('\n')}${dong.length ? '\n' : ''}${LUAT}`;
}
const CHUNG = new Set('luyen tap practice cham that bai bo code lab va the and on theo tung ngay trong trinh duyet bang chay tu may api design'.split(' '));

// ─── Mục lục ─────────────────────────────────────────────────────────────────

const SO_CHUONG = /\b(?:chuong|chapter|chap|section|phan|muc) (?:so |thu )?(\d{1,2})\b/;
const HOI_MUC_LUC = /\b(muc luc|gom (nhung |may )?(chuong|phan|gi|noi dung)|co (nhung )?(chuong|phan) (gi|nao)|nhung (chuong|phan) (gi|nao)|(chuong|phan) (gi|nao)|day (nhung )?gi|hoc (nhung )?gi|hoc duoc gi|noi (ve )?(cai )?gi|noi dung (khoa|gi|ra sao|the nao)|syllabus|outline|table of contents|what chapters|which chapters|what does .{0,40}(cover|teach)|chuong (dau|cuoi|dau tien|cuoi cung)|(first|last) chapter|curriculum of)\b/;
const NAY = /\b(khoa|mon|bai) (nay|do|kia)\b|\bthis course\b/;
const soCua = (ten: string): number | null => { const m = /\b(?:chuong|chapter|muc|section|phan|part|unit|bai|module)\s+(\d{1,2})\b/.exec(boDauThuong(ten)); return m ? Number(m[1]) : null; };
const gon = (s: string, n = 140) => s.replace(/[[\]<>\n\r]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);

/** Khoá người hỏi nhắc tới: theo mã môn, theo tên (phải trúng trọn tên ngắn của khoá hoặc slug), rồi khoá của trang đang mở. */
export function khoaDuocNhac(kho: KhoChuDe, cau: string, o: { trangKhoa?: string; cauTruoc?: string } = {}): Khoa[] {
  const ma = maMonTrong(cau); if (ma.length) return ma.flatMap((m) => kho.khoa.filter((k) => laMaMon(k, m)).slice(0, 2));
  const day = o.trangKhoa ? kho.khoa.find((k) => k.slug === o.trangKhoa) : undefined; if (day && NAY.test(chuan(cau))) return [day];
  const theo = (s: string) => {
    const t = ` ${chuan(s).replace(/\bnode js\b/g, 'nodejs')} `; const c = phanTichCauHoi(s, BO_MUC_LUC); const ung = khoaTheoTen(kho, c, { toiDa: 6 }).map((x) => kho.khoa.find((k) => k.slug === x.slug)!);
    // Đủ mọi chữ của tên (bản Anh, bản Việt hoặc slug) nằm trong câu thì chắc; không thì lấy khoá đầu nếu chữ hiếm nhất của câu nằm trong tên.
    const du = kho.khoa.filter((k) => !k.ma && [pickLang(k.ten, 'en'), pickLang(k.ten, 'vi'), k.slug.replace(/-/g, ' ')].some((n) => { const w = chuan(n.split(/[:(,]/)[0]!).split(' ').filter((x) => !TU_NOI.has(x)); return w.length > 0 && w.every((x) => t.includes(` ${x} `)); }))
      .sort((a, b) => b.slug.length - a.slug.length);
    return (du.length ? du : ung).slice(0, 1);
  };
  const ds = theo(cau); if (ds.length) return ds; if (day) return [day];
  return o.cauTruoc ? theo(o.cauTruoc) : [];
}
/** Các cách viết tên một khoá, đã tách chữ. Tính một lần cho mỗi khoá trong kho. */
const tenDaTach = new WeakMap<Khoa, string[][]>();
function tenCua(k: Khoa): string[][] {
  let t = tenDaTach.get(k); if (!t) { t = [pickLang(k.ten, 'en'), pickLang(k.ten, 'vi'), k.slug.replace(/-/g, ' ')].map((n) => chuan(n.split(/[:(,]/)[0]!).split(' ').filter((x) => !TU_NOI.has(x))).filter((w) => w.length); tenDaTach.set(k, t); } return t;
}
/** Tên khoá hiện rõ trong câu (đủ chữ của tên, của địa chỉ, hay tên gọi quen): chắc chắn, dùng được cho mọi kiểu câu hỏi. */
export function khoaTrongCau(kho: KhoChuDe, cau: string, toiDa = 3): Khoa[] {
  const t = ` ${chuan(cau).replace(/\b(node|express|next|nest) js\b/g, '$1js').replace(/\bk8s\b/g, 'kubernetes').replace(/\b(postgres|psql|postgre)\b/g, 'postgresql').replace(/\bspring\b(?! boot)/g, 'spring boot').replace(/\bnext\b(?=.{0,20}\bkhoa\b)/g, 'nextjs')} `;
  const ra: Array<{ k: Khoa; d: number }> = [];
  for (const k of kho.khoa) {
    if (k.ma) { const ma = k.ma.toLowerCase(); if (t.includes(` ${ma} `) || (/[a-z]$/.test(ma) && t.includes(` ${ma.slice(0, -1)} `))) ra.push({ k, d: 100 }); continue; }
    const goi = HOI_DAP_KHOA[k.slug]?.goi; const ten = tenCua(k).filter((w) => w.every((x) => t.includes(` ${x} `)));
    const d = Math.max(0, ...ten.map((w) => w.length * 10), goi?.test(t) ? 8 : 0); if (d) ra.push({ k, d });
  }
  return ra.sort((a, b) => b.d - a.d).slice(0, toiDa).map((x) => x.k);
}
/** THUẦN: mục lục gọn của khoá được nhắc tên, để trả lời được "khoá X có dạy Y không" dù câu không hỏi mục lục. */
export function khoiKhoaDuocNhac(cau: string, kho: KhoChuDe, o: { en?: boolean; trangKhoa?: string } = {}): string {
  const l = o.en ? 'en' : 'vi'; const day = o.trangKhoa ? kho.khoa.find((k) => k.slug === o.trangKhoa) : undefined; const ds = [...(day && NAY.test(chuan(cau)) ? [day] : []), ...khoaTrongCau(kho, cau)].filter((k, i, a) => k.mucLuc.length && a.indexOf(k) === i).slice(0, 3); if (!ds.length) return '';
  const y = phanTichCauHoi(cau, BO_MUC_LUC).y; const ra = ds.map((k) => {
    const i = kho.khoa.indexOf(k); const con = y.filter((c) => !c.cach.some((x) => x.every((w) => k.tuTen.has(w)))); const bai = con.length ? kho.chiMuc.tim(con, 400).filter((r) => kho.tai[r.doc]!.khoa === i && kho.tai[r.doc]!.bai).slice(0, 4).map((r) => kho.tai[r.doc]!.bai!) : [];
    return `- "${gon(pickLang(k.ten, l))}"${k.ma ? ` (${k.ma})` : ''} ${linkKhoa(k.slug)} [${k.dangSoan ? `ĐANG SOẠN, mới có ${k.soDaSoan}/${k.soBai} bài` : 'đã đủ bài'}]: ${k.mucLuc.slice(0, 40).map((c) => gon(pickLang(c.ten, l), 70)).join(' | ')}${bai.length ? `. Bài trong khoá có chữ của câu hỏi: ${bai.map((b) => `"${gon(pickLang(b.ten, l), 90)}" ${linkKhoa(k.slug)}/learn?lessonId=${b.id}`).join('; ')}` : ''}`;
  });
  return `\n## Mục lục của khoá được nhắc tên\n${ra.join('\n')}\n"Khoá X có dạy Y không": đối chiếu Y (kể cả tên tiếng Anh, tên gọi khác) với mục lục trên. Có thì nói Có, nêu đúng chương hoặc bài; không thấy thì nói "mình chưa thấy phần này trong mục lục" rồi chỉ khoá khác hợp hơn trong bản đồ web. Khoá ghi ĐANG SOẠN thì vẫn trả lời theo mục lục và nói rõ là đang soạn; khoá ghi "đã đủ bài" thì đừng nói là đang soạn.\n`;
}
const TU_NOI = new Set('and va the for cho a of cua voi with to'.split(' ')); const BO_MUC_LUC = new Set('noi muc luc gom nhung chuong tiep theo sau ke roi toi phan dung duoc chua cai next comes come after chapter contents outline syllabus cover'.split(' '));

/** THUẦN: chương được hỏi (và chương kế tiếp), hoặc cả mục lục. */
export function khoiMucLuc(cau: string, kho: KhoChuDe, o: { en?: boolean; trangKhoa?: string; cauTruoc?: string } = {}): string {
  const t = chuan(cau); const m = SO_CHUONG.exec(t); const hoi = HOI_MUC_LUC.test(t); if (!m && !hoi) return '';
  const ds = khoaDuocNhac(kho, cau, o).filter((k) => k.mucLuc.length).slice(0, 2); if (!ds.length) return '';
  const l = o.en ? 'en' : 'vi'; const ten = (s: string) => gon(pickLang(s, l)); const ra: string[] = [];
  for (const k of ds) {
    const ml = k.mucLuc; const bai = (i: number, n = 12) => ml[i]!.bai.slice(0, n).map((b) => gon(pickLang(b.ten, l), 90)).join(' · ') + (ml[i]!.bai.length > n ? ` … (${ml[i]!.bai.length} bài)` : '');
    ra.push(`Khoá "${ten(k.ten)}"${k.ma ? ` (${k.ma})` : ''} ${linkKhoa(k.slug)}: ${ml.length} mục, ${k.soBai} bài${k.dangSoan ? `. ĐANG SOẠN: mới có nội dung ở ${k.soDaSoan}/${k.soBai} bài, phần còn lại mới là khung; vẫn trả lời đúng mục lục dưới đây và nói rõ khoá đang soạn` : ''}.`);
    const n = m ? Number(m[1]) : null; let i = n === null ? -1 : ml.findIndex((c) => soCua(c.ten) === n); if (i < 0 && n !== null && !ml.some((c) => soCua(c.ten) !== null)) i = n >= 1 && n <= ml.length ? n - 1 : -1;
    if (i >= 0) {
      ra.push(`- Chương được hỏi: "${ten(ml[i]!.ten)}". Các bài: ${bai(i)}`, ml[i + 1] ? `- Chương KẾ TIẾP trong khoá: "${ten(ml[i + 1]!.ten)}". Các bài: ${bai(i + 1, 6)}` : '- Đây là phần cuối của khoá, không còn chương nào sau nó.');
      if (hoi && /\bmuc luc|nhung chuong|syllabus|outline/.test(t)) ra.push(`- Toàn bộ mục lục: ${ml.map((c) => ten(c.ten)).join(' | ')}`);
    } else {
      if (n !== null) ra.push(`- Khoá này KHÔNG có chương mang số ${n}; nói thẳng như vậy rồi đưa mục lục.`);
      ra.push(`- Mục lục đúng thứ tự: ${ml.slice(0, 45).map((c) => ten(c.ten)).join(' | ')}`);
    }
  }
  return `\n## Mục lục khoá (đọc từ trang khoá, đúng tên và thứ tự)\n${ra.join('\n')}\nHỏi chương nói gì thì tóm tắt từ tên chương và tên các bài ở trên, nêu tên chương, rồi nêu chương kế tiếp nếu được hỏi. "Kế tiếp" là chương kế tiếp trong cùng khoá, không phải khoá khác. Không thêm nội dung không có trong tên bài.\n`;
}

// ─── Academy theo mã môn, theo kỳ ────────────────────────────────────────────

const KY = /\b(?:hoc ky|ky|term|semester|sem) (?:thu |so )?(\d{1,2})\b|\b(\d)(?:st|nd|rd|th) (?:term|semester)\b/;
const HOI_ACADEMY = /\b(academy|fptu?|o truong|nganh|mon (hoc )?(cua )?truong|dai hoc|subjects?)\b/;
/** THUẦN. */
export function khoiAcademy(cau: string, kho: KhoChuDe, soLieu: readonly SoLieuKhoa[], d: SoDem | null, o: { en?: boolean; boGia?: boolean } = {}): string {
  const t = chuan(cau); const en = !!o.en; const l = en ? 'en' : 'vi'; const ra: string[] = []; const theoMa = (ma: string) => kho.khoa.filter((k) => laMaMon(k, ma.toLowerCase()));
  for (const ma of maMonTrong(cau)) {
    const ds = theoMa(ma).slice(0, 2); const M = ma.toUpperCase();
    if (!ds.length) { ra.push(`- ${M}: chưa tìm ra môn mang mã này trong Academy. Nói "mình chưa tìm ra môn mã này", nhắc họ xem lại mã, đừng đưa link nào cho mã này ngoài https://cuongthai.com/academy.`); continue; }
    for (const k of ds) {
      const s = soLieu.find((x) => x.slug === k.slug); const de = d?.de.mon[(k.ma ?? '').toUpperCase()]; const bo = d?.codeLab.bo.find((b) => b.slug.startsWith(`${ma}-`));
      ra.push(`- ${k.ma} "${gon(pickLang(k.ten, l))}": ${linkKhoa(k.slug)}${s ? ` · ${dongSoLieu(s, o)}` : ''}${k.moTa ? ` · ${gon(pickLang(k.moTa, l), 220)}` : ''}${de ? ` · phòng thi có ${Object.entries(de.loai).map(([a, n]) => `${n} đề ${a}`).join(', ')}` : ''}${bo ? ` · bài luyện: https://cuongthai.com/code-lab/${bo.slug} (${bo.bai} bài)` : ''}`);
    }
  }
  const mk = KY.exec(t); const ky = mk ? Number(mk[1] ?? mk[2]) : null;
  if (ky !== null && ky >= 1 && ky <= 9 && HOI_ACADEMY.test(t)) {
    const nganh = timNganh(t) ?? KHOI_NGANH[0]!.nganh[0]!; const mon = soLieu.filter((x) => new RegExp(`(?:^|\\D)${ky}(?:\\D|$)`).test(x.hocKy ?? ''));
    const ten = (ma: string) => { const k = theoMa(ma)[0]; return k ? `${k.ma} ${gon(pickLang(k.ten, l), 70)} ${linkKhoa(k.slug)}` : `${ma} (chưa có bài trên web)`; };
    ra.push(`- Kỳ ${ky} của Academy${ky === 6 ? ' (kỳ thực tập OJT)' : ''}: ${mon.length} môn tính mọi ngành.${nganh.ky?.[ky] ? ` Riêng ngành ${en ? nganh.en : nganh.vi} theo khung chương trình: ${nganh.ky[ky]!.split(' ').map(ten).join('; ')}.` : ''}`);
    if (!nganh.ky?.[ky] || mon.length <= 45) ra.push(`  Môn có trên web ở kỳ này: ${mon.slice(0, 60).map((x) => `${x.ma ?? ''} ${gon(pickLang(x.ten, l), 45)}`).join('; ')}${mon.length > 60 ? '; …' : ''}`);
    ra.push(`  Nói rõ danh sách trên là của ngành ${en ? nganh.en : nganh.vi}; ngành khác xem https://cuongthai.com/academy/so-do-mon-hoc. Đây là kỳ của Academy (9 kỳ của trường), khác 15 kỳ của trang Khoá học.`);
  }
  return ra.length ? `\n## Môn Academy khớp câu hỏi (máy chủ vừa đọc)\n${ra.join('\n')}\nTrả lời đúng thứ tiếng của người hỏi; link chép nguyên như trên, không tự ghép link từ mã môn.\n` : '';
}

export interface NguonCauTruc { soDem?: () => Promise<SoDem | null>; soLieu?: NguonTim['soLieu'] }
/** Ghép mọi khối của tệp này cho một lượt hỏi. Không bao giờ ném. */
export async function khoiCauTruc(cau: string, o: { en?: boolean; boGia?: boolean; trangKhoa?: string; cauTruoc?: string } & NguonCauTruc = {}): Promise<string> {
  try {
    const t = chuan(cau); const canDem = DEM.test(t) || CHIA.test(t); const canMuc = SO_CHUONG.test(t) || HOI_MUC_LUC.test(t); const canMon = maMonTrong(cau).length > 0 || (KY.test(t) && HOI_ACADEMY.test(t));
    const [d, kho, sl] = await Promise.all([canDem || canMon ? (o.soDem ?? laySoDem)() : null, layKhoChuDe(), canMon ? (o.soLieu ?? laySoLieu)() : []]);
    return khoiDemVaChia(cau, d, o) + (kho && canMon ? khoiAcademy(cau, kho, sl, d, o) : '') + (kho ? (canMuc && khoiMucLuc(cau, kho, o)) || khoiKhoaDuocNhac(cau, kho, o) : '');
  } catch (e) { logger.warn('cấu trúc web: bỏ qua', { error: e instanceof Error ? e.message : String(e) }); return ''; }
}
