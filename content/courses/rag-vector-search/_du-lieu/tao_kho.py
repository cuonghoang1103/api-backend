#!/usr/bin/env python3
"""Dựng `kho/` của bộ dữ liệu Hỏi Sao Mai từ luat/ và noi-quy/. Chạy lại ra đúng cùng nội dung.
    <python 3.14 có pypdf> tao_kho.py <thư mục ra>
passages.jsonl: mỗi dòng một điều luật hoặc một mục nội quy, chữ đã sạch. Đây là bản "làm tay cẩn thận" để Chương 2 so với cách nạp tự động."""
import json, re, sys, unicodedata
from datetime import date, timedelta
from pathlib import Path
import pypdf

DAY = Path(__file__).parent; RA = Path(sys.argv[1]); RA.mkdir(parents=True, exist_ok=True)
kho = []
def them(ma, nguon, ten, chu, tu, den='', quyen='moi-nguoi', hieu_luc=True):
    chu = unicodedata.normalize('NFC', chu).strip()
    kho.append({'id': ma, 'source': nguon, 'title': ten, 'text': chu, 'valid_from': tu, 'valid_to': den, 'access': quyen, 'binding': hieu_luc})

# 1. Bộ luật Lao động: bỏ đầu trang Công báo, bỏ chú thích cuối trang và số chú thích dính vào chữ
trang = []
for p in pypdf.PdfReader(DAY / 'luat/bo-luat-lao-dong-cong-bao-131.pdf').pages:
    t = p.extract_text() or ''
    t = re.sub(r'^\s*(?:\d+\s+)?CÔNG BÁO/Số 131/Ngày 28-02-2026(?:\s+\d+)?\s*', '', t)
    dong = [d.rstrip() for d in t.split('\n')]
    cat = next((i for i, d in enumerate(dong) if re.match(r'\s*\d ?\d? ?(?:(?:Khoản|Điểm|Điều|Cụm từ|Mục) này được|Luật .+ có căn cứ ban hành|Điều \d+ của Luật)', d)), len(dong))
    if '--xem' in sys.argv and cat < len(dong): print('CẮT', repr(dong[cat][:110]), len(dong) - cat)
    trang.append('\n'.join(dong[:cat]))
t = '\n'.join(trang)
t = t[:t.rindex('VĂN PHÒNG QUỐC HỘI')]
m = list(re.finditer(r'(?m)^\s*Điều (\d+)\.\s*(?:\d{1,2} ?)?(?=[A-ZĐÂĂÊÔƠƯÁÀẢÃẠÉÈẺẼẸÍÌỈĨỊÓÒỎÕỌÚÙỦŨỤÝỲỶỸỴ])', t))
dieu = {}
for a, b in zip(m, m[1:] + [None]):
    n = int(a[1]); than = t[a.end():b.start() if b else len(t)]
    if n in dieu: continue
    than = re.split(r'(?m)^\s*(?:Mục \d+\s*$|Chương [IVXL]+\s*$|Mục \d+ [A-ZĐ]{2})', than)[0]
    d = [x.strip() for x in than.split('\n') if x.strip()]
    ten = [d[0]]; i = 1
    while i < len(d) and not re.match(r'(\d+\.|[a-zđ]\))', d[i]) and len(' '.join(ten)) < 160 and (re.match(r'[a-zđàáảãạăâêôơưèéẻẽẹìíỉĩịòóỏõọùúủũụỳýỷỹỵ]', d[i]) or ten[-1].endswith((' đủ', ' từ', ' của'))): ten.append(d[i]); i += 1
    doan = []
    for x in d[i:]:
        x = re.sub(r'^(\d+[a-zđ]?)\.\d{1,2}\s', r'\1. ', x); x = re.sub(r'^([a-zđ]\))\d{1,2}', r'\1 ', x)
        if re.match(r'(\d+[a-zđ]?\.\s|[a-zđ]\)\s)', x) or not doan: doan.append(x)
        else: doan[-1] += ' ' + x
    dieu[n] = (' '.join(ten), re.sub(r'[ \t]+', ' ', '\n'.join(doan)))
