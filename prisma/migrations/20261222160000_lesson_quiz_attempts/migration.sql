-- Lượt làm quiz trong bài học (QUIZLO2212): gia sư chỉ thấy đáp án khi máy chủ biết người hỏi đã nộp.
-- Chỉ thêm một bảng mới; mã cũ không biết bảng này vẫn chạy.
CREATE TABLE IF NOT EXISTS "lesson_quiz_attempts" (
    "id" SERIAL NOT NULL,
    "lesson_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "de_hash" VARCHAR(16) NOT NULL,
    "started_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "submitted_at" TIMESTAMP(3),
    "answers" JSONB,
    "correct" INTEGER,
    "total" INTEGER,

    CONSTRAINT "lesson_quiz_attempts_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "lesson_quiz_attempts_lesson_id_fkey" FOREIGN KEY ("lesson_id") REFERENCES "lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "lesson_quiz_attempts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "idx_lesson_quiz_attempt_user_lesson" ON "lesson_quiz_attempts"("user_id", "lesson_id", "id" DESC);
