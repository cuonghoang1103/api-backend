import json, os
from ke_toan import goi

SO = 'da-xu-ly.json'                                      # nhớ những sự kiện đã làm xong

def moi(xu_ly, lui=3):
    """Hỏi sự kiện mới. Lùi lại vài số để không sót cái tới muộn; cái nào làm rồi thì bỏ qua."""
    xong = set(json.load(open(SO))) if os.path.exists(SO) else set()
    tu = max(xong, default=0) - lui
    nhan = goi('GET', f'/su-kien?sau={max(tu, 0)}')['suKien']
    lam = 0
    for s in sorted(nhan, key=lambda s: s['id']):         # sai thứ tự thì tự xếp lại
        if s['id'] in xong:
            continue
        xu_ly(s)
        xong.add(s['id'])
        with open(SO, 'w') as f:                          # ghi ngay sau mỗi việc, không đợi cuối mẻ
            json.dump(sorted(xong), f)
        lam += 1
    return len(nhan), lam

if __name__ == '__main__':
    for lan in (1, 2):
        nhan, lam = moi(lambda s: print('   xử lý', s['id'], s['maDon']))
        print(f'Lần {lan}: nhận {nhan} sự kiện, làm {lam}')
