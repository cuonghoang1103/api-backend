// Áp bản sửa nội dung cho các điểm ngữ pháp cũ (LangGrammarPoint), đọc từ content/ngu-phap-cu-sua/<nn>.json.
//   npx tsx scripts/ngu-phap-cu-sua.mts                       xem thử cả ba tiếng, không ghi gì
//   npx tsx scripts/ngu-phap-cu-sua.mts --nn=zh               xem thử một tiếng
//   npx tsx scripts/ngu-phap-cu-sua.mts --nn=zh --ghi         ghi thật
//   npx tsx scripts/ngu-phap-cu-sua.mts --hoan-tac [--ghi]    trả về giá trị cũ cũng từ tệp json đó
//   npx tsx scripts/ngu-phap-cu-sua.mts --jpd113 [--hoan-tac] [--ghi]   CHỈ bộ JPD113; không có cờ này thì bộ đó không bao giờ chạy
//   npx tsx scripts/ngu-phap-cu-sua.mts --chua-chac [--nn=zh] [--hoan-tac] [--ghi]   CHỈ các chỗ mức C (<nn>-chua-chac.json); không có cờ này thì không bao giờ chạy
// Mức: A máy kiểm được hoặc hiển nhiên; B quy tắc phổ thông có nguồn, hoặc chỉ sửa cho khớp chính bài; C chưa chắc, người phải xem từng chỗ. Nguồn: nguon.json.
// JPD113 duyệt riêng vì mỗi lần đưa web, deploy.sh nạp lại các mục đó từ content/grammar/jpd113-grammar.mjs.
// Chỉ đổi trường nào đang có đúng giá trị nguồn; khác thì bỏ qua và báo. Không tạo, không xoá, không đổi id, level, order.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const TIENG = ['zh', 'ja', 'en'] as const;
export const TEP_JPD113 = 'ja-jpd113';
export const tepChuaChac = (nn: string) => `${nn}-chua-chac`;
export type Bo = 'chung' | 'jpd113' | 'chua-chac';
const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const COT = ['title', 'structure', 'explanation', 'commonMistakes', 'comparedWith'] as const;
type Cot = (typeof COT)[number];
const VI_DU = /^examples\[(\d+)\]\.(sentence|pronunciation|meaningVi)$/;

export type MucSua = { nn: string; level: string | null; title: string; truong: string; cu: string | null; moi: string | null; loai: string; lyDo: string; muc: 'A' | 'B' | 'C'; canCu?: 'kiem-duoc' | 'theo-bai'; nguon?: string[]; doiChieu?: 'ung-ho' | 'mot-phan' | 'trai' | 'chua-co'; ghiChu?: string };
export type BanGhi = { id: number; level: string | null; title: string; structure: string; explanation: unknown; examples: unknown; commonMistakes: string | null; comparedWith: string | null };
export type Chieu = 'sua' | 'hoan-tac';
export type ThayDoi = { id: number; title: string; data: Partial<Record<Cot | 'examples', unknown>>; soTruong: number };
export type KetQua = { doi: ThayDoi[]; daXong: number; lech: { title: string; truong: string; dangCo: unknown }[]; khongThay: string[]; trung: string[] };

/** Đọc một trường; thiếu khoá hoặc thiếu ví dụ thì trả undefined để không bị coi là null. */
export function docTruong(b: BanGhi, truong: string): unknown {
  const m = VI_DU.exec(truong);
  if (!m) return (COT as readonly string[]).includes(truong) ? b[truong as Cot] : undefined;
  const v = Array.isArray(b.examples) ? (b.examples[Number(m[1])] as Record<string, unknown> | undefined) : undefined;
  return v && typeof v === 'object' ? (v[m[2]] ?? null) : undefined;
}

/** Lỗi trong tệp json: trường lạ, cũ trùng mới, một trường ghi hai lần, mục nằm sai bộ. */
export function soatTep(sua: MucSua[], nn: string, bo: Bo = 'chung'): string[] {
  const jpd113 = bo === 'jpd113';
  const loi: string[] = []; const thay = new Set<string>();
  for (const s of sua) {
    const ten = `${s.level} | ${s.title} | ${s.truong}`;
    if (s.nn !== nn) loi.push(`sai tiếng: ${ten}`);
    if ((s.level === 'JPD113') !== jpd113) loi.push(`${jpd113 ? 'chỉ được có JPD113' : 'JPD113 phải nằm ở tệp riêng'}: ${ten}`);
    if (!['A', 'B', 'C'].includes(s.muc)) loi.push(`thiếu mức A/B/C: ${ten}`);
    else if (!jpd113 && (s.muc === 'C') !== (bo === 'chua-chac')) loi.push(`${s.muc === 'C' ? 'mức C phải nằm ở tệp chua-chac' : 'tệp chua-chac chỉ được có mức C'}: ${ten}`);
    if (!jpd113 && s.truong === 'title' && s.muc !== 'C') loi.push(`đổi tên mục phải là mức C: ${ten}`);
    if (s.muc === 'B' && !s.nguon?.length && s.canCu !== 'theo-bai') loi.push(`mức B thiếu nguồn: ${ten}`);
    if (!(COT as readonly string[]).includes(s.truong) && !VI_DU.test(s.truong)) loi.push(`trường lạ: ${ten}`);
    if (s.cu === s.moi) loi.push(`cũ trùng mới: ${ten}`);
    if (!s.moi?.trim()) loi.push(`giá trị mới rỗng: ${ten}`);
    if (s.truong === 'title' && (s.moi?.length ?? 0) > 255) loi.push(`tiêu đề quá 255 chữ: ${ten}`);
    if (s.truong === 'title' && s.cu !== s.title) loi.push(`tiêu đề cũ không khớp khoá: ${ten}`);
    if (!s.lyDo?.trim()) loi.push(`thiếu lý do: ${ten}`);
    if (thay.has(ten)) loi.push(`ghi hai lần: ${ten}`);
    thay.add(ten);
  }
  return loi;
}

