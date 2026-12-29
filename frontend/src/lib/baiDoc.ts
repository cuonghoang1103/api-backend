/**
 * Bài đọc ngoại ngữ, phần thuần (DOCNGHE2912): tách câu, cách đọc trên chữ, lời dịch cạnh câu, lọc cấp, chấm bài.
 *
 * Bài soạn đủ (`content/ctlanguage/bai-doc/<tiếng>/*.json`, nạp bằng `scripts/ctlanguage/nap-bai-doc.mjs`) nằm trong cột `content` sẵn có:
 *   <div data-bai-doc="{JSON}"></div><p>đoạn một…</p><p>đoạn hai…</p>
 * Phần <p> vẫn là HTML thường nên chỗ nào chỉ biết đọc HTML thì vẫn đúng. Bài cũ hoặc bài bị sửa tay ở trang quản trị không còn
 * khối JSON (hoặc JSON lệch chữ với đoạn văn) thì lùi về HTML: tự tách câu, dịch theo đoạn nếu số đoạn khớp.
 *
 * Cách đọc viết trong ngoặc như sách học: {漢字|かんじ}, {每天|měitiān}.
 */
import { xepCap } from './xepCap';

export type NnDoc = 'en' | 'ja' | 'zh';
/** Một mảnh chữ, có thể có cách đọc in trên đầu. */
export interface Manh { chu: string; doc?: string }
export interface CauDoc { /** có ngoặc cách đọc */ goc: string; /** chữ trơn */ chu: string; viet?: string }
export interface DoanDoc { cau: CauDoc[]; viet?: string }
export interface TuDoc { chu: string; doc?: string; nghia: string }
export interface BaiMo {
  tuaViet?: string; gioiThieu?: string; doan: DoanDoc[]; tuVung: TuDoc[];
  coCachDoc: boolean;
  /** Bản dịch không khớp số đoạn: hiện cả khối ở cuối bài. */
  dichRoi?: string[];
}
interface GoiBai { v: 1; tuaViet?: string; gioiThieu?: string; doan: { t: string; v: string }[][]; tuVung?: TuDoc[] }

const NGOAC = /\{([^|{}]+)\|([^|{}]+)\}/g;
export const boDoc = (goc: string): string => goc.replace(NGOAC, '$1');
/** "{私|わたし}は" ⇒ [{私, わたし}, {は}] */
export function tachDoc(goc: string): Manh[] {
  const ra: Manh[] = [];
  let i = 0;
  for (const m of goc.matchAll(NGOAC)) {
    if (m.index > i) ra.push({ chu: goc.slice(i, m.index) });
    ra.push({ chu: m[1]!, doc: m[2]! });
    i = m.index + m[0].length;
  }
  if (i < goc.length) ra.push({ chu: goc.slice(i) });
  return ra;
}

/**
 * Ghép cách đọc với chỗ cắt từ của trình duyệt: mỗi từ chạm được là một nhóm mảnh. Chỗ cắt rơi vào giữa một cụm có cách đọc
 * thì hai từ nhập làm một, vì không tách được cách đọc của cụm ("{今日|きょう}").
 */
export function gopTu(goc: string, tach: (chu: string) => { chu: string; laTu: boolean }[]): { chu: string; laTu: boolean; manh: Manh[] }[] {
  const manh = tachDoc(goc);
  const chu = manh.map((m) => m.chu).join('');
  const cam = new Set<number>();
  let p = 0;
  for (const m of manh) { if (m.doc) for (let k = p + 1; k < p + m.chu.length; k++) cam.add(k); p += m.chu.length; }
  const nhom: { tu: number; den: number; laTu: boolean }[] = [];
  p = 0;
  for (const t of tach(chu)) {
    const cuoi = nhom[nhom.length - 1];
    if (cuoi && cam.has(p)) { cuoi.den = p + t.chu.length; cuoi.laTu ||= t.laTu; } else nhom.push({ tu: p, den: p + t.chu.length, laTu: t.laTu });
    p += t.chu.length;
  }
  return nhom.map((n) => {
    const trong: Manh[] = [];
    let q = 0;
    for (const m of manh) {
      const a = Math.max(q, n.tu), b = Math.min(q + m.chu.length, n.den);
      if (a < b) trong.push(m.doc ? { chu: m.chu, doc: m.doc } : { chu: m.chu.slice(a - q, b - q) });
      q += m.chu.length;
    }
    return { chu: chu.slice(n.tu, n.den), laTu: n.laTu, manh: trong };
  });
}
/** Tiếng Trung soạn sẵn từng từ trong ngoặc: dùng đúng chỗ cắt đó, khỏi để trình duyệt đoán. */
export const tuSoanSan = (goc: string) => tachDoc(goc).flatMap((m) => (m.doc ? [{ chu: m.chu, laTu: true, manh: [m] }] : [{ chu: m.chu, laTu: false, manh: [m] }]));

