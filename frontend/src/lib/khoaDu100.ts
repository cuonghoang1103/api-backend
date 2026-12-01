/**
 * Sổ dấu "DONE" trên thẻ khoá ở /academy và /courses (09/11/2026, chia HAI MÀU từ 30/11/2026 theo yêu cầu chủ trang).
 *
 * - 🟢 `xanh` — khoá XONG 100%: slide (gốc của trường với môn Academy) · bài giảng · video bài giảng GIỌNG MỚI NHẤT cho mọi
 *   bài · Code Lab · quiz từng chương · đề PE / FE / PT (nếu môn có thi). Ngoại lệ: video CHỮA ĐỀ (tạm dừng theo luật 31/10).
 * - 🔴 `do` — mọi bài/chương/kiến thức đã có VIDEO bài giảng GIỌNG MỚI NHẤT + slide; còn thiếu bài tập / đề thi / Code Lab
 *   (bổ sung sau). Không tính các mục hành chính tự đọc được: điều kiện qua môn / cách tính điểm, chuẩn đầu ra (CLO),
 *   danh mục tài liệu, đề thi cuối kỳ, chữa đề.
 * - Khoá đủ mà video còn GIỌNG CŨ (trước cuong8, 16/11/2026 23:19) ⇒ KHÔNG được dấu nào — lồng lại giọng xong mới gắn lại.
 *
 * Soát bằng `~/Documents/claude-scratch-ae6/kiem-done-khoa.mjs` (đối chiếu từng bài web ↔ video ↔ thời điểm lồng giọng).
 * 30/11/2026 gỡ 13 khoá từng xanh nhưng còn giọng cũ: introduction-to-databases, web-foundations, git,
 * data-structures-and-algorithms, object-oriented-programming, front-end-web-development-with-react, software-testing,
 * software-requirements, authentication, operating-systems, nodejs, server-side-development-nodejs-express-mongodb, typescript.
 */
export type MauDone = 'xanh' | 'do';

export interface KhoaDu100 {
  /** xanh = xong 100%; do = đủ video giọng mới + slide, còn thiếu bài tập/đề. */
  mau: MauDone;
  /** Ngày kiểm (dd/mm/yyyy). */
  ngay: string;
  /** Ghi chú ngắn: cái gì đã kiểm (hiện trong tooltip). */
  ghiChu?: string;
}

export const KHOA_DU_100: Readonly<Record<string, KhoaDu100>> = Object.freeze({
  // ── 🟢 XONG 100% (giọng mới nhất) ──
  'postgresql': { mau: 'xanh', ngay: '30/11/2026', ghiChu: '86/86 bài có video giọng mới · Code Lab 80 module · quiz 17 chương · PE/FE/PT' },
  // ── 🔴 Đủ video giọng mới + slide, còn bổ sung bài tập / đề ──
  'nextjs': { mau: 'do', ngay: '30/11/2026', ghiChu: '103/103 bài có video giọng mới' },
  'socket-io': { mau: 'do', ngay: '30/11/2026', ghiChu: '56/56 bài có video giọng mới' },
  'tailwind-css': { mau: 'do', ngay: '30/11/2026', ghiChu: '56/56 bài có video giọng mới' },
  'object-storage': { mau: 'do', ngay: '30/11/2026', ghiChu: '30/30 bài có video giọng mới' },
  'nwc204-computer-networking': { mau: 'do', ngay: '30/11/2026', ghiChu: 'NWC204 · 47/47 bài giảng có video giọng mới' },
  'mathematics-for-engineering': { mau: 'do', ngay: '30/11/2026', ghiChu: 'MAE101 · 31/31 bài giảng có video giọng mới' },
  'web-development-project': { mau: 'do', ngay: '30/11/2026', ghiChu: 'WDP301 · 13/13 bài giảng có video giọng mới' },
  'csi106-introduction-to-computer-science': { mau: 'do', ngay: '01/12/2026', ghiChu: 'CSI106 · 31/31 bài giảng có video giọng mới' },
  'prn212-basis-cross-platform-application-programming-with-net': { mau: 'do', ngay: '01/12/2026', ghiChu: 'PRN212 · 18/18 bài giảng có video giọng mới' },
});

export function khoaDu100(slug: string | null | undefined): KhoaDu100 | null {
  if (!slug) return null;
  return KHOA_DU_100[slug] ?? null;
}
