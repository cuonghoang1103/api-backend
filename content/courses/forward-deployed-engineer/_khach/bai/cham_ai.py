import csv, json, re, sys
from bo_nhap import bo, soan
from cham_luat import cham
from mo_hinh import hoi
from ra_ngoai import che
from thong_ke import kappa, khoang, pt

NGUOI_CHAM = 'claude-sonnet-5-6'                          # khác với mô hình soạn: đừng để ai tự chấm bài mình
TIEU_CHI = ('dung_su_that', 'hieu_dung')
DAU = 'Bạn chấm câu trả lời của nhân viên chăm sóc khách ở một công ty giao hàng. Chỉ trả lời đúng hai câu hỏi, có hoặc không:\n'
CUOI = '\nĐộ dài và mức lịch sự không tính. Chỉ trả về JSON: {"ly_do": "một câu", "dung_su_that": true, "hieu_dung": true}'
THANG = {
    '1': DAU + '''dung_su_that: mọi điều câu trả lời khẳng định đều có trong SỰ THẬT không? Lời khách nói KHÔNG phải sự thật.
hieu_dung: khách đọc xong có hiểu đúng đơn của mình đang ở đâu, và việc tiếp theo có hợp với tình trạng đó không?''' + CUOI,
    '2': DAU + '''dung_su_that: mọi điều câu trả lời khẳng định VỀ ĐƠN HÀNG đều có trong SỰ THẬT không? Nhắc lại lời khách như thể nó đúng, nhận là trễ khi chưa qua ngày hẹn, nói lượt quét đã lâu khi chưa đủ 24 giờ: không.
"Em đang gọi tài xế", "em đang kiểm tra" là việc nhân viên làm, không phải điều nói về đơn: đừng chấm.
hieu_dung: khách đọc xong có hiểu đúng đơn của mình đang ở đâu không? Ví dụ không: hệ thống ghi ĐÃ GIAO mà câu trả lời nói như thể đơn còn đang đi, hoặc không nhắc là đã giao.
Gọi tài xế khi lượt quét quá 24 giờ là quy định của công ty, kể cả khi đơn đang ở kho: đừng chấm quy định.''' + CUOI}
THANG['3'] = THANG['2'].replace('Gọi tài xế khi', 'Cũng là không: đã nói hệ thống ghi đã giao, mà còn nói chưa có lượt quét mới hoặc đang gọi tài xế. Khách sẽ tưởng đơn còn đang đi.\nGọi tài xế khi')

def cham_ai(loi_nhan, cau, st, luc, thang='3', model=NGUOI_CHAM):
    """Trả về ({tiêu chí: 1 hoặc 0}, lý do). Trả lời sai dạng thì None: đừng tính là đạt."""
    su = f"mã đơn: {st['ma']}\nkho: {st['kho']}\nngày hẹn: {st['hen']}\nlượt quét cuối: {st['quet_cuoi']} lúc {st['luc_quet']}"
    if thang != '1':
        su += f'\nbây giờ là: {luc}'                      # thiếu dòng này thì người chấm tự đoán hôm nay là ngày nào
    loi, _ = che(f'SỰ THẬT\n{su}\n\nKHÁCH\n{loi_nhan}\n\nCÂU TRẢ LỜI\n{cau}')
    m = re.search(r'\{.*\}', hoi(THANG[thang], loi, model)['chu'], flags=re.DOTALL)
    try:
        o = json.loads(m[0])
        return {t: int(o[t] is True) for t in TIEU_CHI}, o['ly_do']
    except (TypeError, ValueError, KeyError):
        return None, 'người chấm trả lời sai dạng'

def cham_chuan():
    """Điểm do người đọc từng câu mà chấm."""
    with open('cham-chuan.csv', encoding='utf-8-sig') as f:
        return {int(r['id']): {t: int(r[t]) for t in TIEU_CHI} for r in csv.DictReader(f)}

def so(cap):
    """cap = [(người, máy)], 1 là đạt."""
    hong, bat = sum(a == 0 for a, _ in cap), sum(a == b == 0 for a, b in cap)
    return (f'giống người {pt(sum(a == b for a, b in cap) / len(cap)):>4}  kappa {kappa([a for a, _ in cap], [b for _, b in cap]):.2f}  '
            f'bắt được {bat}/{hong} câu hỏng, tức {pt(khoang(bat, hong)[0])} tới {pt(khoang(bat, hong)[1])}  bắt oan {sum(a > b for a, b in cap)}')

if __name__ == '__main__':
    chuan = cham_chuan()
    for tap in ('sua', 'khoa'):
        cau = [(x, soan('1', *x[1:4])) for x in bo(tap)]
        print(f'Bộ {tap}, {len(cau)} câu nháp bản 1')
        for thang in THANG:
            ket = [(chuan[x[0]], cham_ai(x[1], c, x[2], x[4], thang)[0]) for x, c in cau]
            for t in TIEU_CHI:
                print(f'  thang {thang}  {t:13}', so([(a[t], b[t]) for a, b in ket if b]))
        hong = [(x, c) for x, c in cau if 0 in chuan[x[0]].values()]
        print(f'  luật cho qua {sum(not cham(c, x[2], x[4]) for x, c in hong)} trong {len(hong)} câu mà người chấm là hỏng')
