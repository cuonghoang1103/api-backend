#!/usr/bin/env python3
"""Sinh danh sách gói Python GHIM phiên bản + sha256 cho app (resources/python-khoa/<gói>.txt, <gói>.nguon.txt).

    python3 scripts/khoa-pip.py            # cần uv trên PATH (pip install uv) hoặc UV=/đường/dẫn/uv

- Một lần `uv lock` chung (macOS arm64, Python 3.10+) cho mọi extra trong resources/python-khoa/pyproject.toml.
- `uv export --extra <gói>` ⇒ đủ phụ thuộc bắc cầu, mỗi dòng `tên==bản ; marker` + `--hash=sha256:` của đúng tệp.
- Gói KHÔNG có wheel (chỉ mã nguồn: sam2, iopath, antlr4…) tách ra `<gói>.nguon.txt`: app cài phần wheel trước
  (`--only-binary :all:`), rồi dựng phần nguồn `--no-build-isolation` bằng setuptools / torch đã ghim — không để pip
  tự tải công cụ dựng chưa ghim.
App cài bằng `pip install --require-hashes --no-deps -r …` (src/main/congCuAi.ts). Sai hash ⇒ pip dừng, không cài gì.
"""
import os, shutil, subprocess, sys, tempfile, tomllib
from pathlib import Path

GOC = Path(__file__).resolve().parent.parent / 'resources' / 'python-khoa'
UV = os.environ.get('UV') or shutil.which('uv') or sys.exit('Cần uv: pip install uv (hoặc đặt UV=…)')
DAU = '# SINH TỰ ĐỘNG bởi scripts/khoa-pip.py từ pyproject.toml cùng thư mục — đừng sửa tay.\n'

def main() -> None:
    cfg = tomllib.loads((GOC / 'pyproject.toml').read_text())
    with tempfile.TemporaryDirectory() as tam:
        shutil.copy(GOC / 'pyproject.toml', tam)
        subprocess.run([UV, 'lock', '--quiet'], cwd=tam, check=True)
        lock = tomllib.loads((Path(tam) / 'uv.lock').read_text())
        chiNguon = {p['name'] for p in lock['package'] if not p.get('wheels') and not p.get('source', {}).get('virtual')}
        for f in GOC.glob('*.txt'): f.unlink()
        for goi in cfg['project']['optional-dependencies']:
            ra = subprocess.run([UV, 'export', '--frozen', '--extra', goi, '--no-emit-project', '--no-header', '--no-annotate',
                                 '--format', 'requirements-txt'], cwd=tam, check=True, capture_output=True, text=True).stdout
            khoi: list[str] = []
            for dong in ra.splitlines(keepends=True):
                if dong.strip() and not dong[0].isspace(): khoi.append(dong)
                elif khoi: khoi[-1] += dong
            ten = lambda k: k.split('==')[0].strip().lower().replace('_', '-')
            nguon = [k for k in khoi if ten(k) in chiNguon]
            banDung = [k for k in khoi if ten(k) not in chiNguon]
            if nguon and not {'setuptools', 'wheel'} <= {ten(k) for k in banDung}:
                sys.exit(f'{goi}: có gói chỉ mã nguồn ({", ".join(map(ten, nguon))}) ⇒ phải thêm setuptools + wheel vào extra')
            (GOC / f'{goi}.txt').write_text(DAU + ''.join(banDung))
            if nguon: (GOC / f'{goi}.nguon.txt').write_text(DAU + ''.join(nguon))
            print(f'{goi}: {len(banDung)} wheel' + (f' + {len(nguon)} mã nguồn ({", ".join(map(ten, nguon))})' if nguon else ''))

main()
