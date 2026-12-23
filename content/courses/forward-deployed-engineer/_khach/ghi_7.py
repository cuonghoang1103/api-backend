"""Phần Chương 7 của ghi_cau.py: những lời hỏi mà các chương trình Chương 7 sẽ cần."""
import do_nhan, bo_nhap
def chay(theo_viec, H, X):
    for ban, m, tap in (('1', H, 'sua'), ('1', H, 'khoa'), ('1', X, 'khoa'), ('2', H, 'sua'), ('2', H, 'khoa')):
        theo_viec('đo nhãn', lambda: do_nhan.do(tap, do_nhan.ba_cach(ban, m)['chỉ mô hình']))
    for ban, tap in (('1', 'sua'), ('1', 'khoa'), ('1', 'da-biet'), ('2', 'sua'), ('2', 'khoa'), ('2', 'da-biet'), ('3', 'sua'), ('3', 'khoa'), ('3', 'da-biet'), ('4', 'sua'), ('4', 'da-biet')):
        theo_viec('đo nháp', lambda: [bo_nhap.soan(ban, *x[1:4]) for x in bo_nhap.bo(tap)])
    import cham_ai, thien_vi
    for ban, thang, tap in (*(('1', t, b) for b in ('sua', 'khoa') for t in '123'), ('3', '3', 'sua'), ('3', '3', 'khoa'), ('4', '3', 'sua')):
        theo_viec('chấm', lambda: [cham_ai.cham_ai(x[1], bo_nhap.soan(ban, *x[1:4]), x[2], x[4], thang, X) for x in bo_nhap.bo(tap)])
    for m in (H, X): theo_viec('chấm', lambda: [(thien_vi.diem(k, a, m), thien_vi.diem(k, b, m)) for k, a, b in thien_vi.cap()])
    import soan_ngay                                      # Chương 8: chạy ngầm bốn ngày cuối tháng 11, và ngày 24/11 cho bản cài ở chỗ khách
    for ngay in ('2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27', '2026-11-28'):
        theo_viec('chạy ngầm', lambda: list(soan_ngay.soan_ngay(ngay)))
