/**
 * ============================================================
 * CuongHoangDev API - Express Application Entry Point
 * ============================================================
 *
 * Thiết lập Express server hoàn chỉnh:
 * - Prisma database connection (connection pool)
 * - Middleware stack: CORS, Helmet, compression, rate limiting
 * - Static file serving cho ./uploads (trong development)
 * - Graceful shutdown
 * - Health check endpoint
 *
 * Run: npm run dev  (development with tsx hot reload)
 *      npm run build && npm start  (production)
 */

import 'dotenv/config';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { logger } from './utils/logger.js';
import { caiDnsDuPhong } from './config/dnsDuPhong.js';

// Sentry must be initialised BEFORE any other module imports that
// could throw. We do it here (the very first thing) so a Prisma
// connection error during startup is also captured.
import { initSentry, captureException, flushSentry, setupSentryErrorHandler, sentryRequestMiddleware } from './services/sentry.service.js';
initSentry();

// Prisma returns BigInt for fields declared with `BigInt` in the
// schema (e.g. social_media.file_size, user.role_version, …).
// JSON.stringify doesn't know how to serialise those and would
// throw "Do not know how to serialize a BigInt" the moment we try
// to ship them through res.json(). Wire up a default toJSON that
// converts to a regular number so we never crash on the way out.
// Number(BigInt) is safe up to 2^53-1 which is well above any
// file size we accept (500MB video cap).
(BigInt.prototype as any).toJSON = function () {
  return Number(this);
};

// __dirname equivalent in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import express, {
  type Express,
  type Request,
  type Response,
  type RequestHandler,
} from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { RedisStore } from 'rate-limit-redis';
import { getRedis } from './config/redis.js';
import { nanoid } from 'nanoid';
import { locLoiMoiMuaChoIos } from './utils/appIos.js';
import { thuongHieuChoCTCourses } from './utils/thuongHieuApp.js';
import { laLoiGoiNoiBo } from './services/xacMinhOAuth.js';

// 22/10/2026: rambo.ai.vn SERVFAIL ⇒ CuongMini đi rambo `fetch failed`. Chỉ tên miền khai trong DNS_DU_PHONG, chỉ khi tra cứu hỏng.
caiDnsDuPhong();

// Dynamic imports với absolute path
const { config } = await import(path.join(__dirname, 'config', 'env.js'));
const { prisma, connectDatabase } = await import(path.join(__dirname, 'config', 'database.js'));
const { errorHandler, notFoundHandler } = await import(path.join(__dirname, 'middleware', 'errorHandler.js'));

