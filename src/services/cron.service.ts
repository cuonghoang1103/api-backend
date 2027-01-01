/**
 * ============================================================
 * Cron Service — Scheduled background tasks
 *
 * Jobs:
 * - Nightly cleanup (03:00 Vietnam / 20:00 UTC previous day):
 *     Delete chunks of soft-deleted documents older than 90 days
 *
 * - Weekly re-embed check (Sunday 02:00 VN / 19:00 UTC Sat):
 *     Verify all chunks have embeddings; backfill missing ones
 *
 * - Hourly health check (every 60 min):
 *     Verify Redis + Postgres reachable; log if not
 *
 * Uses node-cron. Lightweight, in-process.
 * ============================================================
 */

import cron from 'node-cron';
import { CO_VAI_QUAN_TRI } from '../utils/vaiTroQuanTri.js';
import { enqueueJob, recoverPendingJobs } from './embedQueue.service.js';
import { pingQuotaRedis } from './quota.service.js';
import { prisma } from '../config/database.js';
import { logger } from '../utils/logger.js';
import { completedExpiryCutoff, COMPLETED_TASK_RETENTION_DAYS } from '../utils/dashboard.js';
import { deleteByKey, keyBelongsToUser } from '../storage/uploadService.js';
import { sendDueReminders } from './myLanguage.reminder.service.js';
import { submitSitemapToIndexNow } from './indexnow.service.js';
import { purgeExpiredProjectRequests } from './projectRequest.service.js';

let _started = false;

/**
 * Start all cron jobs. Idempotent — safe to call multiple times.
 */
