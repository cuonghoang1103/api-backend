import json, re, sqlite3
from datetime import datetime
from kiem_them import kiem
from quyen import duoc_lam
from ra_ngoai import MAU
from tra_don import tra_don

GIU, GIU_GOI = 180, 600                                   # giây: 3 phút không làm gì thì phiếu tự thả ra; phải gọi tài xế thì được 10 phút
GIU_LOG = 90 * 86400                                     # nhật ký giữ 90 ngày, chị Hạnh và anh Khoa đã chốt

class Chan(Exception):
    """Không cho làm. Câu báo viết cho nhân viên đọc, không phải cho lập trình viên."""

def mo(ten='duyet.db'):
    con = sqlite3.connect(ten, timeout=5, isolation_level=None)
    con.row_factory = sqlite3.Row
    con.execute('PRAGMA recursive_triggers = ON')          # không có dòng này thì INSERT OR REPLACE viết đè được nhật ký
    con.execute('PRAGMA secure_delete = ON')               # xoá là xoá hẳn khỏi tệp
    con.executescript("""
        CREATE TABLE IF NOT EXISTS phieu (so INTEGER PRIMARY KEY, luc TEXT, khach TEXT, loi_nhan TEXT, nhan TEXT, nhap TEXT, su_that TEXT, luu_y TEXT,
                                          trang_thai TEXT DEFAULT 'cho', nguoi_giu TEXT, giu_toi REAL DEFAULT 0);
        CREATE TABLE IF NOT EXISTS nhat_ky (id INTEGER PRIMARY KEY, luc REAL, so INTEGER, ai TEXT, viec TEXT, chi_tiet TEXT);
        CREATE TABLE IF NOT EXISTS cong_tac (ten TEXT PRIMARY KEY, bat INTEGER);
        INSERT OR IGNORE INTO cong_tac VALUES ('tro_ly', 1);
        CREATE TRIGGER IF NOT EXISTS khong_sua_nhat_ky BEFORE UPDATE ON nhat_ky BEGIN SELECT RAISE(ABORT, 'nhật ký không được sửa'); END;
        CREATE TRIGGER IF NOT EXISTS khong_xoa_nhat_ky BEFORE DELETE ON nhat_ky WHEN OLD.luc > (SELECT MAX(luc) FROM nhat_ky) - %d
                                          BEGIN SELECT RAISE(ABORT, 'nhật ký chưa tới ngày xoá'); END;
        CREATE TRIGGER IF NOT EXISTS mot_lan_gui BEFORE UPDATE ON phieu WHEN OLD.trang_thai = 'xong' BEGIN SELECT RAISE(ABORT, 'phiếu đã gửi rồi'); END;""" % GIU_LOG)
    return con

def nap(con, tep):
    with open(tep, encoding='utf-8') as f:
        for o in json.load(f):
            con.execute('INSERT OR IGNORE INTO phieu (so, luc, khach, loi_nhan, nhan, nhap, su_that, luu_y) VALUES (?,?,?,?,?,?,?,?)',
                        (o['so'], o['luc'], o['khach'], o['loi_nhan'], o['nhan'], o['nhap'], json.dumps(o['su_that'], ensure_ascii=False), json.dumps(o['luu_y'], ensure_ascii=False)))

def ghi(con, gio, so, ai, viec, **chi_tiet):
    """Thêm một dòng nhật ký. Số điện thoại bị che trước khi ghi, dù nó nằm ở câu nháp hay ở câu nhân viên gõ."""
    chu = re.sub(dict(MAU)['SDT'], '[SDT]', json.dumps(chi_tiet, ensure_ascii=False))
    con.execute('INSERT INTO nhat_ky (luc, so, ai, viec, chi_tiet) VALUES (?,?,?,?,?)', (gio, so, ai, viec, chu))

def don_dep(con, gio):
    """Chạy mỗi đêm (don_dem.py). Xoá mọi thứ quá 90 ngày: nhật ký, và cả bảng phiếu có lời nhắn của khách."""
    moc = min(gio, con.execute('SELECT MAX(luc) FROM nhat_ky').fetchone()[0] or gio) - GIU_LOG
    a = con.execute('DELETE FROM nhat_ky WHERE luc < ?', (moc,)).rowcount
    b = con.execute('DELETE FROM phieu WHERE luc < ?', (datetime.fromtimestamp(moc).isoformat(' ')[:19],)).rowcount
    return a, b

