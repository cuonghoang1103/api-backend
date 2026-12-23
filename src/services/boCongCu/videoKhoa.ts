/**
 * 🧰 Video nào được hiện ở bài Bộ công cụ của MỘT khoá (24/12/2026). Cùng luật với `videoChinh` trong scripts/lib/bo-cong-cu.mjs
 * (bộ seed chạy ngoài gói dist nên không dùng chung tệp được); videoKhoa.test.ts so hai bản trên mọi khoá.
 */
export interface VideoCongCu { url: string; giay?: number; poster?: string; /** những công cụ được cài thật trong video */ day?: string[] }
interface Cfg { khoa: string; congCu: Array<{ id: string; muc: string; tuyChon?: boolean; sanCo?: boolean }>; nhomVideo?: string[] }

/** Video chính: bản riêng của khoá, hoặc một video nhóm dạy ĐÚNG và ĐỦ thứ khoá bắt buộc cài ngay. Không có ⇒ null. */
export function videoChinh(cfg: Cfg, video: Record<string, VideoCongCu>, idChung: string): (VideoCongCu & { id: string }) | null {
  const rieng = video[`khoa/${cfg.khoa}`]; if (rieng) return { id: `khoa/${cfg.khoa}`, ...rieng };
  const ngay = cfg.congCu.filter((c) => c.muc === 'ngay'); const co = new Set(ngay.map((c) => c.id)); const phai = ngay.filter((c) => !c.tuyChon).map((c) => c.id);
  for (const id of cfg.nhomVideo ?? []) {
    const v = video[id]; if (!v?.url || id === idChung || !v.day?.length) continue;
    if (v.day.every((x) => co.has(x)) && phai.length && phai.every((x) => v.day!.includes(x))) return { id, ...v };
  }
  return null;
}

/** Video của một nhóm chỉ hiện trong khoá khi MỌI thứ nó dạy cài đều thuộc phần "cần ngay" của khoá đó. */
export function videoNhomChoKhoa(cfg: Cfg, id: string, video: Record<string, VideoCongCu>): VideoCongCu | null {
  const v = video[id]; const co = new Set(cfg.congCu.filter((c) => c.muc === 'ngay').map((c) => c.id));
  return v?.url && v.day?.length && v.day.every((x) => co.has(x)) ? v : null;
}
