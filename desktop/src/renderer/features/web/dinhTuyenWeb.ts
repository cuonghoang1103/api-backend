/**
 * Bảng tra ĐƯỜNG DẪN → TRANG WEB, cho những trang app dùng lại nguyên của web.
 *
 * ─── Vì sao cần bảng này ───
 * App desktop khớp route CHÍNH XÁC (`findRoute` trong routes.ts dùng `===`).
 * Nhưng cây Ngoại ngữ và Lộ trình của web có đường dẫn ĐỘNG: `/language/ja`,
 * `/language/ja/vocab`, `/roadmap/frontend`. Không có bảng này thì mọi cú bấm
 * vào một ngôn ngữ hay một lộ trình đều rơi vào màn hình "Không tìm thấy".
 *
 * ─── Vì sao liệt kê TAY thay vì quét thư mục ───
 * Quét được thì hay, nhưng bản dựng của Vite cần biết trước danh sách module
 * để gộp. Liệt kê tay còn cho chỗ ghi ra những chỗ Next có luật ngầm — xem
 * `/language/notebook` ngay dưới.
 *
 * ⚠️ TĨNH THẮNG ĐỘNG. `/language/notebook` phải đứng TRƯỚC `/language/:code`,
 * nếu không "notebook" sẽ bị đọc thành mã ngôn ngữ và trang sổ tay không bao
 * giờ mở được — nó sẽ gọi API với `code=notebook` rồi hiện "không tìm thấy
 * ngôn ngữ". Next.js cũng ưu tiên tĩnh trước động; `khopTuyenWeb()` giữ đúng
 * thứ tự mảng nên chỉ cần liệt kê đúng thứ tự.
 *
 * Đối chiếu ngày 20/08/2026 bằng:
 *   find frontend/src/app/language frontend/src/app/roadmap -name page.tsx
 * ra đúng 21 đường dẫn. Ngày 22/08/2026 thêm cây Phỏng vấn (5 đường), đối
 * chiếu bằng:
 *   find frontend/src/app/interview -name page.tsx
 * ⇒ 26 đường dẫn. Ngày 22/08/2026 thêm cây CV Builder (9 đường), đối chiếu
 * bằng `find frontend/src/app/cv -name page.tsx` ⇒ 35 đường dẫn dưới đây.
 */
import type { ComponentType } from 'react';
import { TUYEN_CTWORK } from './tuyenCtWork';

export interface TuyenWeb {
  /** Mẫu đường dẫn; `:ten` là một đoạn động. */
  mau: string;
  /** Nạp chậm — 51.000 dòng mã web không nên nằm trong gói khởi động. */
  nap: () => Promise<{ default: ComponentType }>;
  /** Tham số CỐ ĐỊNH gộp vào tham số động — vd. cây `/ielts` của app là `/language/en/ielts` của web. */
  thamSoCo?: Readonly<Record<string, string>>;
}

