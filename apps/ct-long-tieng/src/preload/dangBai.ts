/**
 * Preload — phần `window.ctlt.dangBai` (đợt N). Đường dẫn kéo thả lấy bằng `webUtils.getPathForFile` tại đây.
 */
import { ipcRenderer, webUtils } from 'electron';
import { KENH_DANG_BAI as K, type DangBaiApi } from '../shared/dangBaiIpc';

const goi = <T>(kenh: string, ...a: unknown[]) => ipcRenderer.invoke(kenh, ...a) as Promise<T>;

export const apiDangBai: DangBaiApi = {
  ds: () => goi(K.ds),
  dsThuVien: () => goi(K.dsThuVien),
  themBanXuat: (ds) => goi(K.themBanXuat, ds),
  themTep: (tep) => {
    const ds: string[] = [];
    for (const f of Array.from(tep ?? []).slice(0, 100)) {
      try { const p = webUtils.getPathForFile(f); if (p) ds.push(p); } catch { /* không phải tệp trên đĩa */ }
    }
    return goi(K.themTep, ds);
  },
  sua: (id, td) => goi(K.sua, id, td),
  xoa: (id) => goi(K.xoa, id),
  vietAi: (ids, model) => goi(K.vietAi, ids, model),
  dsAnh: (id) => goi(K.dsAnh, id),
  moPhieu: (ids) => goi(K.moPhieu, ids),
  duyet: (ma, ids) => goi(K.duyet, ma, ids),
  dangNgay: (ma, id) => goi(K.dangNgay, ma, id),
  xepLich: (ids, o) => goi(K.xepLich, ids, o),
  thuLai: (id, nt) => goi(K.thuLai, id, nt),
  datUngDung: (nhom, o) => goi(K.datUngDung, nhom, o),
  ketNoi: (nhom) => goi(K.ketNoi, nhom),
  ngat: (nhom) => goi(K.ngat, nhom),
  launchd: (bat) => goi(K.launchd, bat),
  datTouchId: (bat) => goi(K.touchId, bat),
  mcp: (o) => goi(K.mcp, o),
  onDoi: (cb) => {
    const f = () => cb();
    ipcRenderer.on(K.doi, f);
    return () => { ipcRenderer.removeListener(K.doi, f); };
  },
};
