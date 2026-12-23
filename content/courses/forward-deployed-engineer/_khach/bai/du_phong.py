from mo_hinh import TamThoi

class Cua:
    """Đứng giữa công cụ và nhà cung cấp. Hỏng ba lần liền thì nghỉ, khỏi bắt nhân viên chờ."""
    def __init__(self, hoi, bao, nghi=300):
        self.hoi, self.bao, self.nghi = hoi, bao, nghi
        self.hong, self.mo_lai = 0, None

    def soan(self, phieu, luc):
        if self.mo_lai and luc < self.mo_lai:
            return None                                   # đang nghỉ: trả lời ngay là không có nháp
        try:
            nhap = self.hoi(phieu)
        except TamThoi as loi:
            self.hong += 1
            if self.hong >= 3:
                if not self.mo_lai:
                    self.bao(luc, f'Chưa có câu nháp ({loi}). Sự thật về đơn vẫn hiện, mọi người tự viết như trước nhé.')
                self.mo_lai = luc + self.nghi
            return None
        if self.mo_lai:
            self.bao(luc, 'Câu nháp có lại rồi.')
        self.hong, self.mo_lai = 0, None
        return nhap

if __name__ == '__main__':
    def nha_cung_cap(phieu):                              # giả: sập từ giây 60 tới giây 700
        if 60 <= phieu['giay'] < 700:
            raise TamThoi('HTTP 503')
        return 'câu nháp'
    goi = [0]
    def dem(phieu):
        goi[0] += 1
        return nha_cung_cap(phieu)
    cua = Cua(dem, lambda luc, tin: print(f'{luc:4} giây  BÁO: {tin}'))
    co = [cua.soan({'giay': g}, g) is not None for g in range(0, 1201, 20)]
    print(f'{len(co)} phiếu, {sum(co)} có nháp, chỉ hỏi nhà cung cấp {goi[0]} lần')