def tro_ly_bat(con):
    return bool(con.execute("SELECT bat FROM cong_tac WHERE ten = 'tro_ly'").fetchone()[0])

def bat_tat(con, nguoi, bat, gio, vi_sao=''):
    if nguoi is not None and not duoc_lam(nguoi, 'bat_tro_ly' if bat else 'tat_tro_ly'):       # tắt nhầm chỉ mất tiện, tắt chậm thì mất khách
        raise Chan('Chỉ chị Hạnh bật lại trợ lý, sau khi biết vì sao nó bị tắt.' if bat else 'Bạn không ở nhóm chăm sóc khách.')
    con.execute("UPDATE cong_tac SET bat = ? WHERE ten = 'tro_ly'", (int(bat),))
    ghi(con, gio, None, nguoi['ten'] if nguoi else 'tự động', 'bật trợ lý' if bat else 'tắt trợ lý', vi_sao=vi_sao)

def lam_moi(con, p, gio):
    """Câu nháp soạn lúc tin tới, mà người mở phiếu nửa tiếng sau. Có lượt quét mới thì câu nháp đã cũ: bỏ nó đi."""
    st = json.loads(p['su_that'])
    if 'ma' not in st:
        return p
    nay = tra_don(st['ma'], datetime.fromtimestamp(gio).isoformat(' ')[:19])
    if (nay['luc_quet'], nay['con_moi']) != (st['luc_quet'], st['con_moi']):
        con.execute('UPDATE phieu SET su_that = ?, nhap = NULL, luu_y = ? WHERE so = ?', (json.dumps(nay, ensure_ascii=False), json.dumps(['có tin mới sau khi soạn nháp, nên câu nháp cũ đã bỏ'], ensure_ascii=False), p['so']))
        ghi(con, gio, p['so'], 'tự động', 'bỏ nháp cũ', nhap=p['nhap'], truoc=st, nay=nay)
        p = con.execute('SELECT * FROM phieu WHERE so = ?', (p['so'],)).fetchone()
    return p

def giu_phieu(con, so, nguoi, gio):
    """Hai người cùng mở một phiếu: đúng một người giữ được. Một câu UPDATE quyết định, không phải hai bước."""
    if not duoc_lam(nguoi, 'xem_don'):
        raise Chan('Bạn chưa có quyền xem phiếu.')
    n = con.execute("""UPDATE phieu SET nguoi_giu = ?, giu_toi = ? WHERE so = ? AND trang_thai = 'cho'
                       AND (nguoi_giu IS NULL OR nguoi_giu = ? OR giu_toi < ?)""", (nguoi['ten'], gio + GIU, so, nguoi['ten'], gio)).rowcount
    p = con.execute('SELECT * FROM phieu WHERE so = ?', (so,)).fetchone()
    if not p:
        raise Chan('Không có phiếu này.')
    if n == 0:
        raise Chan('Phiếu này đã gửi rồi.' if p['trang_thai'] == 'xong' else f"{p['nguoi_giu']} đang trả lời phiếu này.")
    p = lam_moi(con, p, gio)
    co_nhap = p['nhap'] and tro_ly_bat(con)
    if co_nhap and 'gọi tài xế' in p['luu_y']:            # gọi một cuộc mất mấy phút
        con.execute('UPDATE phieu SET giu_toi = ? WHERE so = ?', (gio + GIU_GOI, so))
    ghi(con, gio, so, nguoi['ten'], 'mở', co_nhap=bool(co_nhap))
    st = json.loads(p['su_that'])
    gio_truoc = round((gio - datetime.fromisoformat(st['luc_quet']).timestamp()) / 3600) if st.get('luc_quet') else None
    return {**dict(p), 'su_that': st, 'gio_truoc': gio_truoc, 'luu_y': json.loads(p['luu_y']) if co_nhap or not p['nhap'] else [], 'nhap': p['nhap'] if co_nhap else None}

