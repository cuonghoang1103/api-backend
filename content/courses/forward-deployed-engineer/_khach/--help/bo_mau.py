import csv, os, sqlite3
from datetime import date

def doc(tap):
    """tap 'sua' để xem và sửa thoải mái. tap 'khoa' chỉ mở khi đã sửa xong, và lần mở nào cũng bị ghi sổ."""
    if tap == 'khoa':
        moi = not os.path.exists('so-mo-khoa.csv')
        with open('so-mo-khoa.csv', 'a', encoding='utf-8') as f:
            f.write(('ngay,ai\n' if moi else '') + f"{date.today()},{os.environ.get('USER', 'toi')}\n")
    con = sqlite3.connect('file:cotrang.db?mode=ro', uri=True)
    with open('bo-mau.csv', encoding='utf-8-sig') as f:
        ra = [(int(r['id']), r['nhan'], r['nguon'], *con.execute('SELECT body, sender FROM tickets WHERE id = ?', (r['id'],)).fetchone())
              for r in csv.DictReader(f) if r['tap'] == tap]
    con.close()
    return ra
