"""Mọi việc hằng ngày của trợ lý, một lệnh cho mỗi việc.
    python3 van_hanh.py bat | tat | trang-thai | nap | sao-luu | khoi-phuc [tệp] | don-dem"""
import glob, json, os, shutil, signal, sqlite3, subprocess, sys, time, urllib.request, zipfile
from datetime import datetime
from cai_dat import GOC, doc

DU, LUU, CONG = f'{GOC}/du-lieu', f'{GOC}/sao-luu', os.environ.get('CONG', '8098')
GIU = 14                                                  # giữ 14 bản sao gần nhất
os.environ.setdefault('GIO_DAU', doc('GIO_DAU') or '2026-11-24 10:36:00')       # dùng thật: tệp GIO_DAU chứa chữ bay-gio, một chỗ cho mọi lệnh
DONG_HO = 'giờ thật' if os.environ['GIO_DAU'] == 'bay-gio' else f"đồng hồ TẬP {os.environ['GIO_DAU']}"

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

def so_phieu():
    """Trang chủ mở được chưa nói lên gì: nó chỉ là một tệp HTML. Phải hỏi đúng câu mà Linh cần."""
    try:
        with urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{CONG}/api/hang', headers={'X-Nguoi': 'linh'}), timeout=5) as r:
            return len(json.load(r)['phieu'])
    except (OSError, ValueError, KeyError):
        return None

def dong_cuoi():
    return ([d for d in (doc('trang.log') or '').splitlines() if d.strip('- ')] or ['trống'])[-1]

def chuong_trinh(ten, *them, im=False):
    return subprocess.run([sys.executable, f"{GOC}/chay/{doc('DANG_DUNG')}/chuong-trinh/{ten}", *them], cwd=DU, stdout=subprocess.DEVNULL if im else None).returncode

def bat():
    if mo_duoc():
        raise SystemExit('Trang đang chạy rồi.')
    if not os.path.exists(f'{DU}/duyet.db') and glob.glob(f'{LUU}/duyet-*.db'):
        raise SystemExit('KHÔNG bật: mất tệp duyet.db mà vẫn còn bản sao lưu. Sổ tay mục 4. Bật bây giờ thì phiếu đã trả lời sẽ hiện lại từ đầu.')
    ban, nhap = doc('DANG_DUNG'), sorted(glob.glob(f'{DU}/nhap-*.json'))
    with open(f'{GOC}/trang.log', 'a', encoding='utf-8') as nk:
        p = subprocess.Popen([sys.executable, f'{GOC}/chay/{ban}/chuong-trinh/trang_duyet.py', *nhap[-1:]], cwd=DU, stdout=nk, stderr=nk, start_new_session=True)
    with open(f'{GOC}/trang.pid', 'w') as f:
        f.write(str(p.pid))
    if not cho(True):
        raise SystemExit(f'KHÔNG bật được. Dòng cuối của trang.log: {dong_cuoi()}\nCó chữ "database" hay "disk image": sổ tay mục 4. Vừa lên bản mới: mục 5.')
    n = so_phieu()
    if n is None:
        p.terminate()
        raise SystemExit(f"KHÔNG dùng được, nên đã tắt lại: trang mở ra mà không đọc được phiếu. Dòng cuối của trang.log: {dong_cuoi()}\nVừa lên hay vừa lùi bản: sổ tay mục 5. Còn lại: mục 4.")
    print(f'Đã bật bản {ban}, {DONG_HO}, {n} phiếu đang chờ: http://127.0.0.1:{CONG}')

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
    try:
        a, b = sqlite3.connect(f'file:{DU}/duyet.db?mode=ro', uri=True), sqlite3.connect(ra + '.tam')
        a.backup(b)                                       # chép được cả khi trang đang chạy; "cp" thì có thể chép trúng nửa chừng
        a.close(), b.close()
        phieu, dong = dem(ra + '.tam')
    except sqlite3.DatabaseError as loi:
        raise SystemExit(f'KHÔNG sao lưu được: {loi}. Các bản sao cũ còn nguyên. Sổ tay mục 4.')
    os.replace(ra + '.tam', ra)
    kem = [t for t in glob.glob(f'{DU}/**', recursive=True) if os.path.isfile(t) and '.db' not in t and not os.path.basename(t).startswith('nhap-')]
    with zipfile.ZipFile(f'{LUU}/cai-dat.zip.tam', 'w') as z:       # bac.json, bảng nhãn, sổ tay chị Hạnh đã sửa
        for t in kem:
            z.write(t, os.path.relpath(t, DU))
    os.replace(f'{LUU}/cai-dat.zip.tam', f'{LUU}/cai-dat.zip')
    for cu in sorted(glob.glob(f'{LUU}/duyet-*.db'))[:-GIU]:
        os.remove(cu)
    print(f'Đã sao lưu và mở thử: {phieu} phiếu, {dong} dòng nhật ký → sao-luu/{os.path.basename(ra)}, và {len(kem)} tệp cài đặt → cai-dat.zip')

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
    dau, hong = time.monotonic(), f'{DU}/duyet-hong-{datetime.now():%Y%m%d-%H%M%S}.db'
    shutil.copy(t, f'{DU}/duyet.db.tam')
    for duoi in ('', '-journal', '-wal', '-shm'):         # mất điện thì còn sót tệp -journal; để nó lại là SQLite áp nó lên bản vừa khôi phục
        if os.path.exists(f'{DU}/duyet.db{duoi}'):
            os.replace(f'{DU}/duyet.db{duoi}', hong + duoi)      # không xoá: còn phải xem vì sao nó hỏng
    os.replace(f'{DU}/duyet.db.tam', f'{DU}/duyet.db')
    if dem(f'{DU}/duyet.db') != (phieu, dong):            # kiểm đúng tệp sắp dùng, không phải bản sao
        raise SystemExit('KHÔNG khôi phục được: tệp vừa chép không giống bản sao. Có thể ổ đĩa hỏng, gọi người trực.')
    print(f'Đã khôi phục từ {os.path.basename(t)} trong {time.monotonic() - dau:.1f} giây: {phieu} phiếu, {dong} dòng nhật ký.')
    print('Việc làm sau lúc sao lưu thì mất. Báo chị Hạnh: phiếu nào đã trả lời sau giờ đó có thể hiện lại.')

