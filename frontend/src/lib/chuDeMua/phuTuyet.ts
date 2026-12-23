/**
 * Tuyết phủ kín màn khi treo tab (23/12/2026): luật thuần, có test. Mặc định KHÔNG phủ: chỉ những màn liệt kê ở `MAN_PHU` mới được,
 * vì che chữ của người đang đọc bài là phá việc học. Trang mới thêm sau này tự động nằm ngoài danh sách.
 */
export const PHU_TU = 60; // giây không động tới trang thì bắt đầu
export const PHU_KIN = 180; // giây thì kín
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
