'use client';

/**
 * 📷 Sách gốc — dữ liệu dùng chung: quyền xem, mục lục trang, hướng dẫn từng trang.
 *
 * Ảnh và hướng dẫn chỉ đi qua backend `/api/v1/sach-rieng/*` (đăng nhập + đúng
 * tài khoản được phép) — không có tệp nào trong `public/` hay bundle. Người
 * không được phép: `/quyen` trả `coQuyen: false` và mục này không hiện.
 */
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { useLangUser } from '@/components/language/primitives';

export type LoaiMuc =
  | 'mo-bai' | 'hanashite' | 'hoi-thoai' | 'yattemiyou' | 'ittemiyou' | 'kiitemiyou' | 'yondemiyou'
  | 'kaitemiyou' | 'dekiru' | 'kotoba' | 'point' | 'hyo' | 'khac';

export type MucTrang = { loai: LoaiMuc; ten?: string; topic?: number };

export type MucLuc = {
  soTrang: number;
  bai: { n: number; tu: number; den: number; point: [number, number] }[];
  phan: { ten: string; tu: number; den: number }[];
  trang: { p: number; bai: number | null; muc: MucTrang[]; tinCay: number | null; coHuongDan: boolean; point?: number[] }[];
};

/** Một câu tiếng Nhật kèm romaji + nghĩa (ai = người nói, vd "A", "B (từ chối)"). */
export type CauGiang = { ai?: string; ja: string; ro?: string; vi: string };
/**
 * 🎓 Giảng chi tiết MỘT bài tập trên trang (13/10/2026 — người học: "đoạn thoại mẫu
 * + tranh ①–④ phải giảng đầy đủ, hướng dẫn làm"). Soạn tay theo ảnh trang, ghép
 * vào lúc tải lên (scripts/sach-rieng/dekiru-tai-len.mts đọc giang/p-XXX.json).
 */
export type GiangPhan = {
  tieuDe: string;
  gioiThieu?: string;
  /** Hội thoại mẫu 例 đúng như sách. */
  mau?: CauGiang[];
  /** Giảng từng câu/cụm: trợ từ, chia động từ, ポイント. */
  phanTich?: { ja: string; ro?: string; vi: string; giai: string }[];
  /** Khung thay thế, chỗ trống ghi ［…］. */
  khung?: { mau: string; giai?: string }[];
  /** Các bước ghép câu từ gợi ý. */
  buoc?: string[];
  /** Từng gợi ý/tranh: 例 ①②③④ — từ cần dùng + câu hoàn chỉnh. */
  tranh?: { so: string; goiY: string; tu?: { w: string; ro?: string; vi: string }[]; cau: CauGiang[]; ghiChu?: string }[];
  loiSai?: string[];
  /** Nói về bản thân người học. */
  moRong?: CauGiang[];
};

export type HuongDan = {
  trang: number;
  bai: number | null;
  muc: MucTrang[];
  tinCay?: number;
  tomTat?: string;
  mucTieu?: string;
  tuMoi?: { w: string; ro?: string; vi: string }[];
  nguPhap?: { point?: number; mau: string; y?: string }[];
  cau?: { ja: string; ro?: string; vi: string }[];
  tranh?: { so?: string; moTa: string }[];
  cachLam?: string[];
  cauHoiCo?: { ja: string; ro?: string; vi?: string; traLoi?: string; traLoiRo?: string; traLoiVi?: string }[];
  luuY?: string[];
  giang?: GiangPhan[];
};

/** Nhãn + màu từng loại mục (khớp chữ in trên sách). */
export const TEN_MUC: Record<LoaiMuc, { ja: string; vi: string; mau: string }> = {
  'mo-bai': { ja: '課・トピック', vi: 'Mở đầu bài / chủ đề', mau: '#64748b' },
  hanashite: { ja: '話してみよう', vi: 'Khởi động nói', mau: '#a855f7' },
  'hoi-thoai': { ja: 'チャレンジ！', vi: 'Tình huống · hội thoại', mau: '#e11d48' },
  yattemiyou: { ja: 'やってみよう', vi: 'Thử làm', mau: '#f97316' },
  ittemiyou: { ja: '言ってみよう', vi: 'Thử nói', mau: '#ec4899' },
  kiitemiyou: { ja: '聞いてみよう', vi: 'Thử nghe', mau: '#0ea5e9' },
  yondemiyou: { ja: '読んでみよう', vi: 'Thử đọc', mau: '#16a34a' },
  kaitemiyou: { ja: '書いてみよう', vi: 'Thử viết', mau: '#8b5cf6' },
  dekiru: { ja: 'できる！', vi: 'Tự đánh giá', mau: '#0d9488' },
  kotoba: { ja: 'ことば', vi: 'Từ vựng', mau: '#10b981' },
  point: { ja: 'ポイント', vi: 'Ngữ pháp', mau: '#f59e0b' },
  hyo: { ja: '表', vi: 'Bảng', mau: '#b45309' },
  khac: { ja: 'その他', vi: 'Khác', mau: '#94a3b8' },
};

