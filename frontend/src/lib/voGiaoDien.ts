/**
 * GIAO DIỆN MỚI / CŨ của khoá ngôn ngữ (22/12/2026) — đường lùi: người học thấy khó hiểu thì về bản cũ ngay, không cần deploy.
 * Dùng chung cho tiếng Nhật, Anh, Trung. Hai bản chỉ khác cách vẽ: nội dung, tiến độ, lịch, đáp án là MỘT.
 *
 * Thứ tự: `?vo=cu|moi` trên URL (ghi nhớ luôn) → lựa chọn của người học trên máy → mặc định chung do admin đặt
 * (/admin/giao-dien) → MAC_DINH_KHOA. Giá trị lạ ở bất kỳ tầng nào thì bỏ qua tầng đó.
 *
 * Tệp này THUẦN (không React). Hook: lib/useVoGiaoDien.ts. Phần máy chủ: components/language/vo/NenVoGiaoDien.tsx.
 * Thêm một khoá: bọc layout của khoá bằng NenVoGiaoDien, gọi hook ở trang, thêm mã khoá vào KHOA_DA_CO_BAN_MOI.
 */
export type Vo = 'moi' | 'cu';
export type KhoaVo = 'nhat' | 'anh' | 'trung';

export const TEN_KHOA_VO: Record<KhoaVo, string> = { nhat: 'Tiếng Nhật', anh: 'Tiếng Anh', trung: 'Tiếng Trung' };
/** Khoá nào thật sự có hai bản thì mới hiện ô chọn ở trang admin. */
export const KHOA_DA_CO_BAN_MOI: readonly KhoaVo[] = ['nhat', 'anh', 'trung'];
/**
 * Bản dùng khi admin chưa đặt gì. Tiếng Anh thành 'moi' từ 22/12/2026, sau khi chủ web xem và đồng ý đưa cả năm tập lên.
 * Phải khớp GIAO_DIEN_MAC_DINH.voKhoa ở src/services/giaoDien/giaoDienWeb.ts.
 */
export const MAC_DINH_KHOA: Record<KhoaVo, Vo> = { nhat: 'moi', anh: 'moi', trung: 'moi' };
export const khoaLuu = (khoa: KhoaVo) => `ct-vo-${khoa}`;

export const docGiaTri = (v: unknown): Vo | null => (v === 'moi' || v === 'cu' ? v : null);

export function chonVo(x: { url?: unknown; rieng?: unknown; macDinh?: unknown }): Vo {
  return docGiaTri(x.url) ?? docGiaTri(x.rieng) ?? docGiaTri(x.macDinh) ?? 'moi';
}

/** Mặc định chung của một khoá trong câu trả lời `GET /api/v1/giao-dien`. Hỏng hay thiếu ⇒ MAC_DINH_KHOA. */
export function macDinhTu(data: unknown, khoa: KhoaVo): Vo {
  const vo = (data as { voKhoa?: Partial<Record<KhoaVo, unknown>> } | null | undefined)?.voKhoa;
  return docGiaTri(vo?.[khoa]) ?? MAC_DINH_KHOA[khoa];
}

/* ── Lựa chọn của người học trên máy này ── */

const trongBoNho: Partial<Record<KhoaVo, Vo>> = {}; // chỉ dùng khi trình duyệt chặn localStorage
export function docRieng(khoa: KhoaVo): Vo | null {
  try { return docGiaTri(localStorage.getItem(khoaLuu(khoa))) ?? trongBoNho[khoa] ?? null; } catch { return trongBoNho[khoa] ?? null; }
}
/** Chỉ đụng đúng khoá `ct-vo-<khoa>`: tiến độ, lịch, đáp án nằm ở khoá khác. */
export function datRieng(khoa: KhoaVo, vo: Vo): void {
  try { localStorage.setItem(khoaLuu(khoa), vo); delete trongBoNho[khoa]; } catch { trongBoNho[khoa] = vo; }
}

/* ── Chống nháy: máy chủ vẽ sẵn bản MẶC ĐỊNH, người đã chọn bản kia thì che tới khi React đổi xong ── */

export const THUOC_TINH_CHO = 'data-vo-cho';
/** Phần bị che là khung khoá học (`data-vo-noi` ở CoursePage khi có `nutVo`), trang con khác trong cùng layout thì không. */
export const CSS_CHO = `html[${THUOC_TINH_CHO}] [data-vo-noi]{visibility:hidden}`;
/** Chạy trước lần vẽ đầu. Tự gỡ sau 6 giây để trang không bao giờ trống nếu React không chạy được. */
export function bootScript(khoa: KhoaVo, macDinh: Vo): string {
  return `try{var h=document.documentElement,m=location.search.match(/[?&]vo=(cu|moi)(?:&|$)/),v=m&&m[1];if(!v)v=localStorage.getItem('${khoaLuu(khoa)}');if((v==='cu'||v==='moi')&&v!=='${macDinh}'){h.setAttribute('${THUOC_TINH_CHO}','');setTimeout(function(){h.removeAttribute('${THUOC_TINH_CHO}')},6000)}}catch(e){}`;
}