// ─── Routes ────────────────────────────────────────────────
const authRoutes = (await import(path.join(__dirname, 'routes', 'auth.routes.js'))).default;
const profileRoutes = (await import(path.join(__dirname, 'routes', 'profile.routes.js'))).default;
const classScheduleRoutes = (await import(path.join(__dirname, 'routes', 'classSchedule.routes.js'))).default;
const hocKyRoutes = (await import(path.join(__dirname, 'routes', 'hocKy.routes.js'))).default;
const hocTapRoutes = (await import(path.join(__dirname, 'routes', 'hocTap.routes.js'))).default;
const bangHocRoutes = (await import(path.join(__dirname, 'routes', 'bangHoc.routes.js'))).default;
const hocLieuRoutes = (await import(path.join(__dirname, 'routes', 'hocLieu.routes.js'))).default; // 24/11/2026: học liệu + tiến độ (CuongMini)
const userRoutes = (await import(path.join(__dirname, 'routes', 'user.routes.js'))).default;
const timKiemRoutes = (await import(path.join(__dirname, 'routes', 'timKiem.routes.js'))).default;
const friendRoutes = (await import(path.join(__dirname, 'routes', 'friend.routes.js'))).default;
const stickerRoutes = (await import(path.join(__dirname, 'routes', 'sticker.routes.js'))).default;
const blogRoutes = (await import(path.join(__dirname, 'routes', 'blog.routes.js'))).default;
const courseRoutes = (await import(path.join(__dirname, 'routes', 'course.routes.js'))).default;
const roadmapKhoaRoutes = (await import(path.join(__dirname, 'routes', 'roadmapKhoa.routes.js'))).default;
const paymentRoutes = (await import(path.join(__dirname, 'routes', 'payment.routes.js'))).default;
const academyRoutes = (await import(path.join(__dirname, 'routes', 'academy.routes.js'))).default;
const examRoutes = (await import(path.join(__dirname, 'routes', 'exam.routes.js'))).default;
const examMoPhongRoutes = (await import(path.join(__dirname, 'routes', 'exam.moPhong.routes.js'))).default;
const courseCategoryRoutes = (await import(path.join(__dirname, 'routes', 'courseCategory.routes.js'))).default;
const shopRoutes = (await import(path.join(__dirname, 'routes', 'shop.routes.js'))).default;
// Phase 4 add — the curated Song pool that powers the
// Instagram-style post-attached music sticker. We mount the
// picker route at /api/v1/songs (public, auth-only) and the
// admin CRUD at /api/v1/admin/songs (ROLE_ADMIN).
const { songRoutes, songAdminRoutes } = await import(
  path.join(__dirname, 'routes', 'songs.routes.js')
);
const musicRoutes = (await import(path.join(__dirname, 'routes', 'music.routes.js'))).default;
const musicAdminRoutes = (await import(path.join(__dirname, 'routes', 'music-admin.routes.js'))).default;
const musicHistoryRoutes = (await import(path.join(__dirname, 'routes', 'music-history.routes.js'))).default;
// Cyber-music Phase 1: persistent play queue (idempotent upsert, sparse-float positions).
const musicQueueRoutes = (await import(path.join(__dirname, 'routes', 'music-queue.routes.js'))).default;
// Cyber-music Phase 2a: per-user likes + per-user play counts.
const musicLikesRoutes = (await import(path.join(__dirname, 'routes', 'music-likes.routes.js'))).default;
const musicPlayCountsRoutes = (await import(path.join(__dirname, 'routes', 'music-play-counts.routes.js'))).default;
// Cyber-music Phase 2b: synced karaoke lyrics (per-track, idempotent upsert).
const musicLyricsRoutes = (await import(path.join(__dirname, 'routes', 'music-lyrics.routes.js'))).default;
const musicChartsRoutes = (await import(path.join(__dirname, 'routes', 'music-charts.routes.js'))).default;
const aiRoutesModule = await import(path.join(__dirname, 'routes', 'ai.routes.js'));
const aiRoutes = aiRoutesModule.default;
// Agent lập trình của app desktop — giao thức gọi tool nhiều lượt, khác hẳn
// /ai/chat nên ở router riêng.
const agentRoutes = (await import(path.join(__dirname, 'routes', 'agent.routes.js'))).default;
// Xưởng Remix — AI kèm cặp, đọc số đo do app desktop tính sẵn.
const xuongRemixRoutes = (await import(path.join(__dirname, 'routes', 'xuongRemix.routes.js'))).default;
const adminRoutes = (await import(path.join(__dirname, 'routes', 'admin.routes.js'))).default;
const skillRoutes = (await import(path.join(__dirname, 'routes', 'skill.routes.js'))).default;
const projectRoutes = (await import(path.join(__dirname, 'routes', 'project.routes.js'))).default;
const certificateRoutes = (await import(path.join(__dirname, 'routes', 'certificate.routes.js'))).default;
const savedCodesRoutes = (await import(path.join(__dirname, 'routes', 'savedCodes.routes.js'))).default;
const contactRoutes = (await import(path.join(__dirname, 'routes', 'contact.routes.js'))).default;
// Phiếu yêu cầu dự án (/about/quy-trinh) — công khai + admin.
const { publicProjectRequestRouter, adminProjectRequestRouter } = await import(path.join(__dirname, 'routes', 'projectRequest.routes.js'));
// CRM nhẹ của studio (đợt S5b) — /admin/crm + trang khách /proposal/[token].
const { adminCrmRouter, publicProposalRouter } = await import(path.join(__dirname, 'routes', 'crm.routes.js'));
const uploadRoutes = (await import(path.join(__dirname, 'routes', 'upload.routes.js'))).default;
const devPostRoutes = (await import(path.join(__dirname, 'routes', 'devPost.routes.js'))).default;
const systemRoutes = (await import(path.join(__dirname, 'routes', 'system.routes.js'))).default;
const socialRoutes = (await import(path.join(__dirname, 'routes', 'social.routes.js'))).default;
const notificationRoutes = (await import(path.join(__dirname, 'routes', 'notifications.routes.js'))).default;
const githubRoutes = (await import(path.join(__dirname, 'routes', 'github.routes.js'))).default;
const dashboardRoutes = (await import(path.join(__dirname, 'routes', 'dashboard.routes.js'))).default;
// CT Work — quản lý dự án kiểu Jira (docs/work-hub-plan.md).
const workRoutes = (await import(path.join(__dirname, 'routes', 'work.routes.js'))).default;
// CT Work 22/10/2026: trần tệp chung (limits.ts) + ngân sách RAM cho tệp đi qua backend (uploadGate.ts).
const { workUploadGate } = await import(path.join(__dirname, 'services', 'work', 'uploadGate.js'));
const { publicLimits: workPublicLimits } = await import(path.join(__dirname, 'services', 'work', 'limits.js'));
const hubRoutesModule = await import(path.join(__dirname, 'routes', 'hub.routes.js'));
const hubRoutes = hubRoutesModule.default;
const { hubPublicRouter } = hubRoutesModule;
const cyberRoutes = (await import(path.join(__dirname, 'routes', 'cyber.routes.js'))).default;
const quotaRoutes = (await import(path.join(__dirname, 'routes', 'quota.routes.js'))).default;
const embedJobsRoutes = (await import(path.join(__dirname, 'routes', 'embedJobs.routes.js'))).default;
const { publicRouter: techTrendsPublicRoutes, adminRouter: techTrendsAdminRoutes } = (await import(path.join(__dirname, 'routes', 'techTrends.routes.js')));
const { publicRouter: analyticsPublicRoutes, adminRouter: analyticsAdminRoutes } = (await import(path.join(__dirname, 'routes', 'analytics.routes.js')));
const { publicRouter: voiceHubPublicRoutes, adminRouter: voiceHubAdminRoutes } = (await import(path.join(__dirname, 'routes', 'voiceHub.routes.js')));
const {
  publicRouter: gamesPublicRoutes,
  adminRouter: gamesAdminRoutes,
  adminCategoryRouter: gameCategoriesAdminRoutes,
} = (await import(path.join(__dirname, 'routes', 'games.routes.js')));
const { router: messagesRoutes, adminRouter: adminMessagesRoutes } = (await import(path.join(__dirname, 'routes', 'messages.routes.js')));
const gifsRoutes = (await import(path.join(__dirname, 'routes', 'gifs.routes.js'))).default;
// 💬 Bot Messenger fanpage "Cuong Hoang Tech" (11/12/2026) — docs/fb-messenger-bot.md. Mặc định TẮT (FB_BOT_ENABLED).
const fbBotRoutes = (await import(path.join(__dirname, 'routes', 'fbBot.routes.js'))).default;
const giongRoutes = (await import(path.join(__dirname, 'routes', 'giong.routes.js'))).default;
const tocDoMangRoutes = (await import(path.join(__dirname, 'routes', 'tocDoMang.routes.js'))).default;
// ⌨️ Từ điển lệnh (30/11/2026) — dữ liệu tĩnh content/tu-dien-lenh/, công khai, chỉ đọc.
const tuDienLenhRoutes = (await import(path.join(__dirname, 'routes', 'tuDienLenh.routes.js'))).default;
const voiceMiniRoutes = (await import(path.join(__dirname, 'routes', 'voiceMini.routes.js'))).default;
// Công cụ tài liệu: ảnh trang bài giảng/đề bài → chữ + công thức → file Word
const docToolsRoutes = (await import(path.join(__dirname, 'routes', 'docTools.routes.js'))).default;
const simulationRoutes = (await import(path.join(__dirname, 'routes', 'simulation.routes.js'))).default;
const contentRoutes = (await import(path.join(__dirname, 'routes', 'content.routes.js'))).default;
const notesRoutes = (await import(path.join(__dirname, 'routes', 'notes.routes.js'))).default;
const notesShareRoutes = (await import(path.join(__dirname, 'routes', 'notesShare.routes.js'))).default;
// Vở viết tay (iPad · PencilKit) — đồng bộ cây + nét vẽ lên R2
const voRoutes = (await import(path.join(__dirname, 'routes', 'vo.routes.js'))).default;
// Link CHỈ-XEM một trang Vở — công khai, không cần đăng nhập
const voXemRoutes = (await import(path.join(__dirname, 'routes', 'voXem.routes.js'))).default;
const notesDatabaseRoutes = (await import(path.join(__dirname, 'routes', 'notesDatabase.routes.js'))).default;
const noteSyncedBlockRoutes = (await import(path.join(__dirname, 'routes', 'noteSyncedBlock.routes.js'))).default;
const mobileRoutes = (await import(path.join(__dirname, 'routes', 'mobile.routes.js'))).default;
const { initSocketServer } = await import(path.join(__dirname, 'socket', 'messaging.socket.js'));
const { initNotesCollaborationGateway, dongKetNoiCongTacGhiChu } = await import(path.join(__dirname, 'socket', 'notes-collaboration.gateway.js'));
// CTW K-3b: đồng soạn thảo Docs của CT Work (Hocuspocus/Yjs) trên /notes-collaboration/work-docs
const { initWorkDocsCollaborationGateway, dongKetNoiCongTacDocs } = await import(path.join(__dirname, 'socket', 'work-docs-collaboration.gateway.js'));
// Maker Lab — hardware/embedded hub + raw-WebSocket gateway for physical devices
const makerLabModule = await import(path.join(__dirname, 'routes', 'makerLab.routes.js'));
const makerLabRoutes = makerLabModule.default;
const makerLabAdminRoutes = makerLabModule.adminRouter;
const { initDeviceGateway } = await import(path.join(__dirname, 'socket', 'device.gateway.js'));
// EXP_Hub — Code Snippet Library
const snippetRoutes = (await import(path.join(__dirname, 'routes', 'snippets.routes.js'))).default;
// Code Lab — coding-practice + learning-roadmap module
const codeLabRoutes = (await import(path.join(__dirname, 'routes', 'codeLab.routes.js'))).default;
// RoadMap — standalone roadmap.sh-style learning paths
const roadmapRoutes = (await import(path.join(__dirname, 'routes', 'roadmap.routes.js'))).default;
// Video categories (home-feed video classification)
const videoCategoryRoutes = (await import(path.join(__dirname, 'routes', 'videoCategories.routes.js'))).default;
// Announcements — site-wide broadcast notices (public reads + admin CRUD)
const announcementRoutes = (await import(path.join(__dirname, 'routes', 'announcement.routes.js'))).default;
// My Language — language-learning platform (public reads + admin CRUD)
const myLanguageModule = await import(path.join(__dirname, 'routes', 'myLanguage.routes.js'));
const myLanguagePublicRoutes = myLanguageModule.publicRouter;
const myLanguageAdminRoutes = myLanguageModule.adminRouter;
// IELTS — nội dung khoá học + tiến độ, phục vụ app iOS/iPad
const ieltsRoutes = (await import(path.join(__dirname, 'routes', 'ielts.routes.js'))).default;
// CT Language — tuyến riêng của app iOS học Anh·Nhật·Trung (docs/ct-language-app.md)
const ctLanguageRoutes = (await import(path.join(__dirname, 'routes', 'ctlanguage.routes.js'))).default;
// CT Language — trang từ "dày" (Đợt A 14/11/2026): từ ghép, cận/trái nghĩa, phân biệt, AI giải thích — kho JSON trên R2
const ctLanguageTuDienSauRoutes = (await import(path.join(__dirname, 'routes', 'ctlanguage.tuDienSau.routes.js'))).default;
// CT Language — Đợt D màn Dịch: AI sửa bài viết (gắn TRƯỚC /ctlanguage — router kia có `router.use(authenticate)` + `/:nn`)
const ctLanguageDichRoutes = (await import(path.join(__dirname, 'routes', 'ctlanguage.dich.routes.js'))).default;
// CT Language — Đợt C (trang chủ khám phá + sự kiện tháng) + Đợt E (bài học AI theo chủ đề). Gắn TRƯỚC /ctlanguage như router dịch.
const ctLanguageKhamPhaRoutes = (await import(path.join(__dirname, 'routes', 'ctlanguage.khamPha.routes.js'))).default;
const ctLanguageBaiAiRoutes = (await import(path.join(__dirname, 'routes', 'ctlanguage.baiAi.routes.js'))).default;
// CT Language — Đợt B Thi thử chuẩn (HSK · HSKK · JLPT · IELTS mini · xếp lớp · vinh danh tuần) — cũng gắn TRƯỚC /ctlanguage
const ctLanguageThiRoutes = (await import(path.join(__dirname, 'routes', 'ctlanguage.thi.routes.js'))).default;
// CT Language — Thư viện ngữ pháp (nội dung tĩnh, công khai) — cũng gắn TRƯỚC /ctlanguage
const ctLanguageNguPhapRoutes = (await import(path.join(__dirname, 'routes', 'ctlanguage.nguPhap.routes.js'))).default;
// CT Language — 🐻 Gấu trợ lý theo màn (15/11/2026) — cũng gắn TRƯỚC /ctlanguage
const ctLanguageHoiGauRoutes = (await import(path.join(__dirname, 'routes', 'ctlanguage.hoiGau.routes.js'))).default;
// CT Language — đọc to cho cả khách (15/11/2026) — cũng gắn TRƯỚC /ctlanguage
const ctLanguageDocRoutes = (await import(path.join(__dirname, 'routes', 'ctlanguage.doc.routes.js'))).default;
// CT Language — đồng bộ sổ tay theo tài khoản + sổ tay chuyên ngành (15/11/2026) — cũng gắn TRƯỚC /ctlanguage
const ctLanguageSoTuRoutes = (await import(path.join(__dirname, 'routes', 'ctlanguage.soTu.routes.js'))).default;
const ctLanguageSoChuyenNganhRoutes = (await import(path.join(__dirname, 'routes', 'ctlanguage.soChuyenNganh.routes.js'))).default;
const ctLanguagePodcastRoutes = (await import(path.join(__dirname, 'routes', 'ctlanguage.podcast.routes.js'))).default;
// CT Language — mục Học từ vựng: lộ trình chia bài + từ của bài (16/11/2026, nội dung tĩnh, công khai) — cũng gắn TRƯỚC /ctlanguage
const ctLanguageHocTuVungRoutes = (await import(path.join(__dirname, 'routes', 'ctlanguage.hocTuVung.routes.js'))).default;
// CT Language — luyện phát âm chấm bằng Azure (15/11/2026) — cũng gắn TRƯỚC /ctlanguage
const ctLanguagePhatAmRoutes = (await import(path.join(__dirname, 'routes', 'ctlanguage.phatAm.routes.js'))).default;
// CT Language — trò chơi: bảng xếp hạng + thách đấu bạn bè (16/11/2026) — cũng gắn TRƯỚC /ctlanguage
const ctLanguageTroChoiRoutes = (await import(path.join(__dirname, 'routes', 'ctlanguage.troChoi.routes.js'))).default;
// CT Language — vòng quay may mắn (16/11/2026): quà trong app, máy chủ giữ lượt/ngày — cũng gắn TRƯỚC /ctlanguage
const ctLanguageVongQuayRoutes = (await import(path.join(__dirname, 'routes', 'ctlanguage.vongQuay.routes.js'))).default;
// CT Language — Nhận xét học tập hằng tuần của CuongMini (tiếng Anh, 24/11/2026) — cũng gắn TRƯỚC /ctlanguage
const ctLanguageNhanXetTuanRoutes = (await import(path.join(__dirname, 'routes', 'ctlanguage.nhanXetTuan.routes.js'))).default;
// CT Language — ⭐ Cầu Hán Việt: chữ Hán JA/ZH + âm Hán Việt + từ ghép chung (29/11/2026, nội dung tĩnh, công khai) — cũng gắn TRƯỚC /ctlanguage
const ctLanguageHanVietRoutes = (await import(path.join(__dirname, 'routes', 'ctlanguage.hanViet.routes.js'))).default;
const ctLanguageZhNetRoutes = (await import(path.join(__dirname, 'routes', 'ctlanguage.zhNet.routes.js'))).default;
const booksRoutes = (await import(path.join(__dirname, 'routes', 'books.routes.js'))).default;
const doiKhangRoutes = (await import(path.join(__dirname, 'routes', 'doiKhang.routes.js'))).default;
const flyingPencilRoutes = (await import(path.join(__dirname, 'routes', 'flyingPencil.routes.js'))).default;
// 📷 Sách gốc — ảnh trang sách giáo trình, chỉ tài khoản được phép (SACH_RIENG_USER_IDS / ADMIN)
const sachRiengRoutes = (await import(path.join(__dirname, 'routes', 'sachRieng.routes.js'))).default;
const videoRoutes = (await import(path.join(__dirname, 'routes', 'video.routes.js'))).default;
const xuong3dRoutes = (await import(path.join(__dirname, 'routes', 'xuong3d.routes.js'))).default;
// Khám phá cùng CuongMini — video khám phá 10–15 phút (30/11/2026, nội dung tĩnh content/kham-pha, công khai)
const khamPhaRoutes = (await import(path.join(__dirname, 'routes', 'khamPha.routes.js'))).default;
// MoneyFlow — private per-user personal finance module
const financeRoutes = (await import(path.join(__dirname, 'routes', 'finance.routes.js'))).default;
// Interview Simulator — STATIC mock-interview engine (user + admin)
const interviewModule = await import(path.join(__dirname, 'routes', 'interview.routes.js'));
const interviewRoutes = interviewModule.default;
const interviewAdminRoutes = interviewModule.adminRouter;
// Pro membership — user redeem/status + admin code management
const proModule = await import(path.join(__dirname, 'routes', 'pro.routes.js'));
const proRoutes = proModule.default;
const proAdminRoutes = proModule.adminRouter;
// Lối nội bộ cho cụm cong-llm (canh) hỏi số đã tiêu ở AI Code (14/09/2026)
const internalRoutes = (await import(path.join(__dirname, 'routes', 'internal.routes.js'))).default;
// CT Lồng Tiếng (18/11/2026): web/app (ADMIN · mã ctlt_) + cửa trạm máy nhà (x-internal-token) — docs/long-tieng-hop-dong.md
const longTiengModule = await import(path.join(__dirname, 'routes', 'longTieng.routes.js'));
// Xin key OpenCode (cổng key con LLM) — người dùng xin, admin duyệt (13/09/2026)
const llmKeyModule = await import(path.join(__dirname, 'routes', 'llmKey.routes.js'));
const llmKeyRoutes = llmKeyModule.default;
const llmKeyAdminRoutes = llmKeyModule.adminRouter;
// Admin duyệt xin thêm hạn mức Cuong Fable 5 trong AI Code (26/09/2026)
const fableAdminRoutes = (await import(path.join(__dirname, 'routes', 'fableAdmin.routes.js'))).default;
const duPhongAdminRoutes = (await import(path.join(__dirname, 'routes', 'duPhongAdmin.routes.js'))).default;
const congAnthropicAdminRoutes = (await import(path.join(__dirname, 'routes', 'congAnthropicAdmin.routes.js'))).default;
// "Học mỗi ngày" trên Bảng tin + dọn bài bot mẫu cũ (10/11/2026)
const feedHocAdminRoutes = (await import(path.join(__dirname, 'routes', 'feedHocAdmin.routes.js'))).default;
const quyenKhoaHocAdminRoutes = (await import(path.join(__dirname, 'routes', 'quyenKhoaHocAdmin.routes.js'))).default;
// Giao diện chung (nền 4 mùa mặc định, nền admin) do admin đặt (27/10/2026)
const giaoDienRoutes = (await import(path.join(__dirname, 'routes', 'giaoDien.routes.js'))).default;
// Hộp thư admin — mọi việc cần admin biết đổ về một chỗ (14/09/2026)
const adminThongBaoRoutes = (await import(path.join(__dirname, 'routes', 'adminThongBao.routes.js'))).default;
// Quản trị thương mại — đối soát chuyển khoản, đổi key, doanh thu (13/09/2026)
const commerceAdminRoutes = (await import(path.join(__dirname, 'routes', 'commerceAdmin.routes.js'))).default;
// Ví điểm — nạp tiền, sổ cái, điều chỉnh của admin (13/09/2026)
const walletModule = await import(path.join(__dirname, 'routes', 'wallet.routes.js'));
const walletRoutes = walletModule.default;
const walletAdminRoutes = walletModule.adminRouter;
// CV Builder — honest IT-focused CV builder (master profile CRUD + later AI)
const cvModule = await import(path.join(__dirname, 'routes', 'cvBuilder.routes.js'));
const cvRoutes = cvModule.default;
const cvAdminRoutes = cvModule.adminRouter;
const cvPublicRoutes = cvModule.publicRouter;
// About page — public real counts (replaces the hard-coded numbers that page
// used to ship). See services/aboutStats.service.ts.
const aboutModule = await import(path.join(__dirname, 'routes', 'about.routes.js'));
const aboutRoutes = aboutModule.default;
// Landing page — public promo marquee feed + admin CRUD
const landingModule = await import(path.join(__dirname, 'routes', 'landing.routes.js'));
const landingRoutes = landingModule.default;
const landingAdminRoutes = landingModule.adminRouter;

