import csv, sqlite3

with open('dap-an-nhan-50-phieu.csv', encoding='utf-8-sig') as f:
    ids = [int(r['id']) for r in csv.DictReader(f)]            # chỉ lấy số phiếu, chưa xem đáp án
con = sqlite3.connect('file:cotrang.db?mode=ro', uri=True)
with open('nhan-cua-toi.csv', 'w', newline='', encoding='utf-8-sig') as f:
    w = csv.writer(f)
    w.writerow(['id', 'loi_nhan', 'loai'])
    for i in ids:
        w.writerow([i, con.execute('SELECT body FROM tickets WHERE id = ?', (i,)).fetchone()[0], ''])
print(f'Đã ghi {len(ids)} phiếu vào nhan-cua-toi.csv. Mở bằng Excel, điền cột "loai".')
