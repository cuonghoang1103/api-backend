/**
 * Video track for the "ai-coding" course (30/12/2026).
 * Bài giảng tiếng Việt do kênh tự làm (vi: …) — gan-web.mts (video-bai-giang/xuat) tự điền theo thong-tin.json.
 *   node scripts/course-video-seed.mjs --file ./content/course-videos/ai-coding.mjs --apply
 */
export default {
  courseSlug: 'ai-coding',
  defaultVideoTrack: 'VI',
  lessons: {
    'ai-0-8-bat-dau-tai-day': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/ai-coding/00-bat-dau/00-01-llm-va-agent-340f5b70.mp4' }, defaultVideoTrack: 'VI' },
    'ai-0-9-bat-dau-khi-khong-co': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/ai-coding/00-bat-dau/00-02-khi-ai-lam-sai-4ba2a1ea.mp4' }, defaultVideoTrack: 'VI' },
    'ai-0-1-llm-hoat-dong': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/ai-coding/00-bat-dau/00-03-llm-hoat-dong-93706e1d.mp4' }, defaultVideoTrack: 'VI' },
    'ai-0-2-chon-cong-cu': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/ai-coding/00-bat-dau/00-04-chon-cong-cu-e9514fc4.mp4' }, defaultVideoTrack: 'VI' },
    'ai-0-3-du-an-lab': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/ai-coding/00-bat-dau/00-05-du-an-lab-f060ab97.mp4' }, defaultVideoTrack: 'VI' },
    'ai-1-8-bat-dau': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/ai-coding/01-lam-viec-voi-agent/01-01-buoi-dau-a057aa11.mp4' }, defaultVideoTrack: 'VI' },
    'ai-1-1-giao-viec': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/ai-coding/01-lam-viec-voi-agent/01-02-giao-viec-72914dfc.mp4' }, defaultVideoTrack: 'VI' },
  },
};