assert sorted(dieu) == list(range(1, 221)), [n for n in range(1, 221) if n not in dieu]
for n, (ten, chu) in dieu.items(): # chú thích của Công báo không được lẫn vào điều luật (23/12/2026: Điều 218 từng nuốt 1.600 ký tự chú thích số 6)
    sot = re.search(r'có hiệu lực kể từ ngày[^“]{0,60}quy định như sau|này được (?:sửa đổi|bổ sung)[^.]{0,40}theo quy định tại|\d[a-zđ]?\.\d\d ', ten + '\n' + chu)
    assert not sot, (n, sot[0])
# Bốn điều đã đổi từ khi Bộ luật có hiệu lực: chú thích Công báo ghi ngày; chữ bản cũ chép từ bản gốc 45/2019/QH14
DOI = {59: '2026-01-01', 61: '2026-01-01', 139: '2026-07-01', 154: '2026-01-01'}
cu = (DAY / 'luat/bo-luat-lao-dong-bon-dieu-ban-cu.txt').read_text(encoding='utf-8')
for n in sorted(dieu):
    them(f'BLLD-{n}', 'Bộ luật Lao động', f'Điều {n}. {dieu[n][0]}', dieu[n][1], DOI.get(n, '2021-01-01'))
    if n in DOI:
        truoc = str(date.fromisoformat(DOI[n]) - timedelta(days=1)); dau, _, chu = re.split(r'(?m)^(?=Điều \d+\. )', cu[cu.index(f'Điều {n}. '):])[1].partition('\n')
        assert dau == f'Điều {n}. {dieu[n][0]}' and chu.strip() != dieu[n][1], n
        them(f'BLLD-{n}-2021', 'Bộ luật Lao động', dau, chu, '2021-01-01', truoc)

# 2. Nghị quyết 28 và Luật 52: mỗi điều hoặc mỗi khoản sửa đổi một mục
nq = (DAY / 'luat/nghi-quyet-28-2026.txt').read_text(encoding='utf-8')
them('NQ28-2', 'Nghị quyết 28/2026/QH16', 'Điều 2. Ngày Văn hóa Việt Nam', nq.split('Điều 2. Ngày Văn hóa Việt Nam\n')[1].split('Điều 13.')[0], '2026-07-01')
l52 = (DAY / 'luat/luat-52-2026.txt').read_text(encoding='utf-8').split('Bộ luật Lao động\n', 1)[1].split('Điều 6. Điều khoản')[0]
khoan = re.split(r'(?m)^(?=(\d{1,2})\. (?:Sửa đổi|Bổ sung|Thay thế))', l52)
for so, x in zip(khoan[1::2], khoan[2::2]):
    dau, _, con = x.partition('\n'); them(f'L52-{so}', 'Luật 52/2026/QH16', 'Điều 1, khoản ' + dau.rstrip(':'), con, '2027-03-01')

# 3. Nội quy: mỗi mục "## " một dòng
for f in sorted((DAY / 'noi-quy').glob('*.md')):
    _, dau, than = f.read_text(encoding='utf-8').split('---\n', 2)
    h = dict(x.split(':', 1) for x in dau.strip().split('\n')); h = {k: v.strip() for k, v in h.items()}
    for x in re.split(r'(?m)^## ', than)[1:]:
        dau_muc, _, con = x.partition('\n'); them(f"{h['ma']}-{dau_muc.split('.')[0]}", h['ten'], dau_muc.strip(), con, h['tu_ngay'], h['den_ngay'], h['quyen'], h.get('trang_thai') != 'khong-phai-quy-dinh')
assert len({k['id'] for k in kho}) == len(kho)
(RA / 'passages.jsonl').write_text(''.join(json.dumps(k, ensure_ascii=False) + '\n' for k in kho), encoding='utf-8')
print(len(kho), 'mục', sum(len(k['text']) for k in kho), 'ký tự')
