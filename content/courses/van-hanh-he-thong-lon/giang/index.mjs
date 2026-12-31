/** Bài nào có phần "học theo slide" (sinh bằng công cụ, chỉ thêm khi ảnh slide đã lên R2). */
import G00_1 from './vhl-00-1.mjs';
import G00_2 from './vhl-00-2.mjs';
import G00_3 from './vhl-00-3.mjs';
import G00_8 from './vhl-00-8.mjs';
import G00_9 from './vhl-00-9.mjs';
import G01_1 from './vhl-01-1.mjs';
import G01_2 from './vhl-01-2.mjs';
import G01_3 from './vhl-01-3.mjs';
import G01_4 from './vhl-01-4.mjs';
import G01_5 from './vhl-01-5.mjs';
import G02_1 from './vhl-02-1.mjs';
import G02_2 from './vhl-02-2.mjs';
import G02_3 from './vhl-02-3.mjs';
import G02_4 from './vhl-02-4.mjs';
import G02_5 from './vhl-02-5.mjs';
import G03_1 from './vhl-03-1.mjs';
import G03_2 from './vhl-03-2.mjs';
import G03_3 from './vhl-03-3.mjs';
import G03_4 from './vhl-03-4.mjs';
import G03_5 from './vhl-03-5.mjs';
import G03_6 from './vhl-03-6.mjs';
import G04_1 from './vhl-04-1.mjs';
import G04_2 from './vhl-04-2.mjs';
import G04_3 from './vhl-04-3.mjs';
import G04_4 from './vhl-04-4.mjs';
import G04_5 from './vhl-04-5.mjs';
import G05_1 from './vhl-05-1.mjs';
import G05_2 from './vhl-05-2.mjs';
import G05_3 from './vhl-05-3.mjs';
import G05_4 from './vhl-05-4.mjs';
import G05_5 from './vhl-05-5.mjs';
import G06_1 from './vhl-06-1.mjs';
import G06_2 from './vhl-06-2.mjs';
import G06_3 from './vhl-06-3.mjs';
import G06_4 from './vhl-06-4.mjs';
import G07_1 from './vhl-07-1.mjs';
import G07_2 from './vhl-07-2.mjs';
import G07_3 from './vhl-07-3.mjs';
import G07_4 from './vhl-07-4.mjs';
import G07_5 from './vhl-07-5.mjs';
import G07_6 from './vhl-07-6.mjs';
import G08_1 from './vhl-08-1.mjs';
import G08_2 from './vhl-08-2.mjs';
import G08_3 from './vhl-08-3.mjs';
import G08_4 from './vhl-08-4.mjs';
import G09_1 from './vhl-09-1.mjs';
import G09_2 from './vhl-09-2.mjs';
import G09_3 from './vhl-09-3.mjs';
import G09_4 from './vhl-09-4.mjs';
import G10_1 from './vhl-10-1.mjs';
import G10_2 from './vhl-10-2.mjs';
import G10_3 from './vhl-10-3.mjs';
import G10_4 from './vhl-10-4.mjs';
import G11_1 from './vhl-11-1.mjs';
import G11_2 from './vhl-11-2.mjs';
import G11_3 from './vhl-11-3.mjs';
import G11_4 from './vhl-11-4.mjs';
import G12_1 from './vhl-12-1.mjs';
import G12_2 from './vhl-12-2.mjs';
import G12_3 from './vhl-12-3.mjs';
import G12_4 from './vhl-12-4.mjs';
import G12_5 from './vhl-12-5.mjs';
import G13_1 from './vhl-13-1.mjs';
import G13_2 from './vhl-13-2.mjs';
import G13_3 from './vhl-13-3.mjs';
import G13_4 from './vhl-13-4.mjs';

export const GIANG = {
  'vhl-0-1-cai-lab': G00_1,
  'vhl-0-2-labflow-van-hanh': G00_2,
  'vhl-0-3-lab': G00_3,
  'vhl-0-8-bat-dau-tai-day': G00_8,
  'vhl-0-9-bat-dau-hoc-xong': G00_9,
  'vhl-1-1-so-chin': G01_1,
  'vhl-1-2-chon-sli': G01_2,
  'vhl-1-3-ngan-sach': G01_3,
  'vhl-1-4-phu-thuoc': G01_4,
  'vhl-1-5-lab': G01_5,
  'vhl-2-1-du-bao': G02_1,
  'vhl-2-2-headroom': G02_2,
  'vhl-2-3-autoscale': G02_3,
  'vhl-2-4-chi-phi': G02_4,
  'vhl-2-5-lab': G02_5,
  'vhl-3-1-giai-phau-dinh': G03_1,
  'vhl-3-2-chan-cua': G03_2,
  'vhl-3-3-hang-doi-dem': G03_3,
  'vhl-3-4-bo-tai': G03_4,
  'vhl-3-5-cong-tac': G03_5,
  'vhl-3-6-dien-tap-dinh': G03_6,
  'vhl-4-1-nguon-su-co': G04_1,
  'vhl-4-2-blue-green': G04_2,
  'vhl-4-3-canary': G04_3,
  'vhl-4-4-migration': G04_4,
  'vhl-4-5-cau-hinh': G04_5,
  'vhl-5-1-nhan-ban': G05_1,
  'vhl-5-2-failover': G05_2,
  'vhl-5-3-ket-noi': G05_3,
  'vhl-5-4-truy-van-cham': G05_4,
  'vhl-5-5-bao-tri': G05_5,
  'vhl-6-1-rpo-rto-quy-mo': G06_1,
  'vhl-6-2-pitr': G06_2,
  'vhl-6-3-dr': G06_3,
  'vhl-6-4-dien-tap-dr': G06_4,
  'vhl-7-1-ban-do-du-lieu': G07_1,
  'vhl-7-2-ma-hoa': G07_2,
  'vhl-7-3-bi-mat': G07_3,
  'vhl-7-4-quyen-toi-thieu': G07_4,
  'vhl-7-5-phap-ly': G07_5,
  'vhl-7-6-xoa-an-danh': G07_6,
  'vhl-8-1-va-loi': G08_1,
  'vhl-8-2-waf-ddos': G08_2,
  'vhl-8-3-truy-cap': G08_3,
  'vhl-8-4-lo-du-lieu': G08_4,
  'vhl-9-1-tin-hieu-vang': G09_1,
  'vhl-9-2-met-canh-bao': G09_2,
  'vhl-9-3-chi-phi-quan-sat': G09_3,
  'vhl-9-4-runbook-truc': G09_4,
  'vhl-10-1-vong-doi': G10_1,
  'vhl-10-2-nang-cap-pg': G10_2,
  'vhl-10-3-nang-cap-runtime': G10_3,
  'vhl-10-4-cua-so-bao-tri': G10_4,
  'vhl-11-1-nguyen-tac': G11_1,
  'vhl-11-2-tiem-loi': G11_2,
  'vhl-11-3-mau-ben': G11_3,
  'vhl-11-4-tai-va-loi': G11_4,
  'vhl-12-1-meta-2021': G12_1,
  'vhl-12-2-crowdstrike-2024': G12_2,
  'vhl-12-3-cloudflare-aws': G12_3,
  'vhl-12-4-gitlab-2017': G12_4,
  'vhl-12-5-discord-ticketmaster': G12_5,
  'vhl-13-1-chuan-bi': G13_1,
  'vhl-13-2-chay-tai': G13_2,
  'vhl-13-3-dien-tap': G13_3,
  'vhl-13-4-postmortem-bao-ve': G13_4,
};
