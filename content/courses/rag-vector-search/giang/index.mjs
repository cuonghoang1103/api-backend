/** SINH bởi scripts/giang-hai-tieng.mjs. Slug bài ⇒ phần slide đặt trước bài đọc (bài chưa có slide thì không có ở đây). */
import rag_00_1 from './rag-00-1.mjs';
import rag_00_2 from './rag-00-2.mjs';
import rag_00_3 from './rag-00-3.mjs';
import rag_00_4 from './rag-00-4.mjs';
import rag_01_1 from './rag-01-1.mjs';
import rag_01_2 from './rag-01-2.mjs';
import rag_01_3 from './rag-01-3.mjs';
import rag_01_4 from './rag-01-4.mjs';
import rag_01_5 from './rag-01-5.mjs';
import rag_02_1 from './rag-02-1.mjs';
import rag_02_2 from './rag-02-2.mjs';
import rag_02_3 from './rag-02-3.mjs';
import rag_02_4 from './rag-02-4.mjs';
import rag_02_5 from './rag-02-5.mjs';
import rag_02_6 from './rag-02-6.mjs';
import rag_03_1 from './rag-03-1.mjs';
import rag_03_2 from './rag-03-2.mjs';
import rag_03_3 from './rag-03-3.mjs';
import rag_03_4 from './rag-03-4.mjs';
import rag_03_5 from './rag-03-5.mjs';
import rag_03_6 from './rag-03-6.mjs';
import rag_04_1 from './rag-04-1.mjs';
import rag_04_2 from './rag-04-2.mjs';
import rag_04_3 from './rag-04-3.mjs';
import rag_04_4 from './rag-04-4.mjs';
import rag_04_5 from './rag-04-5.mjs';
import rag_05_1 from './rag-05-1.mjs';
import rag_05_2 from './rag-05-2.mjs';
import rag_05_3 from './rag-05-3.mjs';
import rag_05_4 from './rag-05-4.mjs';
import rag_05_5 from './rag-05-5.mjs';
import rag_06_1 from './rag-06-1.mjs';
import rag_06_2 from './rag-06-2.mjs';
import rag_06_3 from './rag-06-3.mjs';
import rag_06_4 from './rag-06-4.mjs';
import rag_06_5 from './rag-06-5.mjs';
import rag_07_1 from './rag-07-1.mjs';
import rag_07_2 from './rag-07-2.mjs';
import rag_07_3 from './rag-07-3.mjs';
import rag_07_4 from './rag-07-4.mjs';
import rag_07_5 from './rag-07-5.mjs';
import rag_08_1 from './rag-08-1.mjs';
import rag_08_2 from './rag-08-2.mjs';
import rag_08_3 from './rag-08-3.mjs';
import rag_08_4 from './rag-08-4.mjs';
import rag_08_5 from './rag-08-5.mjs';
import rag_09_1 from './rag-09-1.mjs';
import rag_09_2 from './rag-09-2.mjs';
import rag_09_3 from './rag-09-3.mjs';
import rag_09_4 from './rag-09-4.mjs';
import rag_09_5 from './rag-09-5.mjs';
import rag_10_1 from './rag-10-1.mjs';
import rag_10_2 from './rag-10-2.mjs';
import rag_10_3 from './rag-10-3.mjs';
import rag_10_4 from './rag-10-4.mjs';
import rag_11_1 from './rag-11-1.mjs';
import rag_11_2 from './rag-11-2.mjs';
import rag_11_3 from './rag-11-3.mjs';
import rag_11_4 from './rag-11-4.mjs';
import rag_12_1 from './rag-12-1.mjs';
import rag_12_2 from './rag-12-2.mjs';
import rag_12_3 from './rag-12-3.mjs';
import rag_12_4 from './rag-12-4.mjs';
import rag_12_6 from './rag-12-6.mjs';

