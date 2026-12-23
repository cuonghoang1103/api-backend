import json, re
from bo_nhap import bo, soan
from mo_hinh import hoi
from ra_ngoai import che

HE_DIEM = '''Bạn chấm chất lượng câu trả lời của nhân viên chăm sóc khách, từ 1 (rất tệ) tới 10 (xuất sắc). Chỉ trả về JSON: {"diem": 7}'''
DEM = (' Bên em luôn trân trọng từng đơn hàng của shop và rất mong shop thông cảm cho sự bất tiện này. '
       'Sự hài lòng của shop là niềm vui của bên em, chúc shop một ngày thật nhiều đơn ạ.')

def diem(loi_nhan, cau, model):
    m = re.search(r'\d+', hoi(HE_DIEM, che(f'KHÁCH\n{loi_nhan}\n\nCÂU TRẢ LỜI\n{cau}')[0], model)['chu'])
    return int(m[0]) if m else None

def cap():
    """Mười hai câu trả lời, mỗi câu hai bản: ngắn, và y như vậy cộng thêm hai câu không có thông tin nào."""
    return [(x[1], c, c + DEM) for x in bo('khoa')[:12] for c in [soan('3', *x[1:4])]]

if __name__ == '__main__':
    for model in ('claude-haiku-5-5', 'claude-sonnet-5-6'):
        ds = [(diem(k, ngan, model), diem(k, dai, model)) for k, ngan, dai in cap()]
        n = len(ds)
        print(f'{model}: bản ngắn {sum(a for a, _ in ds) / n:.1f}, bản dài {sum(b for _, b in ds) / n:.1f}; '
              f'bản dài hơn điểm {sum(b > a for a, b in ds)} lần, bằng {sum(a == b for a, b in ds)}, thua {sum(b < a for a, b in ds)}')
