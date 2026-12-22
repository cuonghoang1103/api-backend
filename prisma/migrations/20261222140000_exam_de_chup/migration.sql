-- Ảnh chụp câu hỏi lúc nộp bài (WEB-47). Chỉ thêm cột, cho phép NULL: lượt cũ giữ nguyên, bản web cũ không biết cột này vẫn chạy.
ALTER TABLE "exam_attempts" ADD COLUMN IF NOT EXISTS "de_chup" JSONB;
