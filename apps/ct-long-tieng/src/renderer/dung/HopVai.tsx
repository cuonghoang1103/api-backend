/**
 * Hộp VAI (roles, J2 — `shared/vai.ts`): bật/tắt từng vai (ẩn/câm ở xem trước + bản xuất), thu gọn trên timeline, thêm vai
 * riêng, vai mặc định theo loại mục, gán vai cho mục đang chọn, và XUẤT STEMS (mỗi vai có tiếng một WAV — main/xuatVai.ts).
 * Gắn vào thanh trên của trình dựng bằng một dòng (`NutVai`).
 */
import { useMemo, useState } from 'react';
import type { DuAn } from '../../shared/duAn';
import type { KetQuaLenh, Lenh } from '../../shared/lenh';
import { thanhVien } from '../../shared/khoi';
import { dsVai, LOAI_MUC_VAI, MAU_VAI, mauCuaVai, TEN_LOAI_MUC, VAI_MAC_DINH, VAI_SAN, vaiAmPhu, vaiClip, vaiCoTieng, vaiLop, vaiVideoPhu } from '../../shared/vai';
import { Icon } from '../Hinh';

interface Props {
  mucId: string;
  duAn: DuAn;
  chon: string | null;
  thucHien: (lenh: Lenh, khoaGop?: string | null) => KetQuaLenh;
  baoToast: (m: string) => void;
  dungPhat: () => void;
}

export function NutVai(p: Props) {
  const [mo, datMo] = useState(false);
  const tat = p.duAn.vai?.tat.length ?? 0;
  return (
    <>
      <button className="nut nho" aria-pressed={tat > 0} onClick={() => { p.dungPhat(); datMo(true); }}
        data-goi-y="Vai (roles): Thoại, Nhạc, Hiệu ứng, Chữ, Video, B-roll… — tắt một vai để ẩn/câm cả nhóm, thu gọn trên timeline, xuất stems mỗi vai một tệp WAV">
        {Icon.the(13)} Vai{tat ? ` · ${tat} tắt` : ''}
      </button>
      {mo && <HopVai {...p} dong={() => datMo(false)} />}
    </>
  );
}

