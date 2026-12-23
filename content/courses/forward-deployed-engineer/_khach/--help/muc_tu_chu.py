MUC = ['0 người làm', '1 hiện sự thật', '2 gợi ý', '3 soạn sẵn, người duyệt', '4 tự làm, người xem lại mẫu', '5 tự làm']

def tran(sai_hai_gi, lui_duoc, co_nguoi_thay):
    """Mức cao nhất được phép, chỉ xét chuyện sai thì sao. sai_hai_gi: 0 không sao, 1 khó chịu, 2 mất khách hoặc mất tiền."""
    if sai_hai_gi == 0:
        return 5
    if sai_hai_gi == 1:
        return 5 if lui_duoc and co_nguoi_thay else 4
    return 3 if co_nguoi_thay else 1

def sai_toi_da(n, tin=0.95):
    """n lần liền không sai. Tỷ lệ sai thật vẫn có thể cao tới đâu, với độ tin 95%?"""
    return 1 - (1 - tin) ** (1 / n)

if __name__ == '__main__':
    for ten, *x in (('tìm mã đơn trong lời nhắn', 0, True, True), ('gán nhãn loại phiếu', 1, True, True), ('lấy lượt quét cuối', 0, True, True),
                    ('trả lời "đơn ở đâu"', 2, False, True), ('hứa đền tiền', 2, False, False)):
        print(f'{ten:28} tối đa mức {MUC[tran(*x)]}')
    print()
    for n in (10, 22, 100, 300):
        print(f'{n:4} câu liền không sai: tỷ lệ sai thật vẫn có thể tới {sai_toi_da(n) * 100:.1f}%'.replace('.', ','))
