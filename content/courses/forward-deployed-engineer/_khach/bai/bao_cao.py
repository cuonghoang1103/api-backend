import sqlite3

TUAN = "CASE WHEN ngay < '2027-01-18' THEN 'tuần 1' ELSE 'tuần 2' END"
CAU = {
    'Cả nhóm': f"""SELECT {TUAN} AS tuan, COUNT(*) AS phieu, ROUND(AVG(cho_phut), 1) AS cho_phut, SUM(co_nhap) AS co_nhap,
        ROUND(100.0 * SUM(ket_qua = 'gửi nguyên') / SUM(co_nhap)) AS gui_nguyen, ROUND(100.0 * SUM(ket_qua = 'sửa') / SUM(co_nhap)) AS sua,
        ROUND(100.0 * SUM(ket_qua = 'bỏ') / SUM(co_nhap)) AS bo, SUM(ly_do = 'sai sự thật') AS sai_su_that
        FROM duyet GROUP BY 1""",
    'Sai sự thật trên 100 câu nháp, theo kho': f"""SELECT kho, {TUAN} AS tuan, SUM(co_nhap) AS co_nhap, ROUND(100.0 * SUM(ly_do = 'sai sự thật') / SUM(co_nhap), 1) AS tren_100
        FROM duyet GROUP BY 1, 2""",
    'Mười câu bị bỏ gần nhất': """SELECT so, ngay, kho, ly_do, quet_cuoi, loi_nhan FROM duyet WHERE ket_qua = 'bỏ' ORDER BY so DESC LIMIT 10""",
}

if __name__ == '__main__':
    con = sqlite3.connect('file:bao-cao.db?mode=ro', uri=True)
    for ten, cau in CAU.items():
        ket = con.execute(cau)
        print(ten + '\n  ' + ' | '.join(c[0] for c in ket.description))
        for d in ket:
            print('  ' + ' | '.join('' if x is None else f'{x:g}' if isinstance(x, float) else str(x) for x in d))
