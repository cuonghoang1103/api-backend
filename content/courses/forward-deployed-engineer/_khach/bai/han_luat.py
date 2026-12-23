"""Hạn chót tính từ một sự việc. Con số lấy từ Luật 91/2025/QH15 và Nghị định 356/2025/NĐ-CP, đọc ngày 23/12/2026. Luật đổi thì sửa bảng này.
    python3 han_luat.py "2027-02-03 09:20" lo          python3 han_luat.py 2027-02-03 xoa"""
import sys
from datetime import datetime, timedelta

THU = ('thứ Hai', 'thứ Ba', 'thứ Tư', 'thứ Năm', 'thứ Sáu', 'thứ Bảy', 'Chủ nhật')
HAN = {
    'lo': [('bạn báo cho khách', None, 'Luật, Điều 23 khoản 1: "kịp thời"'), ('khách lập biên bản xác nhận', None, 'Luật, Điều 23 khoản 2'),
           ('hạn chót khách báo cơ quan chuyên trách; có phải báo không thì hỏi luật sư', timedelta(hours=72), 'Luật, Điều 23 khoản 1 và 3')],
    'xem': [('thực hiện', timedelta(days=10), 'Nghị định, Điều 5 khoản 3')],
    'xoa': [('thực hiện', timedelta(days=20), 'Nghị định, Điều 5 khoản 4'), ('thực hiện, nếu phải nhờ cả bên xử lý', timedelta(days=30), 'Nghị định, Điều 5 khoản 4')],
    'ra-nuoc-ngoai': [('hồ sơ đánh giá tác động phải có', None, 'Nghị định 330/2026, Điều 56 khoản 1'), ('nộp bản chính', timedelta(days=60), 'Luật, Điều 20 khoản 2')],
}

if __name__ == '__main__':
    luc, viec = datetime.fromisoformat(sys.argv[1]), sys.argv[2]
    gio = '%d/%m %H:%M' if luc.hour or luc.minute else '%d/%m'
    print(f'Bắt đầu: {THU[luc.weekday()]} {luc:{gio}}')
    if viec in ('xem', 'xoa'):
        print('  phản hồi: trong 2 ngày làm việc (Nghị định, Điều 5). Ngày nghỉ lễ thì hỏi lịch nghỉ của năm đó')
    for ten, them, nguon in HAN[viec]:
        han = f'{THU[(luc + them).weekday()]} {luc + them:{gio}}' if them else 'ngay bây giờ'
        print(f'  {ten}: {han} ({nguon})')
