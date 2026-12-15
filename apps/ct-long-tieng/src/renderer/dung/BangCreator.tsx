/**
 * Bảng K2 — hiệu ứng creator (gắn vào thẻ "Hiệu ứng trên nhịp"): velocity edit theo nhạc 1 chạm, motion blur, hiệu ứng nổ
 * tại đầu phát. Mọi nút đi qua CÙNG công cụ của Trợ lý (`goiCongCu`) / lệnh có kiểu ⇒ cùng hoàn tác, cùng kết quả với AI.
 */
import { useState } from 'react';
import type { DuAn } from '../../shared/duAn';
import { cuCuaDuAn, MUC_VELOCITY, type MucVelocity } from '../../shared/creator';
import { KIEU_CU, soKhungNhoe, TEN_KIEU_CU } from '../../shared/hieuUng';
import { CongTac } from './BangCongCu';
import { Truot } from './BangHieuUng';
import { goiCongCu } from './troLyCongCu';
import type { ThucHien } from './TrinhDung';

export function BangCreator({ duAn, thucHien, baoToast }: { duAn: DuAn; thucHien: ThucHien; baoToast: (m: string) => void }) {
  const [dang, datDang] = useState(false);
  const n = duAn.hieuUngNhip;
  const soCu = cuCuaDuAn(duAn).length;
  const velocity = (manh: MucVelocity) => {
    datDang(true);
    void goiCongCu('velocity_theo_nhac', { manh }).then((r) => {
      const k = r.ketQua as { khuc?: number; buoc?: string[] } | undefined;
      baoToast(r.loi ?? `Velocity ${MUC_VELOCITY[manh].ten.toLowerCase()}: ${k?.khuc ?? 0} khúc theo phách${k?.buoc?.length ? ` (${k.buoc.join('; ')})` : ''}. ⌘Z để bỏ.`);
    }).finally(() => datDang(false));
  };
  const tai = (kieu: string) => void goiCongCu('hieu_ung_tai', { kieu }).then((r) => { if (r.loi) baoToast(r.loi); });
  return (
    <>
      <h3>Velocity theo nhạc</h3>
      <span className="goi-y">Tự bắt nhịp nhạc nền, chậm đúng phách rồi vụt nhanh giữa hai phách, kèm punch và chớp ở phách mạnh. Chưa có nhạc thì app chọn bài hợp video.</span>
      <div className="hang" style={{ gap: 6, flexWrap: 'wrap' }}>
        {(Object.keys(MUC_VELOCITY) as MucVelocity[]).map((k) => (
          <button key={k} className="nut trong nho" disabled={dang} onClick={() => velocity(k)} title={`Chậm ${MUC_VELOCITY[k].cham}× ở phách, nhanh ${MUC_VELOCITY[k].nhanh}× giữa hai phách`}>{MUC_VELOCITY[k].ten}</button>
        ))}
      </div>
      <h3 style={{ padding: '6px 0 0' }}>Motion blur</h3>
      <div className="thuoc-tinh" style={{ padding: 0 }}>
        <Truot nhan="Độ nhoè" gt={n.nhoe ?? 0} min={0} max={1} doi={(v) => thucHien({ loai: 'datNhoe', manh: v, tatCa: n.nhoeTatCa === true }, 'k2-nhoe')} donVi="%" />
        <label>Cả bài</label>
        <div className="hang"><CongTac bat={n.nhoeTatCa === true} doi={(b) => thucHien({ loai: 'datNhoe', manh: n.nhoe || 0.5, tatCa: b })} nhan="Nhoè cả bài (xuất chậm hơn)" /></div>
      </div>
      <span className="goi-y">{n.nhoe ? `Trộn ${soKhungNhoe(n.nhoe)} khung khi xuất${n.nhoeTatCa ? ' trên cả bài' : ', chỉ ở đoạn chuyển động nhanh (tốc độ từ 1,5×, punch, chuyển cảnh)'}. Xem trước nhoè nhẹ gần đúng.` : 'Tắt. Bật để đoạn tua nhanh, punch và chuyển cảnh mềm như máy quay thật.'}</span>
      <h3 style={{ padding: '6px 0 0' }}>Hiệu ứng tại đầu phát</h3>
      <div className="hang" style={{ gap: 6, flexWrap: 'wrap' }}>
        {KIEU_CU.map((k) => <button key={k} className="nut trong nho" onClick={() => tai(k)}>{TEN_KIEU_CU[k]}</button>)}
        {soCu > 0 && <button className="nut trong nho" onClick={() => void goiCongCu('hieu_ung_tai', { xoa: true }).then((r) => { if (r.loi) baoToast(r.loi); })}>Gỡ ở đầu phát</button>}
      </div>
      <span className="goi-y">{soCu ? `Đang có ${soCu} hiệu ứng trên mốc đánh dấu.` : 'Đặt punch, rung, chớp, tách màu hoặc glitch đúng chỗ đầu phát, không cần nhịp.'}</span>
    </>
  );
}
