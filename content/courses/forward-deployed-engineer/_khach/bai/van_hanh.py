"""Mọi việc hằng ngày của trợ lý, một lệnh cho mỗi việc.
    python3 van_hanh.py bat | tat | trang-thai | sao-luu | khoi-phuc [tệp]"""
import glob, os, shutil, signal, sqlite3, subprocess, sys, time, urllib.request
from datetime import datetime
from cai_dat import GOC, doc

DU, LUU, CONG = f'{GOC}/du-lieu', f'{GOC}/sao-luu', os.environ.get('CONG', '8098')
GIU = 14                                                  # giữ 14 bản sao gần nhất

def mo_duoc():
    try:
        with urllib.request.urlopen(f'http://127.0.0.1:{CONG}/', timeout=2) as r:
            return r.status == 200
    except OSError:
        return False

def cho(dung, giay=8):
    het = time.monotonic() + giay
    while time.monotonic() < het:
        if mo_duoc() == dung:
            return True
        time.sleep(.1)
    return False

def bat():
    if mo_duoc():
        raise SystemExit('Trang đang chạy rồi.')
    ban, nhap = doc('DANG_DUNG'), sorted(glob.glob(f'{DU}/nhap-*.json'))
    with open(f'{GOC}/trang.log', 'a', encoding='utf-8') as nk:
        p = subprocess.Popen([sys.executable, f'{GOC}/chay/{ban}/chuong-trinh/trang_duyet.py', *nhap[-1:]], cwd=DU, stdout=nk, stderr=nk, start_new_session=True)
    with open(f'{GOC}/trang.pid', 'w') as f:
        f.write(str(p.pid))
    if not cho(True):
        dong = (doc('trang.log') or 'trống').splitlines()[-1]
        raise SystemExit(f'KHÔNG bật được. Dòng cuối của trang.log: {dong}\nCó chữ "database" hay "disk image": sổ tay mục 4. Vừa lên bản mới: mục 5.')
    print(f'Đã bật bản {ban}: http://127.0.0.1:{CONG}')

def tat():
    if not mo_duoc():
        print('Trang đang tắt.')
        return
    os.kill(int(doc('trang.pid')), signal.SIGTERM)
    print('Đã tắt.' if cho(False) else 'KHÔNG tắt được: cổng này do chương trình khác giữ.')

def dem(tep):
    """Mở được, còn nguyên, và có dữ liệu bên trong: ba điều đó mới là một bản sao dùng được."""
    con = sqlite3.connect(f'file:{tep}?mode=ro', uri=True)
    try:
        if con.execute('PRAGMA integrity_check').fetchone()[0] != 'ok':
            raise sqlite3.DatabaseError('tệp hỏng')
        return con.execute('SELECT (SELECT COUNT(*) FROM phieu), (SELECT COUNT(*) FROM nhat_ky)').fetchone()
    finally:
        con.close()

def sao_luu():
    os.makedirs(LUU, exist_ok=True)
    ra = f'{LUU}/duyet-{datetime.now():%Y%m%d-%H%M%S}.db'
    a, b = sqlite3.connect(f'file:{DU}/duyet.db?mode=ro', uri=True), sqlite3.connect(ra)
    a.backup(b)                                           # chép được cả khi trang đang chạy; "cp" thì có thể chép trúng nửa chừng
    a.close(), b.close()
    phieu, dong = dem(ra)
    for cu in sorted(glob.glob(f'{LUU}/duyet-*.db'))[:-GIU]:
        os.remove(cu)
    print(f'Đã sao lưu và mở thử: {phieu} phiếu, {dong} dòng nhật ký → sao-luu/{os.path.basename(ra)}')

def khoi_phuc(tep=None):
    if mo_duoc():
        raise SystemExit('Tắt trang trước đã: python3 van_hanh.py tat')
    for t in [tep] if tep else reversed(sorted(glob.glob(f'{LUU}/duyet-*.db'))):      # bản mới nhất mà còn mở được
        try:
            phieu, dong = dem(t)
            break
        except sqlite3.DatabaseError:
            print(f'Bỏ qua bản hỏng: {os.path.basename(t)}')
    else:
        raise SystemExit('KHÔNG có bản sao nào dùng được.')
    dau = time.monotonic()
    if os.path.exists(f'{DU}/duyet.db'):
        os.replace(f'{DU}/duyet.db', f'{DU}/duyet-hong-{datetime.now():%Y%m%d-%H%M%S}.db')      # không xoá: còn phải xem vì sao nó hỏng
    shutil.copy(t, f'{DU}/duyet.db')
    print(f'Đã khôi phục từ {os.path.basename(t)} trong {time.monotonic() - dau:.1f} giây: {phieu} phiếu, {dong} dòng nhật ký.')
    print('Việc làm sau lúc sao lưu thì mất. Báo chị Hạnh: phiếu nào đã trả lời sau giờ đó có thể hiện lại.')

def trang_thai():
    ds = sorted(glob.glob(f'{LUU}/duyet-*.db'))
    gio = (time.time() - os.path.getmtime(ds[-1])) / 3600 if ds else None
    print(f"Bản đang dùng: {doc('DANG_DUNG')} · trang: {'chạy' if mo_duoc() else 'TẮT'}")
    print('Sao lưu gần nhất: ' + ('CHƯA CÓ' if gio is None else f"{gio:.0f} giờ trước{'  QUÁ LÂU' if gio > 26 else ''}"))
    print('Tín hiệu:', flush=True)
    subprocess.run([sys.executable, f"{GOC}/chay/{doc('DANG_DUNG')}/chuong-trinh/giam_sat.py", 'that'], cwd=DU)

if __name__ == '__main__':
    lenh = {'bat': bat, 'tat': tat, 'trang-thai': trang_thai, 'sao-luu': sao_luu, 'khoi-phuc': khoi_phuc}.get(sys.argv[1] if len(sys.argv) > 1 else '')
    if not lenh:
        raise SystemExit(__doc__)
    lenh(*sys.argv[2:])
