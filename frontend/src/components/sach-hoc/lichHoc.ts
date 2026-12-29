/** Lịch học của một khoá kiểu sách — hàm THUẦN (không React, không gọi mạng), dùng qua useTienDo.ts. */

import { isReady } from './manifest';
import type { Day } from './types';

export type Plan = {
  /** YYYY-MM-DD — ngày học buổi đầu tiên. */
  start: string;
  /** Thứ trong tuần sẽ học: 0 = CN, 1 = T2 … 6 = T7. */
  days: number[];
  /** HH:MM — giờ học, dùng cho nhắc nhở trong Lịch. */
  time: string;
};

/* ── Lịch học ─────────────────────────────────────────────────────────── */

export const WEEKDAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const WEEKDAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const THANG_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** Tên bảy thứ, Chủ nhật đứng đầu, theo ngôn ngữ giao diện. */
export const tenThu = (l: 'vi' | 'en') => (l === 'vi' ? WEEKDAYS : WEEKDAYS_EN);

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const todayIso = () => iso(new Date());

/** Ngày học của từng buổi 1…n theo kế hoạch: lần lượt các ngày có thứ nằm trong `days`. */
export function schedule(plan: Plan, n: number): string[] {
  const out: string[] = [];
  const [y, m, d] = plan.start.split('-').map(Number);
  const cur = new Date(y, m - 1, d);
  const days = plan.days.length ? plan.days : [1, 2, 3, 4, 5];
  // Trần theo số buổi: 1 ngày/tuần × 58 buổi là 406 ngày — trần cứng 400 cũ làm buổi cuối không có ngày, trang lịch vỡ.
  for (let guard = 0; out.length < n && guard < n * 7 + 7; guard++) {
    if (days.includes(cur.getDay())) out.push(iso(cur));
    cur.setDate(cur.getDate() + 1);
  }
  return out;
}

const tuIso = (x: string) => { const [y, m, d] = x.split('-').map(Number); return new Date(y, m - 1, d); };

export type Ve = { moiTuan: number; tuan: number; den: string };
/**
 * Còn `conLai` bài, mỗi ngày học một bài vào các thứ đã chọn ⇒ bài cuối rơi vào ngày nào.
 * Đếm từ hôm nay, hoặc từ ngày bắt đầu nếu ngày đó còn ở phía trước. null = chưa đủ dữ kiện, hoặc không còn bài nào.
 */
export function tinhVe(thu: readonly number[], batDau: string, homNay: string, conLai: number): Ve | null {
  const ds = [...new Set(thu)].filter((x) => x >= 0 && x <= 6);
  if (!ds.length || conLai <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(batDau) || !homNay) return null;
  const cur = tuIso(batDau > homNay ? batDau : homNay);
  // Nhảy trọn tuần trước, còn dư (1…k bài) mới dò từng ngày.
  const du = ((conLai - 1) % ds.length) + 1;
  cur.setDate(cur.getDate() + ((conLai - du) / ds.length) * 7);
  for (let con = du; ; cur.setDate(cur.getDate() + 1)) {
    if (ds.includes(cur.getDay()) && --con === 0) break;
  }
  return { moiTuan: ds.length, tuan: Math.ceil(conLai / ds.length), den: iso(cur) };
}

type KhoaLich = { days: readonly Day[]; buoiPhu?: (d: Day) => boolean };
const phutCua = (d: Day) => d.lessons.filter(isReady).reduce((a, l) => a + (l.minutes || 0), 0);
const chinh = (k: KhoaLich) => k.days.filter((d) => !k.buoiPhu?.(d) && d.lessons.some(isReady));
/** Một bài từ chừng này giờ trở lên thì học mỗi ngày một bài là không tưởng ⇒ gợi ý một bài mỗi tuần. */
const GIO_BAI_DAI = 8;

/** Lịch gợi ý cho người chưa lưu lịch, MỘT chỗ cho mọi phong cách học. Khoá bài dài: 1 bài/tuần, đúng thứ của hôm nay. Khoá khác: thứ 2 tới thứ 6. */
export function lichGoiY(k: KhoaLich, homNay: string | null): Plan {
  const c = chinh(k);
  const gio = c.reduce((a, d) => a + phutCua(d), 0) / 60 / Math.max(1, c.length);
  return { start: homNay ?? '', days: !homNay ? [] : gio >= GIO_BAI_DAI ? [tuIso(homNay).getDay()] : [1, 2, 3, 4, 5], time: '20:00' };
}

