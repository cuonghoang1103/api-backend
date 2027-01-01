/** Bài nào có phần "học theo slide" (chỉ thêm khi ảnh slide đã lên R2, thư mục JVC/v1). */
import G0_1 from './jvc-00-1.mjs';
import G1_1 from './jvc-01-1.mjs';
import G1_2 from './jvc-01-2.mjs';
import G1_3 from './jvc-01-3.mjs';
import G1_4 from './jvc-01-4.mjs';
import G1_5 from './jvc-01-5.mjs';
import G2_1 from './jvc-02-1.mjs';
import G2_2 from './jvc-02-2.mjs';
import G2_3 from './jvc-02-3.mjs';
import G3_1 from './jvc-03-1.mjs';
import G3_2 from './jvc-03-2.mjs';
import G3_3 from './jvc-03-3.mjs';
import G3_4 from './jvc-03-4.mjs';
import G4_1 from './jvc-04-1.mjs';
import G4_2 from './jvc-04-2.mjs';
import G4_3 from './jvc-04-3.mjs';
import G5_1 from './jvc-05-1.mjs';
import G5_2 from './jvc-05-2.mjs';
import G5_3 from './jvc-05-3.mjs';
import G6_1 from './jvc-06-1.mjs';
import G6_2 from './jvc-06-2.mjs';
import G7_1 from './jvc-07-1.mjs';
import G7_2 from './jvc-07-2.mjs';
import G7_3 from './jvc-07-3.mjs';
import G8_1 from './jvc-08-1.mjs';
import G8_2 from './jvc-08-2.mjs';
import G8_3 from './jvc-08-3.mjs';
import G8_4 from './jvc-08-4.mjs';
import G8_5 from './jvc-08-5.mjs';
import G9_1 from './jvc-09-1.mjs';
import G9_2 from './jvc-09-2.mjs';
import G9_3 from './jvc-09-3.mjs';
import G9_4 from './jvc-09-4.mjs';
import G9_5 from './jvc-09-5.mjs';
import G10_1 from './jvc-10-1.mjs';
import G10_2 from './jvc-10-2.mjs';
import G10_3 from './jvc-10-3.mjs';
import G11_1 from './jvc-11-1.mjs';
import G11_2 from './jvc-11-2.mjs';
import G12_1 from './jvc-12-1.mjs';
import G12_2 from './jvc-12-2.mjs';
import G12_3 from './jvc-12-3.mjs';
import G12_4 from './jvc-12-4.mjs';
import G12_5 from './jvc-12-5.mjs';
import G13_1 from './jvc-13-1.mjs';
import G13_2 from './jvc-13-2.mjs';
import G13_3 from './jvc-13-3.mjs';
import G13_4 from './jvc-13-4.mjs';
import G13_5 from './jvc-13-5.mjs';
import G14_1 from './jvc-14-1.mjs';
import G14_2 from './jvc-14-2.mjs';
import G14_3 from './jvc-14-3.mjs';

export const GIANG = {
  'jvc-0-1-doc-ma-nguon-jdk': G0_1,
  'jvc-1-1-bytecode-javap': G1_1,
  'jvc-1-2-classloader': G1_2,
  'jvc-1-3-vung-nho-doi-tuong': G1_3,
  'jvc-1-4-gc-chuyen-sau': G1_4,
  'jvc-1-5-jit': G1_5,
  'jvc-2-1-primitive-wrapper': G2_1,
  'jvc-2-2-string-ben-trong': G2_2,
  'jvc-2-3-hop-dong-doi-tuong': G2_3,
  'jvc-3-1-arraylist-iterator': G3_1,
  'jvc-3-2-hashmap-ben-trong': G3_2,
  'jvc-3-3-linkedhashmap-treemap': G3_3,
  'jvc-3-4-concurrenthashmap': G3_4,
  'jvc-4-1-generics-chuyen-sau': G4_1,
  'jvc-4-2-reflection-methodhandle': G4_2,
  'jvc-4-3-annotation-proxy': G4_3,
  'jvc-5-1-exception-chuyen-sau': G5_1,
  'jvc-5-2-io-serialization': G5_2,
  'jvc-5-3-nio-selector': G5_3,
  'jvc-6-1-lambda-ben-trong': G6_1,
  'jvc-6-2-stream-ben-trong': G6_2,
  'jvc-7-1-tung-phien-ban': G7_1,
  'jvc-7-2-jpms-module': G7_2,
  'jvc-7-3-nang-cap-java': G7_3,
  'jvc-8-1-thread-vong-doi': G8_1,
  'jvc-8-2-jmm-happens-before': G8_2,
  'jvc-8-3-synchronized-ben-trong': G8_3,
  'jvc-8-4-lock-aqs': G8_4,
  'jvc-8-5-atomic-cas': G8_5,
  'jvc-9-1-threadpoolexecutor': G9_1,
  'jvc-9-2-forkjoin-scheduled': G9_2,
  'jvc-9-3-completablefuture': G9_3,
  'jvc-9-4-dong-bo-hoa': G9_4,
  'jvc-9-5-threadlocal-scopedvalue': G9_5,
  'jvc-10-1-deadlock-livelock': G10_1,
  'jvc-10-2-virtual-thread-ben-trong': G10_2,
  'jvc-10-3-kiem-thu-dong-thoi': G10_3,
  'jvc-11-1-pattern-khoi-tao': G11_1,
  'jvc-11-2-pattern-cau-truc-hanh-vi': G11_2,
  'jvc-12-1-do-hieu-nang-dung': G12_1,
  'jvc-12-2-jfr-jmc': G12_2,
  'jvc-12-3-thread-dump-cpu': G12_3,
  'jvc-12-4-heap-dump-ro-ri': G12_4,
  'jvc-12-5-toi-uu-thuong-gap': G12_5,
  'jvc-13-1-cau-hoi-fresher': G13_1,
  'jvc-13-2-cau-hoi-junior': G13_2,
  'jvc-13-3-cau-hoi-3-4-nam': G13_3,
  'jvc-13-4-coding-dac-trung-java': G13_4,
  'jvc-13-5-phong-van-thu': G13_5,
  'jvc-14-1-ctcache-de-bai': G14_1,
  'jvc-14-2-ctcache-lam-mau': G14_2,
  'jvc-14-3-ctcache-bao-ve': G14_3,
};
