QUYEN = {                                               # nhóm bên khách → được làm gì ở công cụ của mình
    'cskh': {'xem_don', 'duyet_nhap', 'tat_tro_ly'},
    'cskh-truong-nhom': {'xem_don', 'duyet_nhap', 'tat_tro_ly', 'bat_tro_ly', 'xem_bao_cao'},
    'van-hanh': {'xem_bao_cao'},
}

def duoc_lam(nguoi, viec):
    """Mặc định là KHÔNG. Nhóm lạ, người đã nghỉ, việc chưa khai: đều không."""
    if not nguoi.get('dang_lam'):
        return False
    return any(viec in QUYEN.get(nhom, set()) for nhom in nguoi.get('nhom', []))

if __name__ == '__main__':
    linh = {'ten': 'Linh', 'nhom': ['cskh'], 'dang_lam': True}
    hanh = {'ten': 'Hạnh', 'nhom': ['cskh', 'cskh-truong-nhom'], 'dang_lam': True}
    nghi = {'ten': 'Người đã nghỉ tháng trước', 'nhom': ['cskh-truong-nhom'], 'dang_lam': False}
    khoa = {'ten': 'Khoa', 'nhom': ['it'], 'dang_lam': True}
    for n in (linh, hanh, nghi, khoa):
        print(f"{n['ten']:26} duyệt nháp: {duoc_lam(n, 'duyet_nhap')!s:6} tắt trợ lý: {duoc_lam(n, 'tat_tro_ly')!s:6} bật lại: {duoc_lam(n, 'bat_tro_ly')}")
