"""Lời giải chạy thật cho ví dụ của đề Code Lab chỉ có trong CSDL (24/12/2026, LOIMAY2412).

Mỗi đề một hàm: tự tính đáp án từ đầu vào rồi trả chữ mới cho từng ô ví dụ. Chữ này là cột `moi` của
content/codelab/_sua-vi-du.json, nên người soát chỉ cần đọc hàm, không phải tin con số.

    python3 scripts/codelab-giai/chay.py          # tính lại, so với _sua-vi-du.json
    python3 scripts/codelab-giai/chay.py --ghi <web.json>   # thêm mục mới; web.json = ví dụ đang có trên web
"""
import pathlib

DE = {}
CHO = {}
VIET_LAI = pathlib.Path(__file__).resolve().parent / "viet-lai"


def de(ma, cho=None):
    """`cho` = lý do còn chờ người quyết: mục vẫn nằm trong danh sách nhưng script vá bỏ qua.
    Đăng ký một đề "track/slug". Hàm trả {ô: chữ mới}; ô viết "2.output", "1.explanation" hoặc tên cột ("outputSpec"),
    "goiY.2" = gợi ý thứ hai, "maMau.1" = tệp mã mẫu thứ nhất. Chữ mới có thể là một hàm nhận chữ cũ (sửa một đoạn trong tệp dài)."""
    def gan(ham):
        assert ma not in DE, ma
        DE[ma] = ham
        if cho:
            CHO[ma] = cho
        return ham
    return gan


def thay(*cap):
    """Sửa vài đoạn trong một cột dài. Mỗi đoạn cũ phải có đúng một lần, không thì dừng."""
    def sua(cu):
        for a, b in cap:
            assert cu.count(a) == 1, (cu.count(a), a)
            cu = cu.replace(a, b)
        return cu
    return sua


def tien(x, le=2):
    """1234.5 -> 1,234.50"""
    return f"{x:,.{le}f}"
