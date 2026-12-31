import { lichSu, loTrinh } from './s00-mo-dau.mjs';
import { nen, lab } from './s00-nen-tang.mjs';
import yeuCau from './s01-yeu-cau.mjs';
import sauTruCot from './s01-sau-tru-cot.mjs';
import review from './s01-review.mjs';
import doiChieu from './s01-azure-gcp-khung.mjs';
import trachNhiem from './s01-trach-nhiem.mjs';
import { taiKhoan } from './s02-tai-khoan.mjs';
import { toChuc } from './s02-chinh-sach.mjs';
import { nenToChuc } from './s02-landing-zone.mjs';
import { danhTinh } from './s02-danh-tinh.mjs';
import { nhan } from './s02-tag.mjs';
import { phanCap } from './s02-phan-cap.mjs';
import { cidr } from './s03-cidr.mjs';
import { hub } from './s03-hub.mjs';
import { endpoint } from './s03-endpoint.mjs';
import { hybrid } from './s03-hybrid.mjs';
import { egress } from './s03-egress.mjs';

import bai41 from './s04-cay-quyet-dinh.mjs';
import bai42 from './s04-autoscaling.mjs';
import bai43 from './s04-serverless-kien-truc.mjs';
import bai44 from './s04-gia-may.mjs';
import bai45 from './s04-nen-tang-noi-bo.mjs';

import bai51 from './s05-chon-csdl.mjs';
import bai52 from './s05-nhan-ban-vung.mjs';
import bai53 from './s05-luu-tru-vong-doi.mjs';
import bai54 from './s05-cache-cdn.mjs';
import bai55 from './s05-chu-quyen-du-lieu.mjs';

import bai61 from './s06-mien-loi.mjs';
import bai62 from './s06-multi-az.mjs';
import bai63 from './s06-cell-shuffle.mjs';
import bai64 from './s06-on-dinh-tinh.mjs';
import bai65 from './s06-chaos.mjs';

import bai71 from './s07-rpo-rto.mjs';
import bai72 from './s07-bon-chien-luoc.mjs';
import bai73 from './s07-cong-cu-dr.mjs';
import bai74 from './s07-active-active.mjs';
import bai75 from './s07-dien-tap.mjs';

import bai81 from './s08-neu-da-hoc-bao-mat.mjs';
import bai82 from './s08-phat-hien-tap-trung.mjs';
import bai83 from './s08-data-perimeter.mjs';
import bai84 from './s08-khoa-da-tai-khoan.mjs';
import bai85 from './s08-tuan-thu.mjs';

import bai91 from './s09-finops-khung.mjs';
import bai92 from './s09-phan-bo.mjs';
import bai93 from './s09-kinh-te-don-vi.mjs';
import bai94 from './s09-cam-ket-gia.mjs';
import bai95 from './s09-bay-chi-phi.mjs';
import bai96 from './s09-ben-vung.mjs';

import bai101 from './s10-1-quan-sat-da-tk.mjs';
import bai102 from './s10-2-platform-engineering.mjs';
import bai103 from './s10-3-chinh-sach-ma.mjs';
import bai104 from './s10-4-thay-doi.mjs';

import bai111 from './s11-1-bang-doi-chieu.mjs';
import bai112 from './s11-2-danh-tinh-khac.mjs';
import bai113 from './s11-3-khi-nao-da-cloud.mjs';
import bai114 from './s11-4-cloud-viet-nam.mjs';

import bai121 from './s12-1-bay-r.mjs';
import bai122 from './s12-2-kham-pha-tco.mjs';
import bai123 from './s12-3-song-di-chuyen.mjs';
import bai124 from './s12-4-di-chuyen-du-lieu.mjs';
import bai125 from './s12-5-strangler.mjs';

import bai131 from './s13-1-saa.mjs';
import bai132 from './s13-2-sap.mjs';
import bai133 from './s13-3-azure-gcp-cert.mjs';
import bai134 from './s13-4-phong-van.mjs';

import bai141 from './s14-1-yeu-cau.mjs';
import bai142 from './s14-2-landing-zone.mjs';
import bai143 from './s14-3-trien-khai.mjs';
import bai144 from './s14-4-dr-chi-phi.mjs';
import bai145 from './s14-5-bao-ve.mjs';