export const urlAnh = (p: number, nho = false) => `/api/v1/sach-rieng/dekiru/trang/${p}${nho ? '?nho=1' : ''}`;

/* ── Ảnh trang trong APP DESKTOP (05/10/2026) ──────────────────────────────
 * Web dùng thẳng `urlAnh` làm `src`: cùng tên miền, cookie đăng nhập tự đi kèm.
 * App chạy ở `app://cuongthai` — đường tương đối trỏ vào app, và thẻ <img> không
 * gửi được khoá phiên ⇒ "Không tải được trang". Ở app: tải qua axios (đã gắn máy
 * chủ thật + khoá phiên) thành blob, giữ trong bộ nhớ đệm nhỏ (lật qua lại tức thì).
 */
const laApp = () => typeof window !== 'undefined' && window.location.protocol === 'app:';
const demAnh = new Map<string, Promise<string>>();
function taiAnhApp(duong: string): Promise<string> {
  const co = demAnh.get(duong);
  if (co) return co;
  const p = api.get(duong.replace(/^\/api\/v1/, ''), { responseType: 'blob' }).then((r) => URL.createObjectURL(r.data as Blob));
  p.catch(() => demAnh.delete(duong));
  demAnh.set(duong, p);
  if (demAnh.size > 60) { // bỏ ảnh cũ nhất, trả bộ nhớ
    const [k, v] = demAnh.entries().next().value as [string, Promise<string>];
    demAnh.delete(k);
    void v.then((u) => URL.revokeObjectURL(u)).catch(() => {});
  }
  return p;
}

/** Nạp trước trang kế/trước — web dùng Image(), app kéo vào bộ đệm blob. */
export function taiTruocAnh(p: number) {
  if (laApp()) void taiAnhApp(urlAnh(p)).catch(() => {});
  else { const i = new Image(); i.src = urlAnh(p); }
}

/** `src` dùng được cho ảnh trang: web = URL thẳng; app = blob đã tải (rỗng khi đang tải, 'loi' khi hỏng). */
export function useAnhTrang(p: number, nho = false): string {
  const duong = urlAnh(p, nho);
  const [src, setSrc] = useState<string>(() => (laApp() ? '' : duong));
  useEffect(() => {
    if (!laApp()) { setSrc(duong); return; }
    let huy = false;
    setSrc('');
    taiAnhApp(duong).then((u) => { if (!huy) setSrc(u); }).catch(() => { if (!huy) setSrc('loi'); });
    return () => { huy = true; };
  }, [duong]);
  return src;
}

type QuyenRieng = { coQuyen: boolean; sach: string[] };
let quyenDem: Promise<QuyenRieng> | null = null;
function hoiQuyen(): Promise<QuyenRieng> {
  quyenDem ??= api.get('/sach-rieng/quyen')
    .then((r) => ({ coQuyen: !!r.data?.data?.coQuyen, sach: Array.isArray(r.data?.data?.sach) ? (r.data.data.sach as string[]) : [] }))
    .catch(() => { quyenDem = null; return { coQuyen: false, sach: [] }; });
  return quyenDem;
}

/** true = tài khoản này xem được Sách gốc. null = đang hỏi. */
export function useQuyenSachRieng(): boolean | null {
  const ds = useSachRiengDs();
  return ds === null ? null : ds.includes('dekiru');
}

/**
 * Bộ tài liệu riêng tài khoản này xem được (`['dekiru', 'ielts']`…). null = đang hỏi. Chưa đăng nhập ⇒ [] và KHÔNG gọi
 * API. Một lần `/sach-rieng/quyen` dùng chung cho cả trang (Sách gốc Dekiru + 🔒 Tài liệu riêng IELTS).
 */
export function useSachRiengDs(): string[] | null {
  const { isAuthenticated } = useLangUser();
  const [ds, setDs] = useState<string[] | null>(null);
  useEffect(() => {
    if (!isAuthenticated) { setDs([]); return; }
    let live = true;
    hoiQuyen().then((q) => { if (live) setDs(q.coQuyen ? q.sach : []); });
    return () => { live = false; };
  }, [isAuthenticated]);
  return ds;
}

