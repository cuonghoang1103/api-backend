/**
 * Video track for the "cloud-container-security" course (28/12/2026).
 * Bài giảng tiếng Việt do kênh tự làm (vi: …) — gan-web.mts (video-bai-giang/xuat) tự điền theo thong-tin.json.
 *   node scripts/course-video-seed.mjs --file ./content/course-videos/cloud-container-security.mjs --apply
 */
export default {
  courseSlug: 'cloud-container-security',
  defaultVideoTrack: 'VI',
  lessons: {
    'ccs-0-9-bat-dau-hoc-xong': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/cloud-container-security/00-bao-mat-cloud-container/00-02-bat-dau-hoc-xong-a2cd4930.mp4' }, defaultVideoTrack: 'VI'},
    'ccs-0-8-bat-dau-tai-day': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/cloud-container-security/00-vi-sao-bao-mat-cloud-container/00-01-bat-dau-tai-day-9d7a2e14.mp4' }, defaultVideoTrack: 'VI'},
    'ccs-2-1-neu-da-hoc-aws': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/cloud-container-security/02-iam-chuyen-sau/02-01-cot-loi-iam-trong-muoi-phut-50c62605.mp4' }, defaultVideoTrack: 'VI'},
    'ccs-0-1-lab': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/cloud-container-security/00-chuan-bi-lab/00-01-dung-lab-9371314f.mp4' }, defaultVideoTrack: 'VI'},
    'ccs-1-1-shared-responsibility': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/cloud-container-security/01-mo-hinh-trach-nhiem-va-de-doa/01-01-shared-responsibility-b069a225.mp4' }, defaultVideoTrack: 'VI'},
    'ccs-1-2-ke-tan-cong': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/cloud-container-security/01-mo-hinh-trach-nhiem-va-de-doa/01-02-ke-tan-cong-900a236a.mp4' }, defaultVideoTrack: 'VI'},
    'ccs-1-3-metadata': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/cloud-container-security/01-mo-hinh-trach-nhiem-va-de-doa/01-03-metadata-aa56f7dd.mp4' }, defaultVideoTrack: 'VI'},
    'ccs-2-2-chinh-sach': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/cloud-container-security/02-iam-chuyen-sau/02-02-doc-va-viet-chinh-sach-ec586732.mp4' }, defaultVideoTrack: 'VI'},
    'ccs-3-2-url-ky': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/cloud-container-security/03-bao-mat-luu-tru-va-bucket/03-02-url-ky-76a6b52d.mp4' }, defaultVideoTrack: 'VI'},
    'ccs-3-3-ma-hoa': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/cloud-container-security/03-bao-mat-luu-tru-va-bucket/03-03-ma-hoa-a4e9ed38.mp4' }, defaultVideoTrack: 'VI'},
    'ccs-4-1-neu-da-hoc-web': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/cloud-container-security/04-quan-ly-bi-mat-va-khoa/04-01-noi-bi-mat-khong-duoc-o-56d2edd8.mp4' }, defaultVideoTrack: 'VI'},
    'ccs-5-1-neu-da-hoc-docker': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/cloud-container-security/05-bao-mat-container-va-image/05-01-neu-da-hoc-docker-110c43db.mp4' }, defaultVideoTrack: 'VI'},
    'ccs-5-2-trivy': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/cloud-container-security/05-bao-mat-container-va-image/05-02-trivy-d66677e3.mp4' }, defaultVideoTrack: 'VI'},
    'ccs-5-5-ky-anh': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/cloud-container-security/05-bao-mat-image-va-registry/05-05-ky-va-kiem-chu-ky-image-bang-cosign-ee3aed21.mp4' }, defaultVideoTrack: 'VI'},
    'ccs-1-4-nhat-ky-cloud': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/cloud-container-security/01-mo-hinh-trach-nhiem-va-de-doa/01-04-nhat-ky-cloud-a979068d.mp4' }, defaultVideoTrack: 'VI'},
    'ccs-2-5-tai-khoan': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/cloud-container-security/02-danh-tinh-va-tai-khoan-dam-may/02-05-tai-khoan-d7bfaafd.mp4' }, defaultVideoTrack: 'VI'},
    'ccs-2-4-khoa-may': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/cloud-container-security/02-iam-chuyen-sau/02-04-khoa-may-74a3e0fd.mp4' }, defaultVideoTrack: 'VI'},
    'ccs-4-3-kms': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/cloud-container-security/04-quan-ly-bi-mat/04-03-kms-va-ma-hoa-phong-bi-db812130.mp4' }, defaultVideoTrack: 'VI'},
    'ccs-4-4-xoay-vong': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/cloud-container-security/04-quan-ly-bi-mat/04-04-xoay-vong-thu-hoi-lo-khoa-d7b5fcbf.mp4' }, defaultVideoTrack: 'VI'},
    'ccs-5-3-distroless': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/cloud-container-security/05-bao-mat-container-va-image/05-03-distroless-92fbd675.mp4' }, defaultVideoTrack: 'VI'},
    'ccs-5-4-registry': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/cloud-container-security/05-bao-mat-image-va-registry/05-04-registry-0a56c1c5.mp4' }, defaultVideoTrack: 'VI'},
    'ccs-6-3-capabilities': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/cloud-container-security/06-co-lap-va-quyen-han-container/06-03-capabilities-744fa758.mp4' }, defaultVideoTrack: 'VI'},
    'ccs-6-5-read-only': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/cloud-container-security/06-gia-co-container-runtime/06-05-filesystem-chi-doc-gioi-han-tai-nguyen-tmpfs-497e7378.mp4' }, defaultVideoTrack: 'VI'},
    'ccs-3-1-bucket-lo': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/cloud-container-security/03-bao-mat-luu-tru-va-bucket/03-01-bucket-lo-d5237c39.mp4' }, defaultVideoTrack: 'VI'},
    'ccs-4-2-kho-bi-mat': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/cloud-container-security/04-quan-ly-bi-mat/04-02-kho-bi-mat-a3fa847d.mp4' }, defaultVideoTrack: 'VI'},
    'ccs-6-1-co-lap': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/cloud-container-security/06-bao-mat-container-luc-chay/06-01-co-lap-namespace-cgroup-kernel-19ae5f7e.mp4' }, defaultVideoTrack: 'VI'},
    'ccs-6-4-seccomp-apparmor': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/cloud-container-security/06-co-lap-va-quyen-han-container/06-04-seccomp-apparmor-28120a30.mp4' }, defaultVideoTrack: 'VI'},
    'ccs-7-2-kien-truc': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/cloud-container-security/07-bao-mat-kubernetes/07-02-be-mat-tan-cong-k8s-df8c4a2c.mp4' }, defaultVideoTrack: 'VI'},
    'ccs-7-3-rbac-sau': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/cloud-container-security/07-bao-mat-kubernetes/07-03-rbac-sau-57274920.mp4' }, defaultVideoTrack: 'VI'},
    'ccs-7-1-neu-da-hoc-k8s': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/cloud-container-security/07-bao-mat-kubernetes-control-plane/07-01-neu-da-hoc-k8s-62fefc6c.mp4' }, defaultVideoTrack: 'VI'},
    'ccs-6-2-non-root': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/cloud-container-security/06-co-lap-va-quyen-han-container/06-02-non-root-rootless-userns-podman-5257091a.mp4' }, defaultVideoTrack: 'VI' },
  },
};
