-- Kho chứng chỉ nơi khác cấp (23/12/2026). Chỉ thêm một bảng mới. Tệp để riêng tư trên R2, CSDL chỉ giữ khoá.
CREATE TABLE IF NOT EXISTS "external_certificates" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "ten" VARCHAR(200) NOT NULL,
    "noi_cap" VARCHAR(200),
    "ngay_cap" DATE,
    "ngay_het_han" DATE,
    "duong_dan" VARCHAR(500),
    "tep_khoa" VARCHAR(300),
    "tep_ten" VARCHAR(200),
    "tep_loai" VARCHAR(40),
    "tep_co" INTEGER,
    "da_nhac_moc" INTEGER,
    "cv_certification_id" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "external_certificates_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "external_certificates_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "external_certificates_cv_certification_id_fkey" FOREIGN KEY ("cv_certification_id") REFERENCES "cv_certifications"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "idx_external_certificates_user" ON "external_certificates"("user_id");
CREATE INDEX IF NOT EXISTS "idx_external_certificates_het_han" ON "external_certificates"("ngay_het_han");
CREATE UNIQUE INDEX IF NOT EXISTS "uk_external_certificates_cv" ON "external_certificates"("cv_certification_id");