export function startCronJobs(): void {
  if (_started) {
    logger.info('cron already started, skipping');
    return;
  }
  _started = true;

  // ─── Nhận xét học tập tuần (tiếng Anh, 24/11/2026) — Chủ nhật 20:30 giờ VN (13:30 UTC). MẶC ĐỊNH TẮT: chỉ chạy khi
  // NHAN_XET_TUAN_CRON=1, và lời gọi model là việc NỀN (cần LLM_BACKGROUND_ENABLED=true). Xem nhanXetTuan.service.ts.
  cron.schedule('30 13 * * 0', async () => {
    try {
      const nx = await import('./ielts/nhanXetTuan.service.js');
      if (nx.cronBat()) await nx.chayCronTuan();
    } catch (err) {
      logger.warn('[nhan-xet-tuan] job Chủ nhật lỗi', { error: (err as Error).message });
    }
  }, { timezone: 'UTC' });

  // ─── CT Lồng Tiếng (18/11/2026) — MỖI GIỜ: xếp lại việc mất nhịp tim + dọn tệp R2 quá 7 ngày ───
  // Không giữ bản sao video người khác lâu (docs/long-tieng-hop-dong.md). Trạm cũng tự xếp lại lúc /nhan,
  // nhịp này lo trường hợp trạm tắt hẳn (không ai gọi /nhan) — việc treo `lam` hiện lại là `cho` trên trang.
  cron.schedule('43 * * * *', async () => {
    try {
      const lt = await import('./longTieng.service.js');
      const xep = await lt.xepLaiViecMatNhip();
      const r = await lt.donDep();
      if (xep || r.xoaViec || r.xoaTep) logger.info('cron lồng tiếng', { xepLai: xep, ...r });
    } catch (err) {
      logger.error('cron lồng tiếng lỗi', { error: (err as Error).message });
    }
  }, { timezone: 'UTC' });

  // ─── Tự xoá tài khoản quá 72 giờ — MỖI GIỜ (App Store 5.1.1(v)) ───
  cron.schedule('17 * * * *', async () => {
    try {
      const { tuXoaQuaHan } = await import('./accountDeletion.service.js');
      const n = await tuXoaQuaHan();
      if (n) logger.info('cron đã tự xoá tài khoản quá hạn', { soTaiKhoan: n });
    } catch (err) {
      logger.error('cron tự xoá tài khoản lỗi', { error: (err as Error).message });
    }
  }, { timezone: 'UTC' });

  // ─── Nhắc việc cho robot — MỖI PHÚT ───
  //
  // Nhịp một phút vì đây là báo thức: chậm 5 phút thì nó không còn là
  // báo thức nữa. Mỗi nhịp là một truy vấn có chỉ mục trên `maker_plans`
  // (`active = true`), thường trả về vài dòng — rẻ hơn nhiều so với
  // đống job hằng giờ ngay dưới.
  //
  // Đặt `timezone: 'UTC'` cho khớp mọi job khác, và điều đó KHÔNG sao:
  // lịch chạy mỗi phút nên múi giờ của cron không ảnh hưởng gì. Toàn bộ
  // phần giờ địa phương do `gioDiaPhuong()` trong `keHoach.ts` lo, theo
  // đúng `tz` của TỪNG kế hoạch.
  cron.schedule('* * * * *', async () => {
    try {
      const { nhipNhacViec } = await import('./makerlab/nhacViec.js');
      const n = await nhipNhacViec();
      if (n) logger.info('cron đã nhắc việc cho robot', { soLoiNhac: n });
    } catch (err) {
      // Nuốt lỗi tại đây: một nhịp hỏng không được phép làm cron tự gỡ
      // lịch, nếu không thì một lỗi thoáng qua làm câm báo thức vĩnh
      // viễn cho tới lần restart sau.
      logger.error('cron nhắc việc lỗi', { error: (err as Error).message });
    }
  }, { timezone: 'UTC' });

  // ─── Tác vụ đã lên lịch của AI Chat — MỖI PHÚT (10/11/2026) ───
  // Truy vấn có chỉ mục (bat, lan_toi); thường không có gì đến hạn. Chạy tuần tự, tối đa 5/nhịp, và tự bỏ nhịp
  // nếu nhịp trước chưa xong (chatTacVu.ts › nhipTacVu) ⇒ model chậm không làm các nhịp chồng lên nhau.
  cron.schedule('* * * * *', async () => {
    try {
      const { nhipTacVu } = await import('./chatTacVu.js');
      const n = await nhipTacVu();
      if (n) logger.info('cron đã chạy tác vụ chat', { soTacVu: n });
    } catch (err) {
      logger.error('cron tác vụ chat lỗi', { error: (err as Error).message });
    }
  }, { timezone: 'UTC' });

  // ─── Nightly cleanup @ 03:00 Vietnam (20:00 UTC) ───
  cron.schedule('0 20 * * *', async () => {
 logger.info('cron running nightly cleanup job');
 try {
 const job = enqueueJob('cleanup_garbage', {});
 logger.info('cron cleanup enqueued', { jobId: job.id });
 } catch (err) {
 logger.error('cron cleanup enqueue failed', { error: (err as Error).message });
 }
  }, { timezone: 'UTC' });

  // ─── Notes trash retention @ 03:30 Vietnam (20:30 UTC) ─────
  // Soft-deleted notes are recoverable for 30 full days. The delete
  // cascades to attachments, links, vocab and immutable versions.
  cron.schedule('30 20 * * *', async () => {
    try {
      const { purgeExpiredDeletedNotes } = await import('./notes.service.js');
      const { notes, filesDeleted } = await purgeExpiredDeletedNotes(30);
      if (notes > 0) {
        logger.info('cron notes trash retention', { notes, filesDeleted, retentionDays: 30 });
      }
    } catch (err) {
      logger.error('cron notes trash retention failed', { error: (err as Error).message });
    }
  }, { timezone: 'UTC' });

  // ─── Weekly re-embed check @ Sunday 02:00 Vietnam (19:00 UTC Sat) ───
  cron.schedule('0 19 * * 6', async () => {
 logger.info('cron running weekly re-embed check');
 try {
 const job = enqueueJob('reembed_all', {});
 logger.info('cron re-embed enqueued', { jobId: job.id });
 } catch (err) {
 logger.error('cron re-embed enqueue failed', { error: (err as Error).message });
 }
  }, { timezone: 'UTC' });

  // ─── Hourly health check ───
  // CT Work: email nhắc việc 08:00 giờ VN (01:00 UTC). Tự tắt nếu
  // WORK_REMINDER_EMAILS khác 'true' — mặc định KHÔNG gửi gì.
  // Phiếu yêu cầu dự án quá 12 tháng không đi tới hợp đồng ⇒ xoá (NĐ13 — thông báo /about/nhan-du-an). 20:40 UTC = 03:40 VN.
  cron.schedule('40 20 * * *', async () => {
    try {
      const n = await purgeExpiredProjectRequests();
      if (n) logger.info('cron: xoá phiếu yêu cầu dự án quá hạn lưu', { count: n });
    } catch (err) {
      logger.error('cron purge project requests failed', { error: (err as Error).message });
    }
  });

  // CRM nhẹ (đợt S5b): việc (TASK) tới hạn ⇒ báo admin đúng một lần mỗi hạn — mỗi 15 phút. Không LLM.
  cron.schedule('*/15 * * * *', async () => {
    try {
      const { notifyDueTasks } = await import('./crm/crm.service.js');
      const n = await notifyDueTasks();
      if (n) logger.info('cron: báo việc CRM tới hạn', { count: n });
    } catch (err) {
      logger.error('cron crm due tasks failed', { error: (err as Error).message });
    }
  });
  // CT Work đợt 9b: bài tập lớp — đăng bài đã tới giờ lên lịch + nhắc hạn 24h cho người chưa nộp. Mỗi bài đúng MỘT
  // lần cho mỗi việc (giành cờ announced_at / reminded_at bằng updateMany có điều kiện). Không LLM.
  cron.schedule('*/5 * * * *', async () => {
    try {
      const { runScheduledAnnouncements, runDueReminders } = await import('./work/classwork.service.js');
      const posted = await runScheduledAnnouncements();
      const reminded = await runDueReminders();
      if (posted || reminded) logger.info('[work] classwork cron', { posted, reminded });
    } catch (err) {
      logger.warn('[work] classwork cron failed', { error: (err as Error).message });
    }
  });
  // CRM: tóm tắt deal "stale" (> 14 ngày không hoạt động) — 08:30 giờ VN (01:30 UTC), tối đa một tin/ngày.
  cron.schedule('30 1 * * *', async () => {
    try {
      const { notifyStaleDeals } = await import('./crm/crm.service.js');
      await notifyStaleDeals();
    } catch (err) {
      logger.error('cron crm stale digest failed', { error: (err as Error).message });
    }
  });

  // ─── Bảng xếp hạng nhạc — 06:05 giờ VN (23:05 UTC) ───
  // Apple RSS + YouTube chart (1 đơn vị), rồi ghép video cho tối đa 20 bài MỚI
  // vào bảng (100 đơn vị/bài). Không dùng AI. Xem music-charts.service.ts.
  cron.schedule('5 23 * * *', async () => {
    try {
      const { capNhatBangXepHang } = await import('./music-charts.service.js');
      await capNhatBangXepHang();
    } catch (err) {
      logger.warn('[music-charts] cron cập nhật lỗi', { error: (err as Error).message });
    }
  }, { timezone: 'UTC' });

  cron.schedule('0 1 * * *', async () => {
    try {
      const { sendMorningReminders } = await import('./work/myWork.service.js');
      const n = await sendMorningReminders();
      if (n) logger.info('[work] reminder emails sent', { users: n });
    } catch (err) {
      logger.warn('[work] reminder emails failed', { error: (err as Error).message });
    }
  });

  // CTW đợt 5 (C12): việc định kỳ — HẰNG GIỜ (phút 20) để tôn trọng giờ + múi giờ của từng dự án; khoá dedup_key
  // trong work_recurring_runs chặn tạo trùng kể cả khi hai tiến trình cùng chạy.
  cron.schedule('20 * * * *', async () => {
    try {
      const { runRecurringRules } = await import('./work/recurring.service.js');
      const n = await runRecurringRules();
      if (n) logger.info('[work] recurring issues created', { issues: n });
    } catch (err) {
      logger.warn('[work] recurring issues failed', { error: (err as Error).message });
    }
  });

  // CTW đợt 8c: họp định kỳ — nới các buổi sinh sẵn (HẰNG GIỜ, phút 25; UNIQUE (series_id, occurrence_date) chặn trùng) và
  // đóng cycle CI gộp đã im lặng quá autoCloseMinutes (5 phút một lần).
  cron.schedule('25 * * * *', async () => {
    try {
      const { extendAllSeries } = await import('./work/meetingSeries.service.js');
      const n = await extendAllSeries();
      if (n) logger.info('[work] recurring meetings generated', { meetings: n });
    } catch (err) {
      logger.warn('[work] recurring meetings failed', { error: (err as Error).message });
    }
  });
  cron.schedule('*/5 * * * *', async () => {
    try {
      const { closeIdleCycles } = await import('./work/testAutomation.service.js');
      const n = await closeIdleCycles();
      if (n) logger.info('[work] idle CI test cycles closed', { cycles: n });
    } catch (err) {
      logger.warn('[work] closing idle CI cycles failed', { error: (err as Error).message });
    }
  });

  // CT Work: luật tự động chạy theo lịch + thư gộp email, 08:00 giờ VN.
  // Thư gộp tự tắt khi WORK_EMAIL_NOTIFICATIONS=false.
  cron.schedule('10 1 * * *', async () => {
    try {
      const { runScheduledRules } = await import('./work/automation.service.js');
      const runs = await runScheduledRules();
      if (runs) logger.info('[work] scheduled automation', { runs });
    } catch (err) {
      logger.warn('[work] scheduled automation failed', { error: (err as Error).message });
    }
    try {
      const { runDailyBriefs } = await import('./work/ai.service.js');
      const n = await runDailyBriefs();
      if (n) logger.info('[work] daily AI briefs', { projects: n });
    } catch (err) {
      logger.warn('[work] daily AI briefs failed', { error: (err as Error).message });
    }
    // CTW đợt 7c (C25): nhắc giấy phép/tài sản sắp hết hạn — mỗi hạn đúng một lần (không LLM).
    try {
      const { runAssetReminders } = await import('./work/assets.service.js');
      const n = await runAssetReminders();
      if (n) logger.info('[work] asset expiry reminders', { sent: n });
    } catch (err) {
      logger.warn('[work] asset expiry reminders failed', { error: (err as Error).message });
    }
    // CT Work đợt S3b: nhắc người phụ trách dòng RAID tới hạn xem lại (không dùng LLM).
    try {
      const { runRaidReviewReminders } = await import('./work/raid.service.js');
      const n = await runRaidReviewReminders();
      if (n) logger.info('[work] RAID review reminders', { sent: n });
    } catch (err) {
      logger.warn('[work] RAID review reminders failed', { error: (err as Error).message });
    }
    try {
      const { sendDigests } = await import('./work/notify.js');
      const n = await sendDigests();
      if (n) logger.info('[work] digest emails sent', { users: n });
    } catch (err) {
      logger.warn('[work] digest emails failed', { error: (err as Error).message });
    }
  }, { timezone: 'UTC' });

  // CT Work: số liệu burndown — ghi đè số của "hôm nay" (giờ VN) cho mọi sprint
  // đang chạy, mỗi giờ. Lỡ vài giờ cũng không mất điểm của ngày.
  cron.schedule('5 * * * *', async () => {
    try {
      const { snapshotActiveSprints } = await import('./work/sprints.service.js');
      const n = await snapshotActiveSprints();
      if (n) logger.info('[work] sprint snapshots', { sprints: n });
    } catch (err) {
      logger.warn('[work] sprint snapshot failed', { error: (err as Error).message });
    }
  });

  // CT Work đợt S5a: service desk — mỗi 5 phút tính lại đồng hồ SLA của yêu cầu đang mở và cảnh báo nội bộ
  // khi sang AT_RISK / BREACHED (mỗi mốc ĐÚNG MỘT LẦN). Thuần tính toán từ sự kiện SLA, KHÔNG gọi LLM.
  cron.schedule('*/5 * * * *', async () => {
    try {
      const { runSlaChecks } = await import('./work/serviceDesk.service.js');
      const r = await runSlaChecks();
      if (r.alerts) logger.info('[work] SLA alerts sent', r);
    } catch (err) {
      logger.warn('[work] SLA checks failed', { error: (err as Error).message });
    }
  });

  // CT Work đợt S4: báo cáo tuần cho khách theo lịch từng dự án (thứ + giờ + múi giờ; gửi bù trong ngày),
  // mỗi tuần ISO đúng một bản — dựng XÁC ĐỊNH từ dữ liệu đã chia sẻ, KHÔNG gọi LLM. Kèm dọn tệp xuất
  // trọn dự án đã hết hạn (72 giờ).
  cron.schedule('25 * * * *', async () => {
    try {
      const { runClientWeeklyReports } = await import('./work/clientReports.service.js');
      const n = await runClientWeeklyReports();
      if (n) logger.info('[work] client weekly reports sent', { projects: n });
    } catch (err) {
      logger.warn('[work] client weekly reports failed', { error: (err as Error).message });
    }
    try {
      const { purgeExpiredExports } = await import('./work/projectExport.service.js');
      const n = await purgeExpiredExports();
      if (n) logger.info('[work] expired project exports removed', { files: n });
    } catch (err) {
      logger.warn('[work] project export purge failed', { error: (err as Error).message });
    }
    // CTW đợt 8b: lịch tự gửi báo cáo của Builder (tuần / theo sprint) — mỗi kỳ đúng một lần (UNIQUE lịch + kỳ).
    try {
      const { runDueReportPlans } = await import('./work/reportSchedule.service.js');
      const n = await runDueReportPlans();
      if (n) logger.info('[work] scheduled builder reports sent', { plans: n });
    } catch (err) {
      logger.warn('[work] scheduled builder reports failed', { error: (err as Error).message });
    }
  });

  // CTW K-2: nhắc họp (mỗi phút — N phút trước giờ họp, chuông + #general) + xếp lại đoạn phiên âm kẹt/hết trần.
  cron.schedule('* * * * *', async () => {
    try {
      const { runMeetingReminders } = await import('./work/meetingRec.service.js');
      const n = await runMeetingReminders();
      if (n) logger.info('[work] meeting reminders sent', { people: n });
    } catch (err) {
      logger.warn('[work] meeting reminders failed', { error: (err as Error).message });
    }
  });
  // CTW đợt 9a: đăng thông báo lớp đã tới giờ hẹn (mỗi phút) — mỗi bài được CHIẾM một lần ⇒ chuông/email đúng một lần.
  cron.schedule('* * * * *', async () => {
    try {
      const { publishDue } = await import('./work/classStream.service.js');
      const n = await publishDue();
      if (n) logger.info('[work] scheduled class posts published', { posts: n });
    } catch (err) {
      logger.warn('[work] scheduled class posts failed', { error: (err as Error).message });
    }
  });
  cron.schedule('*/5 * * * *', async () => {
    try {
      const { requeueStuckChunks } = await import('./work/meetingRec.service.js');
      const n = await requeueStuckChunks();
      if (n) logger.info('[work] meeting transcription requeued', { chunks: n });
    } catch (err) {
      logger.warn('[work] meeting transcription requeue failed', { error: (err as Error).message });
    }
  });
  // CTW K-2: xoá audio họp quá hạn lưu (mặc định 30 ngày theo dự án) — GIỮ bản chép lời.
  cron.schedule('40 * * * *', async () => {
    try {
      const { purgeExpiredMeetingAudio } = await import('./work/meetingRec.service.js');
      const n = await purgeExpiredMeetingAudio();
      if (n) logger.info('[work] expired meeting audio removed', { chunks: n });
    } catch (err) {
      logger.warn('[work] meeting audio purge failed', { error: (err as Error).message });
    }
  });

  // CT Work 22/10/2026: thùng rác dữ liệu — mục quá 30 ngày rời thùng rác; yêu cầu xoá chờ duyệt quá 7 ngày ⇒ EXPIRED.
  cron.schedule('50 * * * *', async () => {
    try {
      const { sweepTrash } = await import('./work/trashBin.service.js');
      const { expireRequests } = await import('./work/deleteRequests.service.js');
      const [a, b] = [await sweepTrash(), await expireRequests()];
      if (a || b) logger.info('[work] trash sweep', { trashItems: a, expiredRequests: b });
    } catch (err) {
      logger.warn('[work] trash sweep failed', { error: (err as Error).message });
    }
  });

  // CT Work — Resources (06/10/2026): kiểm link chết hằng tuần, 02:30 Chủ nhật giờ VN (19:30 UTC thứ Bảy).
  // HEAD rồi GET qua safeFetch (chặn SSRF), tối đa WORK_LINK_CHECK_LIMIT link/lượt; tắt bằng WORK_LINK_CHECK_ENABLED=false.
  cron.schedule('30 19 * * 6', async () => {
    try {
      const { runLinkChecks } = await import('./work/resources.service.js');
      const r = await runLinkChecks();
      if (r.checked) logger.info('[work] resource link checks', r);
    } catch (err) {
      logger.warn('[work] resource link checks failed', { error: (err as Error).message });
    }
  }, { timezone: 'UTC' });

  cron.schedule('0 * * * *', async () => {
    const redisOk = await pingQuotaRedis();
    if (!redisOk) {
      logger.warn('cron Redis unreachable — quota service running in Postgres fallback mode');
    }
    try {
      await prisma.$queryRaw`SELECT 1`;
    } catch (err) {
      logger.error('cron Postgres unreachable', { error: (err as Error).message });
    }
  }, { timezone: 'UTC' });

  // ─── Orphaned upload cleanup (every 4 hours) ────────────────────────────
  // Find PendingUpload rows that:
  //   1. Are still PENDING (not confirmed by a successful post)
  //   2. Have expired (expiresAt < now)
  // Mark them as EXPIRED and delete the corresponding R2 objects.
  // This handles cases where:
  //   - User navigated away mid-upload
  //   - Browser crashed after upload but before post submission
  //   - Network timeout caused the post to fail silently
  //
  // The 24h TTL on each pending upload gives users ~24h to complete
  // their post before the R2 object gets cleaned up. Videos that
  // were successfully POSTED are marked CONFIRMED by createPost and
  // are skipped by this job.
  cron.schedule('0 */4 * * *', async () => {
    logger.info('cron orphaned upload cleanup starting');
    try {
      // Get pending uploads that have expired (TTL exceeded)
      const expiredUploads = await prisma.pendingUpload.findMany({
        where: {
          status: 'PENDING',
          expiresAt: { lt: new Date() },
        },
        select: {
          id: true,
          r2Key: true,
          url: true,
          userId: true,
        },
        take: 50, // Process in batches to avoid overwhelming R2
      });

      if (expiredUploads.length === 0) {
        logger.info('cron orphaned upload cleanup: no expired uploads found');
        return;
      }

      logger.info('cron orphaned upload cleanup', { count: expiredUploads.length });

      for (const upload of expiredUploads) {
        try {
          // Phòng thủ thêm (14/11/2026): chỉ xoá key thuộc đúng người tạo hàng chờ —
          // không bao giờ để một hàng PENDING của người A xoá tệp của người B.
          if (!keyBelongsToUser(upload.r2Key, upload.userId)) {
            logger.warn('cron orphaned upload cleanup: bỏ qua key không thuộc người tạo', { id: upload.id, userId: upload.userId });
            await prisma.pendingUpload.update({ where: { id: upload.id }, data: { status: 'EXPIRED' } });
            continue;
          }
          // Delete from R2
          await deleteByKey(upload.r2Key);
          // Mark as expired in DB
          await prisma.pendingUpload.update({
            where: { id: upload.id },
            data: { status: 'EXPIRED' },
          });
          logger.info('cron orphaned upload cleaned up', {
            uploadId: upload.id,
            r2Key: upload.r2Key,
            userId: upload.userId,
          });
        } catch (err) {
          logger.error('cron failed to clean up orphaned upload', {
            uploadId: upload.id,
            r2Key: upload.r2Key,
            error: (err as Error).message,
          });
        }
      }

      // Delete all EXPIRED uploads older than 7 days to keep the table lean
      const cleanupCutoff = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      const { count: deletedCount } = await prisma.pendingUpload.deleteMany({
        where: {
          status: 'EXPIRED',
          updatedAt: { lt: cleanupCutoff },
        },
      });
      if (deletedCount > 0) {
        logger.info('cron purged expired upload records', { count: deletedCount });
      }
    } catch (err) {
      logger.error('cron orphaned upload cleanup failed', { error: (err as Error).message });
    }
  }, { timezone: 'UTC' });

  // ─── Payment order cleanup (every 15 min) ───
  // Mark CourseOrder rows that have been PENDING for more than the
  // configured TTL (default 15 min) as FAILED. The IPN handler will
  // still accept a late callback from VNPay — it only marks PAID, so
  // a FAILED → PAID transition is fine. This stops the UI from
  // showing a "stuck" PENDING order indefinitely.
  const ttlMinutes = parseInt(process.env.VNPAY_ORDER_TTL_MINUTES || '15', 10);
  cron.schedule('*/15 * * * *', async () => {
    try {
      const cutoff = new Date(Date.now() - ttlMinutes * 60 * 1000);
      const { count } = await prisma.courseOrder.updateMany({
        where: { status: 'PENDING', createdAt: { lt: cutoff } },
        data: { status: 'FAILED' },
      });
      if (count > 0) {
        logger.info('cron expired stale PENDING orders', { count, ttlMinutes });
      }

      // ─── Đơn shop / nạp ví / gói Pro + lượt chuyển khoản (13/09/2026) ──
      // Ba loại đơn này mang `expiresAt` riêng (đặt lúc tạo đơn) chứ không
      // dùng chung TTL của khoá học, nên chúng tự biết khi nào hết hạn —
      // ở đây chỉ quét và lật trạng thái.
      const { donDonQuaHan } = await import('./billing.service.js');
      const { hetHanLuotCu } = await import('./bankTransfer.service.js');
      await donDonQuaHan();
      const ckHetHan = await hetHanLuotCu();
      if (ckHetHan > 0) logger.info('cron hết hạn lượt chuyển khoản chưa nhận', { count: ckHetHan });
    } catch (err) {
      logger.error('cron order cleanup failed', { error: (err as Error).message });
    }
  }, { timezone: 'UTC' });

  // ─── Dashboard archive (daily @ 04:00 Vietnam / 21:00 UTC) ───
  // Two-phase retention to keep user data "forever" without
  // bloating the DB:
  //   1. Archive only completed tasks whose date is more than
  //      DASHBOARD_ARCHIVE_DAYS ago (default 30). The user can
  //      still see them in /export for another 6 months.
  //   2. Hard-delete any archived tasks more than
  //      DASHBOARD_PURGE_DAYS ago (default 180) to bound the
  //      table size. Celebrations follow the same retention.
  // Both are silent no-ops when the table is empty.
  const archiveDays = parseInt(process.env.DASHBOARD_ARCHIVE_DAYS || '30', 10);
  const purgeDays = parseInt(process.env.DASHBOARD_PURGE_DAYS || '180', 10);
  cron.schedule('0 21 * * *', async () => {
    try {
      const archiveCutoff = new Date(Date.now() - archiveDays * 24 * 60 * 60 * 1000);
      const archiveDate = archiveCutoff.toISOString().slice(0, 10);

      const archived = await prisma.dashboardTask.updateMany({
        // Giữ bản đang mang nhịp lặp và việc còn dùng để tính tiến độ mục tiêu.
        where: { archivedAt: null, done: true, repeat: 'none', goalId: null, date: { lt: archiveDate } },
        data: { archivedAt: new Date() },
      });
      if (archived.count > 0) {
        logger.info('cron archived dashboard tasks', { count: archived.count, archiveDays });
      }

      // Auto-expiry: physically remove COMPLETED tasks whose
      // completedAt is older than the retention window (default 7d).
      // The GET endpoint already hides these at read time; this step
      // keeps the table from growing unbounded with stale done rows.
      // Active (unfinished) tasks are never touched here.
      const expiredCompleted = await prisma.dashboardTask.deleteMany({
        where: { done: true, archiveBatch: null, repeat: 'none', goalId: null, completedAt: { lt: completedExpiryCutoff() } },
      });
      if (expiredCompleted.count > 0) {
        logger.info('cron purged expired completed dashboard tasks', {
          count: expiredCompleted.count,
          retentionDays: COMPLETED_TASK_RETENTION_DAYS,
        });
      }

      const purgeCutoff = new Date(Date.now() - purgeDays * 24 * 60 * 60 * 1000);
      const purged = await prisma.dashboardTask.deleteMany({
        where: { archivedAt: { lt: purgeCutoff } },
      });
      if (purged.count > 0) {
        logger.info('cron purged archived dashboard tasks', { count: purged.count, purgeDays });
      }

      // Celebration history is cheap to keep — capped at ~3 years
      // for the same reason. After 3 years, the user's streak
      // graph is still readable from the level/exp fields in
      // dashboard_state, which never expire.
      const celebrationPurgeCutoff = new Date(Date.now() - 3 * 365 * 24 * 60 * 60 * 1000);
      const purgedCeleb = await prisma.dashboardCelebration.deleteMany({
        where: { createdAt: { lt: celebrationPurgeCutoff } },
      });
      if (purgedCeleb.count > 0) {
        logger.info('cron purged old celebration records', { count: purgedCeleb.count });
      }
    } catch (err) {
      logger.error('cron dashboard archive failed', { error: (err as Error).message });
    }
  }, { timezone: 'UTC' });

  // ─── My Language — hourly practice reminder emails ───
  // Each user picks their own reminder hour; this job fires every hour and
  // emails only those whose hour matches now (VN) and who haven't practiced
  // or been reminded today. Best-effort; degrades to no-op without RESEND key.
  cron.schedule('0 * * * *', async () => {
    try {
      const r = await sendDueReminders();
      if (r.sent > 0) logger.info('cron lang reminders sent', r);
    } catch (err) {
      logger.error('cron lang reminder failed', { error: (err as Error).message });
    }
  }, { timezone: 'UTC' });

  // ─── Tech Trends news bulletin ───
  //
  // Two jobs, deliberately split. Ingestion is cheap and idempotent, so it runs
  // often and keeps the candidate pool warm. Generation costs tokens and writes
  // a public article, so it runs once, at a fixed hour, and only if ingestion
  // has actually produced something new.
  //
  // Times are Vietnam-local expressed in UTC (VN = UTC+7):
  //   ingest   every 2 hours
  //   bulletin 07:30 VN  = 00:30 UTC
  //   sweep    every 5 min, publishes anything whose scheduled time has passed
  // MẶC ĐỊNH TẮT (đổi 11/08/2026). Trước đây mặc định là BẬT, nghĩa là chỉ cần
  // dựng máy mới hoặc quên một biến môi trường là mỗi 07:30 sáng lại có một bài
  // báo được sinh ra và tính tiền — không ai đặt lệnh, không ai đọc log.
  //
  // Việc chạy nền phải là thứ người ta CHỌN bật, không phải thứ phải nhớ tắt.
  // Bật lại: TECH_NEWS_AUTOPOST=true trong /opt/cuonghoangdev/.env rồi dựng lại
  // container. Nút "chạy ngay" của admin không bị ảnh hưởng.
  const newsEnabled = String(process.env.TECH_NEWS_AUTOPOST ?? 'false').toLowerCase() === 'true';

  cron.schedule('15 */2 * * *', async () => {
    if (!newsEnabled) return;
    try {
      const { ingestAllFeeds } = await import('./techTrends/newsIngest.service.js');
      const r = await ingestAllFeeds();
      logger.info('cron news ingest done', { new: r.itemsNew, ok: r.ok, failed: r.failed });
    } catch (err) {
      logger.error('cron news ingest failed', { error: (err as Error).message });
    }
  }, { timezone: 'UTC' });

  cron.schedule('30 0 * * *', async () => {
    if (!newsEnabled) return;
    try {
      const authorId = Number(process.env.TECH_NEWS_AUTHOR_ID ?? 1);
      const { ingestAllFeeds } = await import('./techTrends/newsIngest.service.js');
      const { runDailyBulletin } = await import('./techTrends/news.service.js');
      await ingestAllFeeds();
      const article = await runDailyBulletin({ authorId });
      logger.info('cron news bulletin published', article);
    } catch (err) {
      // NOT_ENOUGH_NEWS on a quiet day is expected, not a failure worth alerting on.
      const msg = (err as Error).message;
      logger.warn('cron news bulletin skipped', { reason: msg.slice(0, 200) });
    }
  }, { timezone: 'UTC' });

  cron.schedule('*/5 * * * *', async () => {
    try {
      const { publishDueScheduled } = await import('./techTrends/news.service.js');
      await publishDueScheduled();
    } catch (err) {
      logger.error('cron scheduled-publish sweep failed', { error: (err as Error).message });
    }
  }, { timezone: 'UTC' });

  // ─── Mạng bản tin AI NHIỀU BOT — tự đăng lên BẢNG TIN (feed) ───
  //
  // Năm khung giờ VN (UTC+7) viết dưới dạng UTC:
  //   07:00 VN = 00:00 UTC · 10:00 = 03:00 · 15:00 = 08:00 · 18:00 = 11:00 · 22:00 = 15:00
  // Năm bot (claude-mini / codex-x / gemini-mini / cuongmini / antigravity-mini —
  // xem newsBots.ts) chia nhau MỘT trần chung 6–8 bài/ngày (`planNewsBotsDay`
  // trong cuongMiniSchedule.ts; trần đặt bằng NEWS_BOTS_DAILY_CAP, mặc định 7).
  // Ưu tiên claude-mini trước nhất. `runNewsBotsSlot` chạy mọi bot đã lên kế
  // hoạch cho khung giờ đó, kiểm trần ngày rồi mới đăng; tự nuốt lỗi.
  //
  // MẶC ĐỊNH TẮT — giống TECH_NEWS_AUTOPOST, và vì lý do y hệt: việc chạy nền tự
  // tiêu tiền phải là thứ người ta CHỌN bật. Bật bằng CUONGMINI_FEED_AUTOPOST=true
  // (giữ TÊN CŨ để không vỡ cấu hình; chấp cả alias NEWS_BOTS_AUTOPOST=true) trong
  // /opt/cuonghoangdev/.env — CẦN thêm LLM_BACKGROUND_ENABLED=true vì bài đi qua
  // feature:'news' = việc chạy nền.
  const newsBotsEnabled =
    String(process.env.CUONGMINI_FEED_AUTOPOST ?? process.env.NEWS_BOTS_AUTOPOST ?? 'false').toLowerCase() === 'true';
  const cuongMiniEnabled = newsBotsEnabled; // tên cũ dùng trong log tổng kết bên dưới
  const newsBotsSlots: Array<[string, string]> = [
    ['0 0 * * *', '07:00'],
    ['0 3 * * *', '10:00'],
    ['0 8 * * *', '15:00'],
    ['0 11 * * *', '18:00'],
    ['0 15 * * *', '22:00'],
  ];
  for (const [bieu, slot] of newsBotsSlots) {
    // "Học mỗi ngày" (10/11/2026) — bài học soạn sẵn đã kiểm chứng, CuongMini
    // đăng, KHÔNG gọi LLM. Cờ riêng FEED_HOC_AUTOPOST (mặc định TẮT), số bài/ngày
    // FEED_HOC_MOI_NGAY (1–5, mặc định 3). Chạy độc lập với mạng bot tin.
    cron.schedule(bieu, async () => {
      try {
        const { chayKhungHoc } = await import('./techTrends/hocFeed/dangBaiHoc.js');
        await chayKhungHoc(slot);
      } catch (err) {
        logger.error('cron hoc-feed slot failed', { slot, error: (err as Error).message });
      }
    }, { timezone: 'UTC' });
    cron.schedule(bieu, async () => {
      if (!newsBotsEnabled) return;
      try {
        const { runNewsBotsSlot } = await import('./techTrends/newsBotsFeed.js');
        await runNewsBotsSlot(slot);
      } catch (err) {
        logger.error('cron news-bots feed slot failed', { slot, error: (err as Error).message });
      }
    }, { timezone: 'UTC' });
  }

  // ─── Maker Lab housekeeping (hourly) ───
  // Telemetry is the only table on the site that grows purely with
  // wall-clock time (one row per device per 10s), and the VPS disk is
  // already at 77%. Also reconciles devices whose socket died without
  // a clean close, so the console doesn't show a dead robot as ONLINE.
  cron.schedule('7 * * * *', async () => {
    try {
      const svc = await import('./makerlab/makerLab.service.js');
      // Hội thoại robot lớn nhanh như telemetry (2 dòng mỗi lượt nói),
      // nên dọn chung một chỗ — thêm bảng mà quên dọn là đầy đĩa VPS,
      // đúng thứ đã có lần giết Postgres.
      const { donHoiThoaiCu } = await import('./makerlab/voiceLoop.js');
      const days = Number(process.env.MAKERLAB_TELEMETRY_RETENTION_DAYS) || 30;
      const [deleted, offline, expired, hoiThoai] = await Promise.all([
        svc.pruneTelemetry(days),
        svc.reconcileStaleDevices(),
        svc.expireStaleCommands(),
        donHoiThoaiCu(),
      ]);
      if (deleted || offline || expired || hoiThoai) {
        logger.info('cron maker-lab housekeeping', { deleted, offline, expired, hoiThoai });
      }
    } catch (err) {
      logger.error('cron maker-lab housekeeping failed', { error: (err as Error).message });
    }
  }, { timezone: 'UTC' });

  // ─── Nhắc gói Pro sắp hết hạn — 09:00 giờ VN ────────────────────
  //
  // ⚠️ Container chạy giờ UTC (xem CLAUDE.md), nên 09:00 Việt Nam là 02:00
  // UTC. Đặt '0 9' ở đây là thông báo rơi vào 16:00 chiều — đúng lúc không ai
  // nhìn điện thoại.
  //
  // Nhắc ở hai mốc: còn 2 ngày và còn 1 ngày. Job chạy mỗi ngày một lần nên
  // mỗi người nhận tối đa hai lần — không cần cột đánh dấu "đã nhắc", thứ mà
  // muốn có thì phải thêm migration.
  //
  // KHÔNG nhắc người dùng vĩnh viễn (`proExpiresAt = null`) và không nhắc
  // người đã hết hạn — người đã hết hạn nhận câu khác, ngay tại cổng tính
  // năng (`cauChanPro`).
  cron.schedule('0 2 * * *', async () => {
    try {
      const { nhacSapHetPro } = await import('./notification.service.js');
      const bayGio = new Date();
      const hanChot = new Date(bayGio.getTime() + 2 * 24 * 60 * 60 * 1000);

      const sapHet = await prisma.user.findMany({
        where: { isPro: true, proExpiresAt: { gt: bayGio, lte: hanChot } },
        select: { id: true, proExpiresAt: true },
      });
      if (sapHet.length === 0) return;

      // Người gửi phải là một tài khoản THẬT khác người nhận. Lấy admin đầu
      // tiên; không có admin nào thì thôi, chứ đừng gửi với id bịa.
      const admin = await prisma.user.findFirst({
        where: CO_VAI_QUAN_TRI,
        select: { id: true },
        orderBy: { id: 'asc' },
      });
      if (!admin) {
        logger.warn('cron nhắc Pro: không tìm thấy admin nào để làm người gửi');
        return;
      }

      let daGui = 0;
      for (const u of sapHet) {
        if (!u.proExpiresAt) continue;
        const conLai = Math.ceil((u.proExpiresAt.getTime() - bayGio.getTime()) / (24 * 60 * 60 * 1000));
        if (conLai !== 1 && conLai !== 2) continue;
        if (await nhacSapHetPro(u.id, conLai, u.proExpiresAt, admin.id)) daGui += 1;
      }
      if (daGui) logger.info('cron nhắc Pro sắp hết hạn', { daGui, xet: sapHet.length });
    } catch (err) {
      logger.error('cron nhắc Pro sắp hết hạn failed', { error: (err as Error).message });
    }
  }, { timezone: 'UTC' });

  // ─── Nhắc chứng chỉ sắp hết hạn, mốc 90, 30, 7 ngày — 08:30 giờ VN (01:30 UTC) ───
  cron.schedule('30 1 * * *', async () => {
    try {
      const { nhacHetHan } = await import('./chungNhan/ngoai.js'); const { nhacChungChi } = await import('./notification.service.js');
      const admin = await prisma.user.findFirst({ where: CO_VAI_QUAN_TRI, select: { id: true }, orderBy: { id: 'asc' } });
      const n = await nhacHetHan((u, t, b) => nhacChungChi(u, admin?.id ?? null, t, b));
      if (n) logger.info('cron nhắc chứng chỉ sắp hết hạn', { daGui: n });
    } catch (err) {
      logger.error('cron nhắc chứng chỉ sắp hết hạn failed', { error: (err as Error).message });
    }
  }, { timezone: 'UTC' });

  // ─── IndexNow — báo Bing/Coc Coc/Yandex crawl URL (mỗi 6 giờ) ───
  // Nộp toàn bộ URL trong sitemap.xml cho IndexNow. Rẻ, idempotent,
  // và service tự nuốt mọi lỗi (không bao giờ throw) — nên đây chỉ
  // cần gọi và ghi log. Tắt tay bằng INDEXNOW_ENABLED=false.
  cron.schedule('0 */6 * * *', async () => {
    try {
      const r = await submitSitemapToIndexNow();
      logger.info('cron IndexNow submit', { ok: r.ok, submitted: r.submitted, status: r.status });
    } catch (err) {
      logger.error('cron IndexNow submit failed', { error: (err as Error).message });
    }
  }, { timezone: 'UTC' });

  // Nộp một lần ~2 phút sau khởi động, để lần deploy đầu tự báo ngay
  // mà không phải chờ tới mốc cron kế tiếp.
  setTimeout(() => {
    submitSitemapToIndexNow().catch(() => {});
  }, 120000);

  // ─── Tiền nong: nhắc nợ 8h/12h/19h VN + chốt chi tiêu 20h VN ───
  //
  // ⚠️ GIỜ VIẾT THEO UTC. Container chạy UTC còn người dùng sống ở +07, nên
  // "8h sáng" ở đây là `0 1 * * *`. Viết nhầm thành `0 8 * * *` thì lời nhắc
  // nợ rơi vào 15h chiều — vẫn chạy, vẫn log xanh, chỉ là sai giờ, và không
  // có gì trong hệ thống kêu lên.
  //
  // Ba mốc trong ngày là CỐ Ý, theo yêu cầu 18/09/2026: từ 3 ngày trước hạn
  // cho tới khi kỳ được tích đã trả, mỗi ngày nhắc ba lần. `nhacNoToiHan()`
  // tự bỏ qua kỳ đã tích và gom mọi khoản của một người vào MỘT thông báo.
  for (const [bieu, gio] of [['0 1 * * *', '8h'], ['0 5 * * *', '12h'], ['0 12 * * *', '19h']] as const) {
    cron.schedule(bieu, async () => {
      // try/catch ở ĐÂY nữa, dù `chayNhacNo` đã tự nuốt lỗi: `await import`
      // có thể ném trước khi vào được hàm, và một nhịp ném ra ngoài thì
      // node-cron gỡ lịch — câm luôn lời nhắc cho tới lần restart sau.
      try {
        const { chayNhacNo } = await import('./finance/nhacNhiem.service.js');
        await chayNhacNo(gio);
      } catch (err) {
        logger.error('cron nhắc nợ lỗi', { gio, error: (err as Error).message });
      }
    }, { timezone: 'UTC' });
  }

  // 20h VN — "Hôm nay bạn đã chi tiêu những gì?". Chỉ gửi cho người ĐANG
  // dùng mảng tiền nong (có ví), không gửi cho mọi tài khoản.
  cron.schedule('0 13 * * *', async () => {
    try {
      const { chayChotNgay } = await import('./finance/nhacNhiem.service.js');
      await chayChotNgay();
    } catch (err) {
      logger.error('cron chốt chi tiêu 20h lỗi', { error: (err as Error).message });
    }
  }, { timezone: 'UTC' });

  // Mỗi 5 phút — Huấn luyện học kỳ: nhắc "tới giờ học", báo "bỏ lỡ" rồi xếp lại.
  cron.schedule('*/5 * * * *', async () => {
    try {
      const { nhacGioHoc } = await import('./hocTap/hocTap.service.js');
      await nhacGioHoc();
      // 24/11/2026: việc cá nhân có giờ (CT Work → Học tập & Lịch) — nhắc 5' trước như việc học.
      const { nhacViecCaNhan } = await import('./hocTap/viecCaNhan.js');
      await nhacViecCaNhan();
    } catch (err) {
      logger.error('cron hoc-tap nhắc giờ lỗi', { error: (err as Error).message });
    }
  }, { timezone: 'UTC' });

  // 07:00 VN — Huấn luyện học kỳ (/hoc-tap): chụp tỷ lệ trượt của ngày (vẽ biểu
  // đồ) và đẩy một thông báo "hôm nay làm gì, đang trượt bao nhiêu %".
  cron.schedule('0 0 * * *', async () => {
    try {
      const { chayBuoiSang } = await import('./hocTap/hocTap.service.js');
      const n = await chayBuoiSang();
      logger.info('cron hoc-tap buổi sáng', { nguoi: n });
    } catch (err) {
      logger.error('cron hoc-tap buổi sáng lỗi', { error: (err as Error).message });
    }
  }, { timezone: 'UTC' });

  // ─── Startup recovery ───
  void recoverPendingJobs();

  logger.info('cron all jobs registered', {
  jobs: [
  'Nightly cleanup @ 03:00 Vietnam',
  'Notes trash retention daily @ 03:30 Vietnam (30 days)',
  'Weekly re-embed @ Sun 02:00 Vietnam',
  'Hourly health check',
  `Stale PENDING order cleanup every 15 min (course TTL ${ttlMinutes}m; shop/nạp ví/Pro + chuyển khoản theo expiresAt riêng)`,
  `Dashboard archive daily @ 04:00 Vietnam (archive ${archiveDays}d, purge ${purgeDays}d, completed-expiry ${COMPLETED_TASK_RETENTION_DAYS}d)`,
  'Orphaned upload cleanup every 4 hours (24h TTL, 50/batch)',
  // Nói đúng trạng thái THẬT. Dòng này từng ghi cứng "bulletin 07:30 VN" kể cả
  // khi job đã tắt — đọc log rồi tin là nó đang chạy thì còn tệ hơn không log.
  newsEnabled
    ? 'Tech news ingest every 2h; bulletin 07:30 VN; scheduled-publish sweep every 5 min'
    : 'Tech news: TẮT (TECH_NEWS_AUTOPOST chưa bật) — chỉ còn scheduled-publish sweep, không gọi AI',
  cuongMiniEnabled
    ? 'News bots (5 bot) feed: 5 khung giờ VN (07/10/15/18/22), trần chung 6–8 bài/ngày, claude-mini ưu tiên (cần LLM_BACKGROUND_ENABLED=true)'
    : 'News bots feed: TẮT (CUONGMINI_FEED_AUTOPOST / NEWS_BOTS_AUTOPOST chưa bật)',
  String(process.env.FEED_HOC_AUTOPOST ?? 'false').toLowerCase() === 'true'
    ? `Học mỗi ngày (CuongMini): ${process.env.FEED_HOC_MOI_NGAY ?? 3} bài/ngày từ thư viện đã kiểm chứng, không gọi LLM`
    : 'Học mỗi ngày: TẮT (FEED_HOC_AUTOPOST chưa bật)',
  'Maker Lab housekeeping hourly (telemetry prune, stale devices, expired commands)',
  'IndexNow sitemap submit every 6h (+ once ~2 min after startup)',
  'Tiền nong: nhắc nợ 8h/12h/19h VN (01:00/05:00/12:00 UTC) + chốt chi tiêu 20h VN (13:00 UTC)',
  ],
  });
}

/**
 * Stop all cron jobs (for graceful shutdown / tests).
 */
export function stopCronJobs(): void {
  // node-cron doesn't have a built-in stopAll — destroying tasks is verbose.
  // We just flip the flag so future startCronJobs() calls become no-ops.
  _started = false;
  logger.info('cron stopped (flag flipped)');
}
