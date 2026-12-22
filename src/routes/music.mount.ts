/**
 * Gộp mọi router nhạc sau MỘT cổng quyền (`congNhac`). `index.ts` chỉ mount tệp này ⇒ không tuyến nhạc nào lọt ra ngoài cổng.
 * Thứ tự giữ nguyên như khi còn mount rời trong index.ts.
 */
import { Router } from 'express';
import { congNhac } from '../middleware/congNhac.js';
import nhacDot2Routes from './nhac.dot2.routes.js';
import musicRoutes from './music.routes.js';
import musicAdminRoutes from './music-admin.routes.js';
import musicHistoryRoutes from './music-history.routes.js';
import musicQueueRoutes from './music-queue.routes.js';
import musicLikesRoutes from './music-likes.routes.js';
import musicPlayCountsRoutes from './music-play-counts.routes.js';
import musicChartsRoutes from './music-charts.routes.js';
import musicLyricsRoutes from './music-lyrics.routes.js';

const router = Router();
router.use(congNhac);
router.use('/', nhacDot2Routes); // trước: có /queue/dat, /tracks/:id/ban-youtube…
router.use('/', musicRoutes);
router.use('/admin', musicAdminRoutes);
router.use('/history', musicHistoryRoutes);
router.use('/queue', musicQueueRoutes);
router.use('/likes', musicLikesRoutes);
router.use('/play-counts', musicPlayCountsRoutes);
router.use('/charts', musicChartsRoutes);
router.use('/', musicLyricsRoutes);

export default router;