/** Mục làm thêm: ôn lại, luyện thêm, đề, bản dạy lại theo buổi ở lớp. Không làm vẫn đi hết bài. */
const laThem = (l: Day['lessons'][number]) => l.kind === 'homework' || l.kind === 'review' || /^(lt|slot|co\d)/.test(l.id);
/** Còn mấy bài, một bài trung bình bao nhiêu giờ nếu làm hết mọi mục, và riêng phần chính bao nhiêu giờ; cộng từ `minutes` ước lượng trong mục lục khoá (buổi phụ không tính). */
export function khoiLuong(k: KhoaLich, done: readonly string[]): { conLai: number; gioMoiBai: number; gioChinh: number } {
  const xong = new Set(done);
  const con = chinh(k).filter((d) => !d.lessons.filter(isReady).every((l) => xong.has(l.id)));
  const tb = (loc: (l: Day['lessons'][number]) => boolean) => Math.max(0.5, tronGio(con.reduce((a, d) => a + d.lessons.filter((l) => isReady(l) && loc(l)).reduce((b, l) => b + (l.minutes || 0), 0), 0) / 60 / Math.max(1, con.length)));
  return { conLai: con.length, gioMoiBai: tb(() => true), gioChinh: tb((l) => !laThem(l)) };
}
/** Dưới 5 giờ thì tới nửa giờ, từ 5 giờ thì tròn giờ. */
const tronGio = (g: number) => (g < 5 ? Math.round(g * 2) / 2 : Math.round(g));

/** "T2, 5/1" · "Mon, 5 Jan" */
export function fmtDate(isoDate: string, l: 'vi' | 'en' = 'vi') {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return l === 'vi' ? `${WEEKDAYS[dt.getDay()]}, ${d}/${m}` : `${WEEKDAYS_EN[dt.getDay()]}, ${d} ${THANG_EN[m - 1]}`;
}

/** Chữ ghi trong tệp lịch. Không truyền ⇒ tiếng Việt. */
export type ChuLich = { buoi: (n: number, ten: string) => string; mo: (url: string) => string; den: (khoa: string, n: number) => string };
const CHU_LICH: ChuLich = { buoi: (n, ten) => `Buổi ${n}: ${ten}`, mo: (u) => `Mở bài học: ${u}`, den: (k, n) => `Đến giờ học ${k} — Buổi ${n}` };

/**
 * File .ics cho ứng dụng Lịch (macOS, iPad, Google Calendar): mỗi buổi một sự
 * kiện kèm lời nhắc 10 phút trước. Chọn cách này thay vì thông báo đẩy của
 * web: nhắc nhở của Lịch chạy cả khi trình duyệt đang đóng, trên mọi máy đã
 * đồng bộ iCloud — đúng thứ người học trên laptop + iPad cần.
 */
export function buildIcs(plan: Plan, sessions: { n: number; title: string }[], url: string, courseTitle: string, stage: string, chu: ChuLich = CHU_LICH): string {
  const dates = schedule(plan, sessions.length);
  const [hh, mm] = plan.time.split(':');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const esc = (t: string) => t.replace(/([,;\\])/g, '\\$1');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//cuongthai//${stage}//VI`, 'CALSCALE:GREGORIAN'];
  sessions.forEach((s, i) => {
    const d = dates[i].replace(/-/g, '');
    const endH = String(Math.min(23, Number(hh) + 1)).padStart(2, '0');
    lines.push(
      'BEGIN:VEVENT',
      `UID:${stage}-buoi-${s.n}-${d}@cuongthai.com`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${d}T${hh}${mm}00`,
      `DTEND:${d}T${endH}${mm}00`,
      `SUMMARY:${esc(`${courseTitle} · ${chu.buoi(s.n, s.title)}`)}`,
      `DESCRIPTION:${esc(chu.mo(url))}`,
      `URL:${url}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${esc(chu.den(courseTitle, s.n))}`,
      'TRIGGER:-PT10M',
      'END:VALARM',
      'END:VEVENT',
    );
  });
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
