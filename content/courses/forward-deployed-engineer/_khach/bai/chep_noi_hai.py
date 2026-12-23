"""Chép bản sao lưu mới nhất ra nơi thứ hai, rồi mở thử ở đó.   python3 chep_noi_hai.py /media/usb-khoa"""
import glob, os, shutil, sys, time
from van_hanh import LUU, dem

GIU_NGAY = 90                                             # nơi thứ hai cũng phải giữ lời hứa 90 ngày

def chep(noi):
    if not os.path.isdir(noi):
        raise SystemExit(f'KHÔNG thấy {noi}. Chưa cắm ổ, hoặc mạng tới đó đang mất.')
    ds = sorted(glob.glob(f'{LUU}/duyet-*.db'))
    if not ds:
        raise SystemExit('Chưa có bản sao lưu nào.')
    if not os.path.exists(f'{LUU}/cai-dat.zip'):
        raise SystemExit('Thiếu sao-luu/cai-dat.zip. Lấy van_hanh.py bản mới ở bài 8.7, rồi chạy: python3 van_hanh.py sao-luu')
    for t in [ds[-1], f'{LUU}/cai-dat.zip']:
        ra = f'{noi}/{os.path.basename(t)}'
        shutil.copy(t, ra + '.tam')
        os.replace(ra + '.tam', ra)
    phieu, dong = dem(f'{noi}/{os.path.basename(ds[-1])}')      # mở ở nơi mới, không phải ở nơi cũ
    cu = [t for t in glob.glob(f'{noi}/duyet-*.db') if time.time() - os.path.getmtime(t) > GIU_NGAY * 86400]
    for t in cu:
        os.remove(t)
    print(f'Đã chép và mở thử ở {noi}: {phieu} phiếu, {dong} dòng nhật ký, xoá {len(cu)} bản quá {GIU_NGAY} ngày')
    if os.stat(noi).st_dev == os.stat(LUU).st_dev:
        print('NHƯNG hai nơi nằm trên cùng một ổ đĩa. Ổ này chết là mất cả hai.')
        return 1

if __name__ == '__main__':
    sys.exit(chep(sys.argv[1]) if len(sys.argv) > 1 else __doc__)
