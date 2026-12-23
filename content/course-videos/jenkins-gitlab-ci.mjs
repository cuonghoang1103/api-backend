/**
 * Video track for the "jenkins-gitlab-ci" course (22/12/2026).
 * Bài giảng tiếng Việt do kênh tự làm (vi: …) — gan-web.mts (video-bai-giang/xuat) tự điền theo thong-tin.json.
 *   node scripts/course-video-seed.mjs --file ./content/course-videos/jenkins-gitlab-ci.mjs --apply
 */
export default {
  courseSlug: 'jenkins-gitlab-ci',
  defaultVideoTrack: 'VI',
  lessons: {
    'jgc-0-9-bat-dau-khi-khong-co': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/jenkins-gitlab-ci/00-vi-sao-jenkins-va-gitlab-ci/00-02-bat-dau-khi-khong-co-67b614f8.mp4' }, defaultVideoTrack: 'VI'},
    'jgc-0-1-lab': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/jenkins-gitlab-ci/00-vi-sao-jenkins-va-gitlab-ci/00-03-dung-lab-5df15c6b.mp4' }, defaultVideoTrack: 'VI'},
    'jgc-0-2-lab': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/jenkins-gitlab-ci/00-vi-sao-jenkins-va-gitlab-ci/00-04-lab-ban-giao-5898e781.mp4' }, defaultVideoTrack: 'VI'},
    'jgc-1-1-neu-da-hoc-gha': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/jenkins-gitlab-ci/01-kien-truc-jenkins/01-01-neu-da-hoc-gha-eeee09c9.mp4' }, defaultVideoTrack: 'VI'},
    'jgc-1-2-controller-agent': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/jenkins-gitlab-ci/01-kien-truc-jenkins/01-02-controller-agent-cd537afa.mp4' }, defaultVideoTrack: 'VI'},
    'jgc-1-5-lab': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/jenkins-gitlab-ci/01-kien-truc-jenkins/01-05-lab-kiem-ke-jenkins-moc-1-44c456ab.mp4' }, defaultVideoTrack: 'VI'},
    'jgc-2-1-cau-truc': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/jenkins-gitlab-ci/02-jenkinsfile-declarative/02-01-bo-khung-88d87252.mp4' }, defaultVideoTrack: 'VI'},
    'jgc-2-2-dieu-kien': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/jenkins-gitlab-ci/02-jenkinsfile-declarative/02-02-dieu-kien-dd5ae37c.mp4' }, defaultVideoTrack: 'VI'},
    'jgc-2-3-song-song': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/jenkins-gitlab-ci/02-jenkinsfile-declarative/02-03-song-song-7acf726d.mp4' }, defaultVideoTrack: 'VI'},
    'jgc-2-4-trigger': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/jenkins-gitlab-ci/02-jenkinsfile-declarative/02-04-trigger-b0be22b8.mp4' }, defaultVideoTrack: 'VI'},
    'jgc-2-5-post': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/jenkins-gitlab-ci/02-jenkinsfile-declarative/02-05-post-bao-cao-artifact-4a0e3e11.mp4' }, defaultVideoTrack: 'VI'},
    'jgc-2-6-groovy': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/jenkins-gitlab-ci/02-jenkinsfile-declarative/02-06-groovy-script-sandbox-duyet-97c740e5.mp4' }, defaultVideoTrack: 'VI'},
    'jgc-2-7-lab': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/jenkins-gitlab-ci/02-jenkinsfile-declarative/02-07-lab-viet-lai-jenkinsfile-95361507.mp4' }, defaultVideoTrack: 'VI'},
    'jgc-3-1-docker-agent': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/jenkins-gitlab-ci/03-agent-docker-va-kubernetes/03-01-docker-agent-de9bcaa8.mp4' }, defaultVideoTrack: 'VI'},
    'jgc-3-2-k8s-agent': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/jenkins-gitlab-ci/03-agent-docker-va-kubernetes/03-02-k8s-agent-afad383f.mp4' }, defaultVideoTrack: 'VI'},
    'jgc-3-3-bao-mat-agent': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/jenkins-gitlab-ci/03-agent-docker-va-kubernetes/03-03-bao-mat-agent-11d56eb9.mp4' }, defaultVideoTrack: 'VI'},
    'jgc-3-4-lab': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/jenkins-gitlab-ci/03-agent-docker-va-kubernetes/03-04-lab-xep-build-dung-agent-b885ddb6.mp4' }, defaultVideoTrack: 'VI'},
    'jgc-4-1-neu-da-hoc': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/jenkins-gitlab-ci/04-credentials-va-bi-mat/04-01-neu-da-hoc-ae17cc39.mp4' }, defaultVideoTrack: 'VI'},
    'jgc-4-2-credentials': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/jenkins-gitlab-ci/04-credentials-va-bi-mat/04-02-loai-pham-vi-withcredentials-fecd0ec2.mp4' }, defaultVideoTrack: 'VI'},
    'jgc-4-3-ro-ri': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/jenkins-gitlab-ci/04-credentials-va-bi-mat/04-03-ro-ri-e0f6b25c.mp4' }, defaultVideoTrack: 'VI'},
    'jgc-4-4-ben-ngoai': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/jenkins-gitlab-ci/04-credentials-va-bi-mat/04-04-kho-bi-mat-ben-ngoai-de915875.mp4' }, defaultVideoTrack: 'VI'},
    'jgc-4-5-lab': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/jenkins-gitlab-ci/04-credentials-va-bi-mat/04-05-lab-credential-khong-lot-log-3c855cbf.mp4' }, defaultVideoTrack: 'VI'},
    'jgc-5-1-shared-library': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/jenkins-gitlab-ci/05-jenkins-o-quy-mo-doi/05-01-shared-library-9cf70c48.mp4' }, defaultVideoTrack: 'VI'},
    'jgc-5-2-jcasc': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/jenkins-gitlab-ci/05-jenkins-o-quy-mo-doi/05-02-jcasc-d286160d.mp4' }, defaultVideoTrack: 'VI'},
    'jgc-8-2-environments': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/jenkins-gitlab-ci/08-phat-hanh-voi-gitlab/08-02-environment-duyet-tay-b24f74ac.mp4' }, defaultVideoTrack: 'VI'},
    'jgc-0-8-bat-dau-tai-day': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/jenkins-gitlab-ci/00-vi-sao-jenkins-va-gitlab-ci/00-01-bat-dau-tai-day-72e3ae9c.mp4' }, defaultVideoTrack: 'VI'},
    'jgc-1-3-jenkins-home': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/jenkins-gitlab-ci/01-kien-truc-jenkins/01-03-jenkins-home-254cb85a.mp4' }, defaultVideoTrack: 'VI'},
    'jgc-1-4-freestyle-vs-pipeline': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/jenkins-gitlab-ci/01-kien-truc-jenkins/01-04-freestyle-vs-pipeline-db2f67ea.mp4' }, defaultVideoTrack: 'VI' },
    'jgc-10-3-giam-sat': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/jenkins-gitlab-ci/10-van-hanh-nen-ci/10-03-giam-sat-762c307c.mp4' }, defaultVideoTrack: 'VI' },
    'jgc-10-5-kho-artifact': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/jenkins-gitlab-ci/10-van-hanh-nen-ci/10-05-kho-artifact-1bce4332.mp4' }, defaultVideoTrack: 'VI' },
    'jgc-10-4-su-co': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/jenkins-gitlab-ci/10-van-hanh-nen-ci/10-04-su-co-2d93ba4e.mp4' }, defaultVideoTrack: 'VI' },
    'jgc-11-2-cau-hoi-gitlab': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/jenkins-gitlab-ci/11-phong-van/11-02-cau-hoi-gitlab-871d32b7.mp4' }, defaultVideoTrack: 'VI' },
    'jgc-11-3-cau-chuyen': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/jenkins-gitlab-ci/11-phong-van/11-03-cau-chuyen-15b0af64.mp4' }, defaultVideoTrack: 'VI' },
  },
};
