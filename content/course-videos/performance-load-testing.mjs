/**
 * Video track for the "performance-load-testing" course (22/12/2026).
 * Bài giảng tiếng Việt do kênh tự làm (vi: …) — gan-web.mts (video-bai-giang/xuat) tự điền theo thong-tin.json.
 *   node scripts/course-video-seed.mjs --file ./content/course-videos/performance-load-testing.mjs --apply
 */
export default {
  courseSlug: 'performance-load-testing',
  defaultVideoTrack: 'VI',
  lessons: {
    'perf-0-8-bat-dau-tai-day': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/performance-load-testing/00-bat-dau-va-an-toan/00-01-bat-dau-tai-day-7c8b0489.mp4' }, defaultVideoTrack: 'VI' },
    'perf-0-3-cai-lab': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/performance-load-testing/00-nen-tang-do-hieu-nang/00-03-cai-lab-96a4d8fd.mp4' }, defaultVideoTrack: 'VI' },
    'perf-0-2-an-toan': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/performance-load-testing/00-nen-tang-va-an-toan/00-02-an-toan-hop-le-d9e12976.mp4' }, defaultVideoTrack: 'VI' },
    'perf-1-2-thong-luong': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/performance-load-testing/01-do-cho-dung/01-02-thong-luong-little-8c4d123c.mp4' }, defaultVideoTrack: 'VI' },
  },
};
