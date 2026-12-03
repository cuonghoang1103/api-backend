-- Bảng học (03/12/2026): 3 câu tự kiểm mỗi bài (chung) + sổ tay 3 dòng của từng người. Chỉ THÊM bảng, không đụng dữ liệu cũ.

-- CreateTable
CREATE TABLE "lesson_tu_kiem" (
    "lesson_id" INTEGER NOT NULL,
    "cau_hoi" JSONB NOT NULL,
    "model" VARCHAR(80),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "lesson_tu_kiem_pkey" PRIMARY KEY ("lesson_id")
);

-- CreateTable
CREATE TABLE "lesson_so_tay" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "lesson_id" INTEGER NOT NULL,
    "hieu_gi" TEXT,
    "ma_chot" TEXT,
    "loi_gap" TEXT,
    "tu_kiem" JSONB,
    "tu_kiem_dat_luc" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "lesson_so_tay_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "idx_lesson_so_tay_user_updated" ON "lesson_so_tay"("user_id", "updated_at");

-- CreateIndex
CREATE INDEX "idx_lesson_so_tay_lesson" ON "lesson_so_tay"("lesson_id");

-- CreateIndex
CREATE UNIQUE INDEX "uk_lesson_so_tay_user_lesson" ON "lesson_so_tay"("user_id", "lesson_id");

-- AddForeignKey
ALTER TABLE "lesson_tu_kiem" ADD CONSTRAINT "lesson_tu_kiem_lesson_id_fkey" FOREIGN KEY ("lesson_id") REFERENCES "lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lesson_so_tay" ADD CONSTRAINT "lesson_so_tay_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lesson_so_tay" ADD CONSTRAINT "lesson_so_tay_lesson_id_fkey" FOREIGN KEY ("lesson_id") REFERENCES "lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE;
