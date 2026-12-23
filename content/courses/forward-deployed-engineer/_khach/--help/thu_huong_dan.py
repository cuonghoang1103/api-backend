"""Hướng dẫn nói tới nút nào thì nút đó phải có thật. Trong hướng dẫn, chữ trên màn hình đặt giữa hai dấu « »."""
import re, sys

MAN_HINH, DAI = ('trang.html', 'trang.js', 'kho_duyet.py'), 260                    # chữ nhân viên nhìn thấy nằm ở ba tệp này; một trang A4 chữ to chừng 260 chữ

def chu_tren_man():
    chu = ''
    for t in MAN_HINH:
        with open(t, encoding='utf-8') as f:
            chu += f.read() + '\n'
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', chu))

def nut_bam():
    """Chữ nằm trên một cái nút thật: thẻ button trong HTML, và chữ mà trang.js đổi vào nút Tắt/Bật."""
    with open('trang.html', encoding='utf-8') as f, open('trang.js', encoding='utf-8') as g:
        html, js = f.read(), g.read()
    nut = {re.sub(r'<kbd>.*?</kbd>', '', x).strip() for x in re.findall(r'<button[^>]*>(.*?)</button>', html)}
    return nut | set(re.findall(r"'((?:Tắt|Bật) [^']+)'", js))

def soat(tep):
    with open(tep, encoding='utf-8') as f:
        bai = f.read()
    man, nut = chu_tren_man(), nut_bam()
    for bam, chu in dict.fromkeys(re.findall(r'(?:(bấm|nhấn|chức năng)\s)?«(.+?)»', re.sub(r'\s+', ' ', bai), flags=re.IGNORECASE)):
        if bam and chu not in nut:
            yield f'không có nút «{chu}»'
        elif chu not in man:
            yield f'không có chữ «{chu}» trên màn hình'
    n = len(re.findall(r'\w+', bai))
    if n > DAI:
        yield f'dài {n} chữ, quá một trang'
    for cau in re.split(r'(?<=[.:?])\s+|\n(?=\n|#|\d\.)', bai):
        cau = ' '.join(cau.split())
        if len(re.findall(r'\w+', cau)) > 22:
            yield f'câu dài {len(re.findall(chr(92) + "w+", cau))} chữ: "{cau[:44]}…"'

if __name__ == '__main__':
    hong = 0
    for tep in sys.argv[1:] or ['huong-dan-nhan-vien.md', 'huong-dan-nguoi-giu.md']:
        ds = list(soat(tep))
        hong += len(ds)
        print(f'{tep}: ' + ('dùng được' if not ds else ''.join(f'\n  {x}' for x in ds)))
    sys.exit(1 if hong else 0)