const TUYEN_KHAC: readonly TuyenWeb[] = [
  /* ── Ngoại ngữ ── */
  // Phần client của trang: page.tsx là component MÁY CHỦ (hỏi App Store, đọc phong cách mặc định), app không vẽ được.
  { mau: '/language', nap: () => import('@/app/language/LanguageLanding') },
  // TĨNH trước ĐỘNG — xem cảnh báo ở đầu tệp.
  { mau: '/language/notebook', nap: () => import('@/app/language/notebook/page') },
  // Trang trình diễn linh vật Gấu CT (29/11/2026, chưa gắn menu) — tĩnh, đứng trước `/language/:code`.
  { mau: '/language/linh-vat', nap: () => import('@/app/language/linh-vat/page') },
  // Trang chủ app CT Language (`/language/app/**`, 17/11/2026) — khung là server component async của Next ⇒ app không vẽ
  // được, mở trên trình duyệt. PHẢI đứng trước `/language/:code` (không thì "app" bị đọc thành mã ngôn ngữ).
  { mau: '/language/app', nap: () => import('./TrangChiTrenWeb') },
  { mau: '/language/app/cap-nhat', nap: () => import('./TrangChiTrenWeb') },
  { mau: '/language/app/cong-dong', nap: () => import('./TrangChiTrenWeb') },
  { mau: '/language/app/gioi-thieu', nap: () => import('./TrangChiTrenWeb') },
  { mau: '/language/app/huong-dan', nap: () => import('./TrangChiTrenWeb') },
  { mau: '/language/app/pro', nap: () => import('./TrangChiTrenWeb') },
  { mau: '/language/app/tinh-nang', nap: () => import('./TrangChiTrenWeb') },
  { mau: '/language/app/tro-giup', nap: () => import('./TrangChiTrenWeb') },
  { mau: '/language/:code', nap: () => import('@/app/language/[code]/page') },
  { mau: '/language/:code/alphabet', nap: () => import('@/app/language/[code]/alphabet/page') },
  { mau: '/language/:code/alphabet/practice', nap: () => import('@/app/language/[code]/alphabet/practice/page') },
  { mau: '/language/:code/conversation', nap: () => import('@/app/language/[code]/conversation/page') },
  { mau: '/language/:code/grammar', nap: () => import('@/app/language/[code]/grammar/page') },
  { mau: '/language/:code/grammar-check', nap: () => import('@/app/language/[code]/grammar-check/page') },
  { mau: '/language/:code/hanzi', nap: () => import('@/app/language/[code]/hanzi/page') },
  { mau: '/language/:code/listening', nap: () => import('@/app/language/[code]/listening/page') },
  { mau: '/language/:code/practice', nap: () => import('@/app/language/[code]/practice/page') },
  { mau: '/language/:code/qna', nap: () => import('@/app/language/[code]/qna/page') },
  { mau: '/language/:code/reading', nap: () => import('@/app/language/[code]/reading/page') },
  { mau: '/language/:code/roadmap', nap: () => import('@/app/language/[code]/roadmap/page') },
  { mau: '/language/:code/roleplay', nap: () => import('@/app/language/[code]/roleplay/page') },
  // Tiếng Anh giao tiếp (24/11/2026) — khoá sach-hoc riêng (stage giaotiep1), 30 ngày A2 → B2.
  { mau: '/language/:code/giao-tiep', nap: () => import('@/app/language/[code]/giao-tiep/page') },
  // Tiếng Anh từ số 0 — Nền tảng A0 (01/12/2026) — khoá sach-hoc riêng (stage nentang1), 28 ngày.
  { mau: '/language/:code/nen-tang', nap: () => import('@/app/language/[code]/nen-tang/page') },
  // Bắc cầu nghe–nói A1 → A2 (29/12/2026): khoá sach-hoc riêng (stage baccau1), đang soạn.
  { mau: '/language/:code/bac-cau', nap: () => import('@/app/language/[code]/bac-cau/page') },
  // Quay vlog và dạy khoá bằng tiếng Anh (29/12/2026): khoá sach-hoc riêng (stage vlog1), 12 ngày.
  { mau: '/language/:code/vlog', nap: () => import('@/app/language/[code]/vlog/page') },
  // Ra lệnh cho trợ lý và họp bằng tiếng Anh (29/12/2026): khoá sach-hoc riêng (stage lenhhop1), 8 ngày.
  { mau: '/language/:code/kiem-tra-noi', nap: () => import('@/app/language/[code]/kiem-tra-noi/page') },
  { mau: '/language/:code/lenh-hop', nap: () => import('@/app/language/[code]/lenh-hop/page') },
  // 1000 câu nền — dịch 2 chiều (28/11/2026): 30 ngày cho người mất gốc; ?ngay=N / ?on=1 / ?in=1 qua kho truy vấn của shim.
  { mau: '/language/:code/cau-nen', nap: () => import('@/app/language/[code]/cau-nen/page') },
  { mau: '/language/:code/stats', nap: () => import('@/app/language/[code]/stats/page') },
  { mau: '/language/:code/translate', nap: () => import('@/app/language/[code]/translate/page') },
  { mau: '/language/:code/vocab', nap: () => import('@/app/language/[code]/vocab/page') },
  { mau: '/language/:code/writing', nap: () => import('@/app/language/[code]/writing/page') },
  // Mục của app CT Language trên web (24/11/2026): Học từ vựng · Podcast · Sổ chuyên ngành — chung tiến độ với app điện thoại.
  // TĨNH trước ĐỘNG: danh sách trước trang chi tiết `:id` / `:ma`.
  { mau: '/language/:code/hoc-tu-vung', nap: () => import('@/app/language/[code]/hoc-tu-vung/page') },
  { mau: '/language/:code/podcast', nap: () => import('@/app/language/[code]/podcast/page') },
  { mau: '/language/:code/podcast/:id', nap: () => import('@/app/language/[code]/podcast/[id]/page') },
  { mau: '/language/:code/so-chuyen-nganh', nap: () => import('@/app/language/[code]/so-chuyen-nganh/page') },
  { mau: '/language/:code/so-chuyen-nganh/:ma', nap: () => import('@/app/language/[code]/so-chuyen-nganh/[ma]/page') },
  // Nhận xét học tập tuần của CuongMini (24/11/2026) — số liệu thật + 3 điểm yếu + kế hoạch tuần sau (tiếng Anh).
  { mau: '/language/:code/nhan-xet-tuan', nap: () => import('@/app/language/[code]/nhan-xet-tuan/page') },
  // ⭐ Cầu Hán Việt (29/11/2026) — chữ Hán JA/ZH + âm Hán Việt + từ ghép chung; thẻ chữ Hán Dekiru dẫn vào `?c=`.
  { mau: '/language/:code/han-viet', nap: () => import('@/app/language/[code]/han-viet/page') },
  // ✍️ Luyện viết chữ Hán tiếng Trung theo nét (29/11/2026) — HSK 1–4, `?cap=&c=` qua kho truy vấn của shim.
  { mau: '/language/:code/viet-chu', nap: () => import('@/app/language/[code]/viet-chu/page') },
  // Thi thử JLPT · HSK · HSKK và bài xếp lớp (29/12/2026): danh sách, rồi từng đề (`jlpt-n5-de-1`, `xep-lop-en`…).
  { mau: '/language/:code/de-thi', nap: () => import('@/app/language/[code]/de-thi/page') },
  { mau: '/language/:code/de-thi/:id', nap: () => import('@/app/language/[code]/de-thi/[id]/page') },
  // Trò chơi học ngoại ngữ (29/11/2026, nguyên mẫu): Gấu Câu Chữ · Gấu Tai Thính.
  { mau: '/language/:code/tro-choi', nap: () => import('@/app/language/[code]/tro-choi/page') },
  { mau: '/language/:code/tro-choi/cau-chu', nap: () => import('@/app/language/[code]/tro-choi/cau-chu/page') },
  { mau: '/language/:code/tro-choi/tai-thinh', nap: () => import('@/app/language/[code]/tro-choi/tai-thinh/page') },
  { mau: '/language/:code/tro-choi/doi-dap', nap: () => import('@/app/language/[code]/tro-choi/doi-dap/page') },
  // Khoá học kiểu sách (28/09/2026): IELTS 4 kỹ năng và tiếng Nhật できる日本語 —
  // cùng bộ khung components/sach-hoc, tải nội dung từng buổi theo import().
  { mau: '/language/:code/ielts', nap: () => import('@/app/language/[code]/ielts/page') },
  { mau: '/language/:code/ielts/phong-thi', nap: () => import('@/app/language/[code]/ielts/phong-thi/page') },
  { mau: '/language/:code/ielts/luyen-them', nap: () => import('@/app/language/[code]/ielts/luyen-them/page') },
  { mau: '/language/:code/ielts/kho-de', nap: () => import('@/app/language/[code]/ielts/kho-de/page') },
  { mau: '/language/:code/ielts/thi-may', nap: () => import('@/app/language/[code]/ielts/thi-may/page') },
  // Phòng thi Speaking với giám khảo AI (29/11/2026 — web dẫn vào đây ở 9 chỗ, thiếu tuyến ⇒ "Không tìm thấy").
  { mau: '/language/:code/ielts/thi-may/noi', nap: () => import('@/app/language/[code]/ielts/thi-may/noi/page') },
  { mau: '/language/:code/ielts/the-tu', nap: () => import('@/app/language/[code]/ielts/the-tu/page') },
  { mau: '/language/:code/ielts/so-loi', nap: () => import('@/app/language/[code]/ielts/so-loi/page') },
  // IELTS Tập 2 (12/11/2026) — khoá riêng cùng bộ khung sach-hoc (stage sach2).
  { mau: '/language/:code/ielts/tap-2', nap: () => import('@/app/language/[code]/ielts/tap-2/page') },
  { mau: '/language/:code/ielts/tap-3', nap: () => import('@/app/language/[code]/ielts/tap-3/page') },
  { mau: '/language/:code/ielts/tap-4', nap: () => import('@/app/language/[code]/ielts/tap-4/page') },
  { mau: '/language/:code/ielts/tap-5', nap: () => import('@/app/language/[code]/ielts/tap-5/page') },
  // 🔒 Tài liệu riêng IELTS (12/11/2026) — chỉ tài khoản được phép; khung đầu bài dẫn tới đây.
  { mau: '/language/:code/ielts/tai-lieu-rieng', nap: () => import('@/app/language/[code]/ielts/tai-lieu-rieng/page') },

  /* ── IELTS — mục riêng trên thanh bên (03/10/2026); cùng trang web, code='en'. ── */
  { mau: '/ielts', nap: () => import('@/app/language/[code]/ielts/page'), thamSoCo: { code: 'en' } },
  { mau: '/ielts/phong-thi', nap: () => import('@/app/language/[code]/ielts/phong-thi/page'), thamSoCo: { code: 'en' } },
  { mau: '/ielts/luyen-them', nap: () => import('@/app/language/[code]/ielts/luyen-them/page'), thamSoCo: { code: 'en' } },
  { mau: '/ielts/kho-de', nap: () => import('@/app/language/[code]/ielts/kho-de/page'), thamSoCo: { code: 'en' } },
  // Đợt 1 nâng cấp IELTS (07/10/2026): phòng thi máy tính, flashcard SRS, sổ lỗi.
  { mau: '/ielts/thi-may', nap: () => import('@/app/language/[code]/ielts/thi-may/page'), thamSoCo: { code: 'en' } },
  { mau: '/ielts/thi-may/noi', nap: () => import('@/app/language/[code]/ielts/thi-may/noi/page'), thamSoCo: { code: 'en' } },
  { mau: '/ielts/the-tu', nap: () => import('@/app/language/[code]/ielts/the-tu/page'), thamSoCo: { code: 'en' } },
  { mau: '/ielts/so-loi', nap: () => import('@/app/language/[code]/ielts/so-loi/page'), thamSoCo: { code: 'en' } },
  { mau: '/ielts/tap-2', nap: () => import('@/app/language/[code]/ielts/tap-2/page'), thamSoCo: { code: 'en' } },
  { mau: '/ielts/tap-3', nap: () => import('@/app/language/[code]/ielts/tap-3/page'), thamSoCo: { code: 'en' } },
  { mau: '/ielts/tap-4', nap: () => import('@/app/language/[code]/ielts/tap-4/page'), thamSoCo: { code: 'en' } },
  { mau: '/ielts/tap-5', nap: () => import('@/app/language/[code]/ielts/tap-5/page'), thamSoCo: { code: 'en' } },
  { mau: '/ielts/tai-lieu-rieng', nap: () => import('@/app/language/[code]/ielts/tai-lieu-rieng/page'), thamSoCo: { code: 'en' } },
  { mau: '/ielts/nhan-xet-tuan', nap: () => import('@/app/language/[code]/nhan-xet-tuan/page'), thamSoCo: { code: 'en' } },
  { mau: '/language/:code/dekiru', nap: () => import('@/app/language/[code]/dekiru/page') },
  { mau: '/language/:code/dekiru/sach-goc', nap: () => import('@/app/language/[code]/dekiru/sach-goc/page') },
  // 09/11/2026: hai trang con của Sách gốc (🎧 bản chép file nghe CD, 🖼️ tài liệu gốc của lớp) — thiếu ⇒ "Không tìm thấy".
  { mau: '/language/:code/dekiru/sach-goc/nghe', nap: () => import('@/app/language/[code]/dekiru/sach-goc/nghe/page') },
  { mau: '/language/:code/dekiru/sach-goc/tai-lieu', nap: () => import('@/app/language/[code]/dekiru/sach-goc/tai-lieu/page') },
  /* ── JP & CH — mục riêng dưới IELTS (05/10/2026), cùng bộ khung sách-học. ── */
  { mau: '/language/:code/jp', nap: () => import('@/app/language/[code]/jp/page') },
  { mau: '/language/:code/ch', nap: () => import('@/app/language/[code]/ch/page') },
  // 09/11/2026: mục JP mở THẲNG khoá theo lớp (Dekiru Bài 0–15 + tiếp lên N2) — người dùng: "JP này giống
  // 100% Bài giảng trên lớp mà? hãy học theo kiểu trên lớp". Khoá JLPT tự soạn cũ (Bài 0–5) dời về /jp/jlpt.
  { mau: '/jp', nap: () => import('@/app/language/[code]/dekiru/page'), thamSoCo: { code: 'ja' } },
  { mau: '/jp/sach-goc', nap: () => import('@/app/language/[code]/dekiru/sach-goc/page'), thamSoCo: { code: 'ja' } },
  { mau: '/jp/sach-goc/nghe', nap: () => import('@/app/language/[code]/dekiru/sach-goc/nghe/page'), thamSoCo: { code: 'ja' } },
  { mau: '/jp/sach-goc/tai-lieu', nap: () => import('@/app/language/[code]/dekiru/sach-goc/tai-lieu/page'), thamSoCo: { code: 'ja' } },
  { mau: '/jp/jlpt', nap: () => import('@/app/language/[code]/jp/page'), thamSoCo: { code: 'ja' } },
  { mau: '/jp/tren-lop', nap: () => import('@/app/language/[code]/dekiru/page'), thamSoCo: { code: 'ja' } },
  { mau: '/jp/tren-lop/sach-goc', nap: () => import('@/app/language/[code]/dekiru/sach-goc/page'), thamSoCo: { code: 'ja' } },
  { mau: '/jp/tren-lop/sach-goc/nghe', nap: () => import('@/app/language/[code]/dekiru/sach-goc/nghe/page'), thamSoCo: { code: 'ja' } },
  { mau: '/jp/tren-lop/sach-goc/tai-lieu', nap: () => import('@/app/language/[code]/dekiru/sach-goc/tai-lieu/page'), thamSoCo: { code: 'ja' } },
  { mau: '/ch', nap: () => import('@/app/language/[code]/ch/page'), thamSoCo: { code: 'zh' } },

  /* ── Lộ trình ── */
  { mau: '/roadmap', nap: () => import('@/components/roadmap/RoadmapLanding') },
  { mau: '/roadmap/:slug', nap: () => import('@/app/roadmap/[slug]/page') },

  /* ── Phỏng vấn ──
     Đo 22/08/2026: 6 tệp, 1.983 dòng, dính Next.js 7 chỗ (4 link, 3
     navigation) — đều đã có shim. `layout.tsx` chỉ khai `metadata`, không có
     bố cục nào để dựng lại.

     Ở đây tĩnh và động KHÔNG tranh nhau như bên `/language`: `khopTuyenWeb`
     đòi bằng SỐ ĐOẠN, mà `/interview/drill` dài 2 đoạn còn
     `/interview/session/:id` dài 3. Vẫn xếp tĩnh trước để ai thêm
     `/interview/:x` sau này không phải nhớ lại luật. */
  { mau: '/interview', nap: () => import('@/app/interview/page') },
  { mau: '/interview/drill', nap: () => import('@/app/interview/drill/page') },
  { mau: '/interview/history', nap: () => import('@/app/interview/history/page') },
  { mau: '/interview/session/:id', nap: () => import('@/app/interview/session/[id]/page') },
  { mau: '/interview/report/:id', nap: () => import('@/app/interview/report/[id]/page') },

  /* ── Code Lab (04/10/2026) ──
     Thay màn native cũ (`features/codelab/CodeLabPage` bản 630 dòng, chỉ đọc
     đề + lời giải) bằng nguyên cây web: sổ bài nhiều tệp có lưu tiến độ, AI
     giảng bài, huấn luyện viên (vấn đáp, soát yêu cầu, chấm zip), Phòng Lab.
     Đối chiếu bằng `find frontend/src/app/code-lab -name page.tsx` (bài kiểm so thẳng hai bên).

     ⚠️ TĨNH TRƯỚC ĐỘNG, HAI chỗ: `search`/`phong-lab` cùng hình dạng với
     `/code-lab/:trackSlug`, và `phong-lab/:id` cùng hình dạng với
     `/code-lab/:trackSlug/:exerciseSlug`. Đảo thứ tự là "phong-lab" bị đọc
     thành slug track — trang mở ra rồi báo "không tìm thấy track", hỏng CÂM. */
  /* 28/10/2026 — phòng lab mô phỏng: CPU "Máy tính từ số 0", 3D hành trình vào máy tính, OS. Tĩnh `/cpu-lab/3d` trước. */
  /* 22/11/2026 — phần web của Phòng thi (`/exam`, `/exam/<số>`, `/exam/attempt/<số>` là màn native PhongThiPage).
     23/12/2026 — web gộp còn một phòng thi: `/exam/phong/<lượt>` và trang môn `/exam/<mã môn>` (nativePageFor rẽ theo chữ cái đầu).
     page.tsx web là server component ⇒ nạp thẳng component client. */
  { mau: '/exam/mo-phong', nap: () => import('@/app/exam/mo-phong/MoPhongClient') },
  { mau: '/exam/mo-phong/fe/:attemptId', nap: () => import('../exam/moPhongTuyen').then((m) => ({ default: m.ThiFeTuyen })) },
  { mau: '/exam/mo-phong/pe/:attemptId', nap: () => import('../exam/moPhongTuyen').then((m) => ({ default: m.ThiPeTuyen })) },
  { mau: '/exam/phong/:attemptId', nap: () => import('../exam/moPhongTuyen').then((m) => ({ default: m.ThiFeTuyen })) },
  { mau: '/exam/:ma', nap: () => import('../exam/moPhongTuyen').then((m) => ({ default: m.MonTuyen })) },
  { mau: '/cpu-lab/3d', nap: () => import('@/app/cpu-lab/3d/page') },
  { mau: '/cpu-lab', nap: () => import('@/app/cpu-lab/page') },
  { mau: '/os-lab', nap: () => import('@/app/os-lab/page') },
  { mau: '/net-lab', nap: () => import('@/app/net-lab/page') },
  { mau: '/dev-lab', nap: () => import('@/app/dev-lab/page') },
  { mau: '/code-lab', nap: () => import('@/app/code-lab/page') },
  { mau: '/code-lab/search', nap: () => import('@/app/code-lab/search/page') },
  { mau: '/code-lab/phong-lab', nap: () => import('@/app/code-lab/phong-lab/page') },
  { mau: '/code-lab/phong-lab/:id', nap: () => import('@/app/code-lab/phong-lab/[id]/page') },
  /* Luyện phỏng vấn: thiếu dòng này thì "phong-van" bị đọc thành mã track (23/12/2026). */
  { mau: '/code-lab/phong-van', nap: () => import('@/app/code-lab/phong-van/page') },
  /* Sự cố (debug thật) — web thêm sau 04/10; app thiếu tuyến nên mở ra "Không tìm thấy" (08/11/2026). TĨNH trước động. */
  { mau: '/code-lab/su-co', nap: () => import('@/app/code-lab/su-co/page') },
  { mau: '/code-lab/su-co/:id', nap: () => import('@/app/code-lab/su-co/[id]/page') },
  /* Hai page.tsx dưới đây của web là server component (24/12/2026) ⇒ nạp thẳng component client, tự tải dữ liệu như trước. */
  { mau: '/code-lab/:trackSlug', nap: () => import('@/app/code-lab/[trackSlug]/TrangMonClient') },
  { mau: '/code-lab/:trackSlug/:exerciseSlug', nap: () => import('@/app/code-lab/[trackSlug]/[exerciseSlug]/TrangBaiClient') },

  /* ── CV Builder ──
     Đo 22/08/2026: 12 tệp, 3.048 dòng, dính Next.js 16 chỗ (9 `next/link`,
     14 `useRouter`, 2 `useParams`) — shim đã đủ, không phải viết thêm.

     Chín màn, thay cho MỘT màn native cũ (`features/cv/CvPage.tsx`) vốn chỉ
     sửa được khối liên hệ. Riêng `/cv/profile` của web đã 760 dòng và có đủ
     kinh nghiệm · dự án · học vấn · giải thưởng · kỹ năng · chứng chỉ ·
     ngoại ngữ.

     `/cv/builder/:id` dài 3 đoạn, tám màn còn lại dài 2 — không tranh nhau,
     nhưng vẫn xếp tĩnh trước cho khỏi phải nhớ luật. */
  { mau: '/cv', nap: () => import('@/app/cv/page') },
  { mau: '/cv/import', nap: () => import('@/app/cv/import/page') },
  { mau: '/cv/intake', nap: () => import('@/app/cv/intake/page') },
  { mau: '/cv/profile', nap: () => import('@/app/cv/profile/page') },
  { mau: '/cv/recruiter-view', nap: () => import('@/app/cv/recruiter-view/page') },
  { mau: '/cv/review', nap: () => import('@/app/cv/review/page') },
  { mau: '/cv/target', nap: () => import('@/app/cv/target/page') },
  { mau: '/cv/xem', nap: () => import('@/app/cv/xem/page') },
  { mau: '/cv/builder/:id', nap: () => import('@/app/cv/builder/[id]/page') },

  /* ── Học viện: hai trang tư vấn ──
     App có màn Học viện RIÊNG (`features/academy/HocVienPage`) vì nó cần đọc
     được khi ngoại tuyến — trang web không có phần đó. Nhưng hai trang dưới
     đây thì app chưa từng có, và người dùng nêu đích danh 15/09/2026: *"chưa
     có chọn ngành, tư vấn ngành hẹp, sơ đồ"*.

     Dùng lại nguyên của web thay vì viết lại: cả hai đều là cây tư vấn dựa
     trên bảng ngành/khoa/combo (`data/academyCatalog.ts`), tức là KIẾN THỨC
     chứ không phải mã — chép sang đây là chép một bảng dữ liệu sẽ đổi theo
     chương trình đào tạo, rồi hai bản lệch nhau lúc nào không hay. */
  { mau: '/academy/tu-van-nganh', nap: () => import('@/app/academy/tu-van-nganh/page') },
  { mau: '/academy/so-do-mon-hoc', nap: () => import('@/app/academy/so-do-mon-hoc/SoDoMonHocClient') },

  /* ── Học viện + Courses: GIỐNG WEB 100% (08/11/2026) ──
     Người dùng: *"giao diện và bố cục giống trên web 100%… trên web đã update nhiều rồi mà trên app vẫn như
     cũ"*. Màn native `HocVienPage`/`KhoaHocPage` (08/2026) bị thay bằng nguyên trang web. Đổi lại mất phần
     đọc ngoại tuyến của Học viện — người dùng chọn giống web (web là nơi nội dung được cập nhật).
     Courses: ba `page.tsx` là server component ⇒ dựng qua `trangKhoaHocApp.tsx`.
     `/academy/courses/*` là hai trang CHUYỂN HƯỚNG cũ của web (⇒ `/courses/*`) — giữ để link cũ không gãy. */
  /* page.tsx của /academy và sơ đồ môn là server component (24/12/2026) ⇒ nạp thẳng component client. */
  { mau: '/academy', nap: () => import('@/app/academy/TrangAcademyClient') },
  { mau: '/academy/courses/:slug', nap: () => import('@/app/academy/courses/[slug]/page') },
  { mau: '/academy/courses/:slug/learn', nap: () => import('@/app/academy/courses/[slug]/learn/page') },
  { mau: '/courses', nap: () => import('./trangKhoaHocApp').then((m) => ({ default: m.KhoaHocDanhSach })) },
  { mau: '/courses/:slug', nap: () => import('./trangKhoaHocApp').then((m) => ({ default: m.KhoaHocChiTiet })) },
  { mau: '/courses/:slug/learn', nap: () => import('./trangKhoaHocApp').then((m) => ({ default: m.KhoaHocHoc })) },
  /* Góp ý & bổ sung cho khoá (14/11/2026) — component client của web, không có trang máy chủ cần bắt chước. */
  { mau: '/courses/:slug/gop-y', nap: () => import('@/components/courses/gop-y/GopYKhoaClient') },
  /* Trang bài kiểu giáo trình (22/12/2026). */
  { mau: '/courses/:slug/giao-trinh/:bai', nap: () => import('./trangKhoaHocApp').then((m) => ({ default: m.KhoaHocGiaoTrinh })) },

  /* ── Tech Trends ──
     TĨNH TRƯỚC ĐỘNG. Sáu trang chuyên đề (`/news`, `/ielts`, `/hoc-sql`…) đều
     dài đúng 2 đoạn giống `/tech-trends/:slug` của bài viết, nên xếp sau mẫu
     động là chúng bị nuốt: mở "Việc làm Claude Code" sẽ ra một trang bài viết
     RỖNG chứ không phải lỗi — hỏng im lặng, đúng cảnh báo ở đầu tệp. */
  { mau: '/tech-trends', nap: () => import('@/app/tech-trends/page') },
  { mau: '/tech-trends/news', nap: () => import('@/app/tech-trends/news/page') },
  { mau: '/tech-trends/ielts', nap: () => import('@/app/tech-trends/ielts/page') },
  { mau: '/tech-trends/hoc-sql', nap: () => import('@/app/tech-trends/hoc-sql/page') },
  { mau: '/tech-trends/on-thi-jpd113', nap: () => import('@/app/tech-trends/on-thi-jpd113/page') },
  { mau: '/tech-trends/tieng-anh-giao-tiep', nap: () => import('@/app/tech-trends/tieng-anh-giao-tiep/page') },
  { mau: '/tech-trends/viec-lam-claude-code', nap: () => import('@/app/tech-trends/viec-lam-claude-code/page') },
  { mau: '/tech-trends/:slug', nap: () => import('@/app/tech-trends/[slug]/page') },
  /* ⌨️ Từ điển lệnh (30/11/2026) — trang web là server component async (SSR cho SEO) nên app nạp THẲNG thành phần client
     (tự gọi API khi không có dữ liệu SSR). Tĩnh `/nhom/:nhom` đứng TRƯỚC `/:slug`. */
  /* 🧰 Bộ công cụ (23/12/2026) — như Từ điển lệnh: nạp thẳng thành phần client, tự gọi API. */
  { mau: '/bo-cong-cu', nap: () => import('@/components/bo-cong-cu/TrangBoCongCu') },
  { mau: '/tu-dien-lenh', nap: () => import('@/components/tu-dien-lenh/TrangTuDien') },
  { mau: '/tu-dien-lenh/nhom/:nhom', nap: () => import('@/components/tu-dien-lenh/TrangTuDien') },
  { mau: '/tu-dien-lenh/:slug', nap: () => import('@/components/tu-dien-lenh/TrangLenh') },
  /* 🧭 Khám phá cùng CuongMini (30/11/2026) — trang web là server component async (SSR) ⇒ app nạp THẲNG thành phần
     client; không có dữ liệu SSR thì nó tự gọi `GET /kham-pha` (đọc `?dm=`/`?q=` từ URL, `:slug` qua useParams). */
  { mau: '/kham-pha', nap: () => import('@/components/kham-pha/KhamPhaTrangChu') },
  { mau: '/kham-pha/:slug', nap: () => import('@/components/kham-pha/KhamPhaXem') },

  /* ═══ MƯỜI CÂY CÒN LẠI — 22/08/2026 ═══════════════════════════
     Đo trước khi làm: 60 tệp · 13.928 dòng · 39 chỗ dính Next.js, TOÀN BỘ là
     `next/link` và `next/navigation`. KHÔNG có `next/image`, KHÔNG có
     `next/dynamic` — nên không phải viết shim nào mới.

     ⚠️ BỐN chỗ TĨNH ĐỤNG ĐỘNG ở đây, nhiều hơn mọi cây trước cộng lại. Đánh
     dấu từng chỗ bên dưới; đảo thứ tự là trang tĩnh bị đọc thành tham số động
     và hỏng CÂM — đúng như `/language/notebook` đã dạy. */

  /* ── Maker Lab ── */
  { mau: '/maker-lab', nap: () => import('@/app/maker-lab/page') },
  { mau: '/maker-lab/:slug', nap: () => import('@/app/maker-lab/[slug]/page') },

  /* ── Content Creator (tên cũ: Xưởng nội dung) ── */
  { mau: '/creator', nap: () => import('@/app/creator/page') },
  /* 04/10/2026 — hai màn AI: Quay khoá học + Ý tưởng AI. */
  { mau: '/creator/quay-khoa-hoc', nap: () => import('@/app/creator/quay-khoa-hoc/page') },
  { mau: '/creator/y-tuong-ai', nap: () => import('@/app/creator/y-tuong-ai/page') },
  { mau: '/creator/calendar', nap: () => import('@/app/creator/calendar/page') },
  { mau: '/creator/ideas', nap: () => import('@/app/creator/ideas/page') },
  { mau: '/creator/list', nap: () => import('@/app/creator/list/page') },
  { mau: '/creator/pipeline', nap: () => import('@/app/creator/pipeline/page') },
  { mau: '/creator/projects/:id', nap: () => import('@/app/creator/projects/[id]/page') },

  /* ── Dự án ── */
  { mau: '/projects', nap: () => import('@/app/projects/page') },
  // ⚠️ TĨNH TRƯỚC ĐỘNG: `/projects/search` cùng hình dạng với `/projects/:slug`.
  { mau: '/projects/search', nap: () => import('@/app/projects/search/page') },
  /* Chi tiết dự án (04/10/2026): `[slug]/page.tsx` là SERVER component (chỉ dựng
     metadata SEO) bọc `ProjectPageClient` — phần client đó tự đọc slug bằng
     `useParams`, nên app nạp THẲNG nó. Thiếu tuyến này thì nút "Mở trang đầy đủ"
     trong Projects ra "Không có trang cho đường dẫn /projects/<slug>". */
  { mau: '/projects/:slug', nap: () => import('@/app/projects/[slug]/ProjectPageClient') },

  /* ── Kho mã ── */

  /* ── Exp Hub ── */
  { mau: '/exp-hub', nap: () => import('@/app/exp-hub/page') },
  /* Chi tiết EXP_Hub (04/10/2026): `[slug]/page.tsx` là server component `async`
     — app nạp bản CLIENT `ChiTietSnippetClient` (tải qua API, dựng chung giao diện). */
  { mau: '/exp-hub/:slug', nap: () => import('@/app/exp-hub/[slug]/ChiTietSnippetClient') },

  /* ── Trò chơi ── */
  // ⚠️ TĨNH TRƯỚC ĐỘNG: đường dưới cùng hình dạng với `/games/:slug`.
  /*
   * ⛔ `/games/love-me` CỐ Ý KHÔNG có ở đây (24/08/2026, người dùng quyết).
   *
   * Trang đó chỉ `redirect` sang một FILE HTML TĨNH
   * (`frontend/public/games/love-me-game/love-me.html`, 1,9MB, 5 tệp). Trong
   * app nó không có chỗ chứa hợp lệ: desktop không gói `frontend/public`, CSP
   * đặt `frame-src 'none'`, trình duyệt trong app chỉ nhận http/https, còn
   * `window.location` thì điều hướng CẢ renderer ra khỏi app.
   *
   * Đường duy nhất làm nó chạy trong app là nới `frame-src` — mở đúng lớp đang
   * giữ mọi thứ khác, cho một game nhỏ. Không đáng.
   *
   * Bấm vào nó vẫn ÊM: `/games` thuộc cây web nên chủ cây được dựng, rồi
   * `TrangWebTheoTuyen` hiện "Không tìm thấy" KÈM NÚT QUAY VỀ.
   */

  /* ── Tài chính (13 màn, nhiều nhất) ── */
  // Huấn luyện học kỳ (02/10/2026) — xem docs/hoc-tap-coach-plan.md.
  { mau: '/hoc-tap', nap: () => import('@/app/hoc-tap/page') },
  { mau: '/hoc-tap/mon/:id', nap: () => import('@/app/hoc-tap/mon/[id]/page') },
  { mau: '/finance', nap: () => import('@/app/finance/page') },
  { mau: '/finance/phan-tich', nap: () => import('@/app/finance/phan-tich/page') },
  { mau: '/finance/currency', nap: () => import('@/app/finance/currency/page') },
  { mau: '/finance/debts', nap: () => import('@/app/finance/debts/page') },
  { mau: '/finance/expenses', nap: () => import('@/app/finance/expenses/page') },
  { mau: '/finance/income', nap: () => import('@/app/finance/income/page') },
  { mau: '/finance/investments', nap: () => import('@/app/finance/investments/page') },
  { mau: '/finance/reports', nap: () => import('@/app/finance/reports/page') },
  { mau: '/finance/savings', nap: () => import('@/app/finance/savings/page') },
  { mau: '/finance/wallets', nap: () => import('@/app/finance/wallets/page') },
  // ⚠️ TĨNH TRƯỚC ĐỘNG: `/finance/debts/calendar` cùng hình dạng với
  //    `/finance/debts/:id` — cả hai đều ba đoạn.
  { mau: '/finance/debts/calendar', nap: () => import('@/app/finance/debts/calendar/page') },
  { mau: '/finance/expenses/recurring', nap: () => import('@/app/finance/expenses/recurring/page') },
  { mau: '/finance/debts/:id', nap: () => import('@/app/finance/debts/[id]/page') },
  { mau: '/finance/wallets/:id', nap: () => import('@/app/finance/wallets/[id]/page') },


  /* ⛔⛔ TÁM TRANG BỊ GỠ — chúng là SERVER COMPONENT (24/08/2026) ────────────
   *
   *   /repos · /repos/:id · /repos/tag/:slug          (CẢ cây)
   *   /games · /games/leaderboard · /games/:slug      (CẢ cây)
   *   (`/exp-hub/:slug` và `/projects/:slug` đã đưa LẠI 04/10/2026 — nạp phần client.)
   *   (`/projects/:slug` đã đưa LẠI vào 04/10/2026 — nạp thẳng ProjectPageClient.)
   *
   * Chúng khai `export default async function` — component BẤT ĐỒNG BỘ, thứ
   * chỉ Next chạy được ở phía MÁY CHỦ. Dựng chúng trong cây React phía client
   * cho ra `Minified React error #31 … [object Promise]`: React nhận một lời
   * hứa ở chỗ đáng lẽ là phần tử.
   *
   * Đây KHÔNG phải lỗ hổng shim — không shim nào vá được. Muốn đưa vào app thì
   * phải VIẾT LẠI chúng thành client component, và việc đó đổi cả hành vi trên
   * web (mất kết xuất phía máy chủ ⇒ ảnh hưởng SEO), nên là quyết định riêng.
   *
   * ⚠️ Cách đo của tôi đã bỏ sót chuyện này: tôi đếm import từ `next/*` mà
   * KHÔNG hỏi "trang này là server hay client component" — câu hỏi cơ bản hơn.
   * Đếm bằng: grep -L "use client" rồi grep "export default async".
   *
   * `/projects` và `/exp-hub` GIỮ trang danh sách (chúng là client component
   * và chạy tốt); bấm vào một mục thì rơi vào "Không tìm thấy" kèm nút quay về.
   */

  /* ── Diễn đàn ── */
  { mau: '/forum', nap: () => import('@/app/forum/page') },
  { mau: '/forum/:id', nap: () => import('@/app/forum/[id]/page') },

  /* ── Đã lưu ── */
  { mau: '/saved', nap: () => import('@/app/saved/page') },

  /* ── Trang cá nhân ── */
  /* ── Thông báo (04/10/2026) ── */
  { mau: '/notifications', nap: () => import('@/app/notifications/page') },

  /* Hồ sơ: tên đăng nhập + tên hiển thị + ảnh + tiểu sử — dùng chung trang web (04/10/2026). */
  /* App đặt ở `/ho-so`: `/settings` là màn Cài đặt native của app, nuốt mọi đường con. */
  { mau: '/ho-so', nap: () => import('@/app/settings/profile/page') },
  /* Cài đặt thông báo — khớp chính xác ở NATIVE_PAGES (CaiDatThongBaoPage). */
  { mau: '/settings/notifications', nap: () => import('@/app/settings/notifications/page') },
  { mau: '/profile', nap: () => import('@/app/profile/page') },
  { mau: '/profile/:id', nap: () => import('@/app/profile/[id]/page') },
  { mau: '/profile/:id/v2', nap: () => import('@/app/profile/[id]/v2/page') },

  /* ── CT Work — DỜI sang `tuyenCtWork.ts` (13/10/2026) ──
     Trang mới dưới `frontend/src/app/work` ⇒ thêm tuyến Ở TỆP ĐÓ, không ở đây.
     Lý do tách: app CT Work RIÊNG (biến thể `ctwork`, xem `shared/bienThe.ts`)
     chỉ gói đúng danh sách đó — để chung mảng này là gói theo cả trăm trang
     không thuộc CT Work. `dinhTuyenWeb.test.ts` chặn tuyến `/work` lọt lại vào đây. */
];

