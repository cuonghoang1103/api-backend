/**
 * CÂU MẪU của gia sư bài học và khoá cache của chúng — phần THUẦN (không DB, không mạng).
 *
 * Cache câu trả lời DÙNG CHUNG cho mọi người học của một bài, nên thứ được lưu phải đúng là câu trả lời của câu mẫu. Trước 23/12/2026
 * máy chủ tin `cacheKey` client gửi: kèm khoá của chip "Bài này học gì?" vào một câu hỏi bất kỳ là câu trả lời đó được phát cho tất cả
 * (KHOACACHE2312). Nay client chỉ BÁO rằng đây là câu mẫu; máy chủ tự nhận câu, tự dựng khoá, và thay mọi thứ client có thể cài vào prompt
 * (lịch sử, đề quiz, tên slide, tên đoạn, mốc đang xem) bằng bản lấy từ bài. Không khớp câu mẫu nào ⇒ vẫn trả lời, chỉ không đụng cache.
 *
 * Giao diện web và app desktop giữ bản chép của các câu này (chúng đóng gói riêng); `courseTutor.cauMau.test.ts` so từng chữ hai bên.
 */
import { createHash } from 'node:crypto';
import { giaiMaThucThe } from '../utils/boTheHtml.js';
import { RE_THE } from '../utils/chuTuyenTinh.js';
import { boNgonNguKhac, type SlideHoi } from './courseTutor.context.js';
import { khoaCacheDoan, laTrackRieng, moc, type DoanHoi, type PhanVideo, type TrackVideo } from './video/phuDeRieng.js';

/** Chip của bài: khoá → các câu được nhận (VI, EN). Hỏi được ở mọi nơi. */
export const CHIP_BAI: Record<string, readonly string[]> = {
  start: ['Bài này học gì? Tôi nên bắt đầu từ đâu?', 'What does this lesson cover? Where should I start?'],
  exercises: ['Cho tôi 3 bài tập luyện + đáp án để tự kiểm tra.', 'Give me 3 practice exercises with answers to check myself.'],
  prereq: ['Kiến thức nền nào cần có trước khi học bài này?', 'What background knowledge do I need before this lesson?'],
  hard: ['Giảng lại phần khó nhất của bài một cách dễ hiểu.', 'Re-explain the hardest part of this lesson in simple terms.'],
};

/** Chip phòng video, chỉ có nghĩa khi gia sư ĐANG được đọc phụ đề. */
export const CHIP_VIDEO: Record<string, readonly string[]> = {
  video_tomtat: ['Tóm tắt video này theo các phần có mốc thời gian.'],
  video_thuatngu: ['Liệt kê các thuật ngữ chuyên môn xuất hiện trong video, kèm nghĩa tiếng Việt và giải thích ngắn.'],
  video_sodo: ['Vẽ sơ đồ mermaid tóm tắt kiến thức chính của video này.'],
  video_tuvung: [
    'Chọn 15 từ/cụm từ tiếng Anh đáng học trong video này, kèm phiên âm, nghĩa và câu ví dụ lấy từ chính video (có mốc thời gian).',
    'Liệt kê các thuật ngữ tiếng Anh thầy dùng trong video (giữ nguyên tiếng Anh), kèm phiên âm, nghĩa tiếng Việt và mốc thời gian chỗ thầy nói tới.',
  ],
  video_vidu: ['Cho ví dụ thực tế dễ hình dung cho kiến thức trong video này.'],
  video_kiemtra: ['Đặt 5 câu hỏi kiểm tra xem tôi đã hiểu video chưa (kèm đáp án ở cuối).'],
};

/** Chip phòng video khi video CHƯA có phụ đề. */
export const CHIP_KHONG_PHU_DE: Record<string, readonly string[]> = {
  bai_tomtat_kpd: ['Tóm tắt nội dung bài học này.'],
  video_thuatngu_kpd: ['Liệt kê các thuật ngữ chuyên môn của bài học này, kèm nghĩa tiếng Việt và giải thích ngắn.'],
  video_sodo_kpd: ['Vẽ sơ đồ mermaid tóm tắt kiến thức chính của bài học này.'],
  video_tuvung_kpd: ['Chọn 15 từ/cụm từ tiếng Anh đáng học trong chủ đề của bài này, kèm phiên âm, nghĩa và câu ví dụ.'],
  video_vidu_kpd: ['Cho ví dụ thực tế dễ hình dung cho kiến thức trong bài học này.'],
  video_kiemtra_kpd: ['Đặt 5 câu hỏi kiểm tra xem tôi đã hiểu bài này chưa (kèm đáp án ở cuối).'],
};

