/**
 * Video track for the "kubernetes-admin-cka" course (15/12/2026).
 * Bài giảng tiếng Việt do kênh tự làm (vi: …) — gan-web.mts (video-bai-giang/xuat) tự điền theo thong-tin.json.
 *   node scripts/course-video-seed.mjs --file ./content/course-videos/kubernetes-admin-cka.mjs --apply
 */
export default {
  courseSlug: 'kubernetes-admin-cka',
  defaultVideoTrack: 'VI',
  lessons: {
    'cka-0-8-bat-dau-tai-day': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes-admin-cka/00-vi-sao-quan-tri-cum/00-01-bat-dau-tai-day-7d1f1ae6.mp4' }, defaultVideoTrack: 'VI'},
    'cka-0-9-bat-dau-khi-khong-co': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes-admin-cka/00-vi-sao-quan-tri-cum/00-02-bat-dau-khi-khong-co-f94d4162.mp4' }, defaultVideoTrack: 'VI'},
    'cka-0-1-lab': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes-admin-cka/00-vi-sao-quan-tri-cum/00-03-dung-lab-b7139659.mp4' }, defaultVideoTrack: 'VI'},
    'cka-2-1-chuan-bi-node': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes-admin-cka/02-dung-cum-bang-kubeadm/02-01-chuan-bi-node-f2d1e8be.mp4' }, defaultVideoTrack: 'VI'},
    'cka-2-3-cni-dau-tien': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes-admin-cka/02-dung-cum-bang-kubeadm/02-03-cni-dau-tien-5b721af7.mp4' }, defaultVideoTrack: 'VI'},
    'cka-2-5-ha-control-plane': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes-admin-cka/02-dung-cum-bang-kubeadm/02-05-ha-control-plane-abc83e7c.mp4' }, defaultVideoTrack: 'VI'},
    'cka-3-1-lech-phien-ban': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes-admin-cka/03-vong-doi-cum/03-01-lech-phien-ban-8291d6f4.mp4' }, defaultVideoTrack: 'VI'},
    'cka-3-2-nang-cap': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes-admin-cka/03-vong-doi-cum/03-02-nang-cap-4dfcc9f3.mp4' }, defaultVideoTrack: 'VI'},
    'cka-3-3-drain-cordon': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes-admin-cka/03-vong-doi-cum/03-03-drain-cordon-fdf042ea.mp4' }, defaultVideoTrack: 'VI'},
    'cka-3-4-them-bot-node': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes-admin-cka/03-vong-doi-cum/03-04-them-bot-node-093eef06.mp4' }, defaultVideoTrack: 'VI'},
    'cka-4-1-etcdctl': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes-admin-cka/04-etcd/04-01-etcdctl-3ca8ba1b.mp4' }, defaultVideoTrack: 'VI'},
    'cka-4-2-snapshot': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes-admin-cka/04-etcd/04-02-snapshot-73205135.mp4' }, defaultVideoTrack: 'VI'},
    'cka-4-3-khoi-phuc': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes-admin-cka/04-etcd/04-03-khoi-phuc-etcd-17fdfd19.mp4' }, defaultVideoTrack: 'VI'},
    'cka-2-2-kubeadm-init': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes-admin-cka/02-dung-cum-bang-kubeadm/02-02-kubeadm-init-63e0ddd1.mp4' }, defaultVideoTrack: 'VI'},
    'cka-2-4-kubeadm-config': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes-admin-cka/02-dung-cum-bang-kubeadm/02-04-kubeadm-config-7c090c31.mp4' }, defaultVideoTrack: 'VI'},
    'cka-1-5-kubelet-cri': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes-admin-cka/01-control-plane-tu-ben-trong/01-05-kubelet-cri-6b427936.mp4' }, defaultVideoTrack: 'VI'},
    'cka-1-1-neu-da-hoc-k8s': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes-admin-cka/01-control-plane-tu-ben-trong/01-01-neu-da-hoc-k8s-c8386147.mp4' }, defaultVideoTrack: 'VI'},
    'cka-1-2-apiserver': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes-admin-cka/01-control-plane-tu-ben-trong/01-02-apiserver-de140f3c.mp4' }, defaultVideoTrack: 'VI'},
    'cka-1-3-etcd': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes-admin-cka/01-control-plane-tu-ben-trong/01-03-etcd-bf3baa75.mp4' }, defaultVideoTrack: 'VI'},
    'cka-1-4-scheduler-controller': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes-admin-cka/01-control-plane-tu-ben-trong/01-04-scheduler-controller-935fb453.mp4' }, defaultVideoTrack: 'VI'},
    'cka-10-4-mang-hong': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes-admin-cka/10-go-loi-cum/10-04-mang-hong-347dfbee.mp4' }, defaultVideoTrack: 'VI'},
    'cka-11-1-addon-helm-kustomize': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes-admin-cka/11-mo-rong-cum/11-01-addon-helm-kustomize-5426dfca.mp4' }, defaultVideoTrack: 'VI'},
    'cka-11-2-crd-operator': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes-admin-cka/11-mo-rong-cum/11-02-crd-operator-84367bea.mp4' }, defaultVideoTrack: 'VI'},
    'cka-11-3-admission': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kubernetes-admin-cka/11-mo-rong-cum/11-03-admission-e2053d27.mp4' }, defaultVideoTrack: 'VI' },
  },
};
