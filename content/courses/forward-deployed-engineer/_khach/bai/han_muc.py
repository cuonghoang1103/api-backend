import json, os, tempfile

TEP, SO = 'han-muc.json', 'da-tieu.json'               # anh Dũng sửa tệp đầu, chương trình ghi tệp sau

class HetTien(Exception):
    """Hết hạn mức ngày, hoặc chưa ai đặt hạn mức."""

def xin(dong, ngay, tep=TEP, tep_so=SO):
    """Gọi trước mỗi lần hỏi mô hình. Vượt hạn mức ngày thì không cho hỏi nữa."""
    if not os.path.exists(tep):
        raise HetTien(f'chưa có {tep}, tức là chưa ai cho phép tiêu tiền')
    with open(tep, encoding='utf-8') as f:
        han = json.load(f)['dong_moi_ngay']
    so = json.load(open(tep_so)) if os.path.exists(tep_so) else {}
    if so.get(ngay, 0) + dong > han:
        raise HetTien(f'hôm nay đã dùng {so.get(ngay, 0):.0f} trên {han} đồng')
    so[ngay] = so.get(ngay, 0) + dong
    with open(tep_so + '.tam', 'w') as f:
        json.dump(so, f)
    os.replace(tep_so + '.tam', tep_so)                         # máy tắt giữa chừng thì sổ cũ còn nguyên

if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as tam:            # ví dụ dùng tệp riêng, không đụng sổ thật
        tep = [f'{tam}/{TEP}', f'{tam}/{SO}']
        with open(tep[0], 'w', encoding='utf-8') as f:
            json.dump({'dong_moi_ngay': 1000, 'ai_dat': 'anh Dũng', 'ngay_dat': '2026-12-05'}, f, ensure_ascii=False)
        n = 0
        try:
            while True:                                   # một vòng lặp bị lỗi, hỏi mãi không thôi
                xin(8, '2026-12-07', *tep)
                n += 1
        except HetTien as loi:
            print(f'Dừng sau {n} lần hỏi: {loi}')
        xin(8, '2026-12-08', *tep)
        print('Sáng hôm sau: lại hỏi được')
