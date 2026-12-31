-- CreateTable
CREATE TABLE "forum_topics" (
    "id" SERIAL NOT NULL,
    "author_id" INTEGER NOT NULL,
    "title" VARCHAR(140) NOT NULL,
    "subject" VARCHAR(20) NOT NULL,
    "city" VARCHAR(60),
    "hours" VARCHAR(40),
    "meet" VARCHAR(80),
    "deadline" DATE,
    "have" INTEGER NOT NULL DEFAULT 1,
    "intro" TEXT NOT NULL,
    "team_info" TEXT,
    "work_info" TEXT,
    "goal" TEXT,
    "apply_info" TEXT,
    "status" VARCHAR(10) NOT NULL DEFAULT 'OPEN',
    "hidden_at" TIMESTAMP(3),
    "hidden_reason" VARCHAR(200),
    "reply_count" INTEGER NOT NULL DEFAULT 0,
    "active_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "forum_topics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "forum_roles" (
    "id" SERIAL NOT NULL,
    "topic_id" INTEGER NOT NULL,
    "code" VARCHAR(12) NOT NULL,
    "name" VARCHAR(60),
    "slots" INTEGER NOT NULL DEFAULT 1,
    "filled" INTEGER NOT NULL DEFAULT 0,
    "priority" BOOLEAN NOT NULL DEFAULT false,
    "needs" TEXT,
    "position" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "forum_roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "forum_replies" (
    "id" SERIAL NOT NULL,
    "topic_id" INTEGER NOT NULL,
    "author_id" INTEGER NOT NULL,
    "body" TEXT NOT NULL,
    "hidden_at" TIMESTAMP(3),
    "hidden_reason" VARCHAR(200),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "forum_replies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "forum_applications" (
    "id" SERIAL NOT NULL,
    "topic_id" INTEGER NOT NULL,
    "role_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "message" VARCHAR(1000) NOT NULL,
    "status" VARCHAR(10) NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "decided_at" TIMESTAMP(3),

    CONSTRAINT "forum_applications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "forum_thanks" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "topic_id" INTEGER NOT NULL,
    "reply_id" INTEGER,
    "target" VARCHAR(16) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "forum_thanks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "forum_marks" (
    "topic_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "follow" BOOLEAN NOT NULL DEFAULT false,
    "saved" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "forum_marks_pkey" PRIMARY KEY ("topic_id","user_id")
);

-- CreateTable
CREATE TABLE "forum_reports" (
    "id" SERIAL NOT NULL,
    "topic_id" INTEGER NOT NULL,
    "reply_id" INTEGER,
    "target" VARCHAR(16) NOT NULL,
    "user_id" INTEGER NOT NULL,
    "reason" VARCHAR(20) NOT NULL,
    "note" VARCHAR(500),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolved_at" TIMESTAMP(3),
    "resolved_by" INTEGER,

    CONSTRAINT "forum_reports_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "idx_forum_topic_list" ON "forum_topics"("hidden_at", "status", "active_at" DESC);

-- CreateIndex
CREATE INDEX "idx_forum_topic_author" ON "forum_topics"("author_id", "created_at");

-- CreateIndex
CREATE INDEX "idx_forum_topic_subject" ON "forum_topics"("subject");

-- CreateIndex
CREATE INDEX "idx_forum_role_topic" ON "forum_roles"("topic_id");

-- CreateIndex
CREATE INDEX "idx_forum_role_code" ON "forum_roles"("code");

-- CreateIndex
CREATE INDEX "idx_forum_reply_topic" ON "forum_replies"("topic_id", "id");

-- CreateIndex
CREATE INDEX "idx_forum_reply_author" ON "forum_replies"("author_id", "created_at");

-- CreateIndex
CREATE INDEX "idx_forum_application_user" ON "forum_applications"("user_id", "created_at");

-- CreateIndex
CREATE INDEX "idx_forum_application_role" ON "forum_applications"("role_id");

-- CreateIndex
CREATE UNIQUE INDEX "forum_applications_topic_id_user_id_key" ON "forum_applications"("topic_id", "user_id");

-- CreateIndex
CREATE INDEX "idx_forum_thank_topic" ON "forum_thanks"("topic_id");

-- CreateIndex
CREATE INDEX "idx_forum_thank_reply" ON "forum_thanks"("reply_id");

-- CreateIndex
CREATE UNIQUE INDEX "forum_thanks_user_id_target_key" ON "forum_thanks"("user_id", "target");

-- CreateIndex
CREATE INDEX "idx_forum_mark_user" ON "forum_marks"("user_id");

-- CreateIndex
CREATE INDEX "idx_forum_report_open" ON "forum_reports"("resolved_at", "created_at");

-- CreateIndex
CREATE INDEX "idx_forum_report_topic" ON "forum_reports"("topic_id");

-- CreateIndex
CREATE INDEX "idx_forum_report_reply" ON "forum_reports"("reply_id");

-- CreateIndex
CREATE UNIQUE INDEX "forum_reports_user_id_target_key" ON "forum_reports"("user_id", "target");

-- AddForeignKey
ALTER TABLE "forum_topics" ADD CONSTRAINT "forum_topics_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forum_roles" ADD CONSTRAINT "forum_roles_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "forum_topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forum_replies" ADD CONSTRAINT "forum_replies_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "forum_topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forum_replies" ADD CONSTRAINT "forum_replies_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forum_applications" ADD CONSTRAINT "forum_applications_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "forum_topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forum_applications" ADD CONSTRAINT "forum_applications_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "forum_roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forum_applications" ADD CONSTRAINT "forum_applications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forum_thanks" ADD CONSTRAINT "forum_thanks_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forum_thanks" ADD CONSTRAINT "forum_thanks_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "forum_topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forum_thanks" ADD CONSTRAINT "forum_thanks_reply_id_fkey" FOREIGN KEY ("reply_id") REFERENCES "forum_replies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forum_marks" ADD CONSTRAINT "forum_marks_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "forum_topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forum_marks" ADD CONSTRAINT "forum_marks_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forum_reports" ADD CONSTRAINT "forum_reports_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "forum_topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forum_reports" ADD CONSTRAINT "forum_reports_reply_id_fkey" FOREIGN KEY ("reply_id") REFERENCES "forum_replies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forum_reports" ADD CONSTRAINT "forum_reports_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

