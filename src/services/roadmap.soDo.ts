/**
 * Dữ liệu cho SƠ ĐỒ lộ trình (22/12/2026) — sơ đồ một lộ trình (trục chặng, bước học / thực hành hai bên) và sơ đồ
 * "Toàn cảnh" (lộ trình nào nên học trước lộ trình nào).
 *
 * Không có cột mới trong CSDL: dữ liệu soạn tay nằm cạnh bài đọc trong content/roadmap/<slug>.json
 *   "<chặng> › <tiêu đề>": { …, "soDo": { loai, phut, batBuoc, canTruoc: ["<chặng> › <tiêu đề>"], lamDuoc } }
 *   "_chang": { "<nhãn chặng>": { "tenNgan": "…" } }
 * Bước chưa soạn `soDo` ⇒ SUY RA (loại theo tiêu đề, phút theo độ dài bài đọc, bắt buộc theo `kind`, bước cần trước =
 * bước chính liền trước) nên client luôn nhận đủ trường. Phút là ƯỚC TÍNH để xếp lịch, không phải số đo.
 *
 * Mọi hàm ở đây thuần (trừ `docSoDo` đọc tệp) — test ở roadmap.soDo.test.ts.
 */
import fs from 'node:fs';
import path from 'node:path';
import { khoaBuoc } from './roadmap.noiDung.js';

export type LoaiBuoc = 'hoc' | 'thuc-hanh' | 'kiem-tra' | 'du-an';
export type NhomLoTrinhId = 'nen-tang' | 'nghe' | 'ky-nang' | 'di-lam' | 'san-pham';

export interface SoDoBuoc { loai?: LoaiBuoc; phut?: number; batBuoc?: boolean; canTruoc?: string[]; lamDuoc?: string }
export interface SoDoBuocDto { loaiBuoc: LoaiBuoc; phut: number; batBuoc: boolean; canTruoc: number[]; lamDuoc: string | null }

