from bo_mau import doc
from do_nhan import ba_cach, do
from thong_ke import khoang, pt

# Phút, tính từ sổ bấm giờ ở bài 1.4 và quy trình ở bài 6.2. Đổi được: hãy hỏi chị Hạnh.
TU_VIET = 206 / 60                                        # bỏ sót một phiếu hỏi đơn: Linh tự tra, tự viết, như trước giờ vẫn làm
DOC_ROI_BO = .5                                           # soạn nháp nhầm cho phiếu loại khác: Linh đọc, bỏ, rồi mới làm việc thật

def dung_sai(ket, nhan='DON_O_DAU'):
    co = sum(d == nhan and r == nhan for _, d, r, _ in ket)
    nham = [x for x in ket if x[1] != nhan and x[2] == nhan]
    sot = [x for x in ket if x[1] == nhan and x[2] != nhan]
    return co, nham, sot

if __name__ == '__main__':
    print('82 trên 100 thì chắc tới đâu?')
    for k, n in ((41, 50), (82, 100), (820, 1000)):
        print(f'  {k}/{n}: tỷ lệ thật nằm trong khoảng {pt(khoang(k, n)[0])} tới {pt(khoang(k, n)[1])}')
    ngau = {so for so, _, nguon, *_ in doc('sua') if nguon == 'ngau-nhien'}      # chỉ phần lấy ngẫu nhiên: 100 phiếu, chừng hai ngày làm việc
    print('Phiếu hỏi đơn, 100 phiếu lấy ngẫu nhiên:')
    for ban in ('1', '2'):
        for ten, cach in ba_cach(ban).items():
            co, nham, sot = dung_sai([x for x in do('sua', cach) if x[0] in ngau])
            print(f'  bản {ban}  {ten:12} precision {pt(co / (co + len(nham))):>4}  recall {pt(co / (co + len(sot))):>4}  '
                  f'nhầm {len(nham):2}, sót {len(sot):2}, mất {len(nham) * DOC_ROI_BO + len(sot) * TU_VIET:4.0f} phút')
    _, nham, _ = dung_sai(do('sua', ba_cach('1')['luật trước']))
    print('Nhầm vào "đơn ở đâu", bản 1, cả bộ sua:')
    for so, dung, _, chu in nham:
        print(f'  {so} {dung}: {chu}')
