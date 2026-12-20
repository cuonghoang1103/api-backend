/**
 * BiaDuPhong — ảnh bìa DỰ PHÒNG cho khoá/môn/bài khi `thumbnailUrl` trống hoặc tệp hỏng (404).
 *
 * 21/12/2026 (sổ lỗi ANHWEB2012): 11 khoá /courses + 15 môn Academy trỏ ảnh không có trên R2, thẻ hiện một ô mực trơn
 * mang chữ — trông như trang vỡ. Thay bằng một "ảnh bìa" dựng bằng CSS cùng kiểu bộ ảnh bìa thật (scripts/
 * course-cover-offline.mjs): nền navy → tím, lưới mờ, quầng màu nhấn bên trái, dòng nhãn nhỏ, tên khoá, gạch chân và
 * viền đáy màu nhấn. Màu nhấn chọn theo tên (ổn định giữa các lần dựng) để một dãy thẻ dự phòng không giống hệt nhau.
 *
 * - Không ảnh, không mạng, không phụ thuộc biến CSS của trang gọi (chạy được ở /courses, Academy, blog…).
 * - Cỡ chữ theo BỀ NGANG Ô (`cqw`, container query) ⇒ cùng một component dùng cho ô 64px lẫn ảnh lớn đầu trang.
 * - Nền tối ở CẢ hai theme (giống ảnh bìa thật) ⇒ không cần `theme-dark`; KHÔNG dùng `dark:` (dành riêng cho Notes).
 * - Mặc định `aria-hidden` (ảnh là trang trí, tên khoá đã có ngay cạnh); truyền `nhanAria` khi nó đứng một mình.
 */
const MAU_NHAN = ['#a78bfa', '#818cf8', '#c084fc', '#22d3ee', '#f472b6', '#34d399', '#fbbf24', '#fb923c'];

function bam(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

export interface BiaDuPhongProps {
  /** Tên hiện trên bìa (nên là tên ngắn — phần trước dấu ":" của tên khoá). */
  ten: string;
  /** Dòng nhãn nhỏ phía trên (mã môn…). Mặc định "CUONGTHAI". */
  nhan?: string | null;
  className?: string;
  /** Có thì bìa mang role="img" + aria-label (dùng khi không có chữ nào khác nói tên khoá). */
  nhanAria?: string;
}

export function BiaDuPhong({ ten, nhan, className, nhanAria }: BiaDuPhongProps) {
  const tenGon = (ten || '').trim() || 'CuongThai';
  const mau = MAU_NHAN[bam(tenGon) % MAU_NHAN.length]!;
  const aria = nhanAria ? { role: 'img' as const, 'aria-label': nhanAria } : { 'aria-hidden': true as const };
  return (
    <div
      {...aria}
      data-bia-du-phong=""
      className={`relative overflow-hidden select-none ${className ?? ''}`}
      style={{
        containerType: 'inline-size',
        background: `radial-gradient(70% 95% at 12% 55%, ${mau}4d 0%, transparent 70%),`
          + ' radial-gradient(55% 60% at 96% 6%, rgba(99,102,241,0.30) 0%, transparent 70%),'
          + ' linear-gradient(135deg, #0b0a1f 0%, #17133a 52%, #2a1260 100%)',
      }}
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px),'
            + ' linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px)',
          backgroundSize: '6cqw 6cqw',
        }}
      />
      <div className="relative flex h-full w-full flex-col justify-center" style={{ padding: '0 8cqw', gap: '1.6cqw' }}>
        <span
          className="truncate font-bold uppercase"
          style={{ color: mau, fontSize: 'clamp(7px, 3.2cqw, 18px)', letterSpacing: '0.2em' }}
        >
          {nhan || 'CuongThai'}
        </span>
        <span
          className="line-clamp-3 font-heading font-bold text-white"
          style={{ fontSize: 'clamp(11px, 7.4cqw, 46px)', lineHeight: 1.12, overflowWrap: 'anywhere' }}
        >
          {tenGon}
        </span>
        <span style={{ marginTop: '1.4cqw', width: '13cqw', height: 'max(2px, 0.9cqw)', borderRadius: 999, background: mau }} />
      </div>
      <div className="absolute inset-x-0 bottom-0" style={{ height: 'max(2px, 1.1cqw)', background: mau, opacity: 0.85 }} />
    </div>
  );
}

export default BiaDuPhong;