/**
 * Bảng đầy đủ. App CT Work riêng chỉ có cây `/work`.
 *
 * Hằng `__CT_BIEN_THE__` dùng THẲNG ở đây (không qua `LA_CTWORK`): sau khi Vite
 * thay nó bằng chuỗi, điều kiện là phép so hai chuỗi cố định nên Rollup gập được
 * và BỎ HẲN `TUYEN_KHAC` (cùng mọi `import()` trong đó) khỏi bản dựng `ctwork`.
 */
declare const __CT_BIEN_THE__: string | undefined;
export const TUYEN_WEB: readonly TuyenWeb[] =
  typeof __CT_BIEN_THE__ !== 'undefined' && __CT_BIEN_THE__ === 'ctwork'
    ? TUYEN_CTWORK
    : [...TUYEN_KHAC, ...TUYEN_CTWORK];

/** Chỉ cho kiểm thử: tuyến `/work` không được nằm ngoài `tuyenCtWork.ts`. */
export const _TUYEN_KHAC_CHO_KIEM_THU = TUYEN_KHAC;

export interface KhopTuyen {
  tuyen: TuyenWeb;
  thamSo: Readonly<Record<string, string>>;
}

/**
 * Khớp một đường dẫn với bảng trên, trả kèm tham số động.
 *
 * Duyệt theo THỨ TỰ MẢNG và lấy cái khớp đầu tiên — đó là thứ giữ luật
 * "tĩnh thắng động" mà không cần chấm điểm độ ưu tiên.
 */