/** Tính thay đổi, không đụng tới bản ghi đầu vào. `doiTen` là các chỗ đổi tên mục ở mọi bộ, để bộ này vẫn tìm ra mục mà bộ kia đã đổi tên. Ba trường của một ví dụ đi cùng nhau: lệch một trường thì bỏ cả ví dụ. */
export function lapKeHoach(banGhi: BanGhi[], sua: MucSua[], chieu: Chieu = 'sua', doiTen: MucSua[] = sua): KetQua {
  const kq: KetQua = { doi: [], daXong: 0, lech: [], khongThay: [], trung: [] };
  const nhom = new Map<string, MucSua[]>();
  for (const s of sua) { const k = `${s.level ?? ''}\u0000${s.title}`; nhom.set(k, [...(nhom.get(k) ?? []), s]); }
  for (const ds of nhom.values()) {
    const { level, title } = ds[0];
    const tenMoi = doiTen.find((s) => s.truong === 'title' && s.level === level && s.title === title)?.moi;
    const khop = banGhi.filter((b) => b.level === level && (b.title === title || b.title === tenMoi));
    if (khop.length !== 1) { (khop.length ? kq.trung : kq.khongThay).push(`${level} | ${title}`); continue; }
    const b = khop[0];
    const can = new Map<string, { truong: string; dich: string | null }[]>(); const hong = new Set<string>();
    for (const s of ds) {
      const [nguon, dich] = chieu === 'sua' ? [s.cu, s.moi] : [s.moi, s.cu];
      const co = docTruong(b, s.truong); const khoi = s.truong.split('.')[0];
      if (co === dich) kq.daXong++;
      else if (co === nguon) can.set(khoi, [...(can.get(khoi) ?? []), { truong: s.truong, dich }]);
      else { hong.add(khoi); kq.lech.push({ title: `${level} | ${title}`, truong: s.truong, dangCo: co }); }
    }
    const data: ThayDoi['data'] = {}; let soTruong = 0;
    for (const [khoi, ds2] of can) {
      if (hong.has(khoi)) { for (const d of ds2) kq.lech.push({ title: `${level} | ${title}`, truong: `${d.truong} (bỏ theo vì cùng ví dụ)`, dangCo: docTruong(b, d.truong) }); continue; }
      for (const { truong, dich } of ds2) {
        const m = VI_DU.exec(truong); soTruong++;
        if (!m) { data[truong as Cot] = dich; continue; }
        const vd = (data.examples ??= structuredClone(b.examples)) as Record<string, unknown>[];
        vd[Number(m[1])][m[2]] = dich;
      }
    }
    if (soTruong) kq.doi.push({ id: b.id, title: `${level} | ${title}`, data, soTruong });
  }
  return kq;
}

export function docTep(ten: string): MucSua[] | null {
  const f = path.join(GOC, 'content/ngu-phap-cu-sua', `${ten}.json`);
  return existsSync(f) ? (JSON.parse(readFileSync(f, 'utf8')) as MucSua[]) : null;
}

/** Mọi chỗ đổi tên mục của một tiếng, ở cả bộ chung lẫn bộ chưa chắc. */
export const docDoiTen = (nn: string): MucSua[] => [nn, tepChuaChac(nn)].flatMap((t) => docTep(t) ?? []).filter((s) => s.truong === 'title');

/** Tệp nguồn JPD113 đang ở bản nào so với bộ sửa. null: cây làm việc không có tệp nguồn. */
export async function banNguonJpd113(sua: MucSua[]): Promise<'cũ' | 'mới' | 'lẫn' | null> {
  const f = path.join(GOC, 'content/grammar/jpd113-grammar.mjs');
  if (!existsSync(f)) return null;
  const { GRAMMAR } = (await import(pathToFileURL(f).href)) as { GRAMMAR: BanGhi[] };
  const co = sua.map((s) => { const g = GRAMMAR.find((x) => x.title === s.title); const v = g && docTruong(g, s.truong); return v === s.cu ? 'cũ' : v === s.moi ? 'mới' : 'lẫn'; });
  return co.every((c) => c === 'cũ') ? 'cũ' : co.every((c) => c === 'mới') ? 'mới' : 'lẫn';
}

