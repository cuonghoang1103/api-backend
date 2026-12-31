/**
 * Video track for the "system-design" course (31/12/2026).
 * Bài giảng tiếng Việt do kênh tự làm (vi: …) — gan-web.mts (video-bai-giang/xuat) tự điền theo thong-tin.json.
 *   node scripts/course-video-seed.mjs --file ./content/course-videos/system-design.mjs --apply
 */
export default {
  courseSlug: 'system-design',
  defaultVideoTrack: 'VI',
  lessons: {
    'sysd-1-2-nut-that': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/system-design/01-uoc-luong-va-chi-phi/01-02-nut-that-02ccc0c3.mp4' }, defaultVideoTrack: 'VI' },
    'sysd-1-3-chi-phi': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/system-design/01-uoc-luong-va-chi-phi/01-03-chi-phi-8e824409.mp4' }, defaultVideoTrack: 'VI' },
    'sysd-2-1-mot-may': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/system-design/02-tu-mot-may-den-trieu-nguoi/02-01-mot-may-adca9536.mp4' }, defaultVideoTrack: 'VI' },
    'sysd-2-2-tach-cdn': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/system-design/02-tu-mot-may-den-trieu-nguoi/02-02-tach-cdn-6deb723f.mp4' }, defaultVideoTrack: 'VI' },
    'sysd-2-4-cache-replica-queue': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/system-design/02-tu-mot-may-den-trieu-nguoi/02-04-cache-replica-queue-068359d6.mp4' }, defaultVideoTrack: 'VI' },
    'sysd-2-5-shard-multiregion': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/system-design/02-tu-mot-may-den-trieu-nguoi/02-05-shard-multiregion-0d1e4f14.mp4' }, defaultVideoTrack: 'VI' },
    'sysd-2-6-lab': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/system-design/02-tu-mot-may-den-trieu-nguoi/02-06-lab-fa117204.mp4' }, defaultVideoTrack: 'VI' },
    'sysd-3-2-cache': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/system-design/03-khoi-xay-dung/03-02-cache-91efb3f3.mp4' }, defaultVideoTrack: 'VI' },
    'sysd-3-4-luu-tru': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/system-design/03-khoi-xay-dung/03-04-luu-tru-0b95f4db.mp4' }, defaultVideoTrack: 'VI' },
    'sysd-3-5-dinh-danh': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/system-design/03-khoi-xay-dung/03-05-dinh-danh-bcb61186.mp4' }, defaultVideoTrack: 'VI' },
    'sysd-3-6-lab': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/system-design/03-khoi-xay-dung/03-06-lab-4d4c7115.mp4' }, defaultVideoTrack: 'VI' },
    'sysd-4-2-sinh-ma': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/system-design/04-rut-gon-link/04-02-sinh-ma-870aee63.mp4' }, defaultVideoTrack: 'VI' },
    'sysd-4-3-doc-nhanh': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/system-design/04-rut-gon-link/04-03-doc-nhanh-dc33fe11.mp4' }, defaultVideoTrack: 'VI' },
    'sysd-4-5-lab': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/system-design/04-rut-gon-link/04-05-lab-08c8beed.mp4' }, defaultVideoTrack: 'VI' },
    'sysd-5-1-thuat-toan': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/system-design/05-rate-limiter/05-01-thuat-toan-31b3da21.mp4' }, defaultVideoTrack: 'VI' },
    'sysd-5-3-phan-tan': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/system-design/05-rate-limiter/05-03-phan-tan-edaa71f8.mp4' }, defaultVideoTrack: 'VI' },
    'sysd-5-5-lab': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/system-design/05-rate-limiter/05-05-lab-cffbbbed.mp4' }, defaultVideoTrack: 'VI' },
    'sysd-6-1-mo-hinh-feed': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/system-design/06-news-feed-thong-bao/06-01-mo-hinh-feed-7f4835c9.mp4' }, defaultVideoTrack: 'VI' },
    'sysd-6-2-luu-feed': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/system-design/06-news-feed-thong-bao/06-02-luu-feed-d5379214.mp4' }, defaultVideoTrack: 'VI' },
    'sysd-6-5-lab': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/system-design/06-news-feed-thong-bao/06-05-lab-1b68868f.mp4' }, defaultVideoTrack: 'VI' },
    'sysd-7-2-thu-tu': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/system-design/07-chat-va-online/07-02-thu-tu-tin-nhan-c3b1be52.mp4' }, defaultVideoTrack: 'VI' },
    'sysd-7-3-luu-tru': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/system-design/07-chat-va-online/07-03-luu-tru-32987ed6.mp4' }, defaultVideoTrack: 'VI' },
    'sysd-7-4-presence-nhom': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/system-design/07-chat-va-online/07-04-cham-xanh-8f9bbf3b.mp4' }, defaultVideoTrack: 'VI' },
    'sysd-7-5-lab': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/system-design/07-chat-va-online/07-05-lab-41997a90.mp4' }, defaultVideoTrack: 'VI' },
    'sysd-8-4-kiem-toan': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/system-design/08-thanh-toan-va-vi/08-04-kiem-toan-c4eb3fb2.mp4' }, defaultVideoTrack: 'VI' },
    'sysd-8-5-lab': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/system-design/08-thanh-toan-va-vi/08-05-lab-68691d7d.mp4' }, defaultVideoTrack: 'VI' },
    'sysd-9-1-bai-toan': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/system-design/09-dat-ve/09-01-bai-toan-39f7aa87.mp4' }, defaultVideoTrack: 'VI' },
    'sysd-11-2-xu-ly': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/system-design/11-media-va-video/11-02-xu-ly-384f38cd.mp4' }, defaultVideoTrack: 'VI' },
    'sysd-11-4-lab': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/system-design/11-media-va-video/11-04-lab-113e0dd0.mp4' }, defaultVideoTrack: 'VI' },
  },
};
