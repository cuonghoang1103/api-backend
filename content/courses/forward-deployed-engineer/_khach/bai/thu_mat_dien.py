"""Mất điện đúng lúc đang ghi, rồi khôi phục bản sao lưu theo hai cách. Chỉ làm trong thư mục tạm."""
import os, shutil, sqlite3, subprocess, sys, tempfile

GHI_DO = """
import os, sqlite3
con = sqlite3.connect('duyet.db', isolation_level=None)
con.execute('PRAGMA cache_size = 5')                      # bộ nhớ nhỏ, nên đang ghi dở đã phải chạm vào đĩa
con.execute('PRAGMA cache_spill = 5')
con.execute('BEGIN')
con.execute("UPDATE phieu SET loi_nhan = loi_nhan || ' (đã xem)'")
os._exit(9)                                               # điện tắt ở đây: không COMMIT, không dọn dẹp
"""

def chuan_bi():
    con = sqlite3.connect('duyet.db')
    con.execute('CREATE TABLE phieu (so INTEGER PRIMARY KEY, loi_nhan TEXT)')
    con.executemany('INSERT INTO phieu VALUES (?, ?)', [(so, 'đơn của chị đâu rồi em ' * 9) for so in range(400)])
    con.commit(), con.close()
    shutil.copy('duyet.db', 'sao-luu.db')                 # 12:00, trang đang tắt nên chép thẳng được
    con = sqlite3.connect('duyet.db')
    con.executemany('INSERT INTO phieu VALUES (?, ?)', [(so, 'chiều nay có giao không em ' * 9) for so in range(400, 900)])      # việc của buổi chiều
    con.commit(), con.close()
    subprocess.run([sys.executable, '-c', GHI_DO])

def thu(ten, don):
    with tempfile.TemporaryDirectory() as tam:
        cho_cu = os.getcwd()
        os.chdir(tam)
        chuan_bi()
        print(f"{ten}\n  còn sót: {', '.join(t for t in sorted(os.listdir()) if t.startswith('duyet'))}")
        if don:
            os.replace('duyet.db-journal', 'duyet-hong.db-journal')
        shutil.copy('sao-luu.db', 'duyet.db')
        print('  chép xong, không có lỗi nào')
        try:
            con = sqlite3.connect('duyet.db')
            kiem = con.execute('PRAGMA integrity_check').fetchall()
            print(f"  mở ra: {'còn nguyên' if kiem == [('ok',)] else f'{len(kiem)} chỗ hỏng'}, {con.execute('SELECT COUNT(*) FROM phieu').fetchone()[0]} phiếu")
        except sqlite3.DatabaseError as loi:
            print(f'  mở ra: {loi}')
        con.close()
        os.chdir(cho_cu)

if __name__ == '__main__':
    thu('Cách 1: chỉ chép tệp sao lưu đè lên', don=False)
    thu('Cách 2: dời tệp -journal đi trước, rồi mới chép', don=True)