// ─── Express App ───────────────────────────────────────────
const app: Express = express();
const server = http.createServer(app);

// ─── 1. Trust Proxy (Nginx → Express) ──────────────────────
// 19/10/2026 (QA82): cuongthai.com trỏ THẲNG về VPS (DNS 160.187.1.208, `server: nginx`, không có Cloudflare).
// Bản cũ tin MÙ 2 chặng theo số hop ⇒ XFF = "<giả>, <thật>" (nginx NỐI IP thật vào XFF người dùng gửi) thì
// `req.ip` = IP GIẢ ⇒ mọi rate limit theo IP (đăng nhập, Free, chống spam) lách được bằng một header.
// Nay chỉ tin địa chỉ NỘI BỘ (nginx trong mạng docker / loopback): chặng đầu tiên KHÔNG nội bộ tính từ phải
// sang chính là IP thật nginx ghi vào. Vẫn đúng bài toán cũ (mọi người dùng chung IP của nginx) vì nginx là
// địa chỉ nội bộ nên được tin. ⚠️ Sau này đặt Cloudflare phía trước thì phải thêm dải IP Cloudflare vào đây.
app.set('trust proxy', 'loopback, linklocal, uniquelocal');

// ─── 1b. Request ID (correlation) ──────────────────────────
// OBSERVABILITY: stamp every request with a short correlation id,
// echo it back in `X-Request-ID`, and expose it on `req.id` so logs
// and error reports can be tied to a single request during an
// incident. Honours an inbound `X-Request-ID` (e.g. from Nginx) when
// present so the id is stable across the proxy hop.
app.use((req: Request, res: Response, next) => {
  const incoming = (req.headers['x-request-id'] as string | undefined)?.trim();
  const id = incoming && incoming.length <= 64 ? incoming : nanoid(12);
  (req as any).id = id;
  res.setHeader('X-Request-ID', id);
  next();
});

