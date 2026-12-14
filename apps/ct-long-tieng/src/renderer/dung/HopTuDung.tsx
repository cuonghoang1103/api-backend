/**
 * "Tự dựng một lệnh": gọi công cụ dung-video có sẵn trên máy (dung.sh) cho video GỐC của mục — cắt lặng, làm sạch
 * tiếng, phụ đề Whisper, intro/outro/watermark, xuất ngang + dọc. App chỉ gọi và hiện kết quả; không sửa công cụ.
 */
import { useEffect, useRef, useState } from 'react';
import { Icon } from '../Hinh';
import { CongTac } from './BangCongCu';

type Tep = { ten: string; duongDan: string; kieu: 'video' | 'phu-de' | 'anh' | 'chu' | 'khac' };

export function HopTuDung({ mucId, tieuDe, dong, baoToast }: { mucId: string; tieuDe: string; dong: () => void; baoToast: (m: string) => void }) {
  const [tt, datTt] = useState<{ co: boolean; daCai: boolean; viTri: string; loi?: string } | null>(null);
  const [khung, datKhung] = useState<'ca-hai' | 'doc' | 'ngang'>('doc');
  const [td, datTd] = useState(tieuDe);
  const [ngonNgu, datNgonNgu] = useState<'vi' | 'en'>('vi');
  const [nhanh, datNhanh] = useState(true);
  const [giuLang, datGiuLang] = useState(false);
  const [khongPhuDe, datKhongPhuDe] = useState(false);
  const [dang, datDang] = useState(false);
  const [dong2, datDong2] = useState<string[]>([]);
  const [kq, datKq] = useState<{ thuMuc: string; tep: Tep[] } | null>(null);
  const [loi, datLoi] = useState<string | null>(null);
  const cuon = useRef<HTMLPreElement>(null);

  useEffect(() => { void window.ctlt.tuDungTrangThai().then(datTt); }, []);
  useEffect(() => window.ctlt.onTuDungDong((id, d) => { if (id === mucId) datDong2((x) => [...x.slice(-300), d]); }), [mucId]);
  useEffect(() => { cuon.current?.scrollTo(0, cuon.current.scrollHeight); }, [dong2]);

  const chay = async () => {
    datDang(true); datLoi(null); datKq(null); datDong2([]);
    const r = await window.ctlt.tuDungChay(mucId, { khung, tieuDe: td, ngonNgu, nhanh, giuLang, khongPhuDe });
    datDang(false);
    if (!r.ok || !r.tep) { datLoi(r.loi ?? 'Không xong.'); return; }
    datKq({ thuMuc: r.thuMuc!, tep: r.tep });
  };
  const tep = async (p: string, v: 'mo' | 'finder' | 'nhap') => {
    const r = await window.ctlt.tuDungTep(p, v);
    if (!r.ok) baoToast(r.loi ?? 'Không làm được.');
    else if (v === 'nhap') baoToast('Đã nhập vào thư viện — mở ở trang Thư viện để dựng tiếp.');
  };

  return (
    <div className="nen-hop" onPointerDown={(e) => { if (e.target === e.currentTarget && !dang) dong(); }}>
      <div className="hop" role="dialog" aria-modal="true" aria-label="Tự dựng một lệnh">
        <div className="bang-dau">
          <h2>Tự dựng một lệnh</h2>
          <span className="gian" />
          {!dang && <button className="nut trong nho vuong" aria-label="Đóng" onClick={dong}>{Icon.dong(14)}</button>}
        </div>
        {tt && !tt.daCai && (
          <div className="thuoc-tinh">
            <span className="goi-y rong">{tt.loi}</span>
            <span className="goi-y rong chon-duoc">Công cụ dung-video đặt ở: {tt.viTri} (đổi bằng biến môi trường CTLT_DUNG_SH).</span>
          </div>
        )}
        {tt?.daCai && !dang && !kq && (
          <div className="thuoc-tinh">
            <label>Khung</label>
            <div className="phan-doan">
              <button aria-pressed={khung === 'doc'} onClick={() => datKhung('doc')}>Dọc 9:16</button>
              <button aria-pressed={khung === 'ngang'} onClick={() => datKhung('ngang')}>Ngang 16:9</button>
              <button aria-pressed={khung === 'ca-hai'} onClick={() => datKhung('ca-hai')}>Cả hai</button>
            </div>
            <label>Tiêu đề</label>
            <input className="o-nhap" value={td} maxLength={120} onChange={(e) => datTd(e.target.value)} aria-label="Tiêu đề intro + ảnh bìa" />
            <label>Giọng nói</label>
            <div className="phan-doan">
              <button aria-pressed={ngonNgu === 'vi'} onClick={() => datNgonNgu('vi')}>Tiếng Việt</button>
              <button aria-pressed={ngonNgu === 'en'} onClick={() => datNgonNgu('en')}>Tiếng Anh</button>
            </div>
            <label>Whisper nhanh</label>
            <div className="hang"><CongTac bat={nhanh} doi={datNhanh} nhan="Whisper nhanh (small)" /><span className="goi-y">nhanh gấp đôi, chữ kém chính xác hơn chút</span></div>
            <label>Giữ khoảng lặng</label>
            <div className="hang"><CongTac bat={giuLang} doi={datGiuLang} nhan="Giữ khoảng lặng" /><span className="goi-y">cho đoạn gõ code cần giữ nhịp</span></div>
            <label>Không cháy phụ đề</label>
            <div className="hang"><CongTac bat={khongPhuDe} doi={datKhongPhuDe} nhan="Không cháy phụ đề" /><span className="goi-y">vẫn có tệp .srt</span></div>
            <span className="goi-y rong">Chạy trên video gốc của mục, hoàn toàn trên máy. Kết quả nằm trong thư mục “…_xong” cạnh video; dự án dựng hiện tại không đổi.</span>
            {loi && <div className="loi-thanh rong">{loi}</div>}
          </div>
        )}
        {(dang || dong2.length > 0) && (
          <pre ref={cuon} className="chon-duoc nhat-ky-tu-dung">{dong2.join('\n') || 'Đang khởi động công cụ…'}</pre>
        )}
        {kq && (
          <div className="ds-tu-dung">
            {kq.tep.map((f) => (
              <div key={f.ten} className="hang">
                <span className="ten chon-duoc">{f.ten}</span>
                <span className="gian" />
                {(f.kieu === 'video' || f.kieu === 'anh' || f.kieu === 'chu' || f.kieu === 'phu-de') && <button className="nut trong nho" onClick={() => void tep(f.duongDan, 'mo')}>Mở</button>}
                {f.kieu === 'video' && <button className="nut trong nho" onClick={() => void tep(f.duongDan, 'nhap')}>Nhập để dựng tiếp</button>}
              </div>
            ))}
            <button className="nut trong nho" onClick={() => void tep(kq.tep[0]?.duongDan ?? kq.thuMuc, 'finder')}>Hiện trong Finder</button>
          </div>
        )}
        <div className="chan-hop">
          {dang && <button className="nut trong" onClick={() => void window.ctlt.tuDungHuy(mucId)}>Huỷ</button>}
          {!dang && tt?.daCai && <button className="nut xuat" onClick={() => void chay()}>{kq ? 'Tự dựng lại' : 'Tự dựng'}</button>}
        </div>
      </div>
    </div>
  );
}
