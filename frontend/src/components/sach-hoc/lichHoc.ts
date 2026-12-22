/** Lịch học của một khoá kiểu sách — hàm THUẦN (không React, không gọi mạng), dùng qua useTienDo.ts. */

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

export function fmtDate(isoDate: string) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return `${WEEKDAYS[dt.getDay()]}, ${d}/${m}`;
}

/**
 * File .ics cho ứng dụng Lịch (macOS, iPad, Google Calendar): mỗi buổi một sự
 * kiện kèm lời nhắc 10 phút trước. Chọn cách này thay vì thông báo đẩy của
 * web: nhắc nhở của Lịch chạy cả khi trình duyệt đang đóng, trên mọi máy đã
 * đồng bộ iCloud — đúng thứ người học trên laptop + iPad cần.
 */
export function buildIcs(plan: Plan, sessions: { n: number; title: string }[], url: string, courseTitle: string, stage: string): string {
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
      `SUMMARY:${esc(`${courseTitle} · Buổi ${s.n}: ${s.title}`)}`,
      `DESCRIPTION:${esc(`Mở bài học: ${url}`)}`,
      `URL:${url}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${esc(`Đến giờ học ${courseTitle} — Buổi ${s.n}`)}`,
      'TRIGGER:-PT10M',
      'END:VALARM',
      'END:VEVENT',
    );
  });
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