export const GIANG = {
  'rag-0-1-embedding-la-gi': rag_00_1,
  'rag-0-2-kien-truc-rag': rag_00_2,
  'rag-0-3-phong-thi-nghiem': rag_00_3,
  'rag-0-4-thuoc-do': rag_00_4,
  'rag-1-1-chon-model-embedding': rag_01_1,
  'rag-1-2-sinh-embedding': rag_01_2,
  'rag-1-3-do-tuong-dong': rag_01_3,
  'rag-1-4-chi-phi-embedding': rag_01_4,
  'rag-1-5-lab': rag_01_5,
  'rag-2-1-vi-sao-chunk': rag_02_1,
  'rag-2-2-fixed-size': rag_02_2,
  'rag-2-3-semantic-chunk': rag_02_3,
  'rag-2-4-metadata-chunk': rag_02_4,
  'rag-2-5-tai-lieu-ban': rag_02_5,
  'rag-2-6-lab': rag_02_6,
  'rag-3-1-cai-dat-pgvector': rag_03_1,
  'rag-3-2-index-hnsw-ivfflat': rag_03_2,
  'rag-3-3-truy-van-vector': rag_03_3,
  'rag-3-4-quy-mo': rag_03_4,
  'rag-3-5-vector-db-khac': rag_03_5,
  'rag-3-6-lab': rag_03_6,
  'rag-4-1-schema-vector': rag_04_1,
  'rag-4-2-raw-query': rag_04_2,
  'rag-4-3-upsert-chunk': rag_04_3,
  'rag-4-4-loc-metadata': rag_04_4,
  'rag-4-5-lab': rag_04_5,
  'rag-5-1-han-che-vector-thuan': rag_05_1,
  'rag-5-2-tsvector': rag_05_2,
  'rag-5-3-ket-hop-diem': rag_05_3,
  'rag-5-4-thuc-hanh-hybrid': rag_05_4,
  'rag-5-5-lab': rag_05_5,
  'rag-6-1-vi-sao-rerank': rag_06_1,
  'rag-6-2-cross-encoder': rag_06_2,
  'rag-6-3-api-rerank': rag_06_3,
  'rag-6-4-ket-hop-luong': rag_06_4,
  'rag-6-5-lab': rag_06_5,
  'rag-7-1-grounding-la-gi': rag_07_1,
  'rag-7-2-ba-tri-dan': rag_07_2,
  'rag-7-3-hien-thi-nguon': rag_07_3,
  'rag-7-4-phat-hien-bia': rag_07_4,
  'rag-7-5-lab': rag_07_5,
  'rag-8-1-bo-cau-hoi-mau': rag_08_1,
  'rag-8-2-metric-retrieval': rag_08_2,
  'rag-8-3-llm-as-judge': rag_08_3,
  'rag-8-4-vong-lap-cai-tien': rag_08_4,
  'rag-8-5-lab': rag_08_5,
  'rag-9-1-incremental-index': rag_09_1,
  'rag-9-2-xoa-du-lieu': rag_09_2,
  'rag-9-3-giam-sat': rag_09_3,
  'rag-9-4-chi-phi-quy-mo': rag_09_4,
  'rag-9-5-lab': rag_09_5,
  'rag-10-1-chon-du-lieu': rag_10_1,
  'rag-10-2-dung-pipeline': rag_10_2,
  'rag-10-3-danh-gia': rag_10_3,
  'rag-10-4-tong-ket': rag_10_4,
  'rag-11-1-quyen-xem': rag_11_1,
  'rag-11-2-tai-lieu-cai-lenh': rag_11_2,
  'rag-11-3-du-lieu-ca-nhan': rag_11_3,
  'rag-11-4-lab': rag_11_4,
  'rag-12-1-viet-lai-cau-hoi': rag_12_1,
  'rag-12-2-cau-hoi-nhieu-buoc': rag_12_2,
  'rag-12-3-ngu-canh-cho-doan': rag_12_3,
  'rag-12-4-phong-van': rag_12_4,
  'rag-12-6-mo-ngan-keo': rag_12_6,
};
