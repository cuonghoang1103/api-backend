"""python3 thu_lui.py tro-ly-1.0.zip tro-ly-1.1.zip : lên bản mới rồi lùi về, trên dữ liệu tập. Bản cũ còn làm việc được không?"""
import json, shutil, sqlite3, subprocess, sys, tempfile, zipfile

NHAP = 'nhap-2026-11-24.json'
MOT_LUOT = """
import json, sys
sys.path.insert(0, sys.argv[1])
import kho_duyet as kho, trang_duyet as t
con, linh = kho.mo(), t.NGUOI['linh']
kho.nap(con, sys.argv[2])                               # phiếu MỚI, lượt nào cũng có: đọc được dữ liệu cũ chưa chắc thêm được dữ liệu mới
for o in json.load(open(sys.argv[2], encoding='utf-8')):
    if not con.execute('SELECT 1 FROM phieu WHERE so = ?', (o['so'],)).fetchone():
        raise SystemExit(f"phiếu mới {o['so']} không vào được, mà không báo lỗi gì")
so = t.Trang.viec(None, '/api/hang', {}, linh, t.DAU, con)['phieu'][0]['so']
kho.giu_phieu(con, so, linh, t.DAU)
kho.gui(con, so, linh, 'Dạ em xem rồi báo lại shop ngay ạ.', t.DAU, chac=True)
"""

def cot(tep):
    con = sqlite3.connect(tep)
    ra = {f'{b}.{c[1]}' for (b,) in con.execute("SELECT name FROM sqlite_master WHERE type = 'table'").fetchall() for c in con.execute(f'PRAGMA table_info({b})')}
    con.close()
    return ra

def thu_lui(goi_cu, goi_moi):
    """Trả về (cấu trúc đổi gì, bản cũ có dùng lại được không). Làm thật: nhận phiếu mới, xem hàng đợi, mở một phiếu, gửi một câu."""
    with tempfile.TemporaryDirectory() as tam:
        for ten, goi in (('cu', goi_cu), ('moi', goi_moi)):
            with zipfile.ZipFile(goi) as z:
                z.extractall(f'{tam}/{ten}')
        shutil.copytree(f'{tam}/cu/mac-dinh', tam, dirs_exist_ok=True)      # như máy của khách: tệp cài đặt nằm cạnh dữ liệu
        for t in ('cotrang.db', 'sach.db'):
            shutil.copy(t, tam)
        with open(NHAP, encoding='utf-8') as f:
            ds = json.load(f)
        for i in range(3):                                # ba lượt, mỗi lượt một phần ba số phiếu
            with open(f'{tam}/luot-{i}.json', 'w', encoding='utf-8') as f:
                json.dump(ds[i::3], f, ensure_ascii=False)
        chay = lambda ten, i: subprocess.run([sys.executable, '-c', MOT_LUOT, f'{ten}/chuong-trinh', f'luot-{i}.json'], cwd=tam, capture_output=True, text=True)
        r = chay('cu', 0)
        truoc = cot(f'{tam}/duyet.db')
        r = r if r.returncode else chay('moi', 1)
        sau = cot(f'{tam}/duyet.db')
        r = r if r.returncode else chay('cu', 2)
    doi = [f'thêm {c}' for c in sorted(sau - truoc)] + [f'mất {c}' for c in sorted(truoc - sau)]
    loi = '' if r.returncode == 0 else f' → {r.stderr.strip().splitlines()[-1]}'
    return ('CÓ đổi: ' + ', '.join(doi) if doi else 'không đổi') + loi, r.returncode == 0

if __name__ == '__main__':
    cau_truc, duoc = thu_lui(*sys.argv[1:3])
    print(f"cấu trúc dữ liệu: {cau_truc}\nlùi về bản cũ: {'được' if duoc else 'KHÔNG được'}")
