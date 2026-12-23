import csv, json

DONG_MOI_USD = 26_000              # GIẢ ĐỊNH: tỷ giá làm tròn
PHIEU_NGAY = 54                    # đo ở bài 1.5
PHAN_HOI_NHAN = 13 / 51            # ngày 24/11: luật chịu thua, phải hỏi mô hình (Lab 5 chạy lại)
PHAN_SOAN_NHAP = 22 / 51           # ngày 24/11: có câu nháp
NGAY_THANG = 26

with open('gia-mo-hinh.csv', encoding='utf-8-sig') as f:
    GIA = {r['model']: (float(r['usd_vao']), float(r['usd_ra'])) for r in csv.DictReader(f)}
with open('cau-ghi-san.json', encoding='utf-8') as f:
    KHO = json.load(f)['tra_loi']

def dong(model, vao, ra):
    """giá niêm yết tính cho một triệu token"""
    return (vao * GIA[model][0] + ra * GIA[model][1]) / 1e6 * DONG_MOI_USD

def moi_loi_hoi(model):
    """Tiền trung bình một lần hỏi nhãn, một lần soạn nháp, tính từ số token đo thật."""
    nhom = {'nhãn': [], 'nháp': []}
    for t in KHO[model].values():
        if t['viec'] in nhom:
            nhom[t['viec']].append(dong(model, t['vao'], t['ra']))
    return {ten: sum(ds) / len(ds) for ten, ds in nhom.items()}

def viet(n):
    return f'{n:,.0f}'.replace(',', '.')

if __name__ == '__main__':
    for model in GIA:
        m = moi_loi_hoi(model)
        ngay = PHIEU_NGAY * PHAN_HOI_NHAN * m['nhãn'] + PHIEU_NGAY * PHAN_SOAN_NHAP * m['nháp']
        print(f"{model}: hỏi nhãn {m['nhãn']:.1f} đồng, soạn nháp {m['nháp']:.1f} đồng")
        print(f'   mỗi ngày {viet(ngay)} đồng, mỗi tháng {viet(ngay * NGAY_THANG)} đồng, tháng Tết gấp ba {viet(ngay * NGAY_THANG * 3)} đồng')
