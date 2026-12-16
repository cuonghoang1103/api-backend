/**
 * Video track for the "azure-devops" course (15/12/2026).
 * Bài giảng tiếng Việt do kênh tự làm (vi: …) — gan-web.mts (video-bai-giang/xuat) tự điền theo thong-tin.json.
 *   node scripts/course-video-seed.mjs --file ./content/course-videos/azure-devops.mjs --apply
 */
export default {
  courseSlug: 'azure-devops',
  defaultVideoTrack: 'VI',
  lessons: {
    'azd-1-5-quan-tri': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/azure-devops/01-nen-tang-va-quan-tri-azure/01-05-quan-tri-e1fbcb77.mp4' }, defaultVideoTrack: 'VI'},
    'azd-1-2-phan-cap': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/azure-devops/01-nen-tang-tai-nguyen/01-02-phan-cap-63da9351.mp4' }, defaultVideoTrack: 'VI'},
    'azd-2-1-entra': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/azure-devops/02-danh-tinh-va-phan-quyen/02-01-microsoft-entra-id-e54eeb22.mp4' }, defaultVideoTrack: 'VI'},
  },
};
