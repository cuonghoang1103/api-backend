/**
 * Video track for the "kubernetes" course (15/12/2026).
 * Bài giảng tiếng Việt do kênh tự làm (vi: …) — gan-web.mts (video-bai-giang/xuat) tự điền theo thong-tin.json.
 *   node scripts/course-video-seed.mjs --file ./content/course-videos/kubernetes.mjs --apply
 */
export default {
  courseSlug: 'kubernetes',
  defaultVideoTrack: 'VI',
  lessons: {
    'k8s-0-8-bat-dau-tai-day': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes/00-vi-sao-kubernetes/00-01-kubernetes-la-gi-62fb0d31.mp4' }, defaultVideoTrack: 'VI'},
    'k8s-0-9-bat-dau-khi-khong-co': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes/00-vi-sao-kubernetes/00-02-khi-nao-khong-can-kubernetes-35fef758.mp4' }, defaultVideoTrack: 'VI'},
    'k8s-0-2-kien-truc': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes/00-vi-sao-kubernetes/00-04-kien-truc-e3013dbd.mp4' }, defaultVideoTrack: 'VI'},
    'k8s-1-1-pod': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes/01-pod-va-kubectl/01-01-pod-05aeb5df.mp4' }, defaultVideoTrack: 'VI'},
    'k8s-1-2-kubectl': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes/01-pod-va-kubectl/01-02-kubectl-e70868d3.mp4' }, defaultVideoTrack: 'VI'},
    'k8s-1-3-yaml': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes/01-pod-va-kubectl/01-03-manifest-99356704.mp4' }, defaultVideoTrack: 'VI'},
    'k8s-1-4-label': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes/01-pod-va-kubectl/01-04-label-1925a1ee.mp4' }, defaultVideoTrack: 'VI'},
    'k8s-2-1-deployment': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes/02-deployment/02-01-deployment-b143ec48.mp4' }, defaultVideoTrack: 'VI'},
    'k8s-2-2-rollout': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes/02-deployment/02-02-rollout-4b119373.mp4' }, defaultVideoTrack: 'VI'},
    'k8s-2-3-chien-luoc': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes/02-deployment/02-03-chien-luoc-ba895fc2.mp4' }, defaultVideoTrack: 'VI'},
    'k8s-2-4-jobs': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes/02-deployment/02-04-jobs-a8e3172f.mp4' }, defaultVideoTrack: 'VI'},
    'k8s-3-1-service': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes/03-service-va-mang/03-01-service-c8e24e02.mp4' }, defaultVideoTrack: 'VI'},
    'k8s-3-2-dns': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes/03-service-va-mang/03-02-dns-c8b18bdf.mp4' }, defaultVideoTrack: 'VI'},
    'k8s-3-4-gateway': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes/03-service-va-mang/03-04-gateway-bc20d25b.mp4' }, defaultVideoTrack: 'VI'},
    'k8s-4-1-configmap': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes/04-cau-hinh-va-bi-mat/04-01-configmap-b503b88c.mp4' }, defaultVideoTrack: 'VI'},
    'k8s-4-2-secret': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes/04-cau-hinh-va-bi-mat/04-02-secret-dea601d7.mp4' }, defaultVideoTrack: 'VI'},
    'k8s-9-1-go-loi': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes/09-quan-sat-va-go-loi/09-01-go-loi-e53b6c91.mp4' }, defaultVideoTrack: 'VI'},
  },
};
