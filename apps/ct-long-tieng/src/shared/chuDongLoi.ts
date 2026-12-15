/**
 * CHỮ ĐỘNG TỪ LỜI NÓI (K4) — THUẦN, dựng trên mốc từng từ của Whisper (`.tu.json` ⇒ `tuTrenTimeline`):
 *
 *  - Caption kiểu creator là KIỂU MỚI của `phu_de_dong` (không phải hệ riêng):
 *      · `hormozi`: IN HOA đậm viền đen, 1–3 từ mỗi lần, từ khoá tô màu + phóng to, từ bật ra đúng lúc nói;
 *      · `mrbeast`: chữ to, nảy từng từ, nghiêng so le, từ khoá màu nhấn, emoji (tuỳ chọn) theo nghĩa từ khoá.
 *    Từ khoá: danh sách AI truyền vào (`tuKhoa` — Trợ lý tự chọn trong lượt của nó), thiếu thì `chonTuKhoa` (heuristic).
 *  - Kinetic typography cho MỘT đoạn lời (`lenhChuDongTuLoi`): chữ to giữa khung, từng từ nhảy / đập (zoom) / tô màu
 *    theo đúng nhịp nói, từ khoá màu nhấn của brand.
 *
 * Mọi thứ ra là lệnh `themChu` với `chuDong` (pop-tu / nay-tu / zoom-tu / karaoke + `nhan`) ⇒ vẽ bằng `ve.ts` dùng
 * chung cho khung xem và bản xuất. Emoji chỉ nằm trong NỘI DUNG video (lớp chữ), không phải nhãn giao diện.
 */
import type { Lenh } from './lenh';
import { gomCum, type Tu } from './phuDeDong';
import { rongChuUoc, BRAND_MOTION_MAC_DINH, type BrandMotion } from './thuVienMotion';
import { rongGiuaAnToan } from './vungNenTang';
import type { DanLai } from './danLai';

export type KieuCaption = 'hormozi' | 'mrbeast';
export const KIEU_CAPTION: Record<KieuCaption, { ten: string; moTa: string }> = {
  hormozi: { ten: 'Hormozi', moTa: 'IN HOA đậm viền đen, 1–3 từ mỗi lần, từ khoá tô màu + phóng to' },
  mrbeast: { ten: 'MrBeast', moTa: 'Chữ to nảy từng từ, nghiêng so le, từ khoá màu nhấn + emoji tuỳ chọn' },
};
export const laKieuCaption = (v: unknown): v is KieuCaption => v === 'hormozi' || v === 'mrbeast';

export type KieuKinetic = 'nhay' | 'zoom' | 'to-mau';
export const KIEU_KINETIC: Record<KieuKinetic, { ten: string; chuDong: 'nay-tu' | 'zoom-tu' | 'karaoke' }> = {
  nhay: { ten: 'Nhảy từng từ', chuDong: 'nay-tu' },
  zoom: { ten: 'Đập từng từ (zoom)', chuDong: 'zoom-tu' },
  'to-mau': { ten: 'Tô màu theo lời', chuDong: 'karaoke' },
};

