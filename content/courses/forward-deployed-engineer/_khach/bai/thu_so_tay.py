"""Làm theo đúng sổ tay, từng lệnh một, và so với chữ sau "Thấy:". Sổ tay sai thì phải biết trước anh Khoa."""
import re, subprocess, sys

def cac_buoc(tep='SO-TAY-VAN-HANH.md'):
    with open(tep, encoding='utf-8') as f:
        chu = f.read()
    for muc in re.split(r'^## ', chu, flags=re.MULTILINE)[1:]:
        for lenh, thay in re.findall(r'^    python3 (.+)\nThấy: (.+)$', muc, flags=re.MULTILINE):
            yield muc.split('\n')[0], lenh, thay

if __name__ == '__main__':
    hong = 0
    for muc, lenh, thay in cac_buoc():
        r = subprocess.run([sys.executable, *lenh.split()], capture_output=True, text=True)
        dung = thay in r.stdout
        hong += not dung
        print(f"{'đúng' if dung else 'SAI '}  {muc[:38]:38} {lenh}" + ('' if dung else f'\n      sổ ghi "{thay}", máy nói "{(r.stdout + r.stderr).strip()[-120:]}"'))
    print('Sổ tay khớp với phần mềm.' if not hong else f'{hong} chỗ phải sửa trước khi giao.')
    sys.exit(1 if hong else 0)