const tenDoan = (d: DoanHoi) => `[${moc(d.tu)} - ${moc(d.den)}]${d.ten ? ` “${d.ten}”` : ''}`;
/** Bốn câu hỏi nhanh trên một phần của mục lục video. */
export const CAU_DOAN: Record<string, (d: DoanHoi) => string> = {
  pgt: (d) => `Giải thích chậm và dễ hiểu đoạn ${tenDoan(d)} của video: ý chính là gì, vì sao quan trọng.`,
  pvd: (d) => `Cho mình một ví dụ đời thường để hiểu đoạn ${tenDoan(d)} của video.`,
  ptt: (d) => `Tóm tắt đoạn ${tenDoan(d)} của video thành vài ý chính, kèm thuật ngữ cần nhớ.`,
  pdo: (d) => `Đố mình 3 câu về đoạn ${tenDoan(d)} của video (đáp án để ở cuối, sau dòng "Đáp án").`,
};

export const cauSlide = (s: { bo: string; so: number; tong?: number; ten?: string }): string =>
  `Giảng kỹ slide ${s.so}${s.tong ? `/${s.tong}` : ''} của bộ ${s.bo}${s.ten ? ` (“${s.ten}”)` : ''} trong bài này: `
  + 'ý chính là gì, vì sao nó quan trọng, và một ví dụ dễ hiểu.';

export const chuan = (s: string) => giaiMaThucThe(s).normalize('NFC').replace(/\s+/g, ' ').replace(/\p{C}/gu, '').trim();
const donTen = (s: string) => chuan(s.replace(RE_THE, ' '));

/**
 * Đọc phần chữ từ `tu` tới `kim` gần nhất (không gồm `kim`), hoặc `null` khi không có hay dài quá mọi chú thích thật. Vị trí của mỗi `kim`
 * được nhớ lại, nên hỏi liên tiếp theo chiều tăng của `tu` vẫn chỉ quét cả bài một lượt.
 */
function catDoan(s: string, tran = 5000): (tu: number, kim: string) => string | null {
  const thap = s.toLowerCase().length === s.length ? s.toLowerCase() : s; const nho = new Map<string, { tu: number; o: number }>();
  return (tu, kim) => {
    let n = nho.get(kim);
    if (!n || tu < n.tu || (n.o >= 0 && n.o < tu)) { n = { tu, o: thap.indexOf(kim, tu) }; nho.set(kim, n); }
    return n.o < 0 || n.o - tu > tran ? null : s.slice(tu, n.o);
  };
}

/** Để SO câu: bỏ hết khoảng trắng và cặp ngoặc tên rỗng. Tên slide rút từ PowerPoint hay kẹp ký hiệu gạch đầu dòng của font riêng. */
const deSo = (s: string) => chuan(s).replace(/ /g, '').replace('(“”)', '');

/** Một slide CÓ THẬT trong bài. `ten` = mọi cách ghi tên của nó (hai thứ tiếng); `goc` = mã bộ y nguyên trong HTML, để `doanSlide` tìm lại. */
export interface SlideThat { bo: string; so: number; tong: number; ten: string[]; goc: string[] }

/**
 * Mọi slide trong bài, không phân biệt ngôn ngữ. Cùng khuôn đọc với `docSlide` ở frontend; test chạy cả hai trên toàn kho bài và đòi
 * mọi slide giao diện hiện ra đều tìm thấy ở đây.
 */
