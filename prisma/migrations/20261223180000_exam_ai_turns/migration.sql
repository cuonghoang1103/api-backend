-- Lịch sử hỏi CuongMini theo từng câu của từng người ở phòng ôn (23/12/2026). Chỉ thêm bảng mới.
CREATE TABLE "exam_ai_turns" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "course_id" INTEGER,
    "exam_id" INTEGER,
    "question_id" INTEGER NOT NULL,
    "question_key" VARCHAR(32) NOT NULL,
    "question_text" TEXT NOT NULL,
    "image_url" VARCHAR(1000),
    "mode" VARCHAR(24) NOT NULL,
    "ask" TEXT,
    "answer" TEXT NOT NULL,
    "lang" VARCHAR(2) NOT NULL DEFAULT 'vi',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "exam_ai_turns_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "idx_exam_ai_turns_user_key" ON "exam_ai_turns"("user_id", "question_key");
CREATE INDEX "idx_exam_ai_turns_user_course" ON "exam_ai_turns"("user_id", "course_id", "id");
CREATE INDEX "idx_exam_ai_turns_course" ON "exam_ai_turns"("course_id");
CREATE INDEX "idx_exam_ai_turns_exam" ON "exam_ai_turns"("exam_id");

ALTER TABLE "exam_ai_turns" ADD CONSTRAINT "exam_ai_turns_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "exam_ai_turns" ADD CONSTRAINT "exam_ai_turns_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "exam_ai_turns" ADD CONSTRAINT "exam_ai_turns_exam_id_fkey" FOREIGN KEY ("exam_id") REFERENCES "exams"("id") ON DELETE SET NULL ON UPDATE CASCADE;
