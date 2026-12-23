"""Ba cách tính tiền, bốn kết cục. Ai chịu rủi ro nào? Mọi đơn giá là GIẢ ĐỊNH, lấy từ bản phạm vi ở bài 2.5."""
NGAY_CONG, DU_TINH, CHANG = 1.2, 25, 12                   # triệu đồng một ngày; số ngày dự tính; triệu đồng một chặng (ba chặng)

KET_CUC = {                                               # tên: (số ngày thật sự làm, số chặng đã nghiệm thu, có đạt 15 phút không)
    'đúng như kế hoạch': (25, 3, True),
    'khó hơn dự tính, mất 40 ngày': (40, 3, True),
    'khách dừng sau chặng một': (9, 1, False),
    'làm xong, mà khách bỏ lịch trực': (25, 3, False),
}
CACH = {
    'theo ngày': lambda ngay, chang, dat: ngay * NGAY_CONG,
    'theo chặng': lambda ngay, chang, dat: chang * CHANG,
    'theo kết quả': lambda ngay, chang, dat: 6 + (44 if dat else 0),        # trả trước 6, đạt thì thêm 44
}

if __name__ == '__main__':
    print(f"{'':34}" + ''.join(f'{c:>22}' for c in CACH))
    print(f"{'':34}" + f"{'khách trả · bạn/ngày':>22}" * len(CACH))
    for ten, kc in KET_CUC.items():
        print(f'{ten:34}' + ''.join(f'{f(*kc):>13.0f} · {f(*kc) / kc[0]:.1f}   ' for f in CACH.values()))
    print(f'(triệu đồng; một ngày công đáng {NGAY_CONG})')
