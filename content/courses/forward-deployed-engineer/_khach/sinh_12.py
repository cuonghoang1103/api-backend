"""Phần Chương 12 của sinh_ma.py: bài làm ở nhà (thép Đại Phong), bỏ tên khỏi CSV, hàm phí đổi yêu cầu giữa chừng."""
import os, shutil, subprocess, sys, tempfile
GOC = os.path.dirname(os.path.abspath(__file__))

def chay(K):
    OUT = {}; T = tempfile.mkdtemp(prefix='fde12-'); L = f'{T}/bai-o-nha'; shutil.copytree(f'{GOC}/phat/bai-o-nha', L)
    env = {**os.environ, 'PYTHONIOENCODING': 'utf-8', 'PYTHONDONTWRITEBYTECODE': '1'}
    for f in ('thep.py', 'bo_ten.py', 'khach-mau.csv', 'phi_1.py', 'phi_2.py'): shutil.copy(f'{GOC}/bai/{f}', L)
    def ch(lenh, ma=0):
        r = subprocess.run([sys.executable, *lenh.split()], cwd=L, capture_output=True, text=True, env=env); assert r.returncode == ma, (lenh, r.stdout, r.stderr); return (r.stdout + (r.stderr if ma else '')).rstrip()
    try:
        OUT['12_thep'] = ch('thep.py'); OUT['12_phi_1'] = ch('phi_1.py'); OUT['12_phi_2'] = ch('phi_2.py')
        OUT['12_ten_dung'] = ch('bo_ten.py khach-mau.csv sach.csv --thay ten,dien_thoai --chu ghi_chu --giu ngay --bo ma', 1); assert not os.path.exists(f'{L}/sach.csv')
        OUT['12_ten'] = ch('bo_ten.py khach-mau.csv sach.csv --thay ten,dien_thoai --chu ghi_chu --giu ngay,dich_vu --bo ma'); OUT['12_ten_sach'] = open(f'{L}/sach.csv', encoding='utf-8-sig').read().rstrip()
        assert not any(x in OUT['12_ten_sach'] for x in ('0903', 'Nam', 'Trần', '@')) and 'chị Lan' in OUT['12_ten']
    finally: shutil.rmtree(T, ignore_errors=True)
    return OUT
if __name__ == '__main__':
    for k, v in chay(None).items(): print(f'== {k}\n{v}')