const THUC: Record<string, string> = { '&nbsp;': ' ', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&#34;': '"', '&#124;': '|', '&apos;': "'", '&amp;': '&' };
export const goThucThe = (s: string): string => s.replace(/&(?:nbsp|lt|gt|quot|#39|#34|#124|apos|amp);/g, (m) => THUC[m]!);
/** HTML của trình soạn thảo ⇒ các đoạn chữ trơn. */
export function htmlThanhDoan(html: string): string[] {
  return goThucThe(html.replace(/<\s*br\s*\/?\s*>/gi, '\n').replace(/<\/\s*(p|div|h[1-6]|li|tr|blockquote)\s*>/gi, '\n').replace(/<[^>]*>/g, ''))
    .split(/\n+/).map((s) => s.replace(/[ \t]+/g, ' ').trim()).filter(Boolean);
}

/** Tách câu cho bài chưa soạn theo câu. Dấu đóng ngoặc, nháy đi cùng câu đứng trước; tiếng Anh cần dấu cách và chữ hoa hay nháy mở phía sau. */
export function tachCau(doan: string, nn: NnDoc): string[] {
  const re = nn === 'en' ? /(?<=[.!?…]["”’')\]]*)\s+(?=["“‘'(]*[A-ZÀ-Ỹ0-9])/u : /(?<=[。！？!?…][」』”’）)]*)(?![。！？!?…」』”’）)])/u;
  const ra: string[] = [];
  for (const c of doan.split(re).map((x) => x.trim()).filter(Boolean)) {
    const truoc = ra[ra.length - 1];
    if (nn === 'en' && truoc && /(?:^|\s)(?:Mr|Mrs|Ms|Dr|St|vs|e\.g|i\.e|No)\.$/.test(truoc)) ra[ra.length - 1] = `${truoc} ${c}`;
    // 「…」と言いました: câu còn nối tiếp sau ngoặc đóng thì không cắt.
    else if (nn !== 'en' && truoc && /[」』”’）)]$/.test(truoc) && /^(?:と|って|の|は|が|を|も|に|で|，|,|、)/.test(c)) ra[ra.length - 1] = truoc + c;
    else ra.push(c);
  }
  return ra;
}

const chuoi = (x: unknown): x is string => typeof x === 'string' && x.trim() !== '';
function docGoi(html: string): GoiBai | null {
  const m = /<div data-bai-doc="([^"]*)"[^>]*><\/div>/.exec(html);
  if (!m) return null;
  try {
    const g = JSON.parse(goThucThe(m[1]!)) as GoiBai;
    if (g?.v !== 1 || !Array.isArray(g.doan) || !g.doan.length) return null;
    return g.doan.every((d) => Array.isArray(d) && d.length > 0 && d.every((c) => chuoi(c?.t) && chuoi(c?.v))) ? g : null;
  } catch { return null; }
}
const bo = (s: string) => s.replace(/\s+/g, '');

export function moBai(bai: { content?: string | null; translation?: string | null }, nn: NnDoc): BaiMo {
  const html = typeof bai.content === 'string' ? bai.content : '';
  const doanHtml = htmlThanhDoan(html);
  const g = docGoi(html);
  if (g && bo(g.doan.flat().map((c) => boDoc(c.t)).join('')) === bo(doanHtml.join(''))) {
    const noi = nn === 'en' ? ' ' : '';
    return {
      tuaViet: g.tuaViet, gioiThieu: g.gioiThieu, tuVung: (g.tuVung ?? []).filter((t) => chuoi(t?.chu) && chuoi(t?.nghia)),
      doan: g.doan.map((d) => ({ cau: d.map((c) => ({ goc: c.t + noi, chu: boDoc(c.t), viet: c.v })), viet: d.map((c) => c.v).join(' ') })),
      coCachDoc: g.doan.some((d) => d.some((c) => c.t.includes('|'))),
    };
  }
  const dich = htmlThanhDoan(typeof bai.translation === 'string' ? bai.translation : '');
  const khop = dich.length === doanHtml.length;
  return {
    // Lệch chữ (có người sửa bài ở trang quản trị): tựa, giới thiệu, từ vẫn dùng được.
    tuaViet: g?.tuaViet, gioiThieu: g?.gioiThieu, tuVung: g?.tuVung ?? [],
    doan: doanHtml.map((d, i) => ({ cau: tachCau(d, nn).map((c) => ({ goc: nn === 'en' ? `${c} ` : c, chu: c })), viet: khop ? dich[i] : undefined })),
    coCachDoc: false,
    dichRoi: !khop && dich.length ? dich : undefined,
  };
}

/** Ước phút đọc của người đang học: Anh 110 từ/phút, Nhật 220 chữ/phút, Trung 160 chữ/phút. */
export function phutDoc(bai: BaiMo, nn: NnDoc): number {
  const chu = bai.doan.flatMap((d) => d.cau.map((c) => c.chu)).join(' ');
  const n = nn === 'en' ? chu.split(/\s+/).filter(Boolean).length / 110 : (chu.match(/[\p{L}\p{N}]/gu)?.length ?? 0) / (nn === 'ja' ? 220 : 160);
  return Math.max(1, Math.round(n));
}

// ─── Cấp ─────────────────────────────────────────────────────────────────────

/** Bài ghi khoảng cấp ("B1-B2") thuộc cả hai cấp. */
export const thuocCap = (capBai: string | null | undefined): string[] => {
  if (!capBai) return [];
  const m = /^([ABC])([12])\s*[-–]\s*([ABC])([12])$/i.exec(capBai.trim());
  if (m) return [`${m[1]}${m[2]}`.toUpperCase(), `${m[3]}${m[4]}`.toUpperCase()];
  return [capBai.trim().replace(/^HSK\s+/i, 'HSK')];
};
export const cacCap = (ds: readonly { level?: string | null }[]): string[] => xepCap([...new Set(ds.flatMap((x) => thuocCap(x.level)))]);
export const locCap = <T extends { level?: string | null }>(ds: readonly T[], cap: string | null): T[] => (cap ? ds.filter((x) => thuocCap(x.level).includes(cap)) : [...ds]);
/** Gom theo cấp dễ → khó (khoảng cấp đứng ở cấp thấp); bài chưa ghi cấp đứng cuối, `cap` = null. Trong một cấp giữ thứ tự gốc. */
export function gomCap<T extends { level?: string | null }>(ds: readonly T[]): { cap: string | null; bai: T[] }[] {
  const dau = (x: T) => thuocCap(x.level)[0] ?? null;
  const cap = xepCap([...new Set(ds.map(dau).filter((c): c is string => c !== null))]);
  const ra: { cap: string | null; bai: T[] }[] = cap.map((c) => ({ cap: c, bai: ds.filter((x) => dau(x) === c) }));
  const le = ds.filter((x) => dau(x) === null);
  return le.length ? [...ra, { cap: null, bai: le }] : ra;
}
/** Cấp nhập môn: mặc định xem từng câu một dòng. */
export const capNhapMon = (cap: string | null | undefined): boolean => /^(A1|A2|N5|N4|HSK ?[12])$/i.test(cap ?? '');

// ─── Chấm ────────────────────────────────────────────────────────────────────

export function chamBai(cau: readonly { id: string; kind: string; correctIndex?: number }[], chon: Readonly<Record<string, number | undefined>>) {
  const tn = cau.filter((c) => c.kind === 'mc');
  const dung = tn.filter((c) => chon[c.id] === c.correctIndex).length;
  const conThieu = tn.filter((c) => chon[c.id] == null).length;
  return { tong: tn.length, dung, conThieu, phanTram: tn.length ? Math.round((dung / tn.length) * 100) : 0 };
}
