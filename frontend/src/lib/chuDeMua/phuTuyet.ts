/**
 * Để yên trang lâu thì tuyết mọc thành gò trên ô chat và ở đáy màn (tối đa 10% chiều cao). 24/12/2026: BỎ phủ kín màn, chủ web thấy
 * ảnh hưởng người dùng. Luật thuần, có test. Chỉ những màn ở `MAN_PHU`; trang mới thêm sau này tự động nằm ngoài danh sách. Gò còn
 * phải chừa chỗ có chữ, ảnh, nút (dieuKhien.ts › doTrong).
 */
export const PHU_TU = 45; // giây không động tới trang thì bắt đầu
export const PHU_KIN = 240; // giây thì gò cao nhất
export const PHU_TU_HOI_THOAI = 300; // đang mở một cuộc trò chuyện: câu trả lời dài cần thời gian đọc
/** Đường dẫn được phủ, khớp CẢ đường (`*` = một đoạn). Danh sách và trang vào, không có trang đọc, trang làm bài, trang tiền. */
export const MAN_PHU: readonly string[] = ['/', '/chat', '/courses', '/academy', '/roadmap', '/feed', '/kham-pha', '/friends', '/music', '/music/remix', '/profile', '/profile/*', '/profile/*/v2', '/language', '/games', '/hub', '/dashboard', '/my-courses', '/saved', '/exam'];

export const duocPhuTrang = (p: string): boolean => {
  const s = (p.replace(/\/+$/, '') || '/').split('/');
  return MAN_PHU.some((m) => { const e = m.split('/'); return e.length === s.length && e.every((x, i) => x === '*' || x === s[i]); });
};
export interface CanhBao { duongDan: string; /** nhạc, video đang phát trong khung nhìn */ dangPhat: boolean; /** ô nhập có chữ, hoặc vừa gõ */ dangGo: boolean; aiDangTraLoi: boolean; coHopThoai: boolean }
export const duocPhu = (o: CanhBao): boolean => duocPhuTrang(o.duongDan) && !o.dangPhat && !o.dangGo && !o.aiDangTraLoi && !o.coHopThoai;
/** 0..1 theo số giây đứng yên. */
export const mucPhu = (yen: number, tu = PHU_TU, kin = tu + (PHU_KIN - PHU_TU)): number => Math.min(1, Math.max(0, (yen - tu) / (kin - tu)));
