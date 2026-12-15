/**
 * Hộp Xuất › "Chỉ tiếng" (I6b): xuất bản ÂM THANH cho podcast — m4a (AAC), mp3 (chỉ hiện khi ffmpeg trên máy có
 * libmp3lame), wav. Cùng chuỗi trộn tiếng + chuẩn độ to như bản video (main/xuatTieng.ts).
 */
import { useEffect, useState } from 'react';
import { DINH_DANG_TIENG, type DinhDangTieng } from '../../shared/xuatTieng';
import { CongTac } from './BangCongCu';

export function ChonXuatTieng({ chon, dat, coVideo }: { chon: DinhDangTieng | null; dat: (d: DinhDangTieng | null) => void; coVideo: boolean }) {
  const [co, datCo] = useState<DinhDangTieng[]>([]);
  useEffect(() => { void window.ctlt.dinhDangTieng().then(datCo).catch(() => datCo([])); }, []);
  if (!co.length) return null;
  return (
    <>
      <label>Chỉ tiếng</label>
      <div className="hang" style={{ gap: 8, flexWrap: 'wrap' }}>
        <CongTac bat={!!chon} doi={(b) => dat(b ? (co.includes('m4a') ? 'm4a' : co[0]) : null)} nhan="Xuất âm thanh (podcast)" />
        {chon && (
          <div className="phan-doan">
            {co.map((k) => <button key={k} aria-pressed={chon === k} title={DINH_DANG_TIENG[k].goiY} onClick={() => dat(k)}>{DINH_DANG_TIENG[k].ten}</button>)}
          </div>
        )}
      </div>
      {chon && (
        <span className="goi-y rong">
          {DINH_DANG_TIENG[chon].goiY} Cùng trộn tiếng, nhạc nền và chuẩn độ to như bản video{coVideo ? '; xuất trước các bản video đã chọn' : ''}. Lưu thành “… [âm thanh].{DINH_DANG_TIENG[chon].duoi}” cạnh video gốc.
        </span>
      )}
    </>
  );
}
