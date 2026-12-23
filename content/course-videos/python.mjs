/**
 * Video track for the "python" course (23/12/2026).
 * Bài giảng tiếng Việt do kênh tự làm (vi: …) — gan-web.mts (video-bai-giang/xuat) tự điền theo thong-tin.json.
 *   node scripts/course-video-seed.mjs --file ./content/course-videos/python.mjs --apply
 */
export default {
  courseSlug: 'python',
  defaultVideoTrack: 'VI',
  lessons: {
    'py-0-3-js-sang-python': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/python/00-vi-sao-python/00-05-js-sang-python-0e6ad0f2.mp4' }, defaultVideoTrack: 'VI' },
  },
};
