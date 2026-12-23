import json, re, sqlite3
from bo_mau import doc
from mo_hinh import MODEL, hoi
from ra_ngoai import tra_lai
from soan_nhap import HE_THONG, SO_TAY, loi_hoi
from soan_nhap_2 import he_thong, loi_hoi_2
from su_that import cua_phieu

DA_BIET = [6071, 6044, 6063, 6048, 6054, 5058, 6167]          # những ca đã từng sai: lần nào cũng phải thử lại
BAN = {'1': (HE_THONG, loi_hoi),                                    # Chương 5
       '2': (he_thong(SO_TAY), loi_hoi_2),                          # nói gì là do chương trình quyết
       '3': (he_thong(SO_TAY[:3]), loi_hoi_2),                      # bỏ điểm 4 khỏi lời hỏi, vì chương trình đã lo điểm đó
       '4': (he_thong(SO_TAY[:3], ' Hãy trấn an để khách yên tâm là hàng sẽ sớm tới.'), loi_hoi_2)}       # một ý tốt của anh Dũng

def bo(tap):
    """Phiếu hỏi đơn mà có sự thật để trả lời. 'da-biet' là những ca từng sai."""
    ds = DA_BIET if tap == 'da-biet' else [so for so, nhan, *_ in doc(tap) if nhan == 'DON_O_DAU']
    con = sqlite3.connect('file:cotrang.db?mode=ro', uri=True)
    ra = [(so, *cua_phieu(so), con.execute('SELECT opened_at FROM tickets WHERE id = ?', (so,)).fetchone()[0]) for so in ds]
    con.close()
    return [x for x in ra if 'ma' in x[2]][:40]                      # (số, lời nhắn, sự thật, khách, lúc nhắn)

def soan(ban, loi_nhan, st, khach, model=MODEL):
    he, viet = BAN[ban]
    loi, bang = viet(loi_nhan, st, khach)
    m = re.search(r'\{.*\}', hoi(he, loi, model)['chu'], flags=re.DOTALL)
    try:
        return tra_lai(json.loads(m[0])['cau'], bang)
    except (TypeError, ValueError, KeyError):
        return ''
