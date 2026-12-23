"""python3 do_loi_noi.py kich-ban-demo.md : đọc thành tiếng thì mất bao lâu, và câu cuối cùng là gì?"""
import re, sys

NHIP = {'vi': 200, 'en': 125}                               # tiếng (chữ) mỗi phút khi trình bày. GIẢ ĐỊNH: tự đọc một phút rồi đếm, thay số của bạn vào

def doc(tep):
    """[(tên cảnh, giây cho phép, lời nói, giây tay làm)]"""
    with open(tep, encoding='utf-8') as f:
        phan = re.split(r'^## ', f.read(), flags=re.MULTILINE)[1:]
    for p in phan:
        dau, than = p.split('\n', 1)
        ten, giay = re.match(r'(.+) \((\d+) giây\)', dau).groups()
        yield ten, int(giay), re.sub(r'\[.*?\]', '', than).strip(), sum(int(x) for x in re.findall(r'\[.*?(\d+) giây\]', than))

def so_chu(loi):
    return len(re.findall(r'\w+', loi))

if __name__ == '__main__':
    tep = sys.argv[1] if len(sys.argv) > 1 else 'kich-ban-demo.md'
    nhip = NHIP['en' if '-en' in tep else 'vi']
    tong = cho_phep = 0
    for ten, giay, loi, tay in doc(tep):
        can = round(so_chu(loi) / nhip * 60) + tay
        cau_dai = max(so_chu(c) for c in re.split(r'[.?!:]', loi) if c.strip())
        print(f"{ten:16} {so_chu(loi):3} chữ  cần {can:3} giây, có {giay:3}  câu dài nhất {cau_dai:2} chữ" + ('   DÀI QUÁ' if can > giay else ''))
        tong, cho_phep = tong + can, cho_phep + giay
    cuoi = re.split(r'(?<=[.?!])\s', loi)[-1]
    print(f'Cộng: {tong // 60} phút {tong % 60:02} trên {cho_phep // 60} phút {cho_phep % 60:02}. Câu cuối cùng: "{cuoi}"')