type DongDb = BanGhi & { updatedAt: Date };
/** Phần của Prisma mà bản này dùng, để ca kiểm thay bằng kho giả. */
export type Kho = { langGrammarPoint: { findMany(a: { where: { language: { code: string } } }): Promise<DongDb[]>; updateMany(a: { where: { id: number; updatedAt: Date }; data: ThayDoi['data'] }): Promise<{ count: number }> } };

/** Một lượt xem thử hoặc ghi, chạy bên trong giao dịch. Lỗi giữa chừng thì ném ra để giao dịch huỷ hết. */
export async function apDung(tx: Kho, viec: { nn: string; sua: MucSua[]; doiTen?: MucSua[] }[], chieu: Chieu, ghi: boolean, ghiNhan: (s: string) => void = console.log) {
  for (const { nn, sua, doiTen } of viec) {
    const ds = await tx.langGrammarPoint.findMany({ where: { language: { code: nn } } });
    const kq = lapKeHoach(ds, sua, chieu, doiTen);
    const n = kq.doi.reduce((t, d) => t + d.soTruong, 0);
    ghiNhan(`\n${nn}: ${kq.doi.length} điểm, ${n} trường ${ghi ? 'được đổi' : 'sẽ đổi'}; ${kq.daXong} trường đã đúng sẵn; ${kq.lech.length} trường lệch, bỏ qua`);
    if (!ghi) for (const d of kq.doi) ghiNhan(`  ~ ${d.title} (${d.soTruong})`);
    for (const l of kq.lech) ghiNhan(`  ! lệch ${l.title} | ${l.truong} | đang có: ${JSON.stringify(l.dangCo)?.slice(0, 120)}`);
    for (const t of kq.khongThay) ghiNhan(`  ! không thấy ${t}`);
    for (const t of kq.trung) ghiNhan(`  ! nhiều bản ghi cùng tên, bỏ qua ${t}`);
    if (!ghi) continue;
    for (const d of kq.doi) {
      // updatedAt làm khoá: có người vừa sửa thì huỷ cả lượt thay vì ghi đè.
      const { count } = await tx.langGrammarPoint.updateMany({ where: { id: d.id, updatedAt: ds.find((b) => b.id === d.id)!.updatedAt }, data: d.data });
      if (count !== 1) throw new Error(`${nn} | ${d.title}: bản ghi vừa bị sửa, huỷ cả lượt`);
    }
  }
}

async function chay(argv: string[]) {
  const la = argv.filter((a) => !/^--(ghi|hoan-tac|jpd113|chua-chac|nn=(zh|ja|en))$/.test(a));
  if (la.length) throw new Error(`Tham số lạ: ${la.join(' ')}`);
  const ghi = argv.includes('--ghi'); const chieu: Chieu = argv.includes('--hoan-tac') ? 'hoan-tac' : 'sua';
  const chon = argv.find((a) => a.startsWith('--nn='))?.slice(5);
  const jpd113 = argv.includes('--jpd113');
  const chuaChac = argv.includes('--chua-chac');
  if (jpd113 && (chon || chuaChac)) throw new Error('--jpd113 chạy riêng, không đi cùng --nn hay --chua-chac');
  const bo: Bo = jpd113 ? 'jpd113' : chuaChac ? 'chua-chac' : 'chung';
  const viec: { nn: string; sua: MucSua[]; doiTen: MucSua[] }[] = [];
  for (const ten of jpd113 ? [TEP_JPD113] : (chon ? [chon] : [...TIENG]).map((n) => (chuaChac ? tepChuaChac(n) : n))) {
    const sua = docTep(ten); const nn = ten.slice(0, 2);
    if (!sua) { console.log(`${ten}: chưa có tệp sửa`); continue; }
    const loi = soatTep(sua, nn, bo);
    if (loi.length) throw new Error(`Tệp ${ten}.json có lỗi:\n${loi.join('\n')}`);
    viec.push({ nn, sua, doiTen: docDoiTen(nn) });
  }
  if (jpd113 && viec.length) {
    const nguon = await banNguonJpd113(viec[0].sua); const muon = chieu === 'sua' ? 'mới' : 'cũ';
    console.log(`Nguồn content/grammar/jpd113-grammar.mjs: bản ${nguon ?? 'không có trong cây này'}.`);
    if (nguon !== muon) console.log(`! Nguồn chưa phải bản ${muon}: lần đưa web sau, seed sẽ ghi các mục JPD113 theo nguồn, đè lên lượt này.`);
  }
  if (chuaChac) console.log('! Bộ mức C: chưa chắc, phải xem từng chỗ trước khi thêm --ghi.');
  const { PrismaClient } = await import('@prisma/client');
  const prisma = new PrismaClient();
  try {
    await prisma.$transaction((tx) => apDung(tx as unknown as Kho, viec, chieu, ghi), { timeout: 120_000, maxWait: 10_000 });
    console.log(ghi ? '\nĐã ghi xong.' : '\nChỉ xem thử, chưa ghi gì. Thêm --ghi để ghi.');
  } finally { await prisma.$disconnect(); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  chay(process.argv.slice(2)).catch((e) => { console.error(e instanceof Error ? e.message : e); process.exitCode = 1; });
}
