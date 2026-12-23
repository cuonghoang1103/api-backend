"""python3 dong_goi.py 1.0 : gom đúng những tệp cần thành một tệp zip. Chạy lại ra đúng cùng một tệp."""
import ast, glob, hashlib, json, os, sys, zipfile

CUA = ['trang_duyet.py', 'soan_ngay.py', 'lam_sach.py', 'don_dem.py', 'giam_sat.py']      # những chương trình mà khách sẽ gọi
KEM = ['trang.html', 'trang.js']
MAC_DINH = ['nhan-7.csv', 'nhan-7b.csv', 'quy-doi-trang-thai.csv', 'cau-ghi-san.json', *sorted(glob.glob('quy-dinh/*'))]      # chỉ chép vào du-lieu/ khi ở đó chưa có

def can_dung(cua):
    """Đi theo lệnh import để biết thật sự cần tệp nào. Không đoán, không gom cả thư mục."""
    thay, con = set(), list(cua)
    while con:
        ten = con.pop()
        if ten in thay or not os.path.exists(ten):               # không có tệp đó: là thư viện của Python
            continue
        thay.add(ten)
        with open(ten, encoding='utf-8') as f:
            for n in ast.walk(ast.parse(f.read())):
                if isinstance(n, ast.Import):
                    con += [a.name + '.py' for a in n.names]
                elif isinstance(n, ast.ImportFrom) and n.module:
                    con.append(n.module + '.py')
    return sorted(thay)

def bam(du_lieu):
    return hashlib.sha256(du_lieu).hexdigest()

def doc_len(ma):
    """16 chữ đầu, nhóm bốn, để đọc qua điện thoại."""
    return ' '.join(ma[i:i + 4] for i in range(0, 16, 4))

def dong_goi(ban):
    tep = {f'chuong-trinh/{t}': t for t in can_dung(CUA) + KEM} | {f'mac-dinh/{t}': t for t in MAC_DINH}
    noi_dung = {}
    for trong_goi, ngoai in tep.items():
        with open(ngoai, 'rb') as f:
            noi_dung[trong_goi] = f.read()
    noi_dung['PHIEN-BAN.json'] = json.dumps({'ban': ban, 'tep': {t: bam(d) for t, d in sorted(noi_dung.items())}}, indent=1).encode()
    ra = f'tro-ly-{ban}.zip'
    with zipfile.ZipFile(ra, 'w', zipfile.ZIP_STORED) as z:      # không nén, giờ ghi cố định: máy nào đóng cũng ra cùng một mã
        for ten in sorted(noi_dung):
            z.writestr(zipfile.ZipInfo(ten, (2027, 1, 7, 0, 0, 0)), noi_dung[ten])
    return ra, len(noi_dung)

if __name__ == '__main__':
    ra, n = dong_goi(sys.argv[1])
    with open(ra, 'rb') as f:
        ma = bam(f.read())
    print(f'{ra}: {n} tệp, {os.path.getsize(ra) // 1000} KB')
    print('mã để đọc qua điện thoại:', doc_len(ma))
