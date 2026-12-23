import json, os, threading
import kho_duyet as kho
from trang_duyet import DAU, NGUOI

if __name__ == '__main__':
    TEP = 'hai-nguoi.db'
    con = kho.mo(TEP)
    kho.nap(con, 'nhap-2026-11-24.json')
    ket, cua = [], threading.Barrier(20)

    def thu(i):
        c = kho.mo(TEP)                                    # mỗi người một kết nối riêng, như ngoài đời
        ai = {**NGUOI['linh'], 'ten': f'Người {i}'}
        cua.wait()                                         # cả hai mươi người bấm cùng một lúc
        try:
            kho.giu_phieu(c, 6069, ai, DAU + 4 * 3600)
            kho.gui(c, 6069, ai, 'Dạ đơn CT120750 chưa có lượt quét mới từ 21/11 ạ.', DAU + 4 * 3600)
            ket.append('được')
        except kho.Chan as loi:
            ket.append(str(loi).replace(f'Người {i}', 'X'))
        c.close()

    ds = [threading.Thread(target=thu, args=(i,)) for i in range(20)]
    [t.start() for t in ds]
    [t.join() for t in ds]
    print('được gửi:', ket.count('được'), '· bị từ chối:', len(ket) - ket.count('được'))
    print('số lần gửi trong nhật ký:', con.execute("SELECT COUNT(*) FROM nhat_ky WHERE viec = 'gửi'").fetchone()[0])
    con.close()
    os.remove(TEP)