// ─── 2. Security Headers ───────────────────────────────────
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false, // Disable CSP — let Next.js handle it
    crossOriginEmbedderPolicy: false,
    // HSTS do nginx đặt (2 năm + preload, mọi location). Helmet cũng đặt bản 1 năm ⇒ /api/v1/*
    // từng trả HAI header Strict-Transport-Security (01/11/2026). Một chỗ thôi: nginx.
    strictTransportSecurity: false,
  }),
);

// ─── 3. CORS — cho phép Next.js frontend gọi API ──────────
// Development: http://localhost:3000
// Production: https://cuongthai.com
// CORS allow-list. Add additional origins via the CORS_ORIGINS env
// variable (CSV). Defaults cover the production domain and the
// development host. We intentionally include `www.` variants because
// some users bookmark the www subdomain — CORS would silently reject
// those and the user would see a generic "fetch failed" error in the
// console with no actionable hint.
const defaultCorsOrigins = [
  'https://cuongthai.com',
  'https://www.cuongthai.com',
  'http://localhost:3000',
];
const extraCorsOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
const corsOptions: cors.CorsOptions = {
  origin: (origin, callback) => {
    // Same-origin / curl / server-to-server requests have no Origin
    // header. Allow them through; the auth middleware decides whether
    // the request is actually authorized.
    if (!origin) return callback(null, true);

    const allowed = [...defaultCorsOrigins, ...extraCorsOrigins];
    if (allowed.includes(origin)) {
      return callback(null, true);
    }
    // Log rejected origins so ops can see what's being blocked in
    // production. We still return a CORS error so the browser drops
    // the response.
    logger.warn('CORS rejected origin', { origin });
    return callback(new Error(`CORS: origin ${origin} not allowed`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'Accept',
    'cf-turnstile-response',
    'X-Client-Platform',
    'X-CT-App',
    // CT Work — chế độ đóng vai (vaiDong.ts): vai C1–C5 đang đóng của yêu cầu.
    'X-CTW-Vai',
  ],
  exposedHeaders: [
    'X-Request-ID',
    'Content-Range',
    'Accept-Ranges',
    'Content-Length',
    'X-CTW-Vai-Nhac',
  ],
  maxAge: 86400, // Preflight cache 24h
};
app.use(cors(corsOptions));

// ─── 6. HTTP Logging ──────────────────────────────────────
// Đứng TRƯỚC body parsers (01/11/2026): trước đây gắn sau express.json ⇒ request JSON hỏng / 413
// bị bộ đọc ném lỗi trước khi morgan kịp gắn ⇒ không có dòng access log nào.
// SECURITY: some endpoints accept a JWT via `?token=` (SSE streaming).
// The default morgan `:url` token would write that JWT into access logs
// verbatim. Override the token to redact any `token`/`code` query value.
morgan.token('url', (req: any) => {
  const url = (req.originalUrl || req.url || '') as string;
  return url.replace(/([?&](?:token|code)=)[^&]+/gi, '$1[REDACTED]');
});
if (config.nodeEnv !== 'test') {
  app.use(
    morgan('combined', {
      skip: (req: Request) =>
        req.url === '/health' || req.url === '/api/v1/system/health',
    }),
  );
}

// ─── 4. Body Parsers ───────────────────────────────────────
// Chat AI nhận ảnh + tệp dạng base64 NGAY TRONG thân JSON, nên nó cần trần
// riêng, SUY RA từ hạn mức đính kèm — xem `CHAT_BODY_LIMIT_BYTES` trong
// `ai.routes.ts`. PHẢI đứng TRƯỚC bộ 10mb dưới đây: bộ nào chạy trước thì
// bộ đó quyết, và bộ 10mb đã từng trả 413 cho hai PDF bài giảng.
app.use('/api/v1/ai/chat', aiRoutesModule.chatBodyParser);
// Webhook GitHub của CT Work cần THÂN GỐC để kiểm chữ ký HMAC — phải đứng
// trước express.json (bộ nào đọc thân trước thì bộ sau bỏ qua).
app.use('/api/v1/work/github/webhook', express.raw({ type: '*/*', limit: '5mb' }));
// CTW đợt 7b: webhook kênh ngoài (Resend inbound / Discord interactions / Zalo OA) — chữ ký tính trên THÂN GỐC.
app.use('/api/v1/work/intake', express.raw({ type: '*/*', limit: '5mb' }));
// Bot Messenger fanpage: chữ ký X-Hub-Signature-256 tính trên THÂN GỐC ⇒ cũng phải đứng trước express.json.
app.use('/api/v1/fb/webhook', express.raw({ type: '*/*', limit: '2mb' }));
// AI Code gửi LẠI toàn bộ lịch sử mỗi lượt, kể cả ẢNH do tool tự chụp (web_mo, chụp
// màn hình trình duyệt nhúng). Một việc dài vượt 10MB dù người dùng không gửi ảnh nào ⇒
// 413 "Ảnh hoặc tệp gửi kèm quá lớn" giữa chừng (03/10/2026). Route agent có trần riêng;
// turn.ts đã gỡ ảnh cũ trước khi gửi cổng nên trần này không làm tăng chi phí AI.
// Phải đứng TRƯỚC bộ đọc chung: body đã đọc rồi thì bộ sau bỏ qua.
app.use('/api/v1/agent', express.json({ limit: '48mb' }));
// CT Work: tệp lớn (≤ 100 MB, limits.ts) — giữ chỗ trong ngân sách RAM TRƯỚC khi đọc thân, và đọc thân JSON của các
// đường nhận tệp (báo cáo CI, sơ đồ/Excel base64, form…) bằng trần riêng. Phải đứng TRƯỚC bộ 10mb dưới đây.
app.use('/api/v1/work', workUploadGate);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser(config.cookieSecret));
// App iOS: bỏ lời mời mua ("Nâng cấp tại /pro") khỏi thông báo — App Store 3.1.1.
// Chỉ chạy khi có header `X-Client-Platform: ios`; web/desktop không đổi.
app.use(locLoiMoiMuaChoIos);
// App CT Courses (`X-CT-App: ctcourses`): đổi TÊN thương hiệu trường ⇒ "CuongThai Courses" trong JSON trả về. Không header ⇒ không đổi.
app.use(thuongHieuChoCTCourses);

// ─── 5. Compression (gzip/brotli) ──────────────────────────
app.use(compression({
  level: 6,
  threshold: 1024,
  filter: (req, res) => {
    if (req.headers['x-no-compression']) return false;
    return compression.filter(req, res);
  },
}));


// ─── 7. Static File Serving (Development) ───────────────────
// Trong production, Nginx sẽ serve /uploads/* trực tiếp từ SSD
// Trong development, Express serve để test
if (config.nodeEnv === 'development' || config.nodeEnv === 'test') {
  const uploadsDir = path.resolve(config.uploadDir);
  app.use(
    '/uploads',
    express.static(uploadsDir, {
      maxAge: '1h',
      etag: true,
      lastModified: true,
      dotfiles: 'ignore',
      redirect: true,
      index: false,
    }),
  );
}

// Đợt 6: kho R2 giả (STORAGE_SANDBOX=1 / chạy test) — phục vụ tệp đã "tải lên" + nhận PUT từ URL ký sẵn. Không bao giờ ở prod.
if (config.r2.sandbox && config.nodeEnv !== 'production') {
  const { default: storageSandboxRoutes } = await import('./routes/storageSandbox.routes.js');
  app.use('/__r2-sandbox', storageSandboxRoutes);
  logger.warn(`[storage] STORAGE SANDBOX đang bật (${config.r2.sandbox}) — mọi lệnh R2 đi vào kho giả, không chạm bucket thật`);
}

// ─── 8. Rate Limiting ───────────────────────────────────────
// Rate-limit key: the RIGHTMOST X-Forwarded-For entry — the one our
// own Nginx appended — falling back to req.ip. The first/leftmost
// entry is client-supplied and therefore spoofable: keying on it let
// anyone bypass the limiter entirely by rotating fake XFF values
// (verified 2026-07-07). The rightmost entry is written by our proxy,
// so clients can't forge it.
const clientIpKey = (req: Request): string => {
  const xff = (req.headers['x-forwarded-for'] as string | undefined)
    ?.split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return xff?.[xff.length - 1] || req.ip || 'unknown';
};

// ── Rate-limit store (P1-15) ─────────────────────────────────────────
// Redis-backed so counters survive deploys and are shared across
// instances (a prerequisite for running more than one backend process).
// FAIL-OPEN: if Redis is unreachable the store rejects; rather than
// letting express-rate-limit forward that error and 500 the whole API,
// `failOpen` swallows it and lets the request through. A rate-limit
// outage must never take the site down. Each limiter uses its own key
// prefix so their buckets don't collide.
const rlSendCommand = async (...args: string[]): Promise<unknown> => {
  const client = await getRedis();
  return client.sendCommand(args);
};
const makeRlStore = (prefix: string) => new RedisStore({ sendCommand: rlSendCommand as never, prefix });

const failOpen = (limiter: RequestHandler): RequestHandler => (req, res, next) =>
  limiter(req, res, (err?: unknown) => {
    if (err) {
      logger.warn('rate limiter store error — failing open', {
        error: err instanceof Error ? err.message : String(err),
      });
      return next();
    }
    next();
  });

// Giới hạn chung cho tất cả /api/* endpoints
// Raised 100 → 500 → 2000 per 15min: 500 (~33 req/min) was exhausted
// by a single legitimate power user (several tabs: QuotaIndicator
// polls every 30s, embed jobs every 10s, messenger, music player),
// which locked their IP out of the whole API for the rest of the
// window and looked like a full backend outage (2026-07-07).
const generalLimiter = rateLimit({
  windowMs: config.rateLimitWindowMs, // 15 phút
  store: makeRlStore('rl:general:'),
  max: parseInt(process.env.RATE_LIMIT_MAX || '2000', 10),
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests. Please try again later.',
    code: 'RATE_LIMIT_EXCEEDED',
  },
  // Skip rate limit for admin/quota/embed-jobs routes (they have own auth)
  skip: (req: Request): boolean => {
    const path = req.path;
    return path.startsWith('/v1/quota')
      || path.startsWith('/v1/admin/embed-jobs')
      || path.startsWith('/auth/admin-check');
  },
  keyGenerator: clientIpKey,
});

