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
};

export function daSoan(sections) {
  return sections.map((section, index) => index <= 6 ? {
    ...section,
    lessons: section.lessons.map(lesson => daViet[lesson.slug](lesson)),
  } : section);
}
