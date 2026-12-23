"""Ai được thấy câu nháp, và khi nào thì mở rộng. Chị Hạnh sửa bac.json, không phải lập trình viên."""
import json, os
from thong_ke import khoang, pt

TEN_BAC = ('chạy ngầm', 'một người', 'nửa nhóm', 'cả nhóm')
DU, TRAN_SAI, SAN_NGUYEN = 50, .15, .40                     # ít nhất 50 câu; lỗi không quá 15% (bài 7.4); gửi nguyên không dưới 40% (bản phạm vi)

def doc_bac(tep='bac.json'):
    """Thiếu tệp, tệp hỏng: coi như bậc 0, không ai thấy câu nháp. Hỏng thì đóng, không mở."""
    try:
        with open(tep, encoding='utf-8') as f:
            o = json.load(f)
        return int(o['bac']), list(o.get('ai', []))
    except (OSError, ValueError, KeyError, TypeError):
        return 0, []

def duoc_thay(ten, tep='bac.json'):
    bac, ai = doc_bac(tep)
    return bac >= len(TEN_BAC) - 1 or (bac > 0 and ten in ai)

def xet(so_cau, sai, nguyen=None):
    """Chỉ GỢI Ý lên, ở lại hay lùi. Quyết là chị Hạnh."""
    if so_cau and sai / so_cau > TRAN_SAI:
        return f'LÙI một bậc: {pt(sai / so_cau)} câu sai, trần {pt(TRAN_SAI)}'
    if so_cau < DU:
        return f'Ở LẠI: mới {so_cau} câu, cần {DU}'
    cao = khoang(sai, so_cau)[1]
    if cao > TRAN_SAI:
        return f'Ở LẠI: đo được {pt(sai / so_cau)}, nhưng thật ra có thể tới {pt(cao)}'
    if nguyen is not None and nguyen / so_cau < SAN_NGUYEN:
        return f'Ở LẠI: chỉ {pt(nguyen / so_cau)} câu gửi nguyên, tức là chưa giúp được ai'
    return f'LÊN được: sai {pt(sai / so_cau)}, xấu nhất cũng {pt(cao)}'

if __name__ == '__main__':
    print('Bốn tình huống đặt ra để thử luật:')
    for ten, so in (('một người, hai ngày đầu', (22, 0, 18)), ('một người, hết tuần', (57, 2, 41)), ('nửa nhóm, ba ngày', (60, 6, 44)), ('nửa nhóm, thứ Tư', (31, 7, 15))):
        print(f'  {ten:24} {so[0]} câu, {so[1]} sai, {so[2]} gửi nguyên → {xet(*so)}')
    with open('bac-thu.json', 'w', encoding='utf-8') as f:
        json.dump({'bac': 1, 'ai': ['Linh'], 'ai_quyet': 'chị Hạnh', 'tu_ngay': '2027-01-11'}, f, ensure_ascii=False)
    print('bậc 1:', {ten: duoc_thay(ten, 'bac-thu.json') for ten in ('Linh', 'Phúc')})
    with open('bac-thu.json', 'w', encoding='utf-8') as f:
        f.write('{"bac": 3, "ai": [')                       # ai đó sửa tay rồi lưu dở
    print('tệp hỏng:', {ten: duoc_thay(ten, 'bac-thu.json') for ten in ('Linh', 'Phúc')})
    os.remove('bac-thu.json')
