/**
 * Video track for the "devsecops" course (15/12/2026).
 * Bài giảng tiếng Việt do kênh tự làm (vi: …) — gan-web.mts (video-bai-giang/xuat) tự điền theo thong-tin.json.
 *   node scripts/course-video-seed.mjs --file ./content/course-videos/devsecops.mjs --apply
 */
export default {
  courseSlug: 'devsecops',
  defaultVideoTrack: 'VI',
  lessons: {
    'dso-0-1-lab': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/devsecops/00-dung-lab/00-01-dung-lab-2cbc6783.mp4' }, defaultVideoTrack: 'VI'},
    'dso-1-4-champions': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/devsecops/01-nen-tang-quy-trinh-va-con-nguoi/01-04-champions-0fe22b91.mp4' }, defaultVideoTrack: 'VI'},
    'dso-0-9-bat-dau-hoc-xong': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/devsecops/00-bat-dau-tai-day/00-02-bat-dau-hoc-xong-ff38721b.mp4' }, defaultVideoTrack: 'VI'},
    'dso-1-3-canh-bao': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/devsecops/01-nen-tang-va-ban-do/01-03-canh-bao-f35b7a15.mp4' }, defaultVideoTrack: 'VI'},
    'dso-2-2-pre-commit': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/devsecops/02-bi-mat-trong-duong-ong/02-02-hook-pre-commit-gitleaks-9961d03e.mp4' }, defaultVideoTrack: 'VI'},
    'dso-2-3-quet-lich-su': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/devsecops/02-bi-mat-va-quet-ma/02-03-quet-lich-su-3dff7a7e.mp4' }, defaultVideoTrack: 'VI'},
    'dso-2-4-push-protection': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/devsecops/02-bi-mat-va-quet-ma/02-04-push-protection-33cc3f36.mp4' }, defaultVideoTrack: 'VI'},
    'dso-0-8-bat-dau-tai-day': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/devsecops/00-bat-dau-tai-day/00-01-bat-dau-tai-day-92d40957.mp4' }, defaultVideoTrack: 'VI'},
    'dso-1-2-ban-do': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/devsecops/01-nen-tang-va-ban-do/01-02-ban-do-cong-a1474a82.mp4' }, defaultVideoTrack: 'VI'},
    'dso-2-1-neu-da-hoc': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/devsecops/02-bi-mat-trong-duong-ong/02-01-bi-mat-song-o-dau-eb8e4ff1.mp4' }, defaultVideoTrack: 'VI'},
    'dso-0-2-lab': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/devsecops/00-mo-dau-devsecops/00-04-lab-mo-hinh-de-doa-4c4bb413.mp4' }, defaultVideoTrack: 'VI'},
    'dso-1-5-lab': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/devsecops/01-cong-bao-mat-trong-sdlc/01-05-lab-dung-cong-chi-chan-loi-moi-0462cde5.mp4' }, defaultVideoTrack: 'VI'},
    'dso-1-1-sdlc': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/devsecops/01-vong-doi-va-duong-ong/01-01-sdl-ssdf-samm-5bdad098.mp4' }, defaultVideoTrack: 'VI' },
    'dso-9-4-lab': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/devsecops/09-chinh-sach-va-tuan-thu/09-04-lab-may-soat-ve-b5d98c1f.mp4' }, defaultVideoTrack: 'VI' },
  },
};
