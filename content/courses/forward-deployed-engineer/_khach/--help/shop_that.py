import re, sqlite3

def so_sach(s):
    """0900 000 060, +84900000060, 0900.000.060 đều về 0900000060."""
    so = re.sub(r'\D', '', s or '')
    return '0' + so[2:] if so.startswith('84') else so

if __name__ == '__main__':
    con = sqlite3.connect('file:cotrang.db?mode=ro', uri=True)
    ho_so = con.execute('SELECT id, name, phone FROM customers').fetchall()
    nhom = {}
    for i, ten, so in ho_so:
        nhom.setdefault(so_sach(so), []).append((i, ten, so))
    trung = [ds for ds in nhom.values() if len(ds) > 1]
    print(f'{len(ho_so)} hồ sơ, {len(nhom)} số điện thoại khác nhau, {len(trung)} shop có nhiều hồ sơ')
    for ds in trung[:3]:
        print('  ' + '  |  '.join(f'{i} {ten} ({so})' for i, ten, so in ds))