// Giới hạn riêng cho auth endpoints (ngăn brute force)
//
// Lưu ý: bucket này ĐƯỢC CHIA SẺ cho TẤT CẢ endpoints auth (login,
// register, verify-email-otp, change-password, forgot-password, resend-otp…).
// 10 requests / 15 phút là QUÁ THẤP cho production — một user bình thường
// mới: register (1) + verify (2) + login (3) + change password (4) = 4
// requests. Cộng thêm 1 lần sai password (5) là đã chiếm nửa quota, và
// mọi retry khi user quên pass / OTP sẽ bị 429. Tăng lên 50 để user
// thật không bị khóa nhầm trong khi brute-force vẫn bị chặn hiệu quả
// (với 50/15min, attacker vẫn không thể brute force một mật khẩu ngẫu
// nhiên — chỉ khoảng 0.05 mật khẩu/giây, thấp hơn tốc độ đoán thực tế
// của botnet).
const authLimiter = rateLimit({
  // Per user request: shorter window (1 minute) with 10 attempts is
  // enough to absorb normal multi-step flows (login, register,
  // verify-otp, change-password) while still preventing brute-force
  // attacks. The previous 15-minute window with 50 attempts was too
  // aggressive — legitimate cross-device logins (e.g. user signing
  // in on phone, then desktop) tripped the limit.
  windowMs: config.nodeEnv === 'production' ? 60 * 1000 : 60 * 1000,
  store: makeRlStore('rl:auth:'),
  // Lời gọi máy chủ Next ⇒ backend (NextAuth: /oauth/register, /oauth/token, /role) đều đến từ CÙNG một IP
  // (container frontend) ⇒ không có chữ ký này thì cả site dùng chung 10 lượt/phút và đăng nhập OAuth bị 429
  // (10/11/2026). Chữ ký là HMAC của AUTH_SECRET — bên ngoài không giả được. Xem xacMinhOAuth.laLoiGoiNoiBo.
  skip: (req: Request) => laLoiGoiNoiBo(req.headers as Record<string, unknown>),
  max: (req: Request) => {
    // Judge "local" by the unspoofable client key, not the forgeable
    // first X-Forwarded-For entry (spoofing XFF: 127.0.0.1 used to
    // grant the relaxed 100/min budget to anyone).
    const clientIp = clientIpKey(req);
    const host = req.headers.host || '';
    const isLocalDebug = (host.includes('localhost') || host.includes('127.0.0.1'))
      ? (clientIp === '127.0.0.1' || clientIp === '::1' || clientIp.endsWith('127.0.0.1'))
      : (clientIp === '127.0.0.1' || clientIp === '::1');

    if (isLocalDebug) {
      return 100;
    }

    // Production: 10 attempts per minute per IP. This is enough for
    // a normal flow (register + verify + login + change password) to
    // complete without throttling, but blocks brute-force password
    // guessing where the attacker can typically only try a few
    // accounts per minute before the IP gets locked.
    return config.nodeEnv === 'production' ? 10 : 100;
  },
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please wait 1 minute and try again.',
    code: 'AUTH_RATE_LIMITED',
  },
  // Same unspoofable key as the general limiter. The previous version
  // preferred CF-Connecting-IP / the first X-Forwarded-For entry, but
  // with no Cloudflare in front both are client-forgeable headers —
  // an attacker could rotate them to sidestep the brute-force limit.
  keyGenerator: clientIpKey,
});

// Giới hạn riêng cho upload endpoint
const uploadLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 phút
  store: makeRlStore('rl:upload:'),
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Upload rate limit exceeded. Please wait a moment.',
    code: 'UPLOAD_RATE_LIMITED',
  },
});

app.use('/api/', failOpen(generalLimiter));

// Tag incoming API requests with the route template so Sentry
// transactions don't explode into one entry per dynamic id.
app.use('/api/', sentryRequestMiddleware);

