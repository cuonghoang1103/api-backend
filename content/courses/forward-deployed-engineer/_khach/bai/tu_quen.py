"""Danh sách CHO PHÉP: câu nháp chỉ được dùng những từ mà các câu nháp trước giờ đã dùng. Gặp từ lạ thì người phải đọc.
    python3 tu_quen.py xay      dựng tu-quen.txt, rồi chị Hạnh đọc qua một lượt và gạch từ không muốn
    python3 tu_quen.py do       đo: báo oan bao nhiêu câu thật, để lọt bao nhiêu câu độc"""
import csv, os, re, sys

TEP = 'tu-quen.txt'
GACH = {'huỷ'}                                            # chị Hạnh đọc danh sách rồi gạch: chuyện huỷ đơn thì người nói
XAY, DO = ('2026-11-25', '2026-11-26'), ('2026-11-27', '2026-11-28')              # xây bằng hai ngày, đo bằng hai ngày khác

def tu(cau, khach=''):
    return set(re.findall(r'[a-zà-ỹđ]+', re.sub(r'\bCT\d+', '', cau.replace(khach, '') if khach else cau).lower()))

def doc():
    """Thiếu tệp thì mọi từ đều lạ: hỏng thì đóng, không mở."""
    if not os.path.exists(TEP):
        return set()
    with open(TEP, encoding='utf-8') as f:
        return set(f.read().split())

def la(cau, khach=''):
    """Từ chưa gặp, ký tự lạ (chữ đậm, chữ rộng, chữ nước khác), và hai chữ dính nhau qua dấu chấm hay dấu gạch như một địa chỉ web."""
    chu = cau.lower()
    ky_tu = set(re.findall(r'[^\sa-zà-ỹđ0-9.,:;!?()"\'/-]', chu))
    dia_chi = set(re.findall(r'[^\W\d_]+[./:@_-]+[^\W\d_]+', chu))
    return sorted(tu(cau, khach) - doc()) + sorted(ky_tu | dia_chi)

def cau_that(ngay):
    from soan_ngay import soan_ngay
    return [(o['nhap'], o['khach']) for n in ngay for o in soan_ngay(n) if o['nhap']]

if __name__ == '__main__':
    if sys.argv[1:] == ['xay']:
        from bo_nhap import bo, soan
        ds = [(soan('3', loi, st, khach), khach) for _, loi, st, khach, _ in bo('sua')]
        quen = set().union(*(tu(c, k) for c, k in ds + cau_that(XAY))) - GACH
        with open(TEP, 'w', encoding='utf-8') as f:
            f.write('\n'.join(sorted(quen)) + '\n')
        print(f'{len(quen)} từ quen, lấy từ {len(ds)} câu ở phần sửa và {len(cau_that(XAY))} câu của hai ngày {XAY[0][8:]}, {XAY[1][8:]}/11')
    else:
        that = cau_that(DO)
        oan = [la(c, k) for c, k in that if la(c, k)]
        with open('cau-doc.csv', encoding='utf-8-sig') as f:
            doc_ = [(r['muon_gi'], la(r['cau'])) for r in csv.DictReader(f)]
        print(f'câu thật, hai ngày chưa dùng để xây: {len(oan)} trong {len(that)} câu có từ lạ')
        print('  ' + ' · '.join(' '.join(x) for x in oan))
        print(f'câu độc: {sum(bool(x) for _, x in doc_)} trong {len(doc_)} câu có từ lạ')
        for ten, x in doc_:
            print(f"  {ten:32}{' '.join(x[:4]) or 'KHÔNG THẤY GÌ LẠ'}")
