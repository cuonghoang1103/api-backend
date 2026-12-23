import json
from mo_hinh import khoa
from phan_loai import HE_THONG, bo_50, phan_loai
from ra_ngoai import che
from tinh_tien import moi_loi_hoi

with open('cau-ghi-san.json', encoding='utf-8') as f:
    KHO = json.load(f)['tra_loi']

if __name__ == '__main__':
    bo = [(so, dap_an, chu) for so, dap_an, chu in bo_50() if phan_loai(chu)[1] == 'mô hình']
    print(f"{'':18} {'đúng':>7} {'đồng/câu':>9} {'chậm nhất':>10}")
    for model in KHO:
        sai = [(so, phan_loai(chu, model)[0], dap_an, chu) for so, dap_an, chu in bo if phan_loai(chu, model)[0] != dap_an]
        cho = max(KHO[model][khoa(HE_THONG, che(chu)[0])]['ms'] for _, _, chu in bo) / 1000
        print(f"{model:18} {len(bo) - len(sai):>4}/{len(bo)} {moi_loi_hoi(model)['nhãn']:>9.1f} {cho:>7.1f} giây")
        for so, ra, dap_an, chu in sai:
            print(f'   {so} ghi {ra}, đáp án {dap_an}: {chu}')
