import csv, glob, os, re
from tu_khoa import bo_dau

def doc_dau(tep):
    """{số điểm: câu nguyên văn}, và phần đầu tệp"""
    with open(tep, encoding='utf-8') as f:
        dong = f.read().splitlines()
    diem = {int(m[1]): m[2] for m in (re.match(r'(\d+)\. (.*)', d) for d in dong) if m}
    return diem, dict(d.split(': ', 1) for d in dong[:3])

def tim(mau):
    """Mọi câu trong mọi bản có nhắc tới việc này. Để soát, không để trả lời khách."""
    for tep in sorted(glob.glob('quy-dinh/*.md')):
        diem, dau = doc_dau(tep)
        for so, cau in diem.items():
            if re.search(mau, bo_dau(cau)):
                yield os.path.basename(tep), so, dau['Ngày'], dau['Người ký'], cau

def hoi_quy_dinh(cau_hoi):
    """Chỉ trích điểm đã có người chốt. Chưa ai chốt thì nói là chưa có."""
    with open('quy-dinh-hieu-luc.csv', encoding='utf-8-sig') as f:
        for r in csv.DictReader(f):
            if re.search(r'\b(' + r['tu_khoa'] + r')\b', bo_dau(cau_hoi)):
                diem, _ = doc_dau('quy-dinh/' + r['tep'])
                return f"\"{diem[int(r['diem'])]}\"\n   nguồn: {r['tep']}, điểm {r['diem']}, {r['ai_quyet']} chốt ngày {r['ngay']}"
    return 'Chưa có quy định nào được chốt cho việc này. Hỏi chị Hạnh.'

if __name__ == '__main__':
    print('Tìm "hàng mất" trong mọi bản:')
    for tep, so, ngay, ai, cau in tim(r'hang mat|500\.000'):
        print(f'  {ngay}  {tep}, điểm {so} ({ai})\n              {cau}')
    for cau in ('Khách báo hàng hư thì mình làm gì trước?', 'Hàng mất thì đền bao nhiêu?'):
        print(f'\nHỏi: {cau}\n   {hoi_quy_dinh(cau)}')
