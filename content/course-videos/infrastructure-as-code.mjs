/**
 * Video track for the "infrastructure-as-code" course (22/12/2026).
 * Bài giảng tiếng Việt do kênh tự làm (vi: …) — gan-web.mts (video-bai-giang/xuat) tự điền theo thong-tin.json.
 *   node scripts/course-video-seed.mjs --file ./content/course-videos/infrastructure-as-code.mjs --apply
 */
export default {
  courseSlug: 'infrastructure-as-code',
  defaultVideoTrack: 'VI',
  lessons: {
    'iac-0-8-bat-dau-tai-day': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/infrastructure-as-code/00-bat-dau-tai-day/00-01-bat-dau-tai-day-3e43e0f4.mp4' }, defaultVideoTrack: 'VI' },
    'iac-0-9-bat-dau-hoc-xong': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/infrastructure-as-code/00-bat-dau-tai-day/00-02-bat-dau-hoc-xong-b2b78ea6.mp4' }, defaultVideoTrack: 'VI' },
    'iac-0-1-lab': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/infrastructure-as-code/00-dung-lab/00-01-dung-lab-d53dec5b.mp4' }, defaultVideoTrack: 'VI' },
    'iac-1-2-cap-phat-cau-hinh': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/infrastructure-as-code/01-nen-tang-iac/01-02-cap-phat-cau-hinh-d3800214.mp4' }, defaultVideoTrack: 'VI' },
    'iac-1-3-chon': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/infrastructure-as-code/01-nen-tang-iac/01-03-toan-canh-cong-cu-iac-1b330bfc.mp4' }, defaultVideoTrack: 'VI' },
    'iac-1-4-git': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/infrastructure-as-code/01-nen-tang-iac/01-04-quy-trinh-iac-git-pr-plan-fad216ac.mp4' }, defaultVideoTrack: 'VI' },
    'iac-1-5-pulumi-cdk': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/infrastructure-as-code/01-nen-tang-iac/01-05-pulumi-va-cdk-e0c96339.mp4' }, defaultVideoTrack: 'VI' },
    'iac-1-1-khai-bao': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/infrastructure-as-code/01-tu-duy-khai-bao/01-01-khai-bao-6344b4d5.mp4' }, defaultVideoTrack: 'VI' },
    'iac-2-2-hcl': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/infrastructure-as-code/02-ngon-ngu-hcl/02-02-hcl-2e54e0e0.mp4' }, defaultVideoTrack: 'VI' },
  },
};
