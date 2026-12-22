-- Trang nhạc đợt 2 (22/12/2026). CHỈ THÊM: cột mới có mặc định hoặc để trống, hai bảng mới. App cũ không đọc các cột này.

ALTER TABLE "music_tracks"
  ADD COLUMN "co_quyen_phat" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "nguon_quyen" VARCHAR(300),
  ADD COLUMN "hoc_bai" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "nguoi_them_id" INTEGER,
  ADD COLUMN "tam_trang" VARCHAR(120),
  ADD COLUMN "giay_phep" VARCHAR(40),
  ADD COLUMN "link_giay_phep" VARCHAR(300),
  ADD COLUMN "link_nguon" VARCHAR(700),
  ADD COLUMN "ma_nguon" VARCHAR(120),
  ADD COLUMN "lufs" DOUBLE PRECISION,
  ADD COLUMN "dinh_db" DOUBLE PRECISION;

CREATE UNIQUE INDEX "uk_music_tracks_ma_nguon" ON "music_tracks"("ma_nguon");
CREATE INDEX "idx_music_tracks_hoc_bai" ON "music_tracks"("hoc_bai");

CREATE TABLE "music_positions" (
  "id" SERIAL NOT NULL,
  "user_id" INTEGER NOT NULL,
  "track_id" INTEGER NOT NULL,
  "giay" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "music_positions_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "uk_music_position" ON "music_positions"("user_id", "track_id");
CREATE INDEX "idx_music_position_user_time" ON "music_positions"("user_id", "updated_at" DESC);
ALTER TABLE "music_positions" ADD CONSTRAINT "music_positions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "music_positions" ADD CONSTRAINT "music_positions_track_id_fkey" FOREIGN KEY ("track_id") REFERENCES "music_tracks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "music_youtube_suggestions" (
  "id" SERIAL NOT NULL,
  "track_id" INTEGER NOT NULL,
  "video_id" VARCHAR(11) NOT NULL,
  "tieu_de" VARCHAR(300) NOT NULL,
  "kenh" VARCHAR(200) NOT NULL,
  "giay" INTEGER,
  "diem" INTEGER NOT NULL DEFAULT 0,
  "trang_thai" VARCHAR(10) NOT NULL DEFAULT 'CHO',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "music_youtube_suggestions_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "uk_music_youtube_suggestion" ON "music_youtube_suggestions"("track_id", "video_id");
CREATE INDEX "idx_music_youtube_suggestion_state" ON "music_youtube_suggestions"("trang_thai");
ALTER TABLE "music_youtube_suggestions" ADD CONSTRAINT "music_youtube_suggestions_track_id_fkey" FOREIGN KEY ("track_id") REFERENCES "music_tracks"("id") ON DELETE CASCADE ON UPDATE CASCADE;
