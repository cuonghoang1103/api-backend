/**
 * CỔNG NÀO ĐANG PHỤC VỤ (24/12/2026): đếm trong RAM theo từng đường, cho trang quản trị. Mất khi khởi động lại, không ghi CSDL.
 * Không giữ câu hỏi, người dùng hay khoá.
 */
export type TenCong = 'gwai' | 'modelapi' | 'chinh-hang' | 'may-nha';
export interface DongPhucVu {
  /** Tên việc (`course_tutor`, `chat:cuongmini-max`, `agent_code`…). */
  duong: string;
  cong: TenCong; model: string; luc: string;
  /** Số lượt mỗi cổng đã trả lời từ lúc máy chủ khởi động. */
  dem: Partial<Record<TenCong, number>>;
  /** Lượt gwai hỏng của đường này và lý do gần nhất. */
  /** Chờ chữ đầu của tối đa 100 lượt gần nhất mỗi cổng: để biết lượt chậm nằm ở cổng nào mà không phải tốn tiền đo. */
  chuDau?: Partial<Record<TenCong, { so: number; p50: number; p90: number; tren8s: number }>>;
  gwaiHong: number; loiGwai?: { luc: string; loi: string };
}
const so = new Map<string, DongPhucVu>(); const TRAN = 120;
const dong = (duong: string): DongPhucVu | null => {
  const d = so.get(duong); if (d) return d; if (so.size >= TRAN) return null;
  const moi: DongPhucVu = { duong, cong: 'modelapi', model: '', luc: '', dem: {}, gwaiHong: 0 }; so.set(duong, moi); return moi;
};
const cho = new Map<string, number[]>();
export function ghiPhucVu(duong: string | undefined, cong: TenCong, model: string, chuDauMs?: number): void {
  const d = duong ? dong(duong) : null; if (!d) return;
  d.cong = cong; d.model = model; d.luc = new Date().toISOString(); d.dem[cong] = (d.dem[cong] ?? 0) + 1;
  if (chuDauMs) { const k = `${duong}|${cong}`; const a = cho.get(k) ?? []; a.push(chuDauMs); if (a.length > 100) a.shift(); cho.set(k, a); }
}
export function ghiGwaiHong(duong: string | undefined, loi: unknown): void {
  const d = duong ? dong(duong) : null; if (!d) return;
  d.gwaiHong += 1; d.loiGwai = { luc: new Date().toISOString(), loi: String((loi as Error)?.message ?? loi).replace(/sk-[\w-]+/g, 'sk-***').slice(0, 160) };
}
const chuDauCua = (d: DongPhucVu): Pick<DongPhucVu, 'chuDau'> => {
  const ra: NonNullable<DongPhucVu['chuDau']> = {};
  for (const c of Object.keys(d.dem) as TenCong[]) { const a = [...(cho.get(`${d.duong}|${c}`) ?? [])].sort((x, y) => x - y); if (a.length) ra[c] = { so: a.length, p50: a[a.length >> 1]!, p90: a[Math.min(a.length - 1, Math.floor(a.length * 0.9))]!, tren8s: a.filter((x) => x > 8000).length }; }
  return Object.keys(ra).length ? { chuDau: ra } : {};
};
/** Đường mới dùng đứng trước. Đường chỉ có lượt hỏng thì `luc` rỗng. */
export const docPhucVu = (): DongPhucVu[] => [...so.values()].map((d) => ({ ...d, dem: { ...d.dem }, ...chuDauCua(d) })).sort((a, b) => (b.luc || b.loiGwai?.luc || '').localeCompare(a.luc || a.loiGwai?.luc || ''));
/** Chỉ cho test. */
export const xoaPhucVu = (): void => { so.clear(); cho.clear(); };
