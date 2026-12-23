def phi(don):
    """Phí giao một đơn, đồng. don = {'kg': 1.5, 'vung': 'nội thành'}"""
    gia = {'nội thành': 20000, 'ngoại thành': 30000}[don['vung']]
    them = max(0, don['kg'] - 2)                          # hai ký đầu đã gồm
    return gia + round(them * 5000)

assert phi({'kg': 1.5, 'vung': 'nội thành'}) == 20000
assert phi({'kg': 4, 'vung': 'ngoại thành'}) == 40000
print('hai phép thử đạt')
