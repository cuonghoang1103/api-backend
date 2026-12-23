import sqlite3, sys, time

GIAY = 2                                    # quá 2 giây thì bỏ, không để máy chủ của khách gánh
con = sqlite3.connect('file:cotrang.db?mode=ro', uri=True)
het_gio = time.monotonic() + GIAY
con.set_progress_handler(lambda: time.monotonic() > het_gio, 10_000)

try:
    n = con.execute(sys.argv[1]).fetchone()[0]
    print(f'Kết quả: {n}')
except sqlite3.OperationalError as loi:
    print(f'Dừng sau {GIAY} giây ({loi}). Xem lại câu truy vấn trước khi thử tiếp.')