let mucLucDem: Promise<MucLuc> | null = null;
export function layMucLuc(): Promise<MucLuc> {
  mucLucDem ??= api.get('/sach-rieng/dekiru/muc-luc').then((r) => r.data.data as MucLuc).catch((e) => { mucLucDem = null; throw e; });
  return mucLucDem;
}

const hdDem = new Map<number, Promise<HuongDan | null>>();
export function layHuongDan(p: number): Promise<HuongDan | null> {
  let x = hdDem.get(p);
  if (!x) {
    x = api.get(`/sach-rieng/dekiru/huong-dan/${p}`).then((r) => (r.data.data as HuongDan) ?? null).catch((e) => { hdDem.delete(p); throw e; });
    hdDem.set(p, x);
  }
  return x;
}

/** Loại bài của khoá → mục tương ứng trong sách (để nút trong bài mở đúng chỗ). */
export const MUC_CUA_KIND: Record<string, LoaiMuc | undefined> = {
  conversation: 'hoi-thoai', vocab: 'kotoba', grammar: 'point', kanji: 'kotoba',
  listening: 'kiitemiyou', speaking: 'ittemiyou', reading: 'yondemiyou', writing: 'kaitemiyou',
  homework: 'yattemiyou', review: 'mo-bai',
};

/** Trang đầu tiên của bài n có mục `loai` (ngữ pháp: trang ポイント cuối sách có ポイント của bài). */
export function timTrang(ml: MucLuc, n: number, loai?: LoaiMuc): number {
  const b = ml.bai.find((x) => x.n === n);
  if (!b) return 1;
  if (!loai || loai === 'mo-bai') return b.tu;
  if (loai === 'point') {
    const t = ml.trang.find((t) => t.p >= 270 && t.p <= 281 && t.point?.some((k) => k >= b.point[0] && k <= b.point[1]));
    if (t) return t.p;
  }
  const t = ml.trang.find((t) => t.p >= b.tu && t.p <= b.den && t.muc.some((m) => m.loai === loai));
  return t?.p ?? b.tu;
}

/** Nhãn ngắn của một mục: mục `khac` thì dùng đúng tên in trên sách (vd. 教室の外へ). */
export function nhanMuc(m: MucTrang): string {
  if (m.loai === 'khac' && m.ten) return m.ten.replace(/\{([^|}]+)\|[^}]+\}/g, '$1').slice(0, 14);
  return TEN_MUC[m.loai]?.ja ?? m.loai;
}

/** 🎧 Một track nghe CD đã chép + dịch (bản chép riêng, chỉ tài khoản được phép). */
export type TrackNghe = {
  track: number;
  lesson: number;
  ten: string;
  tinCay: 'cao' | 'vua' | 'thap';
  loi: { ai?: string; ja: string; ro?: string; vi: string }[];
  ghiChu?: string[];
  nghiNgo?: string[];
};

export function layNghe(): Promise<TrackNghe[]> {
  return api.get('/sach-rieng/dekiru/nghe').then((r) => r.data.data as TrackNghe[]);
}

/* ── 🖼️ Tài liệu gốc JPD113 + JPD123 + âm thanh track CD (23/10/2026; JPD113 thêm 10/12/2026) — cùng cổng quyền với Sách gốc ── */
export type KhoaTaiLieu = 'JPD113' | 'JPD123';
/** `khoa` thiếu = JPD123 (danh mục cũ không ghi trường này). */
export type TaiLieuGoc = { id: string; nhom: string; ten: string; soTrang: number; bai?: number; khoa?: KhoaTaiLieu; lienKet: string[] };
export type DanhMucTaiLieu = { taiLieu: TaiLieuGoc[]; lienNgoai: Array<{ ten: string; url: string }>; track: number[] };

export const khoaCua = (d: TaiLieuGoc): KhoaTaiLieu => d.khoa ?? 'JPD123';
export const KHOA_TAI_LIEU: Array<{ id: KhoaTaiLieu; ten: string; bai: number[] }> = [
  { id: 'JPD113', ten: 'JPD113 · Nhật 1 (bảng chữ cái, Bài 1–3)', bai: [0, 1, 2, 3] },
  { id: 'JPD123', ten: 'JPD123 · Nhật 2 (Bài 4–7)', bai: [4, 5, 6, 7] },
];
/** Lesson CD → môn (Lesson 1–3 = JPD113, 4–7 = JPD123). */
export const khoaCuaLesson = (lesson: number): KhoaTaiLieu => (lesson <= 3 ? 'JPD113' : 'JPD123');
/** Số ≥ 1000 trong danh sách track = file bổ sung của cô (vd luyện nói Bài 1), không phải track CD. */
export const laFileBoSung = (track: number) => track >= 1000;

