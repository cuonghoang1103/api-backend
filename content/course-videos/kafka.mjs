/**
 * Video track for the "kafka" course (01/01/2027).
 * Bài giảng tiếng Việt do kênh tự làm (vi: …) — gan-web.mts (video-bai-giang/xuat) tự điền theo thong-tin.json.
 *   node scripts/course-video-seed.mjs --file ./content/course-videos/kafka.mjs --apply
 */
export default {
  courseSlug: 'kafka',
  defaultVideoTrack: 'VI',
  lessons: {
    'kafka-0-8-bat-dau-tai-day': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kafka/00-vi-sao-co-kafka/00-01-kafka-la-gi-a2abb270.mp4' }, defaultVideoTrack: 'VI' },
  },
};
