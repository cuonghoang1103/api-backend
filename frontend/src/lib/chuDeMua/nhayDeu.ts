/**
 * Nháy đều cho sao sau tiêu đề trang chủ: MỘT hẹn giờ 1,2 giây đổi độ sáng của mọi dải cùng lúc.
 * Trước đó mỗi dải một hoạt ảnh CSS `steps(1)`: Chrome tính lại kiểu 15 lần một giây cho chúng dù mắt chỉ thấy đổi vài lần (đo 24/12/2026: tốn 0,5% luồng chính).
 * Dừng khi tab ẩn. Người dùng đặt giảm chuyển động thì nơi gọi không gọi.
 */
const NHIP = 1200; const DO_SANG = [1, 0.3, 0.65] as const;
const nhom = new Set<readonly HTMLElement[]>(); let hen: ReturnType<typeof setInterval> | null = null; let k = 0;
const doi = () => { if (document.hidden) return; k = (k + 1) % DO_SANG.length; for (const ds of nhom) ds.forEach((e, i) => { e.style.opacity = String(DO_SANG[(i + k) % DO_SANG.length]); }); };
export function nhayDeu(ds: readonly HTMLElement[]): () => void {
  nhom.add(ds); hen ??= setInterval(doi, NHIP); return () => { nhom.delete(ds); ds.forEach((e) => { e.style.opacity = ''; }); if (!nhom.size && hen) { clearInterval(hen); hen = null; } };
}
