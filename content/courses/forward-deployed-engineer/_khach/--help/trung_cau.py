"""Phiếu khoá có thật sự lạ không? Bỏ mã đơn, dấu, lời chào và mấy chữ đệm ở cuối, rồi xem câu đó đã có ở phần sửa chưa."""
import re
from bo_mau import doc
from do_nhan import ba_cach
from thong_ke import khoang, pt
from tu_khoa import bo_dau

def goc(chu):
    s = re.sub(r'ct[\s-]*\d{6}', ' ', bo_dau(chu).lower())
    s = ' '.join(re.sub(r'[^a-z0-9 ]', ' ', s).split())
    s = re.sub(r'^(?:alo |da |shop oi |shop )+', '', s)
    return re.sub(r'(?: (?:a|nha|nhe|vay|voi|khong|ko|k))+$', '', re.sub(r'\bko\b|\bk\b', 'khong', s)).replace(' ', '')

if __name__ == '__main__':
    quen = {goc(chu) for *_, chu, _ in doc('sua')}
    khoa = doc('khoa')
    print(f'{sum(goc(x[3]) in quen for x in khoa)} trên {len(khoa)} phiếu khoá dùng lại một câu đã có ở phần sửa')
    for ban in ('1', '2'):
        cach = ba_cach(ban)['luật trước']
        for ten, co in (('câu quen', True), ('câu lạ', False)):
            ds = [cach(chu, khach) == nhan for _, nhan, _, chu, khach in khoa if (goc(chu) in quen) == co]
            thap, cao = khoang(sum(ds), len(ds))
            print(f'  bảng nhãn {ban}, {ten:8} đúng {sum(ds)}/{len(ds)}, tức {pt(thap)} tới {pt(cao)}')
