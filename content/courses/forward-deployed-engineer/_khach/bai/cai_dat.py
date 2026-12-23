"""Anh Khoa chạy tệp này. Chỉ cần Python, không cần mạng.
    python3 cai_dat.py cai <tệp zip> <mã đọc qua điện thoại>     python3 cai_dat.py dung <bản>
    python3 cai_dat.py lui                                      python3 cai_dat.py kiem-lai"""
import hashlib, json, os, shutil, sys, zipfile

GOC = os.path.dirname(os.path.abspath(__file__))              # chay/<bản>/ là chương trình, du-lieu/ là của khách: hai nơi khác nhau

def doc(ten):
    if not os.path.exists(f'{GOC}/{ten}'):
        return None
    with open(f'{GOC}/{ten}', encoding='utf-8') as f:
        return f.read().strip()

def ghi(ten, chu):
    with open(f'{GOC}/{ten}.tam', 'w', encoding='utf-8') as f:
        f.write(chu)
    os.replace(f'{GOC}/{ten}.tam', f'{GOC}/{ten}')              # hoặc cũ hoặc mới, không bao giờ có nửa tệp

def bam(duong):
    with open(duong, 'rb') as f:
        return hashlib.sha256(f.read()).hexdigest()

def cai(tep, *ma):
    ma = ''.join(ma).replace(' ', '').lower()
    if len(ma) < 16 or not bam(tep).startswith(ma):
        raise SystemExit('KHÔNG cài: mã của tệp không khớp mã được đọc. Đừng thử lại, hãy gọi người gửi.')
    with zipfile.ZipFile(tep) as z:
        ban = json.loads(z.read('PHIEN-BAN.json'))['ban']
        dich = f'{GOC}/chay/{ban}'
        if os.path.exists(dich):
            raise SystemExit(f'Bản {ban} đã có. Bản đã giao thì không đổi nữa: sửa gì cũng phải mang số mới.')
        shutil.rmtree(dich + '.tam', ignore_errors=True)
        z.extractall(dich + '.tam')
    moi, hoi = 0, []
    for thu_muc, _, ds in os.walk(f'{dich}.tam/mac-dinh'):
        for t in ds:
            ten = os.path.relpath(f'{thu_muc}/{t}', f'{dich}.tam/mac-dinh')
            sang, cu = f'{GOC}/du-lieu/{ten}', f"{GOC}/chay/{doc('DANG_DUNG')}/mac-dinh/{ten}"
            if not os.path.exists(sang):                      # sổ tay của chị Hạnh có thể đã sửa: không bao giờ ghi đè
                os.makedirs(os.path.dirname(sang), exist_ok=True)
                shutil.copy(f'{thu_muc}/{t}', sang + '.tam')
                os.replace(sang + '.tam', sang)
                moi += 1
            elif bam(sang) != bam(f'{thu_muc}/{t}') and not (os.path.exists(cu) and bam(cu) == bam(f'{thu_muc}/{t}')):
                hoi.append(ten)
    os.replace(dich + '.tam', dich)                           # bước cuối cùng: mất điện trước dòng này thì coi như chưa cài, gõ lại là được
    print(f'Đã cài bản {ban}, thêm {moi} tệp vào du-lieu/. Chưa dùng: gõ "dung {ban}" khi sẵn sàng.')
    if hoi:
        print(f'Bản mặc định mới của {", ".join(sorted(hoi))} KHÁC bản đang dùng, và chưa được chép. Hỏi chị Hạnh muốn giữ bản nào.')

def dung(ban):
    if not os.path.isdir(f'{GOC}/chay/{ban}'):
        raise SystemExit(f'Chưa cài bản {ban}.')
    if doc('DANG_DUNG') and doc('DANG_DUNG') != ban:
        ghi('TRUOC_DO', doc('DANG_DUNG'))
    ghi('DANG_DUNG', ban)
    print(f'Đang dùng bản {ban}. Tắt rồi bật lại để có hiệu lực.')

def lui():
    tot = doc('TRUOC_DO')                                     # không ghi đè tệp này: người đang hoảng hay gõ hai lần
    if not tot:
        raise SystemExit('Chưa có bản nào trước đó.')
    if doc('DANG_DUNG') == tot:
        print(f'Đang dùng bản {tot} rồi, đó chính là bản trước. Không lùi tiếp.')
        return
    ghi('DANG_DUNG', tot)
    print(f'Đang dùng bản {tot}. Tắt rồi bật lại để có hiệu lực.')

def kiem_lai():
    ban = doc('DANG_DUNG')
    if not ban:
        raise SystemExit('Chưa dùng bản nào.')
    muc = json.loads(doc(f'chay/{ban}/PHIEN-BAN.json'))['tep']
    khac = [t for t, ma in muc.items() if not os.path.exists(f'{GOC}/chay/{ban}/{t}') or bam(f'{GOC}/chay/{ban}/{t}') != ma]
    print(f'Bản {ban}: ' + (f'KHÁC lúc giao ở {", ".join(khac)}' if khac else f'{len(muc)} tệp, y như lúc giao'))
    return khac

if __name__ == '__main__':
    lenh = {'cai': cai, 'dung': dung, 'lui': lui, 'kiem-lai': kiem_lai}.get(sys.argv[1] if len(sys.argv) > 1 else '')
    if not lenh:
        raise SystemExit(__doc__)
    sys.exit(1 if lenh(*sys.argv[2:]) else 0)