export function khopTuyenWeb(duong: string): KhopTuyen | null {
  const doan = duong.split('/').filter(Boolean);
  for (const tuyen of TUYEN_WEB) {
    const mauDoan = tuyen.mau.split('/').filter(Boolean);
    if (mauDoan.length !== doan.length) continue;
    const thamSo: Record<string, string> = {};
    let khop = true;
    for (let i = 0; i < mauDoan.length; i += 1) {
      const m = mauDoan[i]!;
      const d = doan[i]!;
      if (m.startsWith(':')) thamSo[m.slice(1)] = decodeURIComponent(d);
      else if (m !== d) { khop = false; break; }
    }
    if (khop) return { tuyen, thamSo: { ...tuyen.thamSoCo, ...thamSo } };
  }
  return null;
}

/** Gốc của những cây route mà trang web sở hữu — dùng cho router của app. */
export const GOC_WEB: readonly string[] = [
  '/language', '/ielts', '/jp', '/ch', '/roadmap', '/interview', '/cv',
  /* Code Lab — cả cây (04/10/2026); `/code-lab` chính nó cũng là trang web. */
  '/code-lab',
  '/maker-lab', '/creator', '/projects', '/exp-hub',
  '/finance', '/forum', '/saved', '/profile', '/ho-so',
  '/tech-trends',
  /* Từ điển lệnh (30/11/2026), Bộ công cụ (23/12/2026). */
  '/tu-dien-lenh', '/bo-cong-cu',
  /* Khám phá cùng CuongMini (30/11/2026). */
  '/kham-pha',
  /* Phòng lab mô phỏng (01/11/2026): `/cpu-lab` (+ `/cpu-lab/3d`), `/os-lab`, `/net-lab`, `/dev-lab`. */
  '/cpu-lab', '/os-lab', '/net-lab', '/dev-lab',
  /* Phòng thi mô phỏng (22/11/2026) — cây con web bên trong màn native `/exam`. */
  '/exam/mo-phong', '/exam/phong',
  /* Học viện + Courses — cả cây là trang web từ 08/11/2026 (trước đó `/academy`, `/courses` là màn native). */
  '/academy', '/courses',
  /* CT Work — cả cây, gồm hai đường công khai `invite/*` và `share/*`. */
  '/work',
  /* Huấn luyện học kỳ — `/hoc-tap/mon/:id`. */
  '/hoc-tap',
  /* Sổ tay: `/notes` là màn `NotesPage` (khớp chính xác); mục này mở đường cho
     `/notes/graph` — "Đồ thị liên kết" trong ⌘K và trang chủ Sổ tay. */
  '/notes',
];

/** Đường dẫn này có thuộc một cây web không (kể cả các trang con động). */
export function thuocCayWeb(duong: string): boolean {
  return GOC_WEB.some((g) => duong === g || duong.startsWith(`${g}/`));
}