/** Chuẩn hoá một từ để so: chữ thường, bỏ dấu câu hai đầu. */
export const chuanTu = (w: string): string => w.toLocaleLowerCase('vi').replace(/^[^\p{L}\p{N}#]+|[^\p{L}\p{N}]+$/gu, '');

const TU_DUNG = new Set(`
và là của có cho các những một được thì mà này đó kia khi để với trong ra vào lên xuống đã đang sẽ rồi cũng như thế nào gì ai đâu
không chưa rất lắm quá hơn nhất nhé nha nhá à ạ ừ ờ ơi vậy nên vì nếu nhưng hay hoặc bị tại từ theo về trên dưới sau trước
mình bạn tôi ta chúng anh em các nó họ người cái con chiếc việc điều thứ lại đi làm nói xem biết thấy muốn cần phải còn chỉ
đây đấy kìa thôi luôn vẫn mới đều cả hết nữa ấy à hả hử nhỉ chứ đúng sao bao giờ lúc giờ ngày hôm nay mai
the a an and or but is are was were be been to of in on at for with by from as that this these those it its it's i you he she
we they them my your our their me him her us so if then than too very just also not no do does did have has had can could
will would should what which who whom when where why how there here into out up down over about all any some more most
`.split(/\s+/).filter(Boolean));

/** Từ hay đáng nhấn trong video dạy / làm content (tiếng Việt + tiếng Anh) ⇒ điểm cộng; kèm emoji gợi ý. */
const EMOJI_TU: Record<string, string> = {
  docker: '🐳', container: '📦', containers: '📦', image: '🖼️', kubernetes: '☸️', k8s: '☸️', linux: '🐧', python: '🐍', git: '🌿',
  code: '💻', lập: '💻', trình: '💻', server: '🖥️', máy: '🖥️', cloud: '☁️', mây: '☁️', mạng: '🌐', web: '🌐', api: '🔌',
  lỗi: '❌', bug: '🐞', sai: '❌', đúng: '✅', xong: '✅', chạy: '🏃', nhanh: '⚡', chậm: '🐢', tốc: '⚡', độ: '⚡',
  tiền: '💰', miễn: '🆓', phí: '💸', free: '🆓', money: '💰', triệu: '💰', tỷ: '💰',
  bí: '🤫', mật: '🔒', bảo: '🔒', hacker: '🕵️', an: '🔒', toàn: '🔒',
  ý: '💡', tưởng: '💡', mẹo: '💡', idea: '💡', tip: '💡', học: '📚', thi: '📝', điểm: '💯',
  quan: '⚠️', trọng: '⚠️', chú: '⚠️', cảnh: '⚠️', báo: '⚠️', nguy: '🔥', hiểm: '🔥', hot: '🔥', cháy: '🔥',
  wow: '🤯', sốc: '😱', bất: '😮', ngờ: '😮', vui: '😄', buồn: '😢', yêu: '❤️', thích: '❤️', love: '❤️',
  mục: '🎯', tiêu: '🎯', thắng: '🏆', top: '🏆', số: '🔢', một: '1️⃣', hai: '2️⃣', ba: '3️⃣',
};
/** Từ đáng nhấn (điểm cộng) — CHỈ từ tự mang nghĩa; âm tiết ghép (an, toàn, lập, trình, máy…) chỉ dùng cho emoji. */
const TU_NOI_BAT = new Set([
  'docker', 'container', 'containers', 'image', 'kubernetes', 'k8s', 'linux', 'python', 'git', 'code', 'server', 'cloud', 'web', 'api',
  'lỗi', 'bug', 'sai', 'nhanh', 'chậm', 'tiền', 'free', 'money', 'triệu', 'tỷ', 'hacker', 'mẹo', 'idea', 'tip', 'wow', 'sốc', 'hot',
  'nhất', 'tuyệt', 'cực', 'siêu', 'never', 'always', 'secret', 'best', 'worst',
]);

/** Emoji cho một từ (null nếu không có trong bảng). */
export function emojiCho(w: string): string | null {
  return EMOJI_TU[chuanTu(w)] ?? null;
}

/**
 * Chọn từ khoá cần nhấn (heuristic): số / phần trăm, từ tiếng Anh dài, tên riêng viết hoa giữa câu, từ trong bảng nổi
 * bật, từ đứng trước "!" — bỏ từ dừng. Tối đa MỘT từ mỗi cụm (cụm = `cum`, mảng chỉ số từ) để màu nhấn còn ý nghĩa.
 */
export function chonTuKhoa(tu: string[], cum: number[][], tuKhoa?: string[]): number[] {
  const muon = new Set((tuKhoa ?? []).map(chuanTu).filter(Boolean));
  const diem = (w: string, i: number): number => {
    const c = chuanTu(w);
    if (!c) return -9;
    if (muon.size) return muon.has(c) ? 10 : -9;
    if (TU_DUNG.has(c)) return -9;
    let s = 0;
    if (/\d/.test(c)) s += 4;
    if (TU_NOI_BAT.has(c)) s += 2.5;
    if (/^[a-z]{6,}$/.test(c)) s += 2; // từ tiếng Anh dài (thuật ngữ)
    if (/^[a-z0-9]+$/.test(c) && c.length >= 3 && !/^[a-z]{6,}$/.test(c)) s += 1;
    if (i > 0 && /^\p{Lu}/u.test(w.trim()) && !/[.!?…]$/.test(tu[i - 1] ?? '')) s += 1.5; // tên riêng giữa câu
    if (/!$/.test(w)) s += 1;
    s += Math.min(1, c.length / 10);
    return s;
  };
  const ra: number[] = [];
  for (const ds of cum) {
    let tot = -1;
    let d = muon.size ? 9.5 : 2.4;
    for (const i of ds) { const x = diem(tu[i], i); if (x > d) { d = x; tot = i; } }
    if (tot >= 0) ra.push(tot);
  }
  return ra;
}

export interface TuyChonCaption {
  /** Tỉ lệ khung rộng/cao của bản xuất. */
  R?: number;
  /** Từ khoá AI chọn (thiếu ⇒ heuristic). */
  tuKhoa?: string[];
  /** MrBeast: thêm emoji sau từ khoá có nghĩa (mặc định bật với mrbeast). Có thể truyền bảng {từ: emoji}. */
  emoji?: boolean | Record<string, string>;
  /** Ghi đè: vị trí dọc, cỡ chữ, màu từ khoá, font. */
  y?: number;
  co?: number;
  mauNhan?: string;
  font?: string;
  /** Tỉ lệ video nguồn (ghi vào neo dàn lại — khung "Tỉ lệ gốc"). */
  rGoc?: number;
}

const laMau = (v: unknown): v is string => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
const tron3 = (x: number) => Math.max(0, Math.round(x * 1000) / 1000);

/** Cỡ chữ lớn nhất ≤ coMax để dòng (có từ nhấn phóng `ph`) CĂN GIỮA vừa `tiLe` bề rộng vùng an toàn. */
export function coVuaDong(R: number, ds: string[], nhan: Set<number>, ph: number, coMax: number, tiLe = 0.92): number {
  const rongPx = rongGiuaAnToan(R) * (R >= 1 ? 1080 * R : 1080);
  const w1 = ds.reduce((s, w, i) => s + rongChuUoc(w, 1) * (nhan.has(i) ? ph : 1), 0) + 0.3 * Math.max(0, ds.length - 1);
  return Math.max(28, Math.min(coMax, Math.floor((rongPx * tiLe) / Math.max(1e-6, w1))));
}

/** Cỡ tối đa + vị trí dọc mặc định của caption / chữ động — dùng khi chèn VÀ khi dàn lại theo khung mới. */
export const coMaxCaption = (kieu: string, R: number): number => (kieu === 'hormozi' ? (R < 0.8 ? 96 : 78) : (R < 0.8 ? 124 : 100));
export const yCaption = (R: number): number => (R < 0.8 ? 0.68 : 0.8);
export const phongCaption = (kieu: string): number => (kieu === 'hormozi' ? 1.3 : 1.4);
export const coMaxKinetic = (R: number): number => (R < 0.8 ? 170 : 150);
export const yKinetic = (R: number): number => (R < 0.8 ? 0.42 : 0.45);
export const TI_LE_KINETIC = 0.9;

/** Caption kiểu Hormozi / MrBeast từ mốc từng từ (giây dựng) ⇒ lệnh themChu, tên lớp `Phụ đề động N`. */
export function lenhCaption(tu: Tu[], kieu: KieuCaption, o: TuyChonCaption = {}): Lenh[] {
  const R = typeof o.R === 'number' && o.R > 0.2 && o.R < 5 ? o.R : 16 / 9;
  const hz = kieu === 'hormozi';
  const cumTu = gomCum(tu, hz ? 3 : 2);
  // Chỉ số toàn cục ⇒ chọn từ khoá một lượt trên cả bài.
  let k = 0;
  const cumChiSo = cumTu.map((c) => c.map(() => k++));
  const phang = cumTu.flat();
  const nhanToan = new Set(chonTuKhoa(phang.map((x) => x.w), cumChiSo, o.tuKhoa));
  const bangEmoji = typeof o.emoji === 'object' && o.emoji ? Object.fromEntries(Object.entries(o.emoji).map(([a, b]) => [chuanTu(a), String(b).slice(0, 8)])) : null;
  const coEmoji = !hz && o.emoji !== false;
  const ph = phongCaption(kieu);
  const mauNhan = laMau(o.mauNhan) ? o.mauNhan : hz ? '#ffe14d' : '#ffd400';
  const font = typeof o.font === 'string' && /^[A-Za-z0-9][A-Za-z0-9 ]{0,39}$/.test(o.font) ? o.font : hz ? 'Montserrat' : 'Bangers';
  return cumTu.map((cum, i) => {
    const dau = cum[0].a;
    const cuoi = cum[cum.length - 1].b;
    const sau = cumTu[i + 1]?.[0].a ?? Infinity;
    const ketThuc = Math.max(cuoi + 0.05, Math.min(sau, cuoi + 0.35));
    const ds = cum.map((x) => x.w.trim().toLocaleUpperCase('vi'));
    const moc = cum.map((x) => tron3(x.a - dau));
    const nhan = new Set<number>();
    cumChiSo[i].forEach((g, j) => { if (nhanToan.has(g)) nhan.add(j); });
    if (coEmoji) {
      const j = [...nhan][0];
      const e = j !== undefined ? (bangEmoji?.[chuanTu(cum[j].w)] ?? emojiCho(cum[j].w)) : null;
      if (e) { ds.push(e); moc.push(moc[j] + 0.08); }
    }
    const coMax = typeof o.co === 'number' ? o.co : coMaxCaption(kieu, R);
    const co = coVuaDong(R, ds, nhan, ph, coMax);
    const danLai: DanLai = { nhom: 'caption', loai: 'caption', ma: kieu, i, r: R, ...(o.rGoc ? { rGoc: o.rGoc } : {}), ts: { ...(typeof o.y === 'number' ? { y: o.y } : {}), ...(typeof o.co === 'number' ? { co: o.co } : {}) } };
    return {
      loai: 'themChu', noiDung: ds.join(' '), batDau: dau, ketThuc,
      kieu: {
        ten: `Phụ đề động ${i + 1}`, font, co, dam: true, mau: '#ffffff', y: typeof o.y === 'number' ? o.y : yCaption(R), danLai,
        vien: { bat: true, mau: '#000000', day: hz ? 8 : 11 }, bong: true,
        ...(hz ? {} : { xoay: i % 2 ? 3 : -3 }),
        chuDong: { kieu: hz ? 'pop-tu' : 'nay-tu', tu: moc, daiTu: hz ? 0.16 : 0.26, mauTu: [], nhoe: false, nhan: [...nhan], mauNhan, phongNhan: ph },
      },
    } as Lenh;
  });
}

export interface TuyChonKinetic {
  R?: number;
  brand?: BrandMotion;
  tuKhoa?: string[];
  /** Tối đa số từ mỗi lần hiện (1..4, mặc định 2 — chữ to hơn). */
  toiDa?: number;
  rGoc?: number;
}

/**
 * Kinetic typography cho đoạn lời [tuGiay, denGiay) (giây dựng): chữ to giữa khung, từng từ nhảy / đập / tô màu theo
 * đúng mốc nói; từ khoá màu nhấn của brand. Trả lệnh themChu (tên lớp `Chữ động · …`), rỗng nếu đoạn không có từ.
 */
export function lenhChuDongTuLoi(tu: Tu[], tuGiay: number, denGiay: number, kieu: KieuKinetic, o: TuyChonKinetic = {}): Lenh[] {
  const R = typeof o.R === 'number' && o.R > 0.2 && o.R < 5 ? o.R : 16 / 9;
  const trong = tu.filter((x) => x.a >= tuGiay - 0.05 && x.a < denGiay);
  if (!trong.length) return [];
  const cumTu = gomCum(trong, Math.max(1, Math.min(4, Math.round(o.toiDa ?? 2))));
  let k = 0;
  const cumChiSo = cumTu.map((c) => c.map(() => k++));
  const nhanToan = new Set(chonTuKhoa(cumTu.flat().map((x) => x.w), cumChiSo, o.tuKhoa));
  const bm = o.brand?.mau ?? {};
  const d = BRAND_MOTION_MAC_DINH;
  const mChu = laMau(bm.chu) ? bm.chu : d.mau.chu;
  const mNhan = laMau(bm.nhan) ? bm.nhan : d.mau.nhan;
  const mChinh = laMau(bm.chinh) ? bm.chinh : d.mau.chinh;
  const font = typeof o.brand?.font?.tieuDe === 'string' && /^[A-Za-z0-9][A-Za-z0-9 ]{0,39}$/.test(o.brand.font.tieuDe) ? o.brand.font.tieuDe : d.font.tieuDe;
  const k2 = KIEU_KINETIC[kieu] ?? KIEU_KINETIC.nhay;
  const ph = 1.35;
  return cumTu.map((cum, i) => {
    const dau = cum[0].a;
    const cuoi = cum[cum.length - 1].b;
    const sau = cumTu[i + 1]?.[0].a ?? Infinity;
    const ketThuc = Math.max(cuoi + 0.08, Math.min(sau, cuoi + 0.5, denGiay + 0.5));
    const ds = cum.map((x) => x.w.trim().toLocaleUpperCase('vi'));
    const nhan = new Set<number>();
    cumChiSo[i].forEach((g, j) => { if (nhanToan.has(g)) nhan.add(j); });
    const co = coVuaDong(R, ds, nhan, ph, coMaxKinetic(R), TI_LE_KINETIC);
    const danLai: DanLai = { nhom: `kin-${Math.round(tuGiay * 100)}`, loai: 'kinetic', ma: kieu, i, r: R, ...(o.rGoc ? { rGoc: o.rGoc } : {}) };
    return {
      loai: 'themChu', noiDung: ds.join(' '), batDau: dau, ketThuc,
      kieu: {
        ten: `Chữ động · ${ds.join(' ').slice(0, 30)}`, font, co, dam: true, mau: mChu, y: yKinetic(R), x: 0.5, danLai,
        vien: { bat: true, mau: '#000000', day: 6 }, bong: true,
        hoatHinh: { vao: 'khong', ra: 'mo', daiVao: 0.1, daiRa: 0.12 },
        chuDong: {
          kieu: k2.chuDong, tu: cum.map((x) => tron3(x.a - dau)), daiTu: k2.chuDong === 'zoom-tu' ? 0.22 : 0.3,
          mauTu: k2.chuDong === 'karaoke' ? [mChinh] : [], nhoe: false, nhan: [...nhan], mauNhan: mNhan, phongNhan: ph,
        },
      },
    } as Lenh;
  });
}
