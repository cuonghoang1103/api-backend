/**
 * BẢNG ĐIỀU KHIỂN MÁY NHẮC CHỮ (hộp trong cửa sổ chính; mở từ trang chủ hoặc trang Quay bằng `<NutNhacChu />`).
 * Dán / mở .txt .md .srt, kịch bản gần đây, cài đặt cửa sổ nhắc, chạy / dừng / chọn câu. Cửa sổ nhắc thật là
 * `CuaSoNhacChu` (BrowserWindow riêng, sát camera).
 */
import { useEffect, useMemo, useState } from 'react';
import { cau } from '../cauNoi';
import { Icon } from '../Hinh';
import { docKichBan, GIOI_HAN, moTaViTriCua, thoiGianDoc, type CaiDatNhacChu, type TrangThaiNhacChu } from '../../shared/nhacChu';
import './nhacChu.css';

const phutGiay = (g: number) => `${Math.floor(g / 60)}:${String(Math.round(g % 60)).padStart(2, '0')}`;

export function MayNhacChu({ onDong }: { onDong: () => void }) {
  const [s, datS] = useState<TrangThaiNhacChu | null>(null);
  const [chu, datChu] = useState('');
  const [tieuDe, datTieuDe] = useState<string | undefined>(undefined);
  const [loi, datLoi] = useState<string | null>(null);
  const [, datDaSua] = useState(false);

  useEffect(() => {
    void cau().nhacChuTrangThai().then((x) => { datS(x); if (x.kichBan) { datChu(x.kichBan.chu); datTieuDe(x.kichBan.tieuDe); } });
    return cau().onNhacChuDoi((x) => {
      datS(x);
      // Claude nạp kịch bản mới (MCP) trong lúc hộp mở ⇒ hiện luôn, trừ khi người dùng đang gõ dở.
      datDaSua((sua) => { if (!sua && x.kichBan) { datChu(x.kichBan.chu); datTieuDe(x.kichBan.tieuDe); } return sua; });
    });
  }, []);

  useEffect(() => {
    const phim = (e: KeyboardEvent) => { if (e.key === 'Escape') onDong(); };
    window.addEventListener('keydown', phim);
    return () => window.removeEventListener('keydown', phim);
  }, [onDong]);

  const kb = useMemo(() => docKichBan(chu), [chu]);
  const c = s?.caiDat;
  const daNap = !!s?.kichBan && s.kichBan.chu === chu;
  const dat = (x: Partial<CaiDatNhacChu>) => { void cau().nhacChuCaiDat(x).then(datS); };

  const nap = async (): Promise<boolean> => {
    if (daNap) return true;
    const r = await cau().nhacChuKichBan(chu, tieuDe);
    if (!r.ok) { datLoi(r.loi ?? 'Không nạp được.'); return false; }
    datLoi(null);
    datDaSua(false);
    return true;
  };
  const moCua = async () => { if (await nap()) { const r = await cau().nhacChuMo(); if (!r.ok) datLoi(r.loi ?? 'Không mở được cửa sổ nhắc.'); } };
  const moTep = async () => {
    const r = await cau().nhacChuMoTep();
    if (r.ok && r.chu) { datChu(r.chu); datTieuDe(r.ten); datDaSua(true); } else if (r.loi) datLoi(r.loi);
  };

  if (!s || !c) return null;
  const nghe = s.nghe;
  const ghiChuNghe = !c.bamGiong ? 'Tắt — cuộn theo tốc độ chỉnh tay.'
    : nghe.trangThai === 'khong-co' ? nghe.loi ?? 'Máy này không có Whisper — chạy tay.'
      : nghe.trangThai === 'loi' ? `Lỗi: ${nghe.loi ?? ''} — chạy tay.`
        : nghe.trangThai === 'dang-nghe' ? `Đang nghe mic (Whisper trên máy, không gửi đi đâu)${nghe.treMs != null ? ` · trễ ~${(nghe.treMs / 1000).toFixed(1).replace('.', ',')} s` : ''}.`
          : nghe.trangThai === 'dang-nap' ? 'Đang nạp mô hình Whisper…' : 'Bật khi mở cửa sổ nhắc.';

  return (
    <div className="nen-hop" onPointerDown={(e) => { if (e.target === e.currentTarget) onDong(); }}>
      <div className="hop nc-hop" role="dialog" aria-modal="true" aria-label="Máy nhắc chữ">
        <div className="bang-dau">
          <h2>Máy nhắc chữ</h2>
          <span className="phu">{s.mo ? (s.cua ? `cửa sổ nhắc đang mở · ${s.cua.manHinh}` : 'cửa sổ nhắc đang mở') : 'đọc kịch bản khi tự quay'}</span>
          <span className="gian" />
          <button className="nut trong nho vuong" aria-label="Đóng" onClick={onDong}>{Icon.dong(14)}</button>
        </div>
        {s.mo && (
          <div className="nc-vi-tri" role="status">
            <span>{moTaViTriCua(s.cua)}</span>
            <span className="nc-hang">
              <button className="nut nho" data-goi-y="Đưa cửa sổ nhắc lên mép trên giữa màn hình đang có con trỏ chuột" onClick={() => void cau().nhacChuLenh({ loai: 'veManHinhNay' })}>Đưa về màn hình này</button>
              <button className="nut nho trong" data-goi-y="Nháy cửa sổ nhắc vài lần để dễ thấy" onClick={() => void cau().nhacChuLenh({ loai: 'timCua' })}>Nháy để tìm</button>
            </span>
          </div>
        )}
        <div className="nc-giua">
          <div className="nc-trai">
            <div className="nc-hang">
              <button className="nut nho" onClick={() => void moTep()}>{Icon.tep(12)} Mở .txt / .md…</button>
              <button className="nut nho" onClick={() => void navigator.clipboard.readText().then((x) => { if (x.trim()) { datChu(x); datTieuDe(undefined); datDaSua(true); } })}>Dán</button>
              <button className="nut nho trong" disabled={!chu} onClick={() => { datChu(''); datTieuDe(undefined); datDaSua(true); }}>Xoá</button>
              <span className="gian" style={{ flex: 1 }} />
              <span className="nc-dem">{kb.cau.length} câu · {kb.tu.length} từ · ~{phutGiay(thoiGianDoc(kb, c.tocDo))} ở {c.tocDo} chữ/phút · {kb.ngonNgu === 'vi' ? 'tiếng Việt' : 'tiếng Anh'}</span>
            </div>
            <textarea
              className="o-nhap"
              placeholder={'Dán kịch bản vào đây (chữ thường hoặc Markdown). Mỗi ý một dòng, câu ngắn dễ đọc hơn.\nHoặc nhờ Trợ lý: "soạn kịch bản 1 phút giới thiệu Docker bằng tiếng Anh rồi đưa vào máy nhắc chữ".'}
              value={chu}
              spellCheck={false}
              onChange={(e) => { datChu(e.target.value); datDaSua(true); }}
            />
            {loi && <div className="nc-ghi-chu" style={{ color: 'var(--do)' }}>{loi}</div>}
            {daNap && kb.cau.length > 0 && (
              <div className="nc-ds-cau" aria-label="Các câu">
                {kb.cau.map((x, i) => (
                  <button key={i} aria-current={i === s.cauHienTai} onClick={() => void cau().nhacChuLenh({ loai: 'cau', cau: i })}>
                    <small>{i + 1}</small><span>{x.chu}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="nc-phai">
            <div className="nc-o">
              <label>Chế độ</label>
              <div className="nc-hang">
                <button className="nut nho" aria-pressed={c.cheDo === 'cuon'} onClick={() => dat({ cheDo: 'cuon' })}>Cuộn liên tục</button>
                <button className="nut nho" aria-pressed={c.cheDo === 'cau'} onClick={() => dat({ cheDo: 'cau' })}>Đọc từng câu</button>
              </div>
            </div>
            <div className="nc-o">
              <label>Tốc độ cuộn <span>{c.tocDo} chữ/phút</span></label>
              <input type="range" min={GIOI_HAN.tocDo[0]} max={GIOI_HAN.tocDo[1]} step={5} value={c.tocDo} onChange={(e) => dat({ tocDo: Number(e.target.value) })} />
            </div>
            <div className="nc-o">
              <label>Cỡ chữ <span>{c.coChu} px</span></label>
              <input type="range" min={GIOI_HAN.coChu[0]} max={GIOI_HAN.coChu[1]} step={2} value={c.coChu} onChange={(e) => dat({ coChu: Number(e.target.value) })} />
            </div>
            <div className="nc-o">
              <label>Độ rộng cửa sổ <span>{c.rong} px</span></label>
              <input type="range" min={GIOI_HAN.rong[0]} max={1400} step={20} value={c.rong} onChange={(e) => dat({ rong: Number(e.target.value) })} />
            </div>
            <div className="nc-o">
              <label>Chiều cao <span>{c.cao} px</span></label>
              <input type="range" min={GIOI_HAN.cao[0]} max={600} step={10} value={c.cao} onChange={(e) => dat({ cao: Number(e.target.value) })} />
            </div>
            <div className="nc-o">
              <label>Tương phản</label>
              <div className="nc-hang">
                <button className="nut nho" aria-pressed={c.tuongPhan === 'cao'} onClick={() => dat({ tuongPhan: 'cao' })}>Trắng trên đen</button>
                <button className="nut nho" aria-pressed={c.tuongPhan === 'vang'} onClick={() => dat({ tuongPhan: 'vang' })}>Vàng</button>
                <button className="nut nho" aria-pressed={c.tuongPhan === 'thuong'} onClick={() => dat({ tuongPhan: 'thuong' })}>Dịu</button>
              </div>
            </div>
            <div className="dong" style={{ padding: '4px 0', borderTop: 0 }}>
              <div className="mo-ta"><b>Lật gương</b><small>Cho kính teleprompter (chữ phản chiếu).</small></div>
              <button className="cong-tac" role="switch" aria-checked={c.latGuong} aria-label="Lật gương" onClick={() => dat({ latGuong: !c.latGuong })} />
            </div>
            <div className="dong" style={{ padding: '4px 0', borderTop: 0 }}>
              <div className="mo-ta"><b>Bám giọng</b><small>{ghiChuNghe}</small></div>
              <button className="cong-tac" role="switch" aria-checked={c.bamGiong} aria-label="Bám giọng" onClick={() => dat({ bamGiong: !c.bamGiong })} />
            </div>
            {c.bamGiong && (
              <div className="nc-o">
                <label>Ngôn ngữ đọc</label>
                <div className="nc-hang">
                  {([['tu-nhan', 'Theo kịch bản'], ['en', 'Tiếng Anh'], ['vi', 'Tiếng Việt']] as const).map(([k, t]) => (
                    <button key={k} className="nut nho" aria-pressed={c.ngonNgu === k} onClick={() => dat({ ngonNgu: k })}>{t}</button>
                  ))}
                </div>
              </div>
            )}
            <div className="dong" style={{ padding: '4px 0', borderTop: 0 }}>
              <div className="mo-ta"><b>Ẩn khỏi ảnh chụp / ghi màn hình</b><small>{c.anKhoiChup ? 'Bật: khán giả và ảnh chụp màn hình không thấy cửa sổ nhắc (mắt bạn vẫn thấy).' : 'Tắt: cửa sổ nhắc hiện trong ảnh chụp / ghi / chia sẻ màn hình.'}</small></div>
              <button className="cong-tac" role="switch" aria-checked={c.anKhoiChup} aria-label="Ẩn khỏi ảnh chụp màn hình" onClick={() => dat({ anKhoiChup: !c.anKhoiChup })} />
            </div>
            <div className="nc-ghi-chu">Phím trong cửa sổ nhắc: Space chạy/dừng · ↑↓ tốc độ · ←→ câu · +/− cỡ chữ · M gương · C chế độ · G bám giọng.</div>
            {s.ganDay.length > 0 && (
              <div className="nc-o">
                <label>Gần đây</label>
                <div className="nc-gan-day">
                  {s.ganDay.map((k) => (
                    <div key={k.id}>
                      <button className="nut nho trong" aria-pressed={k.id === s.kichBan?.id} title={k.dau} onClick={() => void cau().nhacChuGanDay(k.id)}>{k.tieuDe} · {k.soCau} câu</button>
                      <button className="nut nho vuong trong" aria-label="Xoá khỏi gần đây" onClick={() => void cau().nhacChuGanDay(k.id, true)}>{Icon.xoa(11)}</button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="chan-hop">
          {s.mo && <button className="nut" onClick={() => void cau().nhacChuLenh({ loai: 'satCamera' })}>Về sát camera</button>}
          {s.mo && <button className="nut" onClick={() => void cau().nhacChuDong()}>Đóng cửa sổ nhắc</button>}
          <span className="gian" style={{ flex: 1 }} />
          {!daNap && <button className="nut" disabled={!kb.cau.length} onClick={() => void nap()}>Nạp kịch bản</button>}
          {s.mo && daNap && (
            <button className="nut" aria-pressed={s.dangChay} onClick={() => void cau().nhacChuLenh({ loai: 'chayDung' })}>{s.dangChay ? Icon.dung(13) : Icon.phat(13)} {s.dangChay ? 'Dừng' : 'Chạy'}</button>
          )}
          <button className="nut chinh" disabled={!kb.cau.length} onClick={() => void moCua()}>{s.mo ? 'Đưa cửa sổ nhắc lên' : 'Mở cửa sổ nhắc'}</button>
        </div>
      </div>
    </div>
  );
}
