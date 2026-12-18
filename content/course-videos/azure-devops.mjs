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
    'azd-1-4-chi-phi': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/azure-devops/01-nen-tang-azure/01-04-chi-phi-26764b81.mp4' }, defaultVideoTrack: 'VI'},
    'azd-1-3-arm': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/azure-devops/01-nen-tang-tai-nguyen/01-03-arm-841c5fac.mp4' }, defaultVideoTrack: 'VI'},
    'azd-0-8-bat-dau-tai-day': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/azure-devops/00-bat-dau/00-01-bat-dau-tai-day-1c984f8e.mp4' }, defaultVideoTrack: 'VI'},
    'azd-10-2-terraform-azurerm': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/azure-devops/10-ha-tang-bang-ma/10-02-terraform-azurerm-0936a102.mp4' }, defaultVideoTrack: 'VI'},
    'azd-2-2-rbac': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/azure-devops/02-danh-tinh-va-phan-quyen/02-02-azure-rbac-9ca47e2a.mp4' }, defaultVideoTrack: 'VI'},
    'azd-4-5-aci': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/azure-devops/04-compute-va-container/04-05-aci-0bb522d8.mp4' }, defaultVideoTrack: 'VI'},
    'azd-4-2-vmss': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/azure-devops/04-compute-va-scale/04-02-san-sang-va-mo-rong-3d431911.mp4' }, defaultVideoTrack: 'VI'},
    'azd-12-3-van-hanh': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/azure-devops/12-du-an-cuoi-khoa-labflow/12-03-van-hanh-0f2fb699.mp4' }, defaultVideoTrack: 'VI'},
    'azd-4-1-vm': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/azure-devops/04-compute-vm-vmss/04-01-virtual-machines-3117f1f3.mp4' }, defaultVideoTrack: 'VI'},
    'azd-5-3-aks-deploy': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/azure-devops/05-container-va-aks/05-03-aks-deploy-d74f38ab.mp4' }, defaultVideoTrack: 'VI'},
    'azd-3-4-dns-bastion-vpn': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/azure-devops/03-mang-tren-azure/03-04-dns-bastion-vpn-3206c88d.mp4' }, defaultVideoTrack: 'VI'},
    'azd-12-1-ha-tang': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/azure-devops/12-du-an-cuoi-khoa/12-01-ha-tang-b4074377.mp4' }, defaultVideoTrack: 'VI'},
    'azd-6-2-du-phong-files': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/azure-devops/06-luu-tru-va-du-lieu/06-02-du-phong-files-3fe3f800.mp4' }, defaultVideoTrack: 'VI'},
    'azd-6-4-key-vault': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/azure-devops/06-luu-tru-va-du-lieu/06-04-key-vault-7e0e8f61.mp4' }, defaultVideoTrack: 'VI'},
    'azd-8-2-repos': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/azure-devops/08-azure-boards-va-repos/08-02-azure-repos-chinh-sach-nhanh-7aad6a29.mp4' }, defaultVideoTrack: 'VI'},
    'azd-10-1-bicep': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/azure-devops/10-ha-tang-bang-ma/10-01-bicep-5509cce3.mp4' }, defaultVideoTrack: 'VI'},
    'azd-6-1-storage': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/azure-devops/06-luu-tru-va-du-lieu/06-01-storage-da70e474.mp4' }, defaultVideoTrack: 'VI'},
    'azd-7-1-monitor': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/azure-devops/07-giam-sat-va-van-hanh/07-01-azure-monitor-log-analytics-66fa0ed9.mp4' }, defaultVideoTrack: 'VI'},
    'azd-0-1-lab': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/azure-devops/00-bat-dau/00-03-lab-e02be853.mp4' }, defaultVideoTrack: 'VI'},
    'azd-11-1-chung-chi': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/azure-devops/11-chung-chi-va-phong-van/11-01-chung-chi-09f0379e.mp4' }, defaultVideoTrack: 'VI'},
    'azd-3-2-private': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/azure-devops/03-mang-azure/03-02-private-va-service-endpoint-ad6c8df4.mp4' }, defaultVideoTrack: 'VI'},
    'azd-5-2-aks': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/azure-devops/05-container-aks/05-02-aks-6df3eb1a.mp4' }, defaultVideoTrack: 'VI' },
    'azd-6-3-database': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/azure-devops/06-luu-tru-va-du-lieu/06-03-database-f7ec15b3.mp4' }, defaultVideoTrack: 'VI' },
    'azd-9-6-artifacts': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/azure-devops/09-azure-pipelines/09-06-azure-artifacts-cccbfdae.mp4' }, defaultVideoTrack: 'VI' },
    'azd-10-3-pipeline-iac': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/azure-devops/10-iac-tren-azure/10-03-pipeline-iac-1bce8ca6.mp4' }, defaultVideoTrack: 'VI' },
    'azd-11-3-ho-so': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/azure-devops/11-chung-chi-phong-van-ho-so/11-03-ho-so-56f1aa0d.mp4' }, defaultVideoTrack: 'VI' },
    'azd-11-2-cau-hoi': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/azure-devops/11-on-tap-va-phong-van/11-02-cau-hoi-phong-van-79bb2674.mp4' }, defaultVideoTrack: 'VI' },
  },
};
