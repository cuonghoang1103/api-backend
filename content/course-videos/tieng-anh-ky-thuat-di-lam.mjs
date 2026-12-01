/**
 * Video track for the "tieng-anh-ky-thuat-di-lam" course (28/11/2026).
 * Bài giảng tiếng Việt do kênh tự làm (vi: …) — gan-web.mts (video-bai-giang/xuat) tự điền theo thong-tin.json.
 *   node scripts/course-video-seed.mjs --file ./content/course-videos/tieng-anh-ky-thuat-di-lam.mjs --apply
 */
export default {
  courseSlug: 'tieng-anh-ky-thuat-di-lam',
  defaultVideoTrack: 'VI',
  lessons: {
    'tak-1-1-tai-lieu': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/tieng-anh-ky-thuat-di-lam/01-doc-tieng-anh-ky-thuat/01-01-tai-lieu-ad6762dd.mp4' }, defaultVideoTrack: 'VI'},
    'tak-1-2-loi-issue': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/tieng-anh-ky-thuat-di-lam/01-doc-tieng-anh-ky-thuat/01-02-loi-issue-3fc52d6b.mp4' }, defaultVideoTrack: 'VI'},
    'tak-1-3-spec': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/tieng-anh-ky-thuat-di-lam/01-doc-tieng-anh-ky-thuat/01-03-spec-2810190e.mp4' }, defaultVideoTrack: 'VI'},
    'tak-1-4-lab': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/tieng-anh-ky-thuat-di-lam/01-doc-tieng-anh-ky-thuat/01-04-lab-f2ef9bd1.mp4' }, defaultVideoTrack: 'VI'},
    'tak-0-8-bat-dau-tai-day': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/tieng-anh-ky-thuat-di-lam/00-tieng-anh-cong-cu/00-01-bat-dau-tai-day-46eae0d1.mp4' }, defaultVideoTrack: 'VI' },
    'tak-0-9-bat-dau-khi-khong-co': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/tieng-anh-ky-thuat-di-lam/00-tieng-anh-cong-cu/00-02-bat-dau-khi-khong-co-6ebe4635.mp4' }, defaultVideoTrack: 'VI' },
    'tak-0-1-tu-danh-gia': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/tieng-anh-ky-thuat-di-lam/00-tieng-anh-cong-cu/00-03-tu-danh-gia-e24a31c5.mp4' }, defaultVideoTrack: 'VI' },
  },
};