/** Nhóm + lộ trình nên học trước. Thứ tự khai trong một nhóm = thứ tự nên xem. `truoc` không được tạo vòng (có test). */
export const TOAN_CANH: Record<string, { nhom: NhomLoTrinhId; truoc: string[] }> = {
  // Nền tảng — ai cũng cần, học trước khi chọn nghề
  'sinh-vien-se': { nhom: 'nen-tang', truoc: [] },
  'tu-duy-giai-quyet-van-de': { nhom: 'nen-tang', truoc: [] },
  'lap-trinh-co-ban': { nhom: 'nen-tang', truoc: [] },
  git: { nhom: 'nen-tang', truoc: [] },
  'linux-co-ban': { nhom: 'nen-tang', truoc: [] },
  'mang-may-tinh': { nhom: 'nen-tang', truoc: ['linux-co-ban'] },
  'go-loi-co-phuong-phap': { nhom: 'nen-tang', truoc: ['lap-trinh-co-ban', 'git'] },
  dsa: { nhom: 'nen-tang', truoc: ['lap-trinh-co-ban', 'tu-duy-giai-quyet-van-de'] },
  sql: { nhom: 'nen-tang', truoc: ['tu-duy-giai-quyet-van-de'] },
  // Nghề
  frontend: { nhom: 'nghe', truoc: ['tu-duy-giai-quyet-van-de', 'git'] },
  backend: { nhom: 'nghe', truoc: ['git', 'sql'] },
  fullstack: { nhom: 'nghe', truoc: ['frontend', 'backend'] },
  devops: { nhom: 'nghe', truoc: ['linux-co-ban', 'mang-may-tinh', 'backend'] },
  qa: { nhom: 'nghe', truoc: ['tu-duy-giai-quyet-van-de', 'git'] },
  'ai-engineer': { nhom: 'nghe', truoc: ['python', 'backend'] },
  fde: { nhom: 'nghe', truoc: ['lap-trinh-co-ban', 'git'] },
  'cloud-architect': { nhom: 'nghe', truoc: ['devops', 'system-design'] },
  'software-architect': { nhom: 'nghe', truoc: ['backend', 'system-design'] },
  'cyber-security': { nhom: 'nghe', truoc: ['linux-co-ban', 'mang-may-tinh', 'lap-trinh-co-ban'] },
  'data-analyst': { nhom: 'nghe', truoc: ['sql'] },
  'data-scientist': { nhom: 'nghe', truoc: ['python', 'data-analyst'] },
  'data-engineer': { nhom: 'nghe', truoc: ['python', 'sql'] },
  android: { nhom: 'nghe', truoc: ['git'] },
  ios: { nhom: 'nghe', truoc: ['git'] },
  'game-dev': { nhom: 'nghe', truoc: ['dsa', 'git'] },
  blockchain: { nhom: 'nghe', truoc: ['backend'] },
  // Kỹ năng / công nghệ
  'nguoi-kiem-soat-ai': { nhom: 'ky-nang', truoc: ['tu-duy-giai-quyet-van-de', 'go-loi-co-phuong-phap'] },
  typescript: { nhom: 'ky-nang', truoc: ['git'] },
  react: { nhom: 'ky-nang', truoc: ['typescript'] },
  nodejs: { nhom: 'ky-nang', truoc: ['typescript', 'sql'] },
  java: { nhom: 'ky-nang', truoc: ['lap-trinh-co-ban'] },
  python: { nhom: 'ky-nang', truoc: ['lap-trinh-co-ban'] },
  docker: { nhom: 'ky-nang', truoc: ['git', 'linux-co-ban'] },
  kubernetes: { nhom: 'ky-nang', truoc: ['docker'] },
  mongodb: { nhom: 'ky-nang', truoc: ['sql'] },
  'system-design': { nhom: 'ky-nang', truoc: ['backend'] },
  'claude-code': { nhom: 'ky-nang', truoc: ['git', 'nguoi-kiem-soat-ai'] },
  'vibe-coding': { nhom: 'ky-nang', truoc: ['nguoi-kiem-soat-ai'] },
  openclaw: { nhom: 'ky-nang', truoc: ['claude-code'] },
  go: { nhom: 'ky-nang', truoc: ['git'] },
  rust: { nhom: 'ky-nang', truoc: ['git'] },
  cpp: { nhom: 'ky-nang', truoc: ['lap-trinh-co-ban'] },
  // Đi làm
  'ky-nang-di-lam': { nhom: 'di-lam', truoc: ['sinh-vien-se'] },
  leetcode: { nhom: 'di-lam', truoc: ['dsa'] },
  'phong-van-java-backend': { nhom: 'di-lam', truoc: ['java', 'sql', 'dsa'] },
  'thuong-hieu-ca-nhan': { nhom: 'di-lam', truoc: ['git'] },
  // Sản phẩm & kinh doanh
  'tu-lam-san-pham': { nhom: 'san-pham', truoc: ['fullstack'] },
  'marketing-san-pham-so': { nhom: 'san-pham', truoc: ['tu-lam-san-pham'] },
  'kinh-doanh-phap-ly': { nhom: 'san-pham', truoc: ['tu-lam-san-pham'] },
};

/** Lộ trình lạ (chưa khai) ⇒ nhóm theo `type`, không có lộ trình trước. `coThat` lọc slug chưa có trên web. */
export function toanCanh(slug: string, type: string, coThat?: ReadonlySet<string>): { nhom: NhomLoTrinhId; truoc: string[] } {
  const t = TOAN_CANH[slug] ?? { nhom: type === 'role' ? 'nghe' as const : 'ky-nang' as const, truoc: [] };
  return { nhom: t.nhom, truoc: coThat ? t.truoc.filter((s) => coThat.has(s)) : [...t.truoc] };
}

/** Một vòng trong đồ thị "cần trước" (rỗng = không có vòng). */
export function timVong(canh: ReadonlyMap<string, readonly string[]>): string[] {
  const xong = new Set<string>();
  const di = (n: string, duong: string[]): string[] => {
    const i = duong.indexOf(n);
    if (i >= 0) return [...duong.slice(i), n];
    if (xong.has(n)) return [];
    for (const t of canh.get(n) ?? []) {
      const v = di(t, [...duong, n]);
      if (v.length) return v;
    }
    xong.add(n);
    return [];
  };
  for (const n of canh.keys()) { const v = di(n, []); if (v.length) return v; }
  return [];
}

