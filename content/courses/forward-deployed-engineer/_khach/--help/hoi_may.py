"""Nhờ anh Khoa chạy trên đúng cái máy sẽ dùng. Chỉ đọc và in ra, không cài gì, không gửi gì đi."""
import os, platform, shutil, socket, sqlite3, sys, time

def noi_duoc(dia_chi, cong):
    try:
        with socket.create_connection((dia_chi, cong), timeout=3):
            return 'có'
    except OSError as loi:
        return f'KHÔNG ({type(loi).__name__})'

def cong_ranh(cong):
    with socket.socket() as s:
        return 'KHÔNG, đã có chương trình khác dùng' if s.connect_ex(('127.0.0.1', cong)) == 0 else 'có'

def hoi(cong=8098, mo_hinh='api.anthropic.com'):
    trong = shutil.disk_usage('.')
    yield 'hệ điều hành', f'{platform.system()} {platform.release()}, {platform.machine()}'
    yield 'Python', platform.python_version() + ('' if sys.version_info >= (3, 9) else '  CẦN 3.9 trở lên')
    yield 'SQLite', sqlite3.sqlite_version
    yield 'đĩa còn trống', f'{trong.free // 10**9} GB trên {trong.total // 10**9} GB'
    yield 'ghi được ở thư mục này', 'có' if os.access('.', os.W_OK) else 'KHÔNG'
    yield 'đang chạy bằng quyền quản trị', 'CÓ, nên dùng tài khoản thường' if hasattr(os, 'geteuid') and os.geteuid() == 0 else 'không'
    yield f'cổng {cong} còn rảnh', cong_ranh(cong)
    yield f'ra được {mo_hinh}', noi_duoc(mo_hinh, 443)
    yield 'có đi qua proxy', os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy') or 'không thấy khai'
    yield 'giờ trên máy', time.strftime('%d/%m/%Y %H:%M, lệch giờ gốc ') + time.strftime('%z')
    yield 'có Docker', 'có' if shutil.which('docker') else 'không'

if __name__ == '__main__':
    for ten, gia_tri in hoi():
        print(f'{ten:32} {gia_tri}')
