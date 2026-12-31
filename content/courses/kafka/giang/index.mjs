/** Bài nào có phần "học theo slide" (sinh bằng công cụ, chỉ thêm khi ảnh slide đã lên R2). */
import G00_1 from './kfk-00-1.mjs';
import G00_2 from './kfk-00-2.mjs';
import G00_3 from './kfk-00-3.mjs';
import G00_8 from './kfk-00-8.mjs';
import G00_9 from './kfk-00-9.mjs';
import G01_1 from './kfk-01-1.mjs';
import G01_2 from './kfk-01-2.mjs';
import G01_3 from './kfk-01-3.mjs';
import G01_4 from './kfk-01-4.mjs';
import G01_5 from './kfk-01-5.mjs';
import G02_1 from './kfk-02-1.mjs';
import G02_2 from './kfk-02-2.mjs';
import G02_3 from './kfk-02-3.mjs';
import G02_4 from './kfk-02-4.mjs';
import G02_5 from './kfk-02-5.mjs';
import G03_1 from './kfk-03-1.mjs';
import G03_2 from './kfk-03-2.mjs';
import G03_3 from './kfk-03-3.mjs';
import G03_4 from './kfk-03-4.mjs';
import G03_5 from './kfk-03-5.mjs';
import G04_1 from './kfk-04-1.mjs';
import G04_2 from './kfk-04-2.mjs';
import G04_3 from './kfk-04-3.mjs';
import G04_4 from './kfk-04-4.mjs';
import G04_5 from './kfk-04-5.mjs';
import G05_1 from './kfk-05-1.mjs';
import G05_2 from './kfk-05-2.mjs';
import G05_3 from './kfk-05-3.mjs';
import G05_4 from './kfk-05-4.mjs';
import G05_5 from './kfk-05-5.mjs';
import G06_1 from './kfk-06-1.mjs';
import G06_2 from './kfk-06-2.mjs';
import G06_3 from './kfk-06-3.mjs';
import G06_4 from './kfk-06-4.mjs';
import G06_5 from './kfk-06-5.mjs';
import G07_1 from './kfk-07-1.mjs';
import G07_2 from './kfk-07-2.mjs';
import G07_3 from './kfk-07-3.mjs';
import G07_4 from './kfk-07-4.mjs';
import G07_5 from './kfk-07-5.mjs';
import G08_1 from './kfk-08-1.mjs';
import G08_2 from './kfk-08-2.mjs';
import G08_3 from './kfk-08-3.mjs';
import G08_4 from './kfk-08-4.mjs';
import G08_5 from './kfk-08-5.mjs';
import G09_1 from './kfk-09-1.mjs';
import G09_2 from './kfk-09-2.mjs';
import G09_3 from './kfk-09-3.mjs';
import G09_4 from './kfk-09-4.mjs';
import G09_5 from './kfk-09-5.mjs';
import G10_1 from './kfk-10-1.mjs';
import G10_2 from './kfk-10-2.mjs';
import G10_3 from './kfk-10-3.mjs';
import G10_4 from './kfk-10-4.mjs';
import G10_5 from './kfk-10-5.mjs';
import G11_1 from './kfk-11-1.mjs';
import G11_2 from './kfk-11-2.mjs';
import G11_3 from './kfk-11-3.mjs';
import G11_4 from './kfk-11-4.mjs';

export const GIANG = {
  'kafka-0-1-mo-hinh': G00_1,
  'kafka-0-2-cai-dat': G00_2,
  'kafka-0-3-lab': G00_3,
  'kafka-0-8-bat-dau-tai-day': G00_8,
  'kafka-0-9-bat-dau-khi-nao-can': G00_9,
  'kafka-1-1-topic-partition': G01_1,
  'kafka-1-2-broker-cluster': G01_2,
  'kafka-1-3-replication': G01_3,
  'kafka-1-4-luu-tru': G01_4,
  'kafka-1-5-lab': G01_5,
  'kafka-2-1-producer-co-ban': G02_1,
  'kafka-2-2-key-partition': G02_2,
  'kafka-2-3-acks-retry': G02_3,
  'kafka-2-4-idempotent-batch': G02_4,
  'kafka-2-5-lab': G02_5,
  'kafka-3-1-consumer-co-ban': G03_1,
  'kafka-3-2-consumer-group': G03_2,
  'kafka-3-3-commit-offset': G03_3,
  'kafka-3-4-rebalance': G03_4,
  'kafka-3-5-lab': G03_5,
  'kafka-4-1-ba-muc': G04_1,
  'kafka-4-2-idempotent-consumer': G04_2,
  'kafka-4-3-transaction': G04_3,
  'kafka-4-4-thu-tu-dlq': G04_4,
  'kafka-4-5-lab': G04_5,
  'kafka-5-1-thiet-ke-su-kien': G05_1,
  'kafka-5-2-so-partition': G05_2,
  'kafka-5-3-schema': G05_3,
  'kafka-5-4-retention-compaction': G05_4,
  'kafka-5-5-lab': G05_5,
  'kafka-6-1-spring-kafka': G06_1,
  'kafka-6-2-spring-loi': G06_2,
  'kafka-6-3-node-kafkajs': G06_3,
  'kafka-6-4-test': G06_4,
  'kafka-6-5-lab': G06_5,
  'kafka-7-1-connect': G07_1,
  'kafka-7-2-cdc-debezium': G07_2,
  'kafka-7-3-outbox': G07_3,
  'kafka-7-4-sink': G07_4,
  'kafka-7-5-lab': G07_5,
  'kafka-8-1-kafka-streams': G08_1,
  'kafka-8-2-window-join': G08_2,
  'kafka-8-3-ksqldb-flink': G08_3,
  'kafka-8-4-event-sourcing': G08_4,
  'kafka-8-5-lab': G08_5,
  'kafka-9-1-giam-sat': G09_1,
  'kafka-9-2-bao-mat': G09_2,
  'kafka-9-3-mo-rong': G09_3,
  'kafka-9-4-managed': G09_4,
  'kafka-9-5-lab': G09_5,
  'kafka-10-1-so-sanh': G10_1,
  'kafka-10-2-su-co': G10_2,
  'kafka-10-3-system-design': G10_3,
  'kafka-10-4-phong-van': G10_4,
  'kafka-10-5-lab': G10_5,
  'kafka-11-1-thiet-ke': G11_1,
  'kafka-11-2-xay-dung': G11_2,
  'kafka-11-3-van-hanh': G11_3,
  'kafka-11-4-tong-ket': G11_4,
};
