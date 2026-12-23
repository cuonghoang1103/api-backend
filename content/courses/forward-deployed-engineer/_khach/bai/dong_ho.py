"""Nhập tệp này TRƯỚC mọi tệp khác. Cò Trắng ghi giờ Việt Nam vào CSDL mà không ghi múi giờ, nên chương trình phải chạy bằng giờ Việt Nam."""
import os, time

os.environ['TZ'] = 'Asia/Ho_Chi_Minh'
if hasattr(time, 'tzset'):                                 # Windows không có: ở đó phải chỉnh múi giờ của máy
    time.tzset()
if time.localtime().tm_gmtoff != 7 * 3600:
    raise SystemExit('Máy này không ở giờ Việt Nam. Dừng lại, vì mọi câu trả lời sẽ sai mà không báo lỗi.')
