from do_nhan import ba_cach, do

def recall_tung_nhan(ket):
    """{nhãn: (tìm ra, có tất cả)}"""
    co = {}
    for _, dung, ra, _ in ket:
        dem = co.setdefault(dung, [0, 0])
        dem[0] += dung == ra
        dem[1] += 1
    return co

if __name__ == '__main__':
    bang = {(ban, ten): recall_tung_nhan(do('sua', cach)) for ban in ('1', '2') for ten, cach in ba_cach(ban).items()}
    print(f"{'tìm ra / có tất cả':14}{'':5}" + ''.join(f'{ten + " " + ban:>15}' for ban, ten in bang))
    for nhan in sorted(bang['1', 'chỉ luật'], key=lambda x: -bang['1', 'chỉ luật'][x][1]):
        print(f'{nhan:18} ' + ''.join(f'{x[nhan][0]:>11}/{x[nhan][1]:<3}' for x in bang.values()))
