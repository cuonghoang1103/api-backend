/** SINH bởi scripts/giang-hai-tieng.mjs. Slug bài ⇒ phần slide đặt trước bài đọc (bài chưa có slide thì không có ở đây). */
import py_00_1 from './py-00-1.mjs';
import py_00_2 from './py-00-2.mjs';
import py_00_3 from './py-00-3.mjs';
import py_01_1 from './py-01-1.mjs';
import py_01_2 from './py-01-2.mjs';
import py_01_3 from './py-01-3.mjs';
import py_01_4 from './py-01-4.mjs';
import py_01_5 from './py-01-5.mjs';
import py_02_1 from './py-02-1.mjs';
import py_02_2 from './py-02-2.mjs';
import py_02_3 from './py-02-3.mjs';
import py_02_4 from './py-02-4.mjs';
import py_02_5 from './py-02-5.mjs';
import py_03_1 from './py-03-1.mjs';
import py_03_2 from './py-03-2.mjs';
import py_03_3 from './py-03-3.mjs';
import py_03_4 from './py-03-4.mjs';
import py_03_5 from './py-03-5.mjs';
import py_04_1 from './py-04-1.mjs';
import py_04_2 from './py-04-2.mjs';
import py_04_3 from './py-04-3.mjs';
import py_04_4 from './py-04-4.mjs';
import py_04_5 from './py-04-5.mjs';
import py_04_6 from './py-04-6.mjs';
import py_05_1 from './py-05-1.mjs';
import py_05_2 from './py-05-2.mjs';
import py_05_3 from './py-05-3.mjs';
import py_05_4 from './py-05-4.mjs';
import py_05_5 from './py-05-5.mjs';
import py_05_6 from './py-05-6.mjs';
import py_05_7 from './py-05-7.mjs';
import py_05_8 from './py-05-8.mjs';
import py_05_9 from './py-05-9.mjs';
import py_06_1 from './py-06-1.mjs';
import py_06_2 from './py-06-2.mjs';
import py_06_3 from './py-06-3.mjs';
import py_06_4 from './py-06-4.mjs';
import py_06_5 from './py-06-5.mjs';
import py_06_6 from './py-06-6.mjs';
import py_06_7 from './py-06-7.mjs';
import py_06_8 from './py-06-8.mjs';
import py_07_1 from './py-07-1.mjs';
import py_07_2 from './py-07-2.mjs';
import py_07_3 from './py-07-3.mjs';
import py_07_4 from './py-07-4.mjs';
import py_07_5 from './py-07-5.mjs';
import py_08_1 from './py-08-1.mjs';
import py_08_2 from './py-08-2.mjs';
import py_08_3 from './py-08-3.mjs';
import py_08_4 from './py-08-4.mjs';
import py_08_5 from './py-08-5.mjs';
import py_08_6 from './py-08-6.mjs';
import py_09_1 from './py-09-1.mjs';
import py_09_2 from './py-09-2.mjs';
import py_09_3 from './py-09-3.mjs';
import py_09_4 from './py-09-4.mjs';
import py_09_5 from './py-09-5.mjs';
import py_09_6 from './py-09-6.mjs';
import py_09_7 from './py-09-7.mjs';
import py_10_1 from './py-10-1.mjs';
import py_10_2 from './py-10-2.mjs';
import py_10_3 from './py-10-3.mjs';
import py_10_4 from './py-10-4.mjs';
import py_10_5 from './py-10-5.mjs';
import py_10_6 from './py-10-6.mjs';
import py_11_1 from './py-11-1.mjs';
import py_11_2 from './py-11-2.mjs';
import py_11_3 from './py-11-3.mjs';
import py_11_4 from './py-11-4.mjs';
import py_12_1 from './py-12-1.mjs';
import py_12_2 from './py-12-2.mjs';
import py_12_3 from './py-12-3.mjs';
import py_12_4 from './py-12-4.mjs';
import py_12_5 from './py-12-5.mjs';
import py_12_6 from './py-12-6.mjs';

