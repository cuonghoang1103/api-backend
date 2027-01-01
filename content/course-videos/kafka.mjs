/**
 * Video track for the "kafka" course (01/01/2027).
 * Bài giảng tiếng Việt do kênh tự làm (vi: …) — gan-web.mts (video-bai-giang/xuat) tự điền theo thong-tin.json.
 *   node scripts/course-video-seed.mjs --file ./content/course-videos/kafka.mjs --apply
 */
export default {
  courseSlug: 'kafka',
  defaultVideoTrack: 'VI',
  lessons: {
    'kafka-0-8-bat-dau-tai-day': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kafka/00-vi-sao-co-kafka/00-01-kafka-la-gi-a2abb270.mp4' }, defaultVideoTrack: 'VI' },
    'kafka-0-2-cai-dat': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kafka/00-vi-sao-co-kafka/00-04-chay-kafka-tren-may-d30c09fc.mp4' }, defaultVideoTrack: 'VI' },
    'kafka-0-3-lab': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kafka/00-vi-sao-co-kafka/00-05-lab-cuu-luong-su-kien-4341bc6e.mp4' }, defaultVideoTrack: 'VI' },
    'kafka-0-9-bat-dau-khi-nao-can': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kafka/00-vi-sao-co-kafka/00-02-co-can-kafka-khong-c5023fa2.mp4' }, defaultVideoTrack: 'VI' },
    'kafka-1-2-broker-cluster': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kafka/01-khai-niem-cot-loi/01-02-broker-cum-kraft-bfb6f9bd.mp4' }, defaultVideoTrack: 'VI' },
    'kafka-1-3-replication': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kafka/01-khai-niem-cot-loi/01-03-ban-sao-isr-a2a90043.mp4' }, defaultVideoTrack: 'VI' },
    'kafka-1-4-luu-tru': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kafka/01-khai-niem-cot-loi/01-04-kafka-luu-tren-dia-576df629.mp4' }, defaultVideoTrack: 'VI' },
    'kafka-1-5-lab': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kafka/01-khai-niem-cot-loi/01-05-lab-kiem-toan-cum-7fe5f7d2.mp4' }, defaultVideoTrack: 'VI' },
    'kafka-2-1-producer-co-ban': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kafka/02-producer/02-01-producer-gui-mot-tin-1e6d55cc.mp4' }, defaultVideoTrack: 'VI' },
    'kafka-2-2-key-partition': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kafka/02-producer/02-02-khoa-va-partition-9915ebf2.mp4' }, defaultVideoTrack: 'VI' },
    'kafka-2-3-acks-retry': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kafka/02-producer/02-03-acks-va-thu-lai-21a34eb7.mp4' }, defaultVideoTrack: 'VI' },
    'kafka-2-4-idempotent-batch': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kafka/02-producer/02-04-idempotence-va-gom-lo-09bd923f.mp4' }, defaultVideoTrack: 'VI' },
    'kafka-2-5-lab': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kafka/02-producer/02-05-lab-cuu-producer-179c468e.mp4' }, defaultVideoTrack: 'VI' },
    'kafka-3-1-consumer-co-ban': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kafka/03-consumer-group/03-01-consumer-dau-tien-9afc6623.mp4' }, defaultVideoTrack: 'VI' },
    'kafka-3-3-commit-offset': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kafka/03-consumer-group/03-03-commit-offset-066f3145.mp4' }, defaultVideoTrack: 'VI' },
    'kafka-3-4-rebalance': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kafka/03-consumer-group/03-04-rebalance-42603702.mp4' }, defaultVideoTrack: 'VI' },
    'kafka-3-5-lab': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kafka/03-consumer-group/03-05-lab-nhom-doc-9ee72c89.mp4' }, defaultVideoTrack: 'VI' },
    'kafka-4-2-idempotent-consumer': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kafka/04-dam-bao-giao-nhan/04-02-idempotent-consumer-92e24de5.mp4' }, defaultVideoTrack: 'VI' },
    'kafka-4-4-thu-tu-dlq': { vi: { url: 'https://media.cuongthai.com/videos/bai-giang/kafka/04-dam-bao-giao-nhan/04-04-thu-tu-dlq-f3d71727.mp4' }, defaultVideoTrack: 'VI' },
  },
};