export function slideTrongBai(html: string | null | undefined): Map<string, SlideThat> {
  const s = String(html ?? '');
  const ra = new Map<string, SlideThat>();
  const them = (boTho: string, so: number, tong: number, tenTho: string) => {
    const bo = donTen(boTho);
    if (!bo || !Number.isInteger(so) || so < 1) return;
    const k = `${bo}#${so}`;
    const x = ra.get(k) ?? ra.set(k, { bo, so, tong: 0, ten: [], goc: [] }).get(k)!;
    if (tong) x.tong = tong;
    if (!x.goc.includes(boTho.trim())) x.goc.push(boTho.trim());
    const ten = donTen(tenTho);
    if (ten && !x.ten.includes(ten)) x.ten.push(ten);
  };
  const cat = catDoan(s);
  for (const m of s.matchAll(/<p class="chu-thich">/gi)) {
    const trong = cat(m.index + m[0].length, '</p>');
    const manh = trong && /<strong>([^<]+)<\/strong>/i.exec(trong);
    if (!manh) continue;
    const cuoi = trong.slice(Math.max(trong.lastIndexOf('<'), manh.index + manh[0].length)); // "… slide 3/40 — Tên" luôn nằm sau thẻ cuối cùng
    const v = /slide\s+(\d+)\s*\/\s*(\d+)\s*(?:—|-|–)?\s*/i.exec(cuoi);
    if (v) them(manh[1], Number(v[1]), Number(v[2]), cuoi.slice(v.index + v[0].length));
  }
  const tiengAnh: [string, number, string][] = [];
  for (const m of s.matchAll(/<img/gi)) {
    const dau = cat(m.index, '>'); if (!dau) continue;
    const a = /^[\s\S]*\balt="/i.exec(dau); if (!a) continue;
    const tu = m.index + a[0].length; const alt = cat(tu, '"'); if (alt == null) continue;
    const v = /(?<!\s)\s+slide\s+(\d+)\s*:\s*/i.exec(alt); if (!v) continue;
    const bo = alt.slice(0, v.index); them(bo, Number(v[1]), 0, alt.slice(v.index + v[0].length));
    // Chú thích hai thứ tiếng viết bằng span: tên tiếng Anh chỉ nằm ở đây (alt trong CSDL là bản tiếng Việt).
    const het = cat(tu + alt.length + 1, '>'); if (het == null) continue;
    const sau = tu + alt.length + 1 + het.length + 1; const mo = /^\s*<p class="chu-thich"><span class="ml-en">/i.exec(s.slice(sau, sau + 200)); if (!mo) continue;
    const chu = cat(sau + mo[0].length, '</span>'); const k = chu?.indexOf(' — ') ?? -1;
    if (chu && k >= 0) tiengAnh.push([bo, Number(v[1]), chu.slice(k + 3)]);
  }
  for (const [bo, so, ten] of tiengAnh) them(bo, so, 0, ten); // sau cùng: tên tiếng Việt đứng trước trong danh sách
  return ra;
}

/** Băm mã bộ: mã thật dài tới hơn 40 ký tự ("ACC101 · FAP 3e 2021 PPT Ch 1 …") và khác nhau ở đuôi, cắt là trùng. */
export const khoaSlide = (bo: string, so: number): string => `sl:${createHash('sha1').update(bo).digest('hex').slice(0, 12)}:${so}`;

/** Tên slide theo ngôn ngữ trả lời; không có bản của ngôn ngữ đó thì lấy tên đầu tiên. */
function tenTheoNgu(html: string, bo: string, so: number, english: boolean, ten: string[]): string | undefined {
  return slideTrongBai(boNgonNguKhac(html, english)).get(`${bo}#${so}`)?.ten[0] ?? ten[0];
}

/**
 * Slide của một lượt hỏi, đối chiếu với bài. App bản cũ (robot desktop) không gửi `slide`, chỉ gửi câu mẫu ⇒ đọc bộ + số từ chính câu đó.
 * Trả về slide với tên LẤY TỪ BÀI; không có thật trong bài ⇒ `null`.
 */
export function doiChieuSlide(html: string | null | undefined, slide: SlideHoi | undefined, cauHoi: string, english: boolean): (SlideHoi & { khop: SlideThat }) | null {
  const src = String(html ?? '');
  let s = slide;
  if (!s) {
    const m = /^Giảng kỹ slide (\d{1,3})(?:\/\d+)? của bộ (.{1,200}?)(?: \(“.*”\))? trong bài này: /.exec(chuan(cauHoi));
    if (m) s = { bo: m[2], so: Number(m[1]) };
  }
  if (!s) return null;
  const khop = slideTrongBai(src).get(`${chuan(s.bo)}#${s.so}`);
  if (!khop) return null;
  const ten = tenTheoNgu(src, khop.bo, khop.so, english, khop.ten);
  return { bo: khop.bo, so: khop.so, ...(ten ? { ten } : {}), goc: khop.goc, khop };
}

