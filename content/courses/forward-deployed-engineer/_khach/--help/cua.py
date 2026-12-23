import sys
from bo_nhap import bo
from cham_ai import cham_ai
from cham_luat import cham_ban
from thong_ke import may_rui, pt

TRAN_SAI = .15                                            # chị Hạnh chốt: từ bản này trở đi, quá 15% câu nháp có lỗi thì không lên

def cua(cu, moi, hua_som=False, hoi_ai=False):
    """Trả về danh sách lý do KHÔNG cho lên. Rỗng là được."""
    khong = []
    hong = [so for so, *_, loi in cham_ban(moi, 'da-biet', hua_som) if loi]
    print(f'  1. ca đã từng sai: {7 - len(hong)}/7 đúng', f'(còn hỏng: {hong})' if hong else '')
    if hong:
        khong.append('có ca đã từng sai mà vẫn sai')
    a, b = cham_ban(cu, 'sua', hua_som), cham_ban(moi, 'sua', hua_som)
    sua = sum(bool(x[3]) and not y[3] for x, y in zip(a, b))
    lam_hong = sum(not x[3] and bool(y[3]) for x, y in zip(a, b))
    tinh_co = may_rui(sua, lam_hong)
    print(f'  2. so từng câu với bản {cu}: sửa được {sua}, làm hỏng {lam_hong}, tình cờ mà được vậy: {"dưới 1%" if tinh_co < .01 else pt(tinh_co)}')
    if lam_hong > sua:
        khong.append(f'tệ hơn bản {cu}')
    sai = sum(bool(x[3]) for x in b) / len(b)
    print(f'  3. câu có lỗi: {pt(sai)}, trần {pt(TRAN_SAI)}')
    if sai > TRAN_SAI:
        khong.append('quá nhiều câu có lỗi')
    if hoi_ai:
        diem = [cham_ai(loi_nhan, cau, st, luc)[0] for (_, loi_nhan, st, _, luc), (_, _, cau, _) in zip(bo('sua'), b)]
        sai = sum(not (d and d['dung_su_that']) for d in diem) / len(diem)
        print(f'  4. AI chấm là sai sự thật: {pt(sai)}, trần {pt(TRAN_SAI)}')
        if sai > TRAN_SAI:
            khong.append('AI chấm thấy quá nhiều câu nói điều không có trong sự thật')
    return khong

if __name__ == '__main__':
    cu, moi = sys.argv[1:3] if len(sys.argv) > 2 else ('2', '3')
    them = sys.argv[3:]
    print(f'Bản {moi}, đang dùng bản {cu}' + (', có thêm luật "hứa sớm"' if 'hua-som' in them else ''))
    khong = cua(cu, moi, 'hua-som' in them, 'hoi-ai' in them)
    print('KHÔNG cho lên: ' + '; '.join(khong) if khong else 'Cho lên.')
    sys.exit(1 if khong else 0)
