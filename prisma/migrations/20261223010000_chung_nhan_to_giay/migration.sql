-- Tờ chứng nhận mới (23/12/2026): loại, điểm, BẢN CHỤP lúc cấp, ngôn ngữ, hiển thị, thu hồi.
-- CHỈ THÊM cột có mặc định hoặc cho phép trống: mã cũ không biết các cột này vẫn chạy, hàng cũ giữ nguyên mã và hiệu lực
-- và mang loại HOAN_THANH. Bản chụp của hàng cũ để trống ⇒ đọc tên hiện tại như trước.
ALTER TABLE "certificates"
  ADD COLUMN IF NOT EXISTS "loai" VARCHAR(20) NOT NULL DEFAULT 'HOAN_THANH',
  ADD COLUMN IF NOT EXISTS "ten_nguoi_hoc" VARCHAR(150),
  ADD COLUMN IF NOT EXISTS "ten_khoa" VARCHAR(255),
  ADD COLUMN IF NOT EXISTS "so_bai" INTEGER,
  ADD COLUMN IF NOT EXISTS "diem" INTEGER,
  ADD COLUMN IF NOT EXISTS "diem_phan" JSONB,
  ADD COLUMN IF NOT EXISTS "bang_chung" JSONB,
  ADD COLUMN IF NOT EXISTS "theo_mon_fptu" BOOLEAN,
  ADD COLUMN IF NOT EXISTS "ngon_ngu" VARCHAR(2) NOT NULL DEFAULT 'vi',
  ADD COLUMN IF NOT EXISTS "hien_thi" VARCHAR(12) NOT NULL DEFAULT 'CONG_KHAI',
  ADD COLUMN IF NOT EXISTS "cho_tim_kiem" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "da_xem_luc" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "thu_hoi_luc" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "thu_hoi_ly_do" VARCHAR(500);
