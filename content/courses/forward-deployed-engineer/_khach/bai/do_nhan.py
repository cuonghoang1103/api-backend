import re, sys
from collections import Counter
from bo_mau import doc
from mo_hinh import MODEL, hoi
from phan_loai import doc_nhan, he_thong
from ra_ngoai import che
from thong_ke import khoang, pt
from tu_khoa import bo_dau, doan

def luat_2(chu):
    """Chị Hạnh chốt: doạ huỷ nếu hàng không tới thì vẫn là đang hỏi đơn."""
    return 'DON_O_DAU' if re.search(r'khong toi la huy', bo_dau(chu)) else doan(chu)

BAN = {'1': ('nhan-7.csv', doan), '2': ('nhan-7b.csv', luat_2)}      # bản nào gồm bảng nhãn nào và luật nào

def ba_cach(ban='1', model=MODEL):
    bang, luat = BAN[ban]
    he = he_thong(bang)
    may = lambda chu, khach: doc_nhan(hoi(he, che(chu, [khach])[0], model)['chu'])[0]
    return {'chỉ luật': lambda chu, khach: luat(chu), 'chỉ mô hình': may,
            'luật trước': lambda chu, khach: luat(chu) if luat(chu) != 'KHAC' else may(chu, khach)}

def do(tap, cach):
    """[(số phiếu, đáp án, kết quả, lời nhắn)]"""
    return [(so, dung, cach(chu, khach), chu) for so, dung, _, chu, khach in doc(tap)]

if __name__ == '__main__':
    tap, ban = (sys.argv + ['sua', '1'][len(sys.argv) - 1:])[1:3]
    for ten, cach in ba_cach(ban).items():
        ket = do(tap, cach)
        k = sum(d == r for _, d, r, _ in ket)
        thap, cao = khoang(k, len(ket))
        print(f'{ten:12} đúng {k}/{len(ket)}, tức {pt(k / len(ket))}; tỷ lệ thật nằm trong khoảng {pt(thap)} tới {pt(cao)}')
        for loai in sorted({nguon for _, _, nguon, *_ in doc(tap)}) if tap == 'sua' else []:
            rieng = {so for so, _, nguon, *_ in doc(tap) if nguon == loai}
            print(f'     riêng phần {loai}: {sum(d == r for so, d, r, _ in ket if so in rieng)}/{len(rieng)}')
        for (dung, ra), n in Counter((d, r) for _, d, r, _ in ket if d != r).most_common(4):
            print(f'     {n:3} phiếu {dung} bị ghi {ra}')