export interface LuotHoi {
  cacheKey?: string; question: string; coAnh?: boolean; phongVideo?: boolean; videoTrack?: TrackVideo; doan?: DoanHoi; slide?: SlideHoi;
}
/** Câu mẫu đã nhận ra. `khoa` do máy chủ dựng, luôn ≤ 30 ký tự. */
export interface CauMau {
  khoa: string;
  /** Câu của MÁY CHỦ — thứ được gửi AI thay cho chuỗi client gửi. Phép so bỏ qua khoảng trắng và ký tự ẩn, nên hai chuỗi có thể khác nhau. */
  cau: string;
  /** Câu trả lời chỉ đáng lưu khi gia sư có (`co`) / không có (`khong`) phụ đề. */
  phuDe?: 'co' | 'khong';
  doan?: DoanHoi;
}

const bangKhoa = (b: Record<string, readonly string[]>, k: string): readonly string[] | undefined => (Object.hasOwn(b, k) ? b[k] : undefined);

/**
 * Lượt hỏi này có đúng là một câu mẫu không. `phan` = mục lục video riêng, `cuoi` = giây kết thúc của phụ đề (chỉ cần khi có `doan`). `undefined` ⇒ hỏi thường, đứng ngoài cache.
 * Khoá mang cả CHỖ HỎI (bài chữ / video YouTube / video riêng) vì prompt mỗi chỗ một khác.
 */
export function nhanCauMau(l: LuotHoi, slide: { bo: string; so: number; khop: SlideThat } | null, phan: PhanVideo[] = [], cuoi?: number): CauMau | undefined {
  const k = l.cacheKey;
  if (!k || l.coAnh) return undefined;
  const cau = deSo(l.question);
  const la = (ds: readonly string[] | undefined): string | undefined => ds?.find((x) => deSo(x) === cau);
  const ra = (c: string | undefined, khoa: string, them: Omit<CauMau, 'khoa' | 'cau'> = {}): CauMau | undefined => (c ? { khoa, cau: c, ...them } : undefined);
  const cho = !l.phongVideo ? '' : laTrackRieng(l.videoTrack) ? `@${l.videoTrack.toLowerCase()}` : '@yt';

  if (k.startsWith('slide:')) {
    if (!slide || l.doan) return undefined;
    const { bo, so, tong, ten } = slide.khop;
    return ra(la(['', ...ten].flatMap((t) => [cauSlide({ bo, so, ten: t }), ...(tong ? [cauSlide({ bo, so, tong, ten: t })] : [])])), khoaSlide(bo, so) + cho);
  }
  if (l.doan) {
    const kieu = k.split('@')[0] ?? '';
    const mau = Object.hasOwn(CAU_DOAN, kieu) ? CAU_DOAN[kieu] : undefined;
    if (!mau || !cho || cho === '@yt' || k !== khoaCacheDoan(kieu, l.doan)) return undefined;
    const d = l.doan;
    const i = phan.findIndex((p) => Math.abs(p.t - d.tu) < 0.15);
    if (i < 0) return undefined;
    const ghi = phan[i].den ?? phan[i + 1]?.t;
    if (ghi != null && ghi > phan[i].t && Math.abs(ghi - d.den) >= 0.15) return undefined;
    // Phần cuối thường không ghi `den`, mà độ dài video chỉ trình duyệt biết. Lấy mốc phụ đề cuối, không thì mỗi mốc client gửi thành một mục riêng.
    const den = ghi != null && ghi > phan[i].t ? d.den : cuoi;
    if (den == null || den <= d.tu) return undefined;
    const that: DoanHoi = { tu: d.tu, den, ten: phan[i].ten };
    return la([mau({ ...that, den: d.den })]) ? { khoa: khoaCacheDoan(kieu, that) + cho, cau: mau(that), phuDe: 'co', doan: that } : undefined;
  }
  if (l.slide) return undefined; // chip của bài mà kèm slide: prompt sẽ lệch về slide đó
  return ra(la(bangKhoa(CHIP_BAI, k)), k + cho)
    ?? (cho ? ra(la(bangKhoa(CHIP_VIDEO, k)), k + cho, { phuDe: 'co' }) ?? ra(la(bangKhoa(CHIP_KHONG_PHU_DE, k)), k + cho, { phuDe: 'khong' }) : undefined);
}
