'use client';

/**
 * Dòng ghi nguồn giọng của CuongMini. Tiếng Nhật BẮT BUỘC theo quy ước của VOICEVOX và của 春歌ナナ: trang nào phát giọng này thì phải có.
 * Tiếng Trung là mô hình Kokoro (Apache-2.0), ghi để cảm ơn nguồn. Chi tiết: scripts/giong-cuongmini/DIEU-KHOAN.md.
 */
import { useTranslation } from '@/context/LocaleContext';
import { CO_TIENG } from './cauNoi';
import s from './linhVatSanh.module.css';

export const GHI_NGUON_NHAT = 'VOICEVOX:春歌ナナ (CV:春歌ナナ)';
export const TRANG_KOKORO = 'https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh';
export function NguonGiong({ lop, chi }: { lop?: string; /** chỗ chỉ phát một thứ tiếng thì chỉ ghi nguồn của tiếng ấy */ chi?: 'ja' | 'zh' }) {
  const vi = useTranslation().locale === 'vi'; const zh = CO_TIENG.zh && chi !== 'ja'; const ja = CO_TIENG.ja && chi !== 'zh'; if (!ja && !zh) return null;
  return (
    <p className={lop ?? s.nguonGiong}>
      {ja && <>{vi ? 'Giọng tiếng Nhật của CuongMini' : 'CuongMini’s Japanese voice'}: <span lang="ja">{GHI_NGUON_NHAT}</span></>}
      {zh && <>{ja && '. '}{vi ? 'Giọng tiếng Trung' : 'Chinese voice'}: <a href={TRANG_KOKORO} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>Kokoro-82M v1.1-zh</a>{vi ? ' của hexgrad (Apache-2.0), dữ liệu giọng do LongMaoData cấp.' : ' by hexgrad (Apache-2.0). Voice data granted by LongMaoData.'}</>}
    </p>
  );
}
