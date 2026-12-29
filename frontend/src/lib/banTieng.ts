/**
 * Bài học có đang dùng loa không: một chỗ hỏi cho cả web (29/12/2026). CuongMini hỏi ở đây trước khi cất tiếng, và đang nói mà bài học lên tiếng thì nó nhường.
 *
 * Không giữ cờ bật tắt. Mỗi bộ phát đăng ký một hàm trả lời "ngay lúc này tôi đang làm gì"; trạng thái luôn đọc từ máy phát thật nên bộ phát hỏng giữa chừng
 * cũng không để lại cờ kẹt. Riêng lúc CHỜ (đã bấm loa, tiếng chưa ra) có hạn: chờ quá lâu thì coi như không còn.
 * Thẻ audio, video nằm trong trang và giọng của trình duyệt được đọc sẵn. Bộ phát dùng `new Audio()` ngoài trang thì gọi `theoDoiThe`.
 */
export type Pha = 'im' | 'cho' | 'phat';
/** `luot` đổi khi sang lượt (hoặc câu) khác, để hạn chờ tính lại từ đầu. */
export type TrangThaiTieng = { pha: Pha; luot?: unknown };
/** Chờ lâu hơn chừng này mà vẫn chưa ra tiếng thì thôi không nhường nữa. */
export const CHO_TOI_DA = 20_000;

const nguon = new Set<() => TrangThaiTieng>(); const choTu = new Map<unknown, { luot: unknown; tu: number }>();
/** Đăng ký một bộ phát. Trả về hàm gỡ. */
export function themNguonTieng(f: () => TrangThaiTieng): () => void { nguon.add(f); return () => { nguon.delete(f); choTu.delete(f); }; }

type The = Pick<HTMLMediaElement, 'paused' | 'ended' | 'error' | 'muted' | 'networkState' | 'readyState' | 'currentSrc'>;
/** Thẻ audio, video đang ở đâu. Tệp hỏng thì `paused` vẫn là false, nên phải xét cả lỗi và "không có nguồn" (networkState 3). */
export const phaThe = (a: The): Pha => (a.paused || a.ended || a.error || a.muted || a.networkState === 3 ? 'im' : a.readyState >= 3 ? 'phat' : 'cho');

const theNgoai = new Set<HTMLMediaElement>(); const daGan = new WeakSet<HTMLMediaElement>();
/** Thẻ tạo bằng `new Audio()` không nằm trong trang nên không ai thấy: báo một lần, gọi trước hay ngay sau play() đều được. Trả lại chính thẻ đó. */
export function theoDoiThe<T extends HTMLMediaElement>(a: T): T { theNgoai.add(a); if (!daGan.has(a)) { daGan.add(a); a.addEventListener('play', () => theNgoai.add(a)); } return a; }
/** Việc phải chờ mới có tiếng (hỏi máy chủ lấy tệp, chờ danh sách giọng): bận tới khi lời hứa xong, dù thành hay hỏng. */
export function baoCho<T>(p: Promise<T>): Promise<T> { const go = themNguonTieng(() => ({ pha: 'cho' })); p.then(go, go); return p; }

function xet(khoa: unknown, t: TrangThaiTieng, nay: number): Pha {
  if (t.pha !== 'cho') { choTu.delete(khoa); return t.pha; }
  const c = choTu.get(khoa); if (!c || c.luot !== t.luot) { choTu.set(khoa, { luot: t.luot, tu: nay }); return 'cho'; } return nay - c.tu > CHO_TOI_DA ? 'im' : 'cho';
}
/** Bài học đang phát, đang chờ tải, hay im. Không tính nhạc của trang và tiếng nền (`data-nhac-nen`). */
export function phaTieng(nay = Date.now()): Pha {
  let ra: Pha = 'im'; const gop = (p: Pha) => { if (p === 'phat' || (p === 'cho' && ra === 'im')) ra = p; };
  for (const f of nguon) { let t: TrangThaiTieng = { pha: 'im' }; try { t = f(); } catch { /* bộ phát hỏng thì coi như im */ } gop(xet(f, t, nay)); }
  if (typeof document !== 'undefined') {
    for (const a of theNgoai) { const p = phaThe(a); if (p === 'im') { theNgoai.delete(a); choTu.delete(a); } else gop(xet(a, { pha: p, luot: a.currentSrc }, nay)); }
    for (const a of document.querySelectorAll<HTMLMediaElement>('audio, video')) if (!a.dataset.nhacNen) gop(xet(a, { pha: phaThe(a), luot: a.currentSrc }, nay));
  }
  if (typeof window !== 'undefined' && (window.speechSynthesis?.speaking || window.speechSynthesis?.pending)) ra = 'phat';
  return ra;
}
export const banTieng = (): boolean => phaTieng() !== 'im';

/** Canh trong lúc CuongMini đang nói (chừng hai giây một câu): bài học lên tiếng hoặc bắt đầu chờ tiếng thì gọi `f` một lần rồi thôi. Trả về hàm ngừng canh. */
export function khiBanTieng(f: () => void, them: () => boolean = () => false): () => void {
  let h: ReturnType<typeof setInterval> | undefined = setInterval(() => { if (banTieng() || them()) { thoi(); f(); } }, 80); const thoi = () => { clearInterval(h); h = undefined; }; return thoi;
}

/* ── Chiều ngược lại: tiếng động và tiếng nền của khoá nhỏ xuống lúc CuongMini nói (29/12/2026) ── */
const robot = new Set<() => boolean>(); let noiCuoi = -Infinity;
/** CuongMini có hai máy phát (phatTieng.ts, tiengCuongMini.ts): mỗi máy tự trả lời "ngay lúc này loa có đang ra lời của nó không", đọc từ máy phát thật. */
export function themTiengRobot(f: () => boolean): () => void { robot.add(f); return () => { robot.delete(f); }; }
/** Dứt lời chừng này rồi mới thôi nhường, để tiếng nền không vọt lên giữa hai câu của bảng chào (cách nhau chừng 0,45 giây). */
export const GIU_NHO = 600;
/** Máy phát tiếng động hỏi theo nhịp trong lúc đang kêu. Không có cờ để quên gỡ: câu bị ngắt hay chuyển trang thì tự hết hạn. */
export function robotVuaNoi(nay = Date.now()): boolean { for (const f of robot) if (f()) { noiCuoi = nay; break; } return nay - noiCuoi < GIU_NHO; }