export const GIANG = {
  'py-0-1-cai-dat': py_00_1,
  'py-0-2-script-dau-tien': py_00_2,
  'py-0-3-js-sang-python': py_00_3,
  'py-1-1-kieu-du-lieu': py_01_1,
  'py-1-2-chuoi': py_01_2,
  'py-1-3-dieu-kien': py_01_3,
  'py-1-4-vong-lap': py_01_4,
  'py-1-5-lab': py_01_5,
  'py-2-1-ham': py_02_1,
  'py-2-2-scope': py_02_2,
  'py-2-3-module': py_02_3,
  'py-2-4-package': py_02_4,
  'py-2-5-lab': py_02_5,
  'py-3-1-list-tuple': py_03_1,
  'py-3-2-dict-set': py_03_2,
  'py-3-3-comprehension': py_03_3,
  'py-3-4-iterator-generator': py_03_4,
  'py-3-5-lab': py_03_5,
  'py-4-1-class-co-ban': py_04_1,
  'py-4-2-ke-thua': py_04_2,
  'py-4-3-dataclass': py_04_3,
  'py-4-4-dunder': py_04_4,
  'py-4-5-pydantic': py_04_5,
  'py-4-6-lab': py_04_6,
  'py-5-1-exception': py_05_1,
  'py-5-2-context-manager': py_05_2,
  'py-5-3-file-json': py_05_3,
  'py-5-4-env-config': py_05_4,
  'py-5-5-logging': py_05_5,
  'py-5-6-datetime-regex': py_05_6,
  'py-5-7-csv-excel': py_05_7,
  'py-5-8-du-lieu-ban': py_05_8,
  'py-5-9-lab': py_05_9,
  'py-6-1-uv': py_06_1,
  'py-6-2-type-hint': py_06_2,
  'py-6-3-pyright-ruff': py_06_3,
  'py-6-4-cau-truc-du-an': py_06_4,
  'py-6-5-cli': py_06_5,
  'py-6-6-dong-goi': py_06_6,
  'py-6-7-an-toan-cai-goi': py_06_7,
  'py-6-8-lab': py_06_8,
  'py-7-1-pytest-co-ban': py_07_1,
  'py-7-2-fixture': py_07_2,
  'py-7-3-parametrize': py_07_3,
  'py-7-4-mock-pytest': py_07_4,
  'py-7-5-lab': py_07_5,
  'py-8-1-requests-httpx': py_08_1,
  'py-8-2-loi-http': py_08_2,
  'py-8-3-xac-thuc-api': py_08_3,
  'py-8-4-httpx-async': py_08_4,
  'py-8-5-phan-trang-han-muc': py_08_5,
  'py-8-6-lab': py_08_6,
  'py-9-1-async-await': py_09_1,
  'py-9-2-gather-task': py_09_2,
  'py-9-3-sync-vs-async': py_09_3,
  'py-9-4-loi-async': py_09_4,
  'py-9-5-thread-process-gil': py_09_5,
  'py-9-6-profiling': py_09_6,
  'py-9-7-lab': py_09_7,
  'py-10-1-numpy-co-ban': py_10_1,
  'py-10-2-pandas-doc-du-lieu': py_10_2,
  'py-10-3-pandas-bien-doi': py_10_3,
  'py-10-4-sang-ai': py_10_4,
  'py-10-5-sql': py_10_5,
  'py-10-6-lab': py_10_6,
  'py-11-1-thiet-ke-cong-cu': py_11_1,
  'py-11-2-xay-dung-goi-api': py_11_2,
  'py-11-3-xu-ly-pandas': py_11_3,
  'py-11-4-test-va-tong-ket': py_11_4,
  'py-12-1-nhan-viec': py_12_1,
  'py-12-2-doc-gom': py_12_2,
  'py-12-3-bao-cao-excel': py_12_3,
  'py-12-4-lich-chay': py_12_4,
  'py-12-5-van-hanh-ban-giao': py_12_5,
  'py-12-6-lab': py_12_6,
};
