/** Mức hoạt bát của CuongMini do người dùng chọn. Tệp này không kéo theo kho cài đặt: nút góc đọc kho rồi báo xuống bằng `datMucVui`. */
export type MucVui = 'vui' | 'vua' | 'yen';
export const CAC_MUC: readonly MucVui[] = ['vui', 'vua', 'yen'];
/** Dữ liệu cũ hay lạ thì là Vui nhộn. */
export const docMucVui = (x: unknown): MucVui => ((CAC_MUC as readonly unknown[]).includes(x) ? (x as MucVui) : 'vui');
let muc: MucVui = 'vui';
export const datMucVui = (x: unknown): void => { muc = docMucVui(x); };
export const layMucVui = (): MucVui => muc;
