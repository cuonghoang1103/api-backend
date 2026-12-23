import sys
from bo_nhap import bo, soan
from cham_ai import cham_ai
from cham_luat import cham

ds = [(x, soan('3', *x[1:4])) for x in bo('khoa')]
if 'doc' in sys.argv:                                     # python3 cham_ban_3.py doc: chỉ hiện câu nháp, để bạn chấm trước
    for (so, loi_nhan, st, _, luc), cau in ds[-15:]:
        print(f"{so}  lúc {luc[:16]}, hẹn {st['hen']}, {st['quet_cuoi']} {st['luc_quet'][:16]}\n      khách: {loi_nhan}\n      nháp:  {cau}")
    sys.exit()
hong = 0
for (so, loi_nhan, st, _, luc), cau in ds:
    diem, ly_do = cham_ai(loi_nhan, cau, st, luc)
    luat = cham(cau, st, luc)
    if luat or not diem or 0 in diem.values():
        hong += 1
        print(f'{so}  nháp:  {cau}\n      luật:  {"; ".join(luat) or "đạt"}\n      AI:    {diem} {ly_do}')
print(f'{hong} trong {len(ds)} câu có ít nhất một người chấm nghi ngờ')
