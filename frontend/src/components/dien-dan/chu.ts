/** Chữ VI/EN và vài phép dựng chữ của diễn đàn tìm nhóm. Thuần, có test: chu.test.ts */
import type { LyDo, Nguoi, VaiTro, ViTri } from './api';

export type Dich = (vi: string, en: string) => string;
const TEN: Record<ViTri, [string, string]> = {
  FE: ['Front-end', 'Front-end'], BE: ['Back-end', 'Back-end'], MOBILE: ['App điện thoại', 'Mobile app'], DESIGN: ['Thiết kế', 'Design'], MARKETING: ['Marketing', 'Marketing'],
  BA: ['Phân tích nghiệp vụ', 'Business analyst'], TEST: ['Kiểm thử', 'Testing'], AI: ['AI và dữ liệu', 'AI and data'], OTHER: ['Vị trí khác', 'Other role'],
};
export const tenViTri = (r: Pick<VaiTro, 'code' | 'name'>, tr: Dich): string => r.name || tr(...TEN[r.code]);
export const tenMa = (c: ViTri, tr: Dich): string => tr(...TEN[c]);
const LY: Record<LyDo, [string, string]> = { SPAM: ['Tin rác, quảng cáo', 'Spam or ads'], SCAM: ['Lừa đảo', 'Scam'], ABUSE: ['Xúc phạm, quấy rối', 'Abuse or harassment'], WRONG_PLACE: ['Không phải bài tìm nhóm', 'Not a team post'], OTHER: ['Lý do khác', 'Other'] };
export const tenLyDo = (l: LyDo, tr: Dich): string => tr(...LY[l]);
export const tenNguoi = (n: Pick<Nguoi, 'username' | 'displayName'>): string => n.displayName || n.username;
/** Đúng dạng UserAvatar nhận (nó không nhận null). */
export const anhNguoi = (n: Nguoi) => ({ id: n.id, username: n.username, displayName: tenNguoi(n), avatarUrl: n.avatarUrl ?? undefined });

/** Nhiều dòng ⇒ gạch đầu dòng, một dòng ⇒ đoạn văn. Bỏ dấu gạch người viết tự gõ để không bị hai dấu. */
export function tachDong(s: string | null | undefined): string[] {
  return (s ?? '').split('\n').map((x) => x.replace(/^\s*(?:[-*•–+]|\d{1,2}[.)])\s+/, '').trim()).filter(Boolean);
}
/** "10/01/2027" / "10 Jan 2027" từ "2027-01-10", không qua múi giờ. */
export function ngayGon(s: string, vi: boolean): string {
  const [y, m, d] = s.slice(0, 10).split('-'); return vi ? `${d}/${m}/${y}` : `${Number(d)} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][Number(m) - 1]} ${y}`;
}
export function luc(iso: string, vi: boolean, bayGio = new Date()): string {
  const d = new Date(iso), gio = d.toLocaleTimeString(vi ? 'vi-VN' : 'en-GB', { hour: '2-digit', minute: '2-digit' }), dau = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(), cach = Math.round((dau(bayGio) - dau(d)) / 86_400_000);
  if (cach === 0) return vi ? `Hôm nay, ${gio}` : `Today, ${gio}`; if (cach === 1) return vi ? `Hôm qua, ${gio}` : `Yesterday, ${gio}`;
  if (cach > 1 && cach < 7) return vi ? `${cach} ngày trước` : `${cach} days ago`;
  return ngayGon(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, vi);
}

/** Khoá nên học theo vị trí nhóm cần (slug có thật trên /courses). */
const KHOA: Partial<Record<ViTri, [string, string][]>> = {
  FE: [['react', 'React'], ['web-foundations', 'Web Foundations']], BE: [['spring-boot', 'Spring Boot'], ['nodejs', 'Node.js']], MOBILE: [['react-native', 'React Native']], DESIGN: [['ux-ui-for-developers', 'UX/UI for Developers']],
  MARKETING: [['content-creator', 'Content Creator']], BA: [['agile-teamwork', 'Software Teamwork']], TEST: [['testing', 'Testing']], AI: [['llm-apps', 'Building AI Apps']],
};
export function khoaNenHoc(codes: readonly ViTri[]): { slug: string; ten: string; cho: ViTri }[] {
  const ra: { slug: string; ten: string; cho: ViTri }[] = []; const ds = [...new Set(codes)];
  for (let i = 0; i < 2; i++) for (const c of ds) { const k = KHOA[c]?.[i]; if (k && !ra.some((x) => x.slug === k[0])) ra.push({ slug: k[0], ten: k[1], cho: c }); }
  return ra.slice(0, 4);
}

const LOI_EN: Record<string, string> = {
  FORUM_VERIFY_EMAIL: 'Verify your email first, then post.', FORUM_LIMIT: 'You are going a bit fast. Try again later.', FORUM_NOT_FOUND: 'This post is gone or hidden.', FORUM_FORBIDDEN: 'You cannot do that here.', FORUM_DEADLINE: 'The deadline must be today or later.',
  FORUM_ROLE_USED: 'That role already has applicants. Change its number of places instead.', FORUM_CLOSED: 'This team has stopped taking people.', FORUM_FULL: 'That role is full.', FORUM_APPLIED: 'You already applied to this team.', FORUM_DECIDED: 'This application was already answered.', FORUM_SELF: 'You cannot do that on your own post.', FORUM_ROLE: 'That role no longer exists.', VALIDATION: 'Some fields are not right yet.',
};
/** Câu lỗi cho người dùng: tiếng Việt lấy nguyên câu máy chủ, tiếng Anh tra theo mã. */
export function cauLoi(e: unknown, tr: Dich): string {
  const d = (e as { response?: { data?: { code?: string; message?: string; error?: string } } })?.response?.data;
  const chung: [string, string] = ['Chưa làm được, bạn thử lại nhé', 'That did not work. Try again.']; if (!d) return tr(...chung);
  return tr(d.message || d.error || chung[0], LOI_EN[d.code ?? ''] ?? chung[1]);
}

/** Câu trong chuông thông báo (dùng chung cho trang thông báo và hộp thả xuống, cả hai đang nói tiếng Việt). */
export function cauDienDan(ten: string, p: Record<string, unknown> | null | undefined): string {
  const bai = `"${String(p?.title ?? 'bài tìm nhóm')}"`;
  switch (p?.action) { case 'apply': return `${ten} ứng tuyển vào nhóm của bạn: ${bai}`; case 'accepted': return `${ten} đã nhận bạn vào nhóm: ${bai}`; case 'declined': return `${ten} chưa nhận bạn lần này ở bài ${bai}`; default: return `${ten} đã trả lời bài ${bai}`; }
}
