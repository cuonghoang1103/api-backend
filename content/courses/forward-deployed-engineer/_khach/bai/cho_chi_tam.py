import csv, sqlite3
from doc_so import doc_so
from doi_chieu import HE_THONG

LY_DO = {'thieu': 'Có thể thiếu một số 0', 'thap': 'Thấp hơn hệ thống, chị ghi giúp lý do', 'cao': 'Cao hơn hệ thống, chị xem lại giúp', 'hai': 'Mã này đã có ở trên', 'chua': 'Hệ thống chưa báo đã giao'}

def dong_can_xem():
    con = sqlite3.connect('file:sach.db?mode=ro', uri=True)
    he = dict(con.execute(HE_THONG))
    con.close()
    da_xem = set()
    for r in doc_so()[0]:
        goc = he.get(r['ma'])
        if r['ma'] in da_xem:
            ly_do = 'hai'
        elif goc is None:
            ly_do = 'chua'
        elif r['tien'] != goc:
            ly_do = 'thieu' if r['tien'] == goc // 10 else 'thap' if r['tien'] < goc else 'cao'
        else:
            ly_do = None
        da_xem.add(r['ma'])
        if ly_do:
            yield [r['dong'], r['ma'], r['tien'], goc if goc is not None else '', LY_DO[ly_do]]

if __name__ == '__main__':
    ds = list(dong_can_xem())
    with open('cho-chi-tam.csv', 'w', newline='', encoding='utf-8-sig') as f:
        w = csv.writer(f)
        w.writerow(['dòng trong sổ', 'mã đơn', 'sổ ghi', 'hệ thống ghi', 'nhờ chị xem'])
        w.writerows(ds)
    print(f'{len(ds)} dòng cần xem, đã ghi cho-chi-tam.csv')
    for d in ds[:4]:
        print(d)
