-- Thời lượng đo được của TỪNG video mình làm (vi = bài giảng giọng Việt, en = video tiếng Anh tự quay).
-- NULL = chưa đo. Số do scripts/thoi-luong-seed.mjs điền từ content/course-videos/_thoi-luong.json, hoặc do lúc admin tải video lên.
ALTER TABLE "lesson_details" ADD COLUMN IF NOT EXISTS "video_vi_seconds" INTEGER;
ALTER TABLE "lesson_details" ADD COLUMN IF NOT EXISTS "video_en_seconds" INTEGER;
