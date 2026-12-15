/**
 * L1 — một dòng trạng thái "Hiểu video" (chỉ mục cho Trợ lý / Claude Code): tiến độ lập nền + nút lập lại. Dùng class sẵn
 * có (ThanhViec, nut, goi-y); gọi máy chỉ qua window.ctlt.
 */
import { useEffect, useState } from 'react';
import { ThanhViec, useCongCu, viecCua } from './CongCuAi';

export function TrangThaiHieu({ mucId }: { mucId: string }) {
  const cc = useCongCu();
  const v = viecCua(cc, (x) => x.loai === 'hieu' && x.mucId === mucId);
  const dang = !!v && (v.giai === 'chay' || v.giai === 'cho');
  const [tom, datTom] = useState<string | null>(null);
  useEffect(() => {
    let song = true;
    void window.ctlt.hieuVideo(mucId).then((r) => {
      if (!song) return;
      const c = r.conHan ? r.chiMuc : null;
      datTom(c ? `${c.canh.length} cảnh · ${c.loi.cau.length} câu · ${c.highlight.length} highlight` : null);
    });
    return () => { song = false; };
  }, [mucId, v?.giai]);
  return (
    <>
      <h3>Hiểu video (cho Trợ lý AI)</h3>
      {v && <ThanhViec v={v} />}
      {!dang && <span className="goi-y">{tom ? `Đã có chỉ mục: ${tom}.` : 'Chưa có chỉ mục — lập trên máy (cảnh, chữ trên hình, lời, âm thanh).'}</span>}
      <button className="nut trong nho" disabled={dang} onClick={() => { void window.ctlt.hieuVideo(mucId, { chay: true, lamLai: !!tom }); }}>
        {dang ? 'Đang lập chỉ mục…' : tom ? 'Lập lại chỉ mục' : 'Lập chỉ mục'}
      </button>
    </>
  );
}
