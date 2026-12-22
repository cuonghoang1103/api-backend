-- Xem trước và giáo trình từng bài (mục 4b + 5, Nang-cap-khoa-hoc.md). CHỈ THÊM một bảng mới, không đụng bảng nào khác.
-- CreateTable
CREATE TABLE "lesson_previews" (
    "lesson_id" INTEGER NOT NULL,
    "ngon_ngu" VARCHAR(2) NOT NULL,
    "cau_hoi" TEXT,
    "lien_tuong" JSONB,
    "nam_duoc" JSONB NOT NULL DEFAULT '[]',
    "khai_niem" JSONB NOT NULL DEFAULT '[]',
    "thuc_hanh" JSONB,
    "nguon" JSONB NOT NULL DEFAULT '[]',
    "chuyen_that" JSONB NOT NULL DEFAULT '[]',
    "lenh" JSONB,
    "nhac" JSONB NOT NULL DEFAULT '{}',
    "nen_hoc_truoc" INTEGER[] DEFAULT ARRAY[]::INTEGER[],
    "dung_lai_o" INTEGER[] DEFAULT ARRAY[]::INTEGER[],
    "dang_soan" BOOLEAN NOT NULL DEFAULT false,
    "mo_ta" JSONB,
    "hinh" JSONB,
    "noi_lien_tuong" JSONB,
    "mo_xe" JSONB,
    "mo_phong" JSONB,
    "cau_hoi_3" JSONB,
    "trang_thai" VARCHAR(10) NOT NULL DEFAULT 'nhap',
    "bam_soan" VARCHAR(64),
    "nguon_du_lieu" VARCHAR(8) NOT NULL DEFAULT 'rut',
    "soan_tay" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "bam_noi_dung" VARCHAR(64),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "cap_nhat" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "lesson_previews_pkey" PRIMARY KEY ("lesson_id","ngon_ngu")
);

-- AddForeignKey
ALTER TABLE "lesson_previews" ADD CONSTRAINT "lesson_previews_lesson_id_fkey" FOREIGN KEY ("lesson_id") REFERENCES "lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE;
