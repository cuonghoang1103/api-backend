"""python3 phieu_doi.py tro-ly-1.0.zip tro-ly-1.1.zip "vì sao" : viết phiếu thay đổi cho người bấm nút bên khách."""
import difflib, hashlib, json, subprocess, sys, zipfile
from dong_goi import doc_len
from thu_lui import thu_lui

def mo(tep):
    with zipfile.ZipFile(tep) as z:
        return json.loads(z.read('PHIEN-BAN.json'))['ban'], {t: z.read(t) for t in z.namelist() if t != 'PHIEN-BAN.json'}

def so_dong(cu, moi):
    d = [x for x in difflib.unified_diff(cu.decode().splitlines(), moi.decode().splitlines(), n=0, lineterm='') if x[:3] not in ('---', '+++')]
    return sum(x[0] == '+' for x in d), sum(x[0] == '-' for x in d)

def thu(ten, *lenh):
    r = subprocess.run([sys.executable, *lenh], capture_output=True, text=True)
    return r.returncode == 0 and 'LỌT' not in r.stdout, ten

if __name__ == '__main__':
    (cu, a), (moi, b), vi_sao = mo(sys.argv[1]), mo(sys.argv[2]), sys.argv[3]
    for t, noi_dung in b.items():                          # thử cái sẽ giao, không phải cái còn đang sửa dở trong thư mục
        with open(t.split('/', 1)[1], 'rb') as f:
            if f.read() != noi_dung:
                raise SystemExit(f'{t} trong thư mục khác trong gói. Đóng gói lại đã.')
    with open(sys.argv[2], 'rb') as f:
        ma = hashlib.sha256(f.read()).hexdigest()
    print(f'PHIẾU THAY ĐỔI  {cu} → {moi}\n\nVì sao\n  {vi_sao}\n\nĐổi gì')
    for t in sorted(a.keys() | b.keys()):
        if t not in a:
            print(f"  thêm {t}, {len(b[t].decode().splitlines())} dòng")
        elif t not in b:
            print(f'  bỏ   {t}')
        elif a[t] != b[t]:
            them, bot = so_dong(a[t], b[t])
            print(f'  sửa  {t}: thêm {them} dòng, bớt {bot} dòng')
    cau_truc, lui_duoc = thu_lui(sys.argv[1], sys.argv[2])
    print(f"  {sum(a.get(t) == b[t] for t in b)} tệp khác y nguyên\n  cấu trúc dữ liệu: {cau_truc}\n\nĐã thử, trên đúng gói này")
    ket = [thu('mười một cách phá trang duyệt đều bị chặn', 'thu_rao.py'), thu('câu nháp không tệ hơn bản đang dùng', 'cua.py', '3', '3', 'hua-som'),
           (lui_duoc, f'lên bản {moi} rồi lùi về {cu}: bản cũ vẫn đọc và ghi được')]
    for dat, ten in ket:
        print(f"  {'đạt ' if dat else 'HỎNG'}  {ten}")
    if not all(dat for dat, _ in ket):
        raise SystemExit('\nCHƯA giao được gói này. Sửa chỗ HỎNG rồi đóng gói lại.')
    print(f'\nCài (không cần mạng, trang tắt chừng nửa phút)\n  python3 cai_dat.py cai {sys.argv[2]} {doc_len(ma)}\n  python3 van_hanh.py sao-luu\n  python3 cai_dat.py dung {moi}\n  python3 van_hanh.py tat\n  python3 van_hanh.py bat')
    print(f'\nHỏng thì lùi\n  python3 cai_dat.py lui\n  python3 van_hanh.py tat\n  python3 van_hanh.py bat')
