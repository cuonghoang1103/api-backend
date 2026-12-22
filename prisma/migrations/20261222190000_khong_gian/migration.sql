-- Không gian (22/12/2026): cài đặt cảnh + tiếng nền, phiên tập trung, podcast tự viết, kênh RSS.
-- Chỉ thêm bốn bảng mới; mã cũ không biết các bảng này vẫn chạy.
CREATE TABLE "khong_gian" (
    "user_id" INTEGER NOT NULL,
    "du_lieu" JSONB NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "khong_gian_pkey" PRIMARY KEY ("user_id"),
    CONSTRAINT "khong_gian_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "phien_tap_trung" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "bat_dau" TIMESTAMP(3) NOT NULL,
    "phut" INTEGER NOT NULL,
    "viec" VARCHAR(200),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "phien_tap_trung_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "phien_tap_trung_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "uk_phien_tap_trung" ON "phien_tap_trung"("user_id", "bat_dau");

CREATE TABLE "tap_podcast" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "ten" VARCHAR(160) NOT NULL,
    "loi" TEXT NOT NULL,
    "kieu" VARCHAR(8) NOT NULL DEFAULT 'CHU',
    "tieng_khoa" VARCHAR(300),
    "tieng_byte" INTEGER NOT NULL DEFAULT 0,
    "giay" DOUBLE PRECISION,
    "moc" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tap_podcast_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "tap_podcast_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "idx_tap_podcast_user" ON "tap_podcast"("user_id", "updated_at");

CREATE TABLE "kenh_podcast" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "url" VARCHAR(1000) NOT NULL,
    "ten" VARCHAR(200) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "kenh_podcast_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "kenh_podcast_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "uk_kenh_podcast" ON "kenh_podcast"("user_id", "url");
