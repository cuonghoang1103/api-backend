import sqlite3
from doc_so import doc_so

HE_THONG = """SELECT ma, thu_ho FROM don WHERE kho = 'Nam' AND trang_thai = 'DA_GIAO' AND thu_ho > 0
              AND giao_luc >= '2026-11-16' AND giao_luc < '2026-11-22'"""

def doi_chieu(he_thong, so):
    """he_thong: {mã: tiền}. so: danh sách (mã, tiền) trong sổ. Mỗi dòng rơi vào đúng một nhóm."""
    ket = {t: [] for t in ('khớp', 'gõ thiếu một số 0', 'thấp hơn, chưa rõ vì sao', 'cao hơn, chưa rõ vì sao', 'nhập hai lần', 'sổ có, hệ thống chưa giao', 'hệ thống đã giao, sổ không có')}
    da_xem = set()
    for ma, tien in so:
        if ma in da_xem:
            nhom, goc = 'nhập hai lần', 0
        elif ma not in he_thong:
            nhom, goc = 'sổ có, hệ thống chưa giao', 0
        else:
            goc = he_thong[ma]
            nhom = 'khớp' if tien == goc else 'gõ thiếu một số 0' if tien == goc // 10 else 'thấp hơn, chưa rõ vì sao' if tien < goc else 'cao hơn, chưa rõ vì sao'
        da_xem.add(ma)
        ket[nhom].append((ma, tien, goc))
    ket['hệ thống đã giao, sổ không có'] = [(ma, 0, t) for ma, t in he_thong.items() if ma not in da_xem]
    return ket

if __name__ == '__main__':
    con = sqlite3.connect('sach.db')
    he_thong = dict(con.execute(HE_THONG))
    con.close()
    dong, tong = doc_so()
    ket = doi_chieu(he_thong, [(r['ma'], r['tien']) for r in dong])
    vnd = lambda n: f'{n:,}'.replace(',', '.')
    print(f"{'nhóm':32} {'dòng':>5} {'sổ trừ hệ thống':>16}")
    for ten, ds in ket.items():
        print(f'{ten:32} {len(ds):5} {vnd(sum(a - b for _, a, b in ds)):>16}')
    lech = sum(a - b for ds in ket.values() for _, a, b in ds)
    print(f'\nHệ thống {vnd(sum(he_thong.values()))} · sổ {vnd(tong)} · lệch {vnd(lech)}')
    assert tong - sum(he_thong.values()) == lech, 'các nhóm không cộng lại thành phần lệch'
