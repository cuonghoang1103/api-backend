'use client';

/** Dòng ghi nguồn giọng tiếng Nhật của CuongMini. BẮT BUỘC theo quy ước của VOICEVOX và của 春歌ナナ (scripts/giong-cuongmini/DIEU-KHOAN.md): trang nào phát giọng này thì phải có. */
import { useTranslation } from '@/context/LocaleContext';
import { CO_TIENG } from './cauNoi';
import s from './linhVatSanh.module.css';

export const GHI_NGUON_NHAT = 'VOICEVOX:春歌ナナ (CV:春歌ナナ)';
export function NguonGiong({ lop }: { lop?: string }) {
  const vi = useTranslation().locale === 'vi';
  return CO_TIENG.ja ? <p className={lop ?? s.nguonGiong}>{vi ? 'Giọng tiếng Nhật của CuongMini' : 'CuongMini’s Japanese voice'}: <span lang="ja">{GHI_NGUON_NHAT}</span></p> : null;
}
