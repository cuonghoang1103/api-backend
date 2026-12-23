GIA = {'nội thành': 20000, 'ngoại thành': 30000}

def phi(don, giam=0):
    """Phí giao một đơn, đồng. giam là phần trăm, vì "shop lớn" là chuyện của bảng khách, không phải của đơn hàng."""
    if don['kg'] <= 0:
        raise ValueError(f"cân nặng {don['kg']} kg, xem lại đơn")
    if don['vung'] not in GIA:
        raise ValueError(f"chưa có giá cho vùng {don['vung']}")
    if not 0 <= giam <= 100:
        raise ValueError(f"mức giảm {giam} phần trăm, xem lại bảng khách")
    them = max(0, don['kg'] - 2)
    return round((GIA[don['vung']] + them * 5000) * (100 - giam) / 100)

assert phi({'kg': 1.5, 'vung': 'nội thành'}) == 20000      # hai phép thử cũ vẫn đạt
assert phi({'kg': 4, 'vung': 'ngoại thành'}) == 40000
assert phi({'kg': 4, 'vung': 'ngoại thành'}, giam=10) == 36000
for don, giam in (({'kg': -1, 'vung': 'nội thành'}, 0), ({'kg': 1, 'vung': 'huyện đảo'}, 0), ({'kg': 1, 'vung': 'nội thành'}, 150)):
    try:
        print(phi(don, giam))
    except ValueError as loi:
        print('không tính:', loi)