def giu_them(con, so, nguoi, gio):
    """Trang gọi mỗi phút khi người giữ còn đang làm. Hết hạn mà người khác đã nhận thì nói rõ là ai."""
    if not con.execute("""UPDATE phieu SET giu_toi = MAX(giu_toi, ?) WHERE so = ? AND nguoi_giu = ? AND trang_thai = 'cho' AND giu_toi >= ?""",
                       (gio + GIU, so, nguoi['ten'], gio)).rowcount:
        p = con.execute('SELECT nguoi_giu, trang_thai FROM phieu WHERE so = ?', (so,)).fetchone()
        khac = p and p['nguoi_giu'] not in (None, nguoi['ten'])
        raise Chan(f"{p['nguoi_giu']} đã nhận phiếu này. Chữ bạn gõ vẫn còn trong ô, cần thì chép lại." if khac else 'Phiếu đã quá giờ giữ. Bấm vào phiếu để nhận lại, chữ bạn gõ vẫn còn.')

def tha(con, so, nguoi, gio):
    con.execute("UPDATE phieu SET nguoi_giu = NULL, giu_toi = 0 WHERE so = ? AND nguoi_giu = ? AND trang_thai = 'cho'", (so, nguoi['ten']))

def gui(con, so, nguoi, cau, gio, da_goi=False, bo_vi=None, chac=False):
    """BẢN TẬP: chỉ đổi trạng thái và ghi nhật ký, chưa có tin nào tới khách. Mọi điều kiện kiểm ở ĐÂY, không phải ở trang web."""
    if not duoc_lam(nguoi, 'duyet_nhap'):
        raise Chan('Bạn chưa có quyền gửi.')
    p = con.execute('SELECT * FROM phieu WHERE so = ?', (so,)).fetchone()
    if not p or p['trang_thai'] == 'xong':
        raise Chan('Phiếu này đã gửi rồi, không gửi lần nữa.' if p else 'Không có phiếu này.')
    if p['nguoi_giu'] != nguoi['ten'] or p['giu_toi'] < gio:
        raise Chan('Bạn không còn giữ phiếu này. Bấm vào phiếu để nhận lại rồi gửi.')
    cau, st, bo_vi = str(cau or '').strip(), json.loads(p['su_that']), bo_vi if bo_vi in (1, 2, 3, 4) else None
    if not 5 <= len(cau) <= 600:
        raise Chan('Câu trả lời trống hoặc quá dài.')
    ma_trong_cau = {'CT' + a + b for a, b in re.findall(r'(?<!\d)(1\d\d)[\s-]?(\d{3})(?!\d)', cau) if b != '000'}       # CT118007, 118007, CT118 007
    if ma_trong_cau - {st.get('ma')}:
        raise Chan('Trong câu có mã của đơn khác.')
    y_nguyen = cau == (p['nhap'] or '').strip()
    luu_y = kiem(cau, st) if 'loi' not in st else []
    sai = [x for x in luu_y if not x.startswith('VIỆC') and not (da_goi and x.startswith('hứa gọi'))]
    if sai and y_nguyen:
        raise Chan('Máy thấy câu nháp có chỗ sai: ' + '; '.join(sai) + '. Sửa rồi hãy gửi.')
    if sai and not chac:                                  # người đã sửa mà máy vẫn nghi: máy có thể báo nhầm, nên để người quyết
        raise Chan('Máy còn nghi: ' + '; '.join(sai) + '. Nếu bạn chắc là đúng thì đánh dấu "Tôi đã xem, vẫn gửi".')
    if re.search(r'(gọi|liên hệ)( với)? tài xế', cau) and not da_goi:
        raise Chan('Câu này nói đang gọi tài xế. Gọi xong thì đánh dấu, hoặc bỏ câu đó đi.')
    con.execute('BEGIN IMMEDIATE')                        # gửi và ghi nhật ký: cùng được hoặc cùng không
    try:
        con.execute("UPDATE phieu SET trang_thai = 'xong' WHERE so = ?", (so,))
        ghi(con, gio, so, nguoi['ten'], 'gửi', cau=cau, nhap=p['nhap'], su_that=st, y_nguyen=y_nguyen, da_goi=da_goi, bo_vi=bo_vi, chac=chac, luu_y=luu_y)
        con.execute('COMMIT')
    except sqlite3.IntegrityError:
        con.execute('ROLLBACK')
        raise Chan('Phiếu này đã gửi rồi, không gửi lần nữa.')
    return y_nguyen
