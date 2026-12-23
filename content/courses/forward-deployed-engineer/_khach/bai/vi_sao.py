import json, sys
from datetime import datetime
import kho_duyet as kho

def ke(con, so):
    """Kể lại một phiếu: lúc đó biết gì, máy gợi ý gì, ai quyết, đã gửi gì."""
    dong = []
    for r in con.execute('SELECT * FROM nhat_ky WHERE so = ? ORDER BY id', (so,)):
        o, luc = json.loads(r['chi_tiet']), datetime.fromtimestamp(r['luc']).strftime('%H:%M:%S')
        dong.append(f"{luc}  {r['ai']} {r['viec']}" + ('' if o.get('co_nhap', True) else ' (không có câu nháp)'))
        if r['viec'] == 'gửi':
            st = o['su_that']
            dong += [f"   lúc đó biết:  {st.get('quet_cuoi')} {st.get('luc_quet')}" if 'loi' not in st else f"   lúc đó biết:  {st['loi']}",
                     f"   máy gợi ý:    {o['nhap'] or '(không có)'}",
                     f"   đã gửi:       {'y nguyên câu trên' if o['y_nguyen'] else o['cau']}",
                     f"   lý do bỏ:     {['', 'sai sự thật', 'không đúng câu hỏi', 'giọng không ổn', 'phải tự viết'][o['bo_vi']]}" if o['bo_vi'] else '   sửa lại:      ' + ('không' if o['y_nguyen'] else 'có')]
    return dong or ['Chưa ai động tới phiếu này.']

if __name__ == '__main__':
    con = kho.mo(sys.argv[2] if len(sys.argv) > 2 else 'duyet.db')
    print('\n'.join(ke(con, int(sys.argv[1]))))
