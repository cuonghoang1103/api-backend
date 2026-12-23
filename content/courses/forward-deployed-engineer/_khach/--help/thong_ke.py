from collections import Counter
from math import comb, sqrt

def khoang(k, n, z=1.96):
    """k đúng trên n. Tỷ lệ thật nằm trong khoảng nào, với độ tin 95%? (công thức Wilson)"""
    p, m = k / n, 1 + z * z / n
    giua, le = (p + z * z / (2 * n)) / m, z * sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / m
    return max(0, giua - le), min(1, giua + le)

def kappa(a, b):
    """Hai người gán nhãn giống nhau hơn mức tình cờ bao nhiêu? 1 là giống hệt, 0 là như đoán mò."""
    n, giong = len(a), sum(x == y for x, y in zip(a, b)) / len(a)
    ca, cb = Counter(a), Counter(b)
    may = sum(ca[x] * cb[x] for x in ca) / n / n
    return 1.0 if may == 1 else (giong - may) / (1 - may)

def may_rui(duoc, mat):
    """Bản mới sửa được `duoc` câu và làm hỏng `mat` câu. Nếu hai bản ngang nhau thì chênh cỡ này tình cờ xảy ra bao nhiêu phần?"""
    n = duoc + mat
    return min(1.0, 2 * sum(comb(n, i) for i in range(min(duoc, mat) + 1)) / 2 ** n) if n else 1.0

def pt(x):
    return f'{x * 100:.0f}%'
