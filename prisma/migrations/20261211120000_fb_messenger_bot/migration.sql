-- Bot Messenger fanpage "Cuong Hoang Tech" (11/12/2026) — docs/fb-messenger-bot.md. Chỉ THÊM hai bảng mới, không đụng dữ liệu cũ.

-- CreateTable
CREATE TABLE "fb_bot_threads" (
    "id" SERIAL NOT NULL,
    "psid" VARCHAR(64) NOT NULL,
    "paused_until" TIMESTAMP(3),
    "pause_reason" VARCHAR(20),
    "history" JSONB NOT NULL DEFAULT '[]',
    "bot_mids" JSONB NOT NULL DEFAULT '[]',
    "hour_window_start" TIMESTAMP(3),
    "hour_count" INTEGER NOT NULL DEFAULT 0,
    "limit_notified_at" TIMESTAMP(3),
    "last_user_at" TIMESTAMP(3),
    "last_bot_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "fb_bot_threads_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fb_bot_daily_usage" (
    "day" DATE NOT NULL,
    "bot_messages" INTEGER NOT NULL DEFAULT 0,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "fb_bot_daily_usage_pkey" PRIMARY KEY ("day")
);

-- CreateIndex
CREATE UNIQUE INDEX "uk_fb_bot_thread_psid" ON "fb_bot_threads"("psid");

-- CreateIndex
CREATE INDEX "idx_fb_bot_thread_updated" ON "fb_bot_threads"("updated_at");
