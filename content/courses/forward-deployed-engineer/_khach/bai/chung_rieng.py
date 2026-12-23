"""Khách thứ hai dùng lại được gì? Đếm trong từng tệp: bao nhiêu dòng nói chuyện riêng của Cò Trắng."""
import ast, io, re, textwrap, tokenize
from dong_goi import CUA, can_dung

RIENG = r'cotrang|cò trắng|\bct1|\bkho (đông|bắc|nam)\b|đông|tài xế|lượt quét|quét|quet|\bđơn\b|\bdon\b|orders|scan_events|depot|thu hộ|thu_ho|cod\b|shop|hẹn|\bhen\b|linh|hạnh|phúc|khoa\b'

def dong_ma(tep):
    """Những dòng thật sự chạy, bỏ chú thích và lời mô tả: chú thích thì viết lại lúc nào cũng được."""
    with open(tep, encoding='utf-8') as f:
        chu = f.read()
    bo = {i for n in ast.walk(ast.parse(chu)) if isinstance(n, (ast.Module, ast.FunctionDef, ast.ClassDef)) and ast.get_docstring(n) for i in range(n.body[0].lineno, n.body[0].end_lineno + 1)}
    cat = {}
    for t in tokenize.generate_tokens(io.StringIO(chu).readline):
        if t.type == tokenize.COMMENT:
            cat[t.start[0]] = t.start[1]
    ds = [(d[:cat[i]] if i in cat else d).strip() for i, d in enumerate(chu.split('\n'), 1) if i not in bo]
    return [d for d in ds if d]

def xep(tep):
    ds = dong_ma(tep)
    rieng = sum(bool(re.search(RIENG, d, flags=re.IGNORECASE)) for d in ds)
    p = rieng / len(ds)
    return p, len(ds), rieng, 'mang theo' if p <= .05 else 'mang theo, sửa vài chỗ' if p <= .25 else 'viết lại'

if __name__ == '__main__':
    them = ['van_hanh.py', 'cai_dat.py', 'dong_goi.py', 'phieu_doi.py', 'thu_lui.py', 'cua.py', 'thong_ke.py', 'so_quyen.py', 'tim_con_sot.py', 'co_dung.py', 'ban_giao.py', 'thu_so_tay.py', 'thu_huong_dan.py', 'chep_noi_hai.py']
    ket = {t: xep(t) for t in sorted(set(can_dung(CUA) + them))}
    for loai in ('mang theo', 'mang theo, sửa vài chỗ', 'viết lại'):
        ds = [(t, p, n) for t, (p, n, _, l) in ket.items() if l == loai]
        print(f'{loai.upper()}: {len(ds)} tệp, {sum(n for _, _, n in ds)} dòng')
        print(textwrap.fill(', '.join(f'{t[:-3]} {p:.0%}' for t, p, n in sorted(ds, key=lambda x: x[1])), 84, initial_indent='  ', subsequent_indent='  '))
    ty_le = lambda ten: sum(ket[t][1] for t in ten if ket[t][3] == 'mang theo') / sum(ket[t][1] for t in ten)
    print(f'Số dòng nằm trong tệp "mang theo": {ty_le(ket):.0%} khi đếm cả đồ nghề của mình, {ty_le(can_dung(CUA)):.0%} khi chỉ đếm gói giao cho khách')
    print(f'Đếm theo từng dòng: {1 - sum(x[2] for x in ket.values()) / sum(x[1] for x in ket.values()):.0%} số dòng không có chữ nào trong danh sách')