export const TEN_NGAN_TOI_DA = 28;
/** Tên ngắn của chặng cho sơ đồ: bỏ biểu tượng, phần trong ngoặc và phần sau dấu gạch; cắt ở ranh giới từ. */
export function tenNganChang(nhan: string): string {
  const goc = nhan.replace(/\p{Extended_Pictographic}\uFE0F?/gu, '').replace(/\s+/g, ' ').trim();
  let t = goc.replace(/\s*\([^)]*\)/g, '').trim() || goc;
  if (t.length > TEN_NGAN_TOI_DA) t = t.split(/\s+[—–]\s+|:\s+/)[0].trim();
  if (t.length <= TEN_NGAN_TOI_DA) return t;
  const cat = t.slice(0, TEN_NGAN_TOI_DA - 1);
  return `${cat.slice(0, Math.max(cat.lastIndexOf(' '), 12)).replace(/[\s,&·/-]+$/, '')}…`;
}

export function suyLoai(tieuDe: string): LoaiBuoc {
  const t = tieuDe.toLowerCase();
  if (/^(dự án|mốc dự án)|\b(capstone|pet project|build a|portfolio project)\b|dự án (cuối|thực|nhỏ|thật)/.test(t)) return 'du-an';
  if (/\b(quiz|mock interview|certif\w*|exam)\b|chứng chỉ|đề thi|thi thử|tự đánh giá|tự kiểm tra|^kiểm tra (chặng|cuối)|\b(cissp|oscp|ceh|cka|ckad|cks|comptia|istqb)\b/.test(t)) return 'kiem-tra';
  if (/\b(lab|labs|practice|kata|leetcode|hackerrank|hackthebox|tryhackme|picoctf|vulnhub|codewars|checkpoint)\b|hack the box|try hack me|thực hành|luyện (tập|đề|bài)|bài tập|bộ đề/.test(t)) return 'thuc-hanh';
  return 'hoc';
}

export function suyPhut(o: { kind: string; loai: LoaiBuoc; doDaiBai: number; coBaiWeb: boolean }): number {
  const doc = o.doDaiBai / 900; // chữ Việt ~900 ký tự/phút đọc kỹ
  const lam = o.loai === 'du-an' ? 120 : o.loai === 'thuc-hanh' ? 45 : o.loai === 'kiem-tra' ? 30 : o.kind === 'primary' ? (o.coBaiWeb ? 25 : 15) : (o.coBaiWeb ? 12 : 6);
  return Math.max(5, Math.round((doc + lam) / 5) * 5);
}

export interface BuocVao { id: number; stageLabel: string; title: string; kind: string; coBaiWeb: boolean; nhomChon?: string | null }
export interface SoDoTep { chang: Record<string, { tenNgan?: string }>; buoc: Record<string, { soDo?: SoDoBuoc; doDaiBai: number }> }

/** Sơ đồ của mọi bước (đúng thứ tự hiển thị). `canTruoc` chỉ giữ bước ĐỨNG TRƯỚC trong lộ trình ⇒ không bao giờ có vòng. */
export function soDoCacBuoc(buoc: readonly BuocVao[], tep: SoDoTep): Map<number, SoDoBuocDto> {
  const ra = new Map<number, SoDoBuocDto>();
  const viTri = new Map(buoc.map((b, i) => [khoaBuoc(b.stageLabel, b.title), i]));
  let chinhTruoc: number | null = null; // bước chính gần nhất (không tính bước cùng nhóm "chọn MỘT")
  buoc.forEach((b, i) => {
    const t = tep.buoc[khoaBuoc(b.stageLabel, b.title)];
    const sd = t?.soDo ?? {};
    const loai = sd.loai ?? suyLoai(b.title);
    const canTruoc = sd.canTruoc
      ? [...new Set(sd.canTruoc.map((k) => viTri.get(k)).filter((v): v is number => v !== undefined && v < i))].map((v) => buoc[v].id)
      : chinhTruoc !== null ? [chinhTruoc] : [];
    ra.set(b.id, {
      loaiBuoc: loai,
      phut: sd.phut ?? suyPhut({ kind: b.kind, loai, doDaiBai: t?.doDaiBai ?? 0, coBaiWeb: b.coBaiWeb }),
      batBuoc: sd.batBuoc ?? b.kind !== 'alternative',
      canTruoc,
      lamDuoc: sd.lamDuoc?.trim() || null,
    });
    // bước tuỳ chọn không chặn bước sau (Cyber Security có hơn 200 bước tuỳ chọn)
    if (b.kind === 'primary' && sd.batBuoc !== false && !b.nhomChon) chinhTruoc = b.id;
  });
  return ra;
}