def nap():
    """Phiếu mới từ CSDL của khách vào trang. Trang đang mở cũng được, không phải bật lại."""
    if chuong_trinh('lam_sach.py', im=True) or chuong_trinh('soan_ngay.py', 'them'):
        raise SystemExit('KHÔNG nạp được phiếu mới. Nhắn chị Hạnh: xem cả hộp thư. Rồi sổ tay mục 6.')

def don_dem():
    """Lời hứa 90 ngày: nhật ký, phiếu, câu nháp, và cả những CSDL hỏng đã dời sang bên."""
    cu = [t for t in glob.glob(f'{DU}/duyet-hong-*') if time.time() - os.path.getmtime(t) > 90 * 86400]
    for t in cu:
        os.remove(t)
    if chuong_trinh('don_dem.py', 'that'):
        raise SystemExit('KHÔNG dọn được. Báo người trực.')

def tuoi(mau, tran, don_vi, ten):
    """Việc chạy một mình mà chết thì không ai thấy, trừ khi có người hỏi: lần cuối là bao giờ?"""
    ds = [os.path.getmtime(t) for t in glob.glob(mau)]
    lau = (time.time() - max(ds)) / don_vi if ds else None
    return ('CHƯA CÓ', True) if lau is None else (f"{lau:.0f} {ten} trước{'  QUÁ LÂU' if lau > tran else ''}", lau > tran)

def trang_thai():
    chay = mo_duoc()
    (luu, a), (nap_, b) = tuoi(f'{LUU}/duyet-*.db', 26, 3600, 'giờ'), tuoi(f'{DU}/nhap-*.json', 15, 60, 'phút')
    print(f"Bản đang dùng: {doc('DANG_DUNG')} · {DONG_HO} · trang: {'chạy' if chay else 'TẮT'}")
    print(f'Sao lưu gần nhất: {luu}\nNạp phiếu gần nhất: {nap_}\nTín hiệu:', flush=True)
    return chuong_trinh('giam_sat.py', 'that') or a or b or not chay

if __name__ == '__main__':
    lenh = {'bat': bat, 'tat': tat, 'trang-thai': trang_thai, 'sao-luu': sao_luu, 'khoi-phuc': khoi_phuc, 'nap': nap, 'don-dem': don_dem}.get(sys.argv[1] if len(sys.argv) > 1 else '')
    if not lenh:
        raise SystemExit(__doc__)
    sys.exit(1 if lenh(*sys.argv[2:]) else 0)             # trang-thai có dòng BÁO thì kết thúc bằng 1, để máy khác cũng đọc được
