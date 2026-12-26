// chay/2-vi.mjs — Chấm hai bản nháp case study theo thời gian đọc ước lượng,
// nhịp kể phỏng vấn 3 phút và độ phủ 5 khối bằng chứng.

const TOC_DO_DOC_TU_PHUT = 230;
const TOC_DO_NOI_TU_PHUT = 140;
const TU_TOI_THIEU = 400;
const TU_TOI_DA = 750;
const PHONG_VAN_TOI_THIEU_GIAY = 150;
const PHONG_VAN_TOI_DA_GIAY = 180;

function soNguyenViet(n) {
  return n.toLocaleString('vi-VN');
}

const banNhap = [
  {
    ten: 'Bản nháp A (nhật ký công cụ và ảnh chụp)',
    tuViet: 1240,
    tuNoi: 630,
    bangChung: {
      mocGoc: false,
      nghienCuu: false,
      danhDoi: false,
      maVaTiepCan: true,
      doLech: false,
    },
  },
  {
    ten: 'Bản nháp B (case study cuối khoá)',
    tuViet: 540,
    tuNoi: 390,
    bangChung: {
      mocGoc: true,
      nghienCuu: true,
      danhDoi: true,
      maVaTiepCan: true,
      doLech: true,
    },
  },
];

for (let i = 0; i < banNhap.length; i++) {
  const b = banNhap[i];
  const giayDoc = Math.round((b.tuViet / TOC_DO_DOC_TU_PHUT) * 60);
  const giayNoi = Math.round((b.tuNoi / TOC_DO_NOI_TU_PHUT) * 60);
  const co = Object.values(b.bangChung);
  const soKhoi = co.filter(Boolean).length;
  const doDaiDat = b.tuViet >= TU_TOI_THIEU && b.tuViet <= TU_TOI_DA;
  const nhanNoi =
    giayNoi < PHONG_VAN_TOI_THIEU_GIAY
      ? `thiếu ${PHONG_VAN_TOI_THIEU_GIAY - giayNoi} giây`
      : giayNoi > PHONG_VAN_TOI_DA_GIAY
        ? `vượt ${giayNoi - PHONG_VAN_TOI_DA_GIAY} giây`
        : 'vừa khung 150 đến 180 giây';

  if (i > 0) console.log('');
  console.log(b.ten);
  console.log(
    `  Độ dài bài viết: ${soNguyenViet(b.tuViet)} từ tiếng Anh (khoảng ${giayDoc} giây đọc ở tốc độ ${TOC_DO_DOC_TU_PHUT} từ/phút, ${doDaiDat ? 'gọn trong khung 400 đến 750 từ' : 'quá dài so với khung 400 đến 750 từ'})`
  );
  console.log(
    `  Bài kể 3 phút: ${soNguyenViet(b.tuNoi)} từ tiếng Anh (khoảng ${giayNoi} giây ở nhịp ${TOC_DO_NOI_TU_PHUT} từ/phút, ${nhanNoi})`
  );
  console.log(
    `  Khối bằng chứng: ${soKhoi}/${co.length} khối (mốc gốc, nghiên cứu, đánh đổi, mã và tiếp cận, độ lệch)`
  );
}