/** `chung` = hiện ở cả hai môn (danh sách từ mới Dekiru dùng chung). */
export const NHOM_TAI_LIEU: Array<{ id: string; khoa: KhoaTaiLieu | 'chung'; ten: string; mota: string }> = [
  { id: 'jpd113-chu-cai', khoa: 'JPD113', ten: 'Bảng chữ cái (Slot 1–8)', mota: 'Slide Hiragana, Katakana, âm đặc biệt, chào hỏi + đề ôn chữ cái.' },
  { id: 'jpd113-bai-1', khoa: 'JPD113', ten: 'Bài 1 はじめまして (Slot 10–14)', mota: 'Slide trên lớp + sách BT từ vựng, ngữ pháp Bài 1.' },
  { id: 'jpd113-bai-2', khoa: 'JPD113', ten: 'Bài 2 買い物・食事 (Slot 17–22)', mota: 'Slide trên lớp, chữ Hán Bài 2, quiz nghe + sách BT Bài 2.' },
  { id: 'jpd113-bai-3', khoa: 'JPD113', ten: 'Bài 3 スケジュール (Slot 24–29)', mota: 'Slide trên lớp, ôn tập Bài 3 + sách BT Bài 3.' },
  { id: 'jpd113-on-thi', khoa: 'JPD113', ten: 'Ôn thi giữa kỳ & cuối kỳ', mota: 'Slot 30 ôn tổng hợp, đề ôn Bài 1–3, chữ Hán, quiz giữa kỳ / cuối kỳ.' },
  { id: 'jpd113-thi-noi', khoa: 'JPD113', ten: 'Thi nói', mota: 'Hướng dẫn thi nói, câu chào hỏi, giới thiệu bản thân, bài đọc thi nói.' },
  { id: 'slide-lop', khoa: 'JPD123', ten: 'Slide trên lớp (Slot 1–20, 30)', mota: 'Đúng slide cô dạy trên lớp, theo thứ tự buổi.' },
  { id: 'tong-hop', khoa: 'JPD123', ten: 'Slide tổng hợp từ vựng & ngữ pháp', mota: 'Bộ slide ôn nhanh từng bài (4–7).' },
  { id: 'bai-tap', khoa: 'JPD123', ten: 'Bài tập của cô', mota: 'BT từ vựng, ngữ pháp, chia thể て (đề gốc để tự làm).' },
  { id: 'on-thi', khoa: 'JPD123', ten: 'Đề ôn giữa kỳ & cuối kỳ', mota: 'Đề ôn của cô: giữa kỳ, Kanji, ngữ pháp, chữ Hán cuối kỳ.' },
  { id: 'thi-noi', khoa: 'JPD123', ten: 'Thi nói', mota: 'Hướng dẫn thi nói + bài mẫu.' },
  { id: 'doc-them', khoa: 'JPD123', ten: 'Bài đọc thêm (Irodori)', mota: 'Đọc thêm khi muốn luyện đọc.' },
  { id: 'tu-moi', khoa: 'chung', ten: 'Danh sách từ mới', mota: 'Toàn bộ từ mới Dekiru Nihongo (dùng chung cả hai môn).' },
];

let taiLieuDem: Promise<DanhMucTaiLieu> | null = null;
export function layTaiLieu(): Promise<DanhMucTaiLieu> {
  taiLieuDem ??= api.get('/sach-rieng/dekiru/tai-lieu').then((r) => r.data.data as DanhMucTaiLieu).catch((e) => { taiLieuDem = null; throw e; });
  return taiLieuDem;
}
export const urlTaiLieu = (id: string, p: number) => `/api/v1/sach-rieng/dekiru/tai-lieu/${encodeURIComponent(id)}/${p}`;
export const urlAmNghe = (track: number) => `/api/v1/sach-rieng/dekiru/nghe/am/${track}`;

/** `src` cho một ảnh riêng tư bất kỳ (web = URL thẳng; app = blob qua axios). Chỉ nạp khi `bat` = true. */
export function useAnhDuong(duong: string, bat = true): string {
  const [src, setSrc] = useState<string>('');
  useEffect(() => {
    if (!bat) return;
    if (!laApp()) { setSrc(duong); return; }
    let huy = false;
    taiAnhApp(duong).then((u) => { if (!huy) setSrc(u); }).catch(() => { if (!huy) setSrc('loi'); });
    return () => { huy = true; };
  }, [duong, bat]);
  return src;
}

/** Tải âm thanh thành blob URL (cần cookie đăng nhập; chạy được cả trong app). */
export async function taiAmThanh(track: number): Promise<string> {
  const r = await api.get(urlAmNghe(track).replace(/^\/api\/v1/, ''), { responseType: 'blob' });
  return URL.createObjectURL(r.data as Blob);
}