/** Tổng phút của lộ trình: chỉ bước bắt buộc; nhóm "chọn MỘT" tính một lựa chọn (cái dài nhất). */
export function tongPhut(buoc: readonly BuocVao[], sd: ReadonlyMap<number, SoDoBuocDto>): number {
  let tong = 0;
  const nhom = new Map<string, number>();
  for (const b of buoc) {
    const s = sd.get(b.id);
    if (!s) continue;
    if (b.nhomChon) nhom.set(b.nhomChon, Math.max(nhom.get(b.nhomChon) ?? 0, s.phut));
    else if (s.batBuoc) tong += s.phut;
  }
  return tong + [...nhom.values()].reduce((a, x) => a + x, 0);
}

const boNho = new Map<string, SoDoTep>();
/** Đọc phần sơ đồ của một lộ trình; chỉ giữ độ dài bài đọc, không giữ cả bài trong bộ nhớ. */
export function docSoDo(slug: string): SoDoTep {
  const co = boNho.get(slug);
  if (co) return co;
  const ra: SoDoTep = { chang: {}, buoc: {} };
  if (/^[a-z0-9-]+$/.test(slug)) {
    try {
      const f = path.join(path.resolve(process.env.ROADMAP_CONTENT_DIR || 'content/roadmap'), `${slug}.json`);
      const d = JSON.parse(fs.readFileSync(f, 'utf8')) as Record<string, { body?: string; soDo?: SoDoBuoc }>;
      for (const [k, v] of Object.entries(d)) {
        if (k === '_chang') ra.chang = v as SoDoTep['chang'];
        else ra.buoc[k] = { doDaiBai: v.body?.length ?? 0, ...(v.soDo ? { soDo: v.soDo } : {}) };
      }
    } catch { /* chưa có tệp ⇒ suy ra hết */ }
  }
  boNho.set(slug, ra);
  return ra;
}

/**
 * Tệp hình ⇒ dạng trả ra API. Bìa nhận cả khoá `bia` (bộ vẽ hình ghi) lẫn `_bia` (hợp đồng API), luôn trả `_bia`. Chỉ giữ trường để
 * HIỂN THỊ: `loiNhac` (câu lệnh vẽ) và `bamMoTa` là chuyện của bộ vẽ, không đưa ra ngoài.
 */
export function chuanHinh(d: unknown): Record<string, unknown> | null {
  if (!d || typeof d !== 'object' || Array.isArray(d)) return null;
  const ra: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(d as Record<string, unknown>)) {
    if (!v || typeof v !== 'object') continue;
    const h = v as Record<string, unknown>;
    if (typeof h.url !== 'string' || !h.url) continue;
    const { url, url800, rong, cao, alt, chuThich } = h;
    ra[k === 'bia' ? '_bia' : k] = { url, ...(url800 ? { url800 } : {}), rong, cao, ...(alt ? { alt } : {}), ...(chuThich ? { chuThich } : {}) };
  }
  return Object.keys(ra).length ? ra : null;
}

/** Hình minh hoạ lộ trình: content/roadmap-images/<slug>.json (khoá "_bia" = ảnh bìa). Service chỉ chuyển tiếp; chưa có tệp ⇒ null. */
const boNhoHinh = new Map<string, Record<string, unknown> | null>();
export function docHinh(slug: string): Record<string, unknown> | null {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  const co = boNhoHinh.get(slug);
  if (co !== undefined) return co;
  let ra: Record<string, unknown> | null = null;
  try {
    const d: unknown = JSON.parse(fs.readFileSync(path.join(path.resolve(process.env.ROADMAP_IMAGES_DIR || 'content/roadmap-images'), `${slug}.json`), 'utf8'));
    ra = chuanHinh(d);
  } catch { /* chưa có tệp hoặc JSON hỏng ⇒ không có hình */ }
  boNhoHinh.set(slug, ra);
  return ra;
}
