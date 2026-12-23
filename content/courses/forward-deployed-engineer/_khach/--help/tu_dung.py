import json, sqlite3
import kho_duyet as kho

NHIN, TOI_DA = 20, 3                                      # trong 20 câu nháp gần nhất, 3 câu bị bỏ vì sai sự thật là dừng

def xet_tu_dung(con, gio):
    """Gọi sau mỗi lần gửi. Trả về True nếu vừa tự tắt trợ lý."""
    moc = con.execute("SELECT COALESCE(MAX(id), 0) FROM nhat_ky WHERE viec = 'bật trợ lý'").fetchone()[0]       # chỉ tính từ lần bật gần nhất
    ds = [json.loads(r[0]) for r in con.execute("SELECT chi_tiet FROM nhat_ky WHERE viec = 'gửi' AND id > ? AND json_extract(chi_tiet, '$.nhap') IS NOT NULL ORDER BY id DESC LIMIT ?", (moc, NHIN))]
    sai = sum(o['bo_vi'] == 1 for o in ds)
    if sai < TOI_DA or not kho.tro_ly_bat(con):
        return False
    kho.bat_tat(con, None, False, gio, f'{sai} trong {len(ds)} câu nháp gần nhất bị bỏ vì sai sự thật')
    return True

if __name__ == '__main__':
    con = kho.mo(':memory:')
    for i, bo_vi in enumerate([None, 1, None, 3, None, None, 1, None, 2, None, None, 1, None], 1):      # 1 = sai sự thật
        kho.ghi(con, i, i, 'Linh', 'gửi', nhap='…', bo_vi=bo_vi)
        if xet_tu_dung(con, i):
            print(f'Dừng sau câu thứ {i}:', json.loads(con.execute('SELECT chi_tiet FROM nhat_ky ORDER BY id DESC').fetchone()[0])['vi_sao'])
            break
