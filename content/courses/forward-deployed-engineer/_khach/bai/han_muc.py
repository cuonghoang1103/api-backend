import json, os

TEP, SO = 'han-muc.json', 'da-tieu.json'               # anh Dũng sửa tệp đầu, chương trình ghi tệp sau

class HetTien(Exception):
    pass

def xin(dong, ngay):
    """Gọi trước mỗi lần hỏi mô hình. Vượt hạn mức ngày thì không cho hỏi nữa."""
    with open(TEP, encoding='utf-8') as f:
        han = json.load(f)['dong_moi_ngay']
    so = json.load(open(SO)) if os.path.exists(SO) else {}
    if so.get(ngay, 0) + dong > han:
        raise HetTien(f'hôm nay đã dùng {so.get(ngay, 0):.0f} trên {han} đồng')
    so[ngay] = so.get(ngay, 0) + dong
    with open(SO + '.tam', 'w') as f:
        json.dump(so, f)
    os.replace(SO + '.tam', SO)                         # máy tắt giữa chừng thì sổ cũ còn nguyên

if __name__ == '__main__':
    with open(TEP, 'w', encoding='utf-8') as f:
        json.dump({'dong_moi_ngay': 1000, 'ai_dat': 'anh Dũng', 'ngay_dat': '2026-12-05'}, f, ensure_ascii=False)
    n = 0
    try:
        while True:                                     # một vòng lặp bị lỗi, hỏi mãi không thôi
            xin(8, '2026-12-07')
            n += 1
    except HetTien as loi:
        print(f'Dừng sau {n} lần hỏi: {loi}')
    xin(8, '2026-12-08')
    print('Sáng hôm sau: lại hỏi được')