// ─── 9. API Routes ─────────────────────────────────────────
app.use('/api/v1/auth', failOpen(authLimiter), authRoutes);
app.use('/api/v1/profile', profileRoutes);
app.use('/api/v1/class-schedule', classScheduleRoutes);
app.use('/api/v1/hoc-ky', hocKyRoutes);
app.use('/api/v1/hoc-tap', hocTapRoutes);
app.use('/api/v1/bang-hoc', bangHocRoutes);
app.use('/api/v1/hoc-lieu', hocLieuRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/tim-kiem', timKiemRoutes);
app.use('/api/v1/friends', friendRoutes);
app.use('/api/v1/stickers', stickerRoutes);
app.use('/api/v1/blog', blogRoutes);
// Roadmap sơ đồ đầu khoá (/:slug/roadmap) — TRƯỚC courseRoutes cho chắc thứ tự khớp tuyến.
app.use('/api/v1/courses', roadmapKhoaRoutes);
app.use('/api/v1/courses', courseRoutes);
app.use('/api/v1/payments', paymentRoutes);
app.use('/api/v1/academy', academyRoutes);
// Phòng thi mô phỏng — TRƯỚC examRoutes: `/:examId/...` của Exam Room sẽ nuốt `/mock/...` nếu đứng sau.
app.use('/api/v1/exams/mock', examMoPhongRoutes);
app.use('/api/v1/exams', examRoutes);
app.use('/api/v1/course-categories', courseCategoryRoutes);
app.use('/api/v1/shop', shopRoutes);
app.use('/api/v1/songs', songRoutes);
app.use('/api/v1/admin/songs', songAdminRoutes);
app.use('/api/v1/music', musicRoutes);
app.use('/api/v1/music/admin', musicAdminRoutes);
app.use('/api/v1/music/history', musicHistoryRoutes);
// Cyber-music Phase 1 — per-user play queue (Spotify-style hybrid).
app.use('/api/v1/music/queue', musicQueueRoutes);
// Cyber-music Phase 2a — likes + most-played.
app.use('/api/v1/music/likes', musicLikesRoutes);
app.use('/api/v1/music/play-counts', musicPlayCountsRoutes);
// Bảng xếp hạng: Top 100 VN (Apple RSS) + Thịnh hành YouTube, cập nhật mỗi sáng.
app.use('/api/v1/music/charts', musicChartsRoutes);
// Cyber-music Phase 2b — synced karaoke lyrics (/tracks/:id/lyrics).
app.use('/api/v1/music', musicLyricsRoutes);
app.use('/api/v1/ai', aiRoutes);
app.use('/api/v1/agent', agentRoutes);
app.use('/api/v1/xuong-remix', xuongRemixRoutes);
app.use('/api/v1/admin/embed-jobs', embedJobsRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/skills', skillRoutes);
app.use('/api/v1/projects', projectRoutes);
app.use('/api/v1/certificates', certificateRoutes);
app.use('/api/v1/my-codes', savedCodesRoutes);
app.use('/api/v1/contact', contactRoutes);
app.use('/api/v1/project-requests', publicProjectRequestRouter);
app.use('/api/v1/admin/project-requests', adminProjectRequestRouter);
app.use('/api/v1/admin/crm', adminCrmRouter);
app.use('/api/v1/proposals', publicProposalRouter);
app.use('/api/v1/files', failOpen(uploadLimiter), uploadRoutes);
app.use('/api/v1/dev-posts', devPostRoutes);
app.use('/api/v1/tech-trends', techTrendsPublicRoutes);
app.use('/api/v1/admin/tech-trends', techTrendsAdminRoutes);
app.use('/api/v1/analytics', analyticsPublicRoutes);
app.use('/api/v1/admin/analytics', analyticsAdminRoutes);
app.use('/api/v1/voice', voiceHubPublicRoutes);
app.use('/api/v1/admin/voice', voiceHubAdminRoutes);
app.use('/api/v1/games', gamesPublicRoutes);
app.use('/api/v1/admin/games', gamesAdminRoutes);
app.use('/api/v1/admin/game-categories', gameCategoriesAdminRoutes);
app.use('/api/v1/admin/content', contentRoutes);
app.use('/api/v1/system', systemRoutes);
app.use('/api/v1/social', socialRoutes);
app.use('/api/v1/social/notifications', notificationRoutes);
// Stories / Tin (Phase 6)
const storyRoutes = (await import(path.join(__dirname, 'routes', 'story.routes.js'))).default;
app.use('/api/v1/stories', storyRoutes);
const deviceRoutes = (await import(path.join(__dirname, 'routes', 'devices.routes.js'))).default;
app.use('/api/v1/devices', deviceRoutes);
// ─── Saved Collections alias (2026-06-20) ─────────────────────────
// The Saved Collections endpoints are exposed under /api/v1/feed
// per spec, but live in social.routes.ts (next to the existing
// /social/saves/* routes that share the same service layer). We
// mount the same router under a second prefix instead of duplicating
// the route definitions. Endpoints exposed here:
//
//   GET  /api/v1/feed/collections
//   POST /api/v1/feed/collections
//   POST /api/v1/feed/save-post
//
// The legacy /api/v1/social/posts/:id/save + /api/v1/social/saves/*
// routes mounted above remain untouched so existing clients keep
// working.
app.use('/api/v1/feed', socialRoutes);
app.use('/api/v1/repos', githubRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
// Trần tệp của CT Work cho frontend (công khai — form công khai cũng cần; không có gì bí mật).
app.get('/api/v1/work/limits', (_req, res) => { res.setHeader('Cache-Control', 'public, max-age=300'); res.json({ success: true, data: workPublicLimits() }); });
app.use('/api/v1/work', workRoutes);
// Hub — personal bookmark manager. Authenticated router for
// folders/links/scrape; public router for /public/:slug lookups
// (mounted on the same prefix but with no auth middleware).
app.use('/api/v1/hub', hubRoutes);
app.use('/api/v1/hub', hubPublicRouter);
// Notes — personal study notebooks (per-user, authenticated).
app.use('/api/v1/notes', notesRoutes);
app.use('/api/v1/vo', voRoutes);
app.use('/api/v1/vo-xem', voXemRoutes);
// Notes Share — share subjects with other users
app.use('/api/v1/notes-shares', notesShareRoutes);
app.use('/api/v1/notes-databases', notesDatabaseRoutes);
app.use('/api/v1/notes-synced-blocks', noteSyncedBlockRoutes);
app.use('/api/v1/cyber', cyberRoutes);
app.use('/api/v1/quota', quotaRoutes);
// EXP_Hub — Code Snippet Library
app.use('/api/v1/snippets', snippetRoutes);
// Code Lab — coding-practice + learning-roadmap module
app.use('/api/v1/code-lab', codeLabRoutes);
// RoadMap — Role/Skill learning paths
app.use('/api/v1/roadmaps', roadmapRoutes);
app.use('/api/v1/video-categories', videoCategoryRoutes);
app.use('/api/v1/announcements', announcementRoutes);
// My Language — public reads + authed SRS at /my-language, admin CRUD at /admin/my-language
app.use('/api/v1/my-language', myLanguagePublicRoutes);
app.use('/api/v1/admin/my-language', myLanguageAdminRoutes);
// Interview Simulator — user flow + admin question bank / taxonomy
app.use('/api/v1/interview', interviewRoutes);
app.use('/api/v1/admin/interview', interviewAdminRoutes);
app.use('/api/v1/pro', proRoutes);
app.use('/api/v1/admin/pro', proAdminRoutes);
app.use('/api/v1/wallet', walletRoutes);
app.use('/api/v1/admin/wallet', walletAdminRoutes);
app.use('/api/v1/admin/commerce', commerceAdminRoutes);
// Đứng TRƯỚC '/api/v1/internal': router đó chặn mọi đường con bằng 404 khi khoá sai.
app.use('/api/v1/internal/long-tieng', longTiengModule.noiBoRouter);
app.use('/api/v1/long-tieng', longTiengModule.default);
app.use('/api/v1/internal', internalRoutes);
app.use('/api/v1/llm-keys', llmKeyRoutes);
app.use('/api/v1/admin/llm-keys', llmKeyAdminRoutes);
app.use('/api/v1/admin/fable', fableAdminRoutes);
app.use('/api/v1/admin/du-phong', duPhongAdminRoutes);
app.use('/api/v1/admin/cong-anthropic', congAnthropicAdminRoutes);
app.use('/api/v1/admin/feed-hoc', feedHocAdminRoutes);
app.use('/api/v1/admin/quyen-khoa-hoc', quyenKhoaHocAdminRoutes);
app.use('/api/v1/giao-dien', giaoDienRoutes);
app.use('/api/v1/admin/thong-bao', adminThongBaoRoutes);
// Public CV router FIRST — the main cv router applies `authenticate` to
// everything under it, so the two opt-in public paths must be matched before
// it. Off by default; see services/cv/publicCv.service.ts.
app.use('/api/v1/cv', cvPublicRoutes);
app.use('/api/v1/cv', cvRoutes);
app.use('/api/v1/admin/cv', cvAdminRoutes);
app.use('/api/v1/about', aboutRoutes);
app.use('/api/v1/landing', landingRoutes);
app.use('/api/v1/admin/landing', landingAdminRoutes);
app.use('/api/v1/finance', financeRoutes);
app.use('/api/v1/ielts', ieltsRoutes);
app.use('/api/v1/ctlanguage/dich', ctLanguageDichRoutes);
app.use('/api/v1/ctlanguage/kham-pha', ctLanguageKhamPhaRoutes);
app.use('/api/v1/ctlanguage/bai-ai', ctLanguageBaiAiRoutes);
app.use('/api/v1/ctlanguage/thi', ctLanguageThiRoutes);
app.use('/api/v1/ctlanguage/ngu-phap', ctLanguageNguPhapRoutes);
app.use('/api/v1/ctlanguage/hoi-gau', ctLanguageHoiGauRoutes);
app.use('/api/v1/ctlanguage/doc', ctLanguageDocRoutes);
app.use('/api/v1/ctlanguage/so-tu', ctLanguageSoTuRoutes);
app.use('/api/v1/ctlanguage/so-chuyen-nganh', ctLanguageSoChuyenNganhRoutes);
app.use('/api/v1/ctlanguage/podcast', ctLanguagePodcastRoutes);
app.use('/api/v1/ctlanguage/tu-vung', ctLanguageHocTuVungRoutes);
app.use('/api/v1/ctlanguage/phat-am', ctLanguagePhatAmRoutes);
app.use('/api/v1/ctlanguage/tro-choi', ctLanguageTroChoiRoutes);
app.use('/api/v1/ctlanguage/vong-quay', ctLanguageVongQuayRoutes);
app.use('/api/v1/ctlanguage/nhan-xet-tuan', ctLanguageNhanXetTuanRoutes);
app.use('/api/v1/ctlanguage/han-viet', ctLanguageHanVietRoutes);
// ✍️ Luyện viết chữ Hán tiếng Trung theo nét (29/11/2026) — công khai, PHẢI trước router chung.
app.use('/api/v1/ctlanguage/zh-net', ctLanguageZhNetRoutes);
// PHẢI đứng TRƯỚC router chung: router chung có `router.use(authenticate)` chặn mọi đường không khớp của khách.
app.use('/api/v1/ctlanguage/tu-dien-sau', ctLanguageTuDienSauRoutes);
app.use('/api/v1/ctlanguage', ctLanguageRoutes);
// Thư viện sách — tiến độ đọc (05/10/2026). Nội dung sách là tệp tĩnh của web.
app.use('/api/v1/books', booksRoutes);
app.use('/api/v1/doi-khang', doiKhangRoutes);
app.use('/api/v1/flying-pencil', flyingPencilRoutes);
app.use('/api/v1/sach-rieng', sachRiengRoutes);
app.use('/api/v1/video-hoc', videoRoutes);
app.use('/api/v1/xuong-3d', xuong3dRoutes);
app.use('/api/v1/kham-pha', khamPhaRoutes);
app.use('/api/v1/maker-lab', makerLabRoutes);
app.use('/api/v1/admin/maker-lab', makerLabAdminRoutes);
app.use('/api/v1/messages', messagesRoutes);
app.use('/api/v1/gifs', gifsRoutes);
app.use('/api/v1/fb', fbBotRoutes);
// Giọng ElevenLabs cho web + thống kê admin (15/11/2026) — services/giong/elevenlabs.ts
app.use('/api/v1/giong', giongRoutes);
app.use('/api/v1/toc-do-mang', tocDoMangRoutes);
app.use('/api/v1/tu-dien-lenh', tuDienLenhRoutes);
// Voice CuongMini. KHÔNG phải '/api/v1/voice' — chỗ đó là Voice Hub.
app.use('/api/v1/voice-mini', voiceMiniRoutes);
app.use('/api/v1/doc-tools', docToolsRoutes);
app.use('/api/v1/simulation', simulationRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/admin', adminMessagesRoutes);
// Admin moderation queue for thread reports (block/report system).
const { default: adminReportsRoutes } = (await import(path.join(__dirname, 'routes', 'admin.reports.routes.js')));
app.use('/api/v1/admin/reports', adminReportsRoutes);
// Góp ý & báo lỗi (08/11/2026): trang /gop-y + hộp đánh giá 5 sao tự hiện; admin ở /admin/gop-y.
const { gopYRouter, adminGopYRouter } = (await import(path.join(__dirname, 'routes', 'gopY.routes.js')));
app.use('/api/v1/gop-y', gopYRouter);
app.use('/api/v1/admin/gop-y', adminGopYRouter);
// Kiểm duyệt từ hàng chờ báo cáo: gỡ nội dung / khoá người viết (App Store 1.2).
const { default: adminModerationRoutes } = (await import(path.join(__dirname, 'routes', 'admin.moderation.routes.js')));
app.use('/api/v1/admin/moderation', adminModerationRoutes);
// Admin review queue for account erasure requests. Mounted BEFORE the
// catch-all admin routers would matter only if they shadowed this path;
// they don't, but keeping it next to the other admin sub-router mounts
// keeps the ordering obvious.
const { default: adminDeletionRequestsRoutes } = (await import(path.join(__dirname, 'routes', 'admin.deletionRequests.routes.js')));
app.use('/api/v1/admin/deletion-requests', adminDeletionRequestsRoutes);

app.use('/api/v1/mobile', mobileRoutes);

// ─── 9b. Socket.IO (Direct Messaging) ─────────────────
// Mount on the shared HTTP server so the existing trust-proxy /
// cookie / CORS configuration applies. Idempotent — safe to call
// from a hot-reload wrapper.
const sio = initSocketServer(server);

// ─── 9c. Notes CRDT collaboration gateway ─────────────
// Dedicated Hocuspocus/Yjs protocol on /notes-collaboration. It shares the
// HTTP server but not Socket.IO's wire protocol.
initNotesCollaborationGateway(server);
// CTW K-3b: cùng khuôn, đường con /notes-collaboration/work-docs (nằm dưới location nginx sẵn có).
await initWorkDocsCollaborationGateway(server);

// ─── 9d. Maker Lab device gateway (raw WebSocket) ─────
// Shares the same HTTP server but claims only /device-ws. Must be
// initialised AFTER socket.io so both 'upgrade' listeners coexist —
// each ignores paths it doesn't own (see device.gateway.ts).
initDeviceGateway(server);

// ─── 10. Health Check ───────────────────────────────────────
// Render.com và Docker healthcheck gọi endpoint này
app.get('/health', async (_req: Request, res: Response) => {
  try {
    // Kiểm tra database connection
    await prisma.$queryRaw`SELECT 1`;
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      database: 'connected',
      environment: config.nodeEnv,
    });
  } catch {
    res.status(503).json({
      status: 'error',
      timestamp: new Date().toISOString(),
      database: 'disconnected',
      environment: config.nodeEnv,
    });
  }
});

// Render liveness probe (chỉ kiểm tra process còn chạy)
app.get('/health/live', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

// Render readiness probe (kiểm tra DB + cache)
app.get('/health/ready', async (_req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ready', database: 'ok' });
  } catch {
    res.status(503).json({ status: 'not ready', database: 'error' });
  }
});

// ─── 11. 404 Handler ───────────────────────────────────────
app.use(notFoundHandler);

// ─── 11b. Sentry Express Error Handler ─────────────────────
// Auto-captures thrown errors with the full request context.
// Must come AFTER all routes + 404, BEFORE the global error handler.
setupSentryErrorHandler(app);

// ─── 12. Global Error Handler ───────────────────────────────
app.use(errorHandler);

// ─── 13. Graceful Shutdown ─────────────────────────────────
// Xử lý khi container restart hoặc SIGTERM/SIGINT
function setupGracefulShutdown(): void {
 let dangTat = false;
 const shutdown = async (signal: string): Promise<void> => {
 if (dangTat) return;
 dangTat = true;
 logger.info('shutdown signal received', { signal });

 // Dọn dẹp + thoát — dùng chung cho đường êm và đường ép (13/11/2026: trước đây đường ép
 // thoát thẳng, không đóng Prisma, không đẩy Sentry).
 let daDon = false;
 const donVaThoat = async (code: number): Promise<void> => {
 if (daDon) return;
 daDon = true;
 try {
 await prisma.$disconnect();
 logger.info('Database connections closed');
 } catch (err) {
 logger.error('Error during shutdown', { error: err instanceof Error ? err.message : String(err) });
 }
 // Flush pending Sentry events before exit (2s).
 await flushSentry(2000);
 logger.info(code === 0 ? 'Graceful shutdown complete' : 'Forced shutdown complete');
 process.exit(code);
 };

 // Ngừng nhận request mới
 server.close(() => {
 logger.info('HTTP server closed');
 void donVaThoat(0);
 });

 // Đóng mọi kết nối Socket.IO (13/11/2026). WebSocket đã nâng cấp KHÔNG tự kết thúc nên server.close()
 // chờ mãi ⇒ mỗi lần deploy container bị SIGKILL ở giây 10 (đo ở khoá Socket.IO 5.4). engine.close()
 // cắt tầng vận chuyển ⇒ client thấy "transport close" và TỰ NỐI LẠI vào container mới (khác
 // disconnectSockets(true) ⇒ "io server disconnect" ⇒ client KHÔNG tự nối lại).
 try { sio?.engine?.close(); } catch { /* bỏ qua */ }
 // Hai kênh đồng soạn thảo (Hocuspocus: ghi chú + Docs CT Work) cũng giữ WebSocket dài ⇒ đóng luôn; client tự nối lại,
 // tài liệu đang dở được lưu ngay khi kết nối cuối rời (14/11/2026, khoá Socket.IO 8.4).
 try { dongKetNoiCongTacGhiChu(); } catch { /* bỏ qua */ }
 try { dongKetNoiCongTacDocs(); } catch { /* bỏ qua */ }

 // Còn kết nối dài khác (cộng tác ghi chú…) ⇒ ép sau 8s, vẫn dọn dẹp — trước hạn SIGKILL 10s của Docker.
 setTimeout(() => {
 logger.error('Could not close connections in time, forcefully shutting down');
 void donVaThoat(1);
 }, 8_000).unref();
 };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

 // Xử lý uncaught exception
 process.on('uncaughtException', (err: Error) => {
 logger.error('UNCAUGHT EXCEPTION! Shutting down...', { error: err.message, stack: err.stack });
 captureException(err, { type: 'uncaughtException' });
 shutdown('UNCAUGHT_EXCEPTION');
 });

 // Xử lý unhandled promise rejection.
 // RESILIENCE: do NOT shut down on an unhandled rejection. Express keeps
 // serving fine after a single floating promise (e.g. a fire-and-forget
 // notification that failed); killing the whole process would drop every
 // in-flight request + websocket for one stray promise. We log it loudly
 // and report to Sentry so it still gets fixed. Only a true
 // `uncaughtException` (above) is treated as unrecoverable → shutdown.
 process.on('unhandledRejection', (reason: unknown) => {
 logger.error('UNHANDLED REJECTION (kept process alive)', { reason: reason instanceof Error ? reason.message : String(reason), stack: reason instanceof Error ? reason.stack : undefined });
    // Sentry expects an Error. Wrap non-Error values so the stack
    // trace is captured.
    const err =
      reason instanceof Error
        ? reason
        : new Error(
            typeof reason === 'string' ? reason : 'Unhandled rejection',
          );
    captureException(err, { type: 'unhandledRejection' });
  });
}

// ─── 14. Server Startup ─────────────────────────────────────
async function startServer(): Promise<void> {
  try {
    // Kết nối database (logs its own 'Database connected' with elapsedMs)
    await connectDatabase();

    // Verify Prisma connection pool with a real round-trip
    await prisma.$queryRaw`SELECT 1`;
    logger.info('Database pool OK', { env: config.nodeEnv });

    // ─── Auto-sync Prisma schema + add embedding column ────────
    // This ensures new tables (e.g. document_chunks) are created on startup
    // without requiring manual prisma db push after each deployment.
    // Also adds the `embedding JSONB` column for semantic search storage.
    // (We use JSONB instead of pgvector's vector type because the
    // current Postgres image doesn't bundle pgvector — see schema comment.)
    try {
      await prisma.$executeRawUnsafe(`
        DO $$
        BEGIN
          IF NOT EXISTS (
            SELECT FROM pg_tables WHERE schemaname = 'public'
            AND tablename = 'document_chunks'
          ) THEN
            CREATE TABLE IF NOT EXISTS document_chunks (
              id SERIAL PRIMARY KEY,
              content TEXT NOT NULL,
              metadata JSONB DEFAULT '{}',
              chunk_index INTEGER NOT NULL,
              document_id VARCHAR(100) NOT NULL,
              document_type VARCHAR(50) NOT NULL,
              created_at TIMESTAMPTZ DEFAULT NOW()
            );
            CREATE INDEX IF NOT EXISTS idx_document_chunks_type
              ON document_chunks(document_type);
            CREATE INDEX IF NOT EXISTS idx_document_chunks_doc_id
              ON document_chunks(document_id);
          END IF;
        END
        $$;
      `);

      // Add embedding column (JSONB array of 768 numbers) for semantic search.
      // Idempotent: ADD COLUMN IF NOT EXISTS skips on re-run.
      await prisma.$executeRawUnsafe(`
        ALTER TABLE document_chunks
          ADD COLUMN IF NOT EXISTS embedding JSONB;
      `);

      // GIN index helps when we filter "WHERE embedding IS NOT NULL".
      await prisma.$executeRawUnsafe(`
        CREATE INDEX IF NOT EXISTS idx_document_chunks_embedding_present
          ON document_chunks ((embedding IS NOT NULL))
          WHERE embedding IS NOT NULL;
      `);

      logger.info('document_chunks table + embedding column OK (auto-synced)');

      // ─── Hashtag search optimization (Social Feed) ─────────────
      // Enable pg_trgm for trigram-based ILIKE searches on post
      // content so hashtag filtering (GET /social/posts?hashtag=X)
      // and trending aggregation (GET /social/trending) stay fast
      // as the social_posts table grows past 100k rows.
      // Both CREATE EXTENSION and CREATE INDEX are idempotent.
      try {
        await prisma.$executeRawUnsafe('CREATE EXTENSION IF NOT EXISTS pg_trgm;');
        await prisma.$executeRawUnsafe(`
          CREATE INDEX IF NOT EXISTS idx_social_posts_content_trgm
            ON social_posts USING GIN (content gin_trgm_ops);
        `);
 logger.info('social_posts GIN trigram index OK');
 } catch (trgmErr) {
 // pg_trgm may not be available in all Postgres distributions.
 // The hashtag filter falls back to a sequential scan which is
 // correct but slower; this is non-fatal.
 logger.warn('pg_trgm index skipped (extension unavailable)', { error: trgmErr instanceof Error ? trgmErr.message : String(trgmErr) });
 }
 } catch (syncErr) {
 // If raw SQL fails, the try-catch guards in AIService handle missing tables.
 logger.warn('Schema auto-sync skipped', { error: syncErr instanceof Error ? syncErr.message : String(syncErr) });
 }

    // Setup graceful shutdown handlers
    setupGracefulShutdown();

    // Công tắc cổng rambo (18/10/2026, mặc định TẮT) — đọc từ app_settings vào bộ nhớ.
    try {
      const { napCongTacRambo } = await import(path.join(__dirname, 'services', 'llm', 'congTacRambo.js'));
      napCongTacRambo();
    } catch (ramboErr) {
      logger.warn('Không nạp được công tắc rambo (giữ TẮT)', { error: ramboErr instanceof Error ? ramboErr.message : String(ramboErr) });
    }

    // Công tắc tổng "chặn tất cả (trừ admin + CT Work)" — bảo trì CuongMini (03/11/2026, mặc định TẮT).
    try {
      const { napCuongMiniBaoTri } = await import(path.join(__dirname, 'services', 'agent', 'cuongMiniBaoTri.js'));
      napCuongMiniBaoTri();
    } catch (baoTriErr) {
      logger.warn('Không nạp được công tắc bảo trì CuongMini (giữ TẮT)', { error: baoTriErr instanceof Error ? baoTriErr.message : String(baoTriErr) });
    }

    // Start cron jobs (Mục #6: auto-train + cleanup)
    // CRON_DISABLED=1: chạy thêm một backend phụ (worktree, cổng khác) để thử
    // mà không nhân đôi việc định kỳ của backend chính đang chạy cùng DB.
    // 02/12/2026: ngoài production cron MẶC ĐỊNH TẮT — `npm run dev` ở máy local từng tự nộp 962 URL cho IndexNow
    // (và mọi việc định kỳ đối ngoại khác) bằng khoá thật trong .env. Muốn chạy cron ở local: CRON_DEV=1.
    if (process.env.CRON_DISABLED === '1' || (process.env.NODE_ENV !== 'production' && process.env.CRON_DEV !== '1')) {
      logger.warn('Cron jobs disabled (CRON_DISABLED=1 hoặc ngoài production không có CRON_DEV=1)');
    } else try {
      const { startCronJobs } = await import(path.join(__dirname, 'services', 'cron.service.js'));
      startCronJobs();
    } catch (cronErr) {
 logger.warn('Cron jobs failed to start', { error: cronErr instanceof Error ? cronErr.message : String(cronErr) });
 }

 // Start HTTP server
 server.listen(config.port, () => {
 logger.info('CuongHoangDev API running', {
 port: config.port,
 env: config.nodeEnv,
 frontendUrl: config.frontendUrl,
 uploadDir: config.uploadDir,
 database: process.env.DATABASE_URL?.split('@')[1] || 'not configured',
 });
 });
 } catch (error) {
    logger.error('Failed to start server', { error: error instanceof Error ? error.message : String(error) });
    captureException(error, { type: 'startup' });
    process.exit(1);
  }
}

startServer();

export { app, server };
