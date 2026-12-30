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
    'ai-1-3-an-toan': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/ai-coding/01-lam-viec-voi-agent/01-04-an-toan-c7ee6903.mp4' }, defaultVideoTrack: 'VI' },
    'ai-1-4-git-voi-agent': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/ai-coding/01-lam-viec-voi-agent/01-05-git-voi-agent-6a93d451.mp4' }, defaultVideoTrack: 'VI' },
    'ai-2-1-review': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/ai-coding/02-kiem-chung/02-01-review-92520cdf.mp4' }, defaultVideoTrack: 'VI' },
    'ai-2-2-test': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/ai-coding/02-kiem-chung/02-02-test-cc5f119a.mp4' }, defaultVideoTrack: 'VI' },
    'ai-2-3-ao-giac': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/ai-coding/02-kiem-chung/02-03-ao-giac-6db89276.mp4' }, defaultVideoTrack: 'VI' },
    'ai-2-4-bao-mat': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/ai-coding/02-kiem-chung/02-04-bao-mat-a4e28adb.mp4' }, defaultVideoTrack: 'VI' },
    'ai-2-5-tu-giai-thich': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/ai-coding/02-kiem-chung/02-05-tu-giai-thich-5cb63d94.mp4' }, defaultVideoTrack: 'VI' },
    'ai-3-1-gia-su': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/ai-coding/03-hoc-nhanh/03-01-gia-su-36746565.mp4' }, defaultVideoTrack: 'VI' },
    'ai-3-2-doc-code': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/ai-coding/03-hoc-nhanh/03-02-doc-code-041739b1.mp4' }, defaultVideoTrack: 'VI' },
    'ai-3-3-go-loi': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/ai-coding/03-hoc-nhanh/03-03-go-loi-fb529eae.mp4' }, defaultVideoTrack: 'VI' },
    'ai-3-4-tieng-anh': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/ai-coding/03-hoc-nhanh/03-04-tieng-anh-23f4b886.mp4' }, defaultVideoTrack: 'VI' },
    'ai-4-1-api-dau-tien': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/ai-coding/04-ngoai-cua-so-chat/04-01-goi-tu-script-17fa052c.mp4' }, defaultVideoTrack: 'VI' },
    'ai-4-2-streaming': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/ai-coding/04-ngoai-cua-so-chat/04-02-khong-ai-xem-c9389f49.mp4' }, defaultVideoTrack: 'VI' },
    'ai-4-3-cau-truc': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/ai-coding/04-ngoai-cua-so-chat/04-03-ket-qua-may-kiem-0f14e216.mp4' }, defaultVideoTrack: 'VI' },
    'ai-4-4-loi-gioi-han': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/ai-coding/04-ngoai-cua-so-chat/04-04-han-muc-ban-giao-4f9d642e.mp4' }, defaultVideoTrack: 'VI' },
    'ai-5-1-nguyen-tac': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/ai-coding/05-prompt-cho-viec-code/05-01-phieu-giao-viec-2ed7b396.mp4' }, defaultVideoTrack: 'VI' },
  },
};