function HopVai({ mucId, duAn, chon, thucHien, baoToast, dong }: Props & { dong: () => void }) {
  const ds = dsVai(duAn);
  const tat = new Set(duAn.vai?.tat ?? []);
  const thuGon = new Set(duAn.vai?.thuGon ?? []);
  const coTieng = vaiCoTieng(duAn);
  const dem = useMemo(() => {
    const m = new Map<string, number>();
    const c = (v: string) => m.set(v, (m.get(v) ?? 0) + 1);
    duAn.chuoi.forEach((x) => c(vaiClip(duAn, x)));
    duAn.lop.forEach((x) => c(vaiLop(duAn, x)));
    duAn.videoPhu.forEach((x) => c(vaiVideoPhu(duAn, x)));
    duAn.amPhu.forEach((x) => c(vaiAmPhu(duAn, x)));
    return m;
  }, [duAn]);
  const [tenMoi, datTenMoi] = useState('');
  const [chonStem, datChonStem] = useState<string[] | null>(null);
  const stem = (chonStem ?? coTieng).filter((v) => coTieng.includes(v));
  const [dangXuat, datDangXuat] = useState(false);
  const [ketQua, datKetQua] = useState<{ thuMuc: string; tep: Array<{ ten: string; tep: string }> } | null>(null);
  const [loi, datLoi] = useState<string | null>(null);

  const laKhoi = !!chon && !!duAn.khoi?.some((k) => k.id === chon);
  const vaiChon = (() => {
    if (!chon) return null;
    if (laKhoi) {
      const tv = thanhVien(duAn, chon);
      return { ten: `khối "${duAn.khoi!.find((k) => k.id === chon)!.ten}" (${Object.values(tv).flat().length} mục)`, vai: '' };
    }
    const c = duAn.chuoi.find((x) => x.id === chon); if (c) return { ten: 'clip đang chọn (vai tiếng)', vai: vaiClip(duAn, c) };
    const l = duAn.lop.find((x) => x.id === chon); if (l) return { ten: 'lớp đang chọn', vai: vaiLop(duAn, l) };
    const v = duAn.videoPhu.find((x) => x.id === chon); if (v) return { ten: 'video phủ đang chọn', vai: vaiVideoPhu(duAn, v) };
    const m = duAn.amPhu.find((x) => x.id === chon); if (m) return { ten: 'âm thanh đang chọn', vai: vaiAmPhu(duAn, m) };
    return null;
  })();

  const xuatStems = async () => {
    datDangXuat(true);
    datLoi(null);
    datKetQua(null);
    try {
      const r = await window.ctlt.xuatStems(mucId, duAn, stem);
      if (!r.ok || !r.thuMuc || !r.tep) { datLoi(r.loi ?? 'Không xuất được stems.'); return; }
      datKetQua({ thuMuc: r.thuMuc, tep: r.tep.map((x) => ({ ten: x.ten, tep: x.tep.split(/[\\/]/).pop() ?? x.tep })) });
      baoToast(`Đã xuất ${r.tep.length} stem.`);
    } finally { datDangXuat(false); }
  };

  return (
    <div className="nen-hop" onPointerDown={(e) => { if (e.target === e.currentTarget && !dangXuat) dong(); }}>
      <div className="hop" role="dialog" aria-modal="true" aria-label="Vai" style={{ width: 560, maxWidth: '94vw' }}>
        <div className="bang-dau">
          <h2>Vai — nhóm theo vai trò</h2>
          <span className="gian" />
          <button className="nut trong nho vuong" aria-label="Đóng" onClick={dong}>{Icon.dong(14)}</button>
        </div>
        <div className="thuoc-tinh">
          <span className="goi-y rong">Tắt một vai ⇒ mọi mục của vai đó ẩn (hình) hoặc câm (tiếng) ở cả xem trước lẫn bản xuất. Clip rãnh chính mang vai TIẾNG (mặc định Thoại): tắt chỉ câm, hình vẫn hiện.</span>
          {ds.map((v) => (
            <div key={v.id} className="hang rong" style={{ gap: 8 }}>
              <i style={{ width: 10, height: 10, borderRadius: 2, background: mauCuaVai(v), flex: 'none' }} />
              <span style={{ minWidth: 90 }}>{v.ten}</span>
              <span className="goi-y so" style={{ minWidth: 48 }}>{dem.get(v.id) ?? 0} mục</span>
              <label className="hang"><input type="checkbox" checked={!tat.has(v.id)} onChange={(e) => thucHien({ loai: 'batTatVai', vai: v.id, bat: e.target.checked })} />Bật</label>
              <label className="hang"><input type="checkbox" checked={thuGon.has(v.id)} onChange={(e) => thucHien({ loai: 'batTatVai', vai: v.id, thuGon: e.target.checked })} />Thu gọn</label>
              <span className="gian" />
              {!VAI_SAN.some((s) => s.id === v.id) && (
                <button className="nut trong nho vuong" aria-label={`Xoá vai ${v.ten}`} data-goi-y="Xoá vai riêng (mục đang mang vai này về vai mặc định)" onClick={() => thucHien({ loai: 'datVai', xoa: v.id })}>{Icon.xoa(12)}</button>
              )}
            </div>
          ))}
          <div className="hang rong">
            <input className="o-nhap" placeholder="Tên vai mới (vd: Phỏng vấn)" value={tenMoi} maxLength={40} onChange={(e) => datTenMoi(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && tenMoi.trim()) { const r = thucHien({ loai: 'datVai', them: { ten: tenMoi.trim() } }); if (!r.loi) datTenMoi(''); } }} />
            <button className="nut trong nho" disabled={!tenMoi.trim()} onClick={() => { const r = thucHien({ loai: 'datVai', them: { ten: tenMoi.trim(), mau: (duAn.vai?.rieng.length ?? 0) % MAU_VAI.length } }); if (!r.loi) datTenMoi(''); }}>{Icon.them(12)} Thêm vai</button>
          </div>
        </div>
        {vaiChon && (
          <div className="thuoc-tinh">
            <div className="hang rong">
              <span>Gán vai cho {vaiChon.ten}</span>
              <span className="gian" />
              <select value={vaiChon.vai} onChange={(e) => thucHien({ loai: 'ganVai', ids: [chon!], vai: e.target.value || null })}>
                {laKhoi && <option value="">— chọn vai —</option>}
                {ds.map((v) => <option key={v.id} value={v.id}>{v.ten}</option>)}
              </select>
              {!laKhoi && <button className="nut trong nho" data-goi-y="Về vai mặc định theo loại" onClick={() => thucHien({ loai: 'ganVai', ids: [chon!], vai: null })}>Mặc định</button>}
            </div>
          </div>
        )}
        <div className="thuoc-tinh">
          <span className="goi-y rong">Vai mặc định theo loại mục</span>
          <div className="hang rong" style={{ flexWrap: 'wrap', gap: '6px 14px' }}>
            {LOAI_MUC_VAI.map((loai) => (
              <label key={loai} className="hang">
                {TEN_LOAI_MUC[loai]}
                <select value={duAn.vai?.macDinh[loai] ?? VAI_MAC_DINH[loai]} onChange={(e) => thucHien({ loai: 'datVai', macDinh: { [loai]: e.target.value === VAI_MAC_DINH[loai] ? null : e.target.value } })}>
                  {ds.map((v) => <option key={v.id} value={v.id}>{v.ten}</option>)}
                </select>
              </label>
            ))}
          </div>
        </div>
        <div className="thuoc-tinh">
          <span className="goi-y rong">Xuất stems: mỗi vai có tiếng một tệp WAV 48 kHz (tiếng thô — không chuẩn hoá độ to, không hạ nhạc khi nói), thời lượng bằng bản dựng.</span>
          <div className="hang rong" style={{ flexWrap: 'wrap', gap: '4px 12px' }}>
            {coTieng.length === 0 && <span className="goi-y rong">Không vai nào đang có tiếng.</span>}
            {coTieng.map((v) => (
              <label key={v} className="hang"><input type="checkbox" checked={stem.includes(v)} onChange={(e) => datChonStem(e.target.checked ? [...stem, v] : stem.filter((x) => x !== v))} />{ds.find((x) => x.id === v)?.ten ?? v}</label>
            ))}
          </div>
          {loi && <div className="loi-thanh rong">{loi}</div>}
          {ketQua && (
            <div className="goi-y rong">
              {ketQua.tep.map((x) => <div key={x.tep}>{x.ten}: {x.tep}</div>)}
            </div>
          )}
        </div>
        <div className="chan-hop">
          {ketQua && <button className="nut trong nho" onClick={() => void window.ctlt.moThuMucMuc(mucId)}>{Icon.thuMuc(12)} Mở thư mục</button>}
          <span className="gian" />
          <button className="nut xuat" disabled={!stem.length || dangXuat} onClick={() => void xuatStems()}>{dangXuat ? 'Đang xuất…' : `Xuất stems (${stem.length})`}</button>
        </div>
      </div>
    </div>
  );
}