const daViet = {
  'cloudarch-0-8-bat-dau-tai-day': lichSu,
  'cloudarch-0-9-bat-dau-lo-trinh': loTrinh,
  'cloudarch-0-1-neu-da-hoc': nen,
  'cloudarch-0-2-cai-dat': lab,
  'cloudarch-1-1-yeu-cau': yeuCau,
  'cloudarch-1-2-sau-tru-cot': sauTruCot,
  'cloudarch-1-3-review': review,
  'cloudarch-1-4-azure-gcp-khung': doiChieu,
  'cloudarch-1-5-trach-nhiem': trachNhiem,
  'cloudarch-2-1-vi-sao-nhieu-tk': taiKhoan,
  'cloudarch-2-2-organizations-scp': toChuc,
  'cloudarch-2-3-control-tower': nenToChuc,
  'cloudarch-2-4-danh-tinh-tap-trung': danhTinh,
  'cloudarch-2-5-tag-quan-tri': nhan,
  'cloudarch-2-6-azure-gcp-to-chuc': phanCap,
  'cloudarch-3-1-cidr-ipam': cidr,
  'cloudarch-3-2-hub-spoke': hub,
  'cloudarch-3-3-privatelink': endpoint,
  'cloudarch-3-4-hybrid': hybrid,
  'cloudarch-3-5-egress-kiem-soat': egress,
  'cloudarch-4-1-cay-quyet-dinh': bai41,
  'cloudarch-4-2-autoscaling': bai42,
  'cloudarch-4-3-serverless-kien-truc': bai43,
  'cloudarch-4-4-gia-may': bai44,
  'cloudarch-4-5-nen-tang-noi-bo': bai45,
  'cloudarch-5-1-chon-csdl': bai51,
  'cloudarch-5-2-nhan-ban-vung': bai52,
  'cloudarch-5-3-luu-tru-vong-doi': bai53,
  'cloudarch-5-4-cache-cdn': bai54,
  'cloudarch-5-5-chu-quyen-du-lieu': bai55,
  'cloudarch-6-1-mien-loi': bai61,
  'cloudarch-6-2-multi-az': bai62,
  'cloudarch-6-3-cell-shuffle': bai63,
  'cloudarch-6-4-on-dinh-tinh': bai64,
  'cloudarch-6-5-chaos': bai65,

  'cloudarch-7-1-rpo-rto': bai71,
  'cloudarch-7-2-bon-chien-luoc': bai72,
  'cloudarch-7-3-cong-cu-dr': bai73,
  'cloudarch-7-4-active-active': bai74,
  'cloudarch-7-5-dien-tap': bai75,

  'cloudarch-8-1-neu-da-hoc-bao-mat': bai81,
  'cloudarch-8-2-phat-hien-tap-trung': bai82,
  'cloudarch-8-3-data-perimeter': bai83,
  'cloudarch-8-4-khoa-da-tai-khoan': bai84,
  'cloudarch-8-5-tuan-thu': bai85,

  'cloudarch-9-1-finops-khung': bai91,
  'cloudarch-9-2-phan-bo': bai92,
  'cloudarch-9-3-kinh-te-don-vi': bai93,
  'cloudarch-9-4-cam-ket-gia': bai94,
  'cloudarch-9-5-bay-chi-phi': bai95,
  'cloudarch-9-6-ben-vung': bai96,
  'cloudarch-10-1-quan-sat-da-tk': bai101,
  'cloudarch-10-2-platform-engineering': bai102,
  'cloudarch-10-3-chinh-sach-ma': bai103,
  'cloudarch-10-4-thay-doi': bai104,
  'cloudarch-11-1-bang-doi-chieu': bai111,
  'cloudarch-11-2-danh-tinh-khac': bai112,
  'cloudarch-11-3-khi-nao-da-cloud': bai113,
  'cloudarch-11-4-cloud-viet-nam': bai114,
  'cloudarch-12-1-bay-r': bai121,
  'cloudarch-12-2-kham-pha-tco': bai122,
  'cloudarch-12-3-song-di-chuyen': bai123,
  'cloudarch-12-4-di-chuyen-du-lieu': bai124,
  'cloudarch-12-5-strangler': bai125,
  'cloudarch-13-1-saa': bai131,
  'cloudarch-13-2-sap': bai132,
  'cloudarch-13-3-azure-gcp-cert': bai133,
  'cloudarch-13-4-phong-van': bai134,
  'cloudarch-14-1-yeu-cau': bai141,
  'cloudarch-14-2-landing-zone': bai142,
  'cloudarch-14-3-trien-khai': bai143,
  'cloudarch-14-4-dr-chi-phi': bai144,
  'cloudarch-14-5-bao-ve': bai145,
};

export function daSoan(sections) {
  return sections.map((section, index) => index <= 14 ? {
    ...section,
    lessons: section.lessons.map(lesson => daViet[lesson.slug](lesson)),
  } : section);
}
