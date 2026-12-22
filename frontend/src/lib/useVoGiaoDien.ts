'use client';

/** Hook của lib/voGiaoDien.ts — đọc đó trước. */
import { createContext, useCallback, useContext, useEffect, useSyncExternalStore } from 'react';
import api from '@/lib/api';
import { docTruyVan, ghiTruyVan } from '@/components/sach-hoc/moiTruong';
import { MAC_DINH_KHOA, THUOC_TINH_CHO, chonVo, datRieng, docGiaTri, docRieng, macDinhTu, type KhoaVo, type Vo } from './voGiaoDien';

/** Mặc định chung do máy chủ gửi kèm trang (NenVoGiaoDien). null = không có, vd. app desktop không chạy layout của web. */
export const VoMacDinhCtx = createContext<{ khoa: KhoaVo; vo: Vo } | null>(null);

const nghe = new Set<() => void>();
const bao = () => nghe.forEach((f) => f());
function dangKy(f: () => void) {
  nghe.add(f);
  window.addEventListener('storage', f); // tab khác vừa đổi
  return () => { nghe.delete(f); window.removeEventListener('storage', f); };
}

/** Không có mặc định kèm trang ⇒ hỏi máy chủ một lần; hỏng hay quá 2,5 giây thì dùng MAC_DINH_KHOA. */
let chung: { data: unknown } | null = null;
let dangTai = false;
function taiChung() {
  if (chung || dangTai) return;
  dangTai = true;
  api.get('/giao-dien', { timeout: 2500 }).then((r) => { chung = { data: r.data?.data }; }, () => { chung = { data: null }; }).finally(bao);
}

/**
 * `vo`: bản cần vẽ. `sanSang` = false: chưa biết mặc định chung mà người học cũng chưa chọn ⇒ vẽ khung chờ.
 * `useSyncExternalStore`: lần hydrate dùng đúng bản máy chủ đã vẽ, rồi đổi sang bản của người học TRƯỚC khi trình duyệt vẽ lại.
 */
export function useVoGiaoDien(khoa: KhoaVo): { vo: Vo; doi: () => void; sanSang: boolean } {
  const ctx = useContext(VoMacDinhCtx);
  const kem = ctx?.khoa === khoa ? ctx.vo : null;
  const rieng = () => docGiaTri(docTruyVan().get('vo')) ?? docRieng(khoa);
  const vo = useSyncExternalStore(dangKy, () => chonVo({ rieng: rieng(), macDinh: kem ?? macDinhTu(chung?.data, khoa) }), () => kem ?? MAC_DINH_KHOA[khoa]);
  const sanSang = useSyncExternalStore(dangKy, () => kem !== null || chung !== null || rieng() !== null, () => kem !== null);

  useEffect(() => {
    const url = docGiaTri(docTruyVan().get('vo'));
    if (url) {
      datRieng(khoa, url);
      ghiTruyVan((q) => q.delete('vo')); // đã nhớ: để lại trên URL thì bấm nút đổi xong, tải lại trang sẽ bị kéo về
      bao();
    }
    if (kem === null) taiChung();
    document.documentElement.removeAttribute(THUOC_TINH_CHO);
  }, [khoa, kem]);

  const doi = useCallback(() => { datRieng(khoa, vo === 'moi' ? 'cu' : 'moi'); bao(); }, [khoa, vo]);
  return { vo, doi, sanSang };
}
