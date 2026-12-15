/**
 * Bảng "Bản đề xuất" trong thẻ Trợ lý AI (đợt G1 + G6): hiện bản đề xuất AI vừa lưu — kịch bản theo cảnh, danh sách
 * đoạn (nguồn, a–b, lý do), nhạc / chữ / phụ đề, và các phương án hook 3 giây đầu — để người dùng DUYỆT hoặc SỬA
 * rồi bấm "Dựng theo đề xuất". Mọi nút gọi đúng công cụ của Trợ lý (cùng đường với MCP) ⇒ dựng xong là một bước ⌘Z.
 */
import { useCallback, useEffect, useState } from 'react';
import { chuanHoaDeXuat, daiDeXuat, SU_KIEN_DE_XUAT, TEN_VAI, type DeXuatDung as DeXuat, type DoanDeXuat } from '../../shared/deXuat';
import { PRESET_XUAT } from '../../shared/presetXuat';
import { goiCongCu } from './troLyCongCu';

const giay = (x: number): string => `${x.toFixed(1).replace('.', ',')} s`;
const TEN_CACH = { chen: 'chèn cảnh mở vào đầu', phu: 'phủ hình lên đầu bài', ghiDe: 'thay 3 giây đầu', chu: 'chỉ chữ lớn' } as const;

export function DeXuatDung({ mucId, ban }: { mucId: string; ban: boolean }) {
  const [d, datD] = useState<DeXuat | null>(null);
  const [ten, datTen] = useState<Record<string, string>>({});
  const [dang, datDang] = useState<string | null>(null);
  const [bao, datBao] = useState<{ loi: boolean; chu: string } | null>(null);
  // Bản mới (chưa dựng) thì mở sẵn để duyệt; đã dựng thì gập lại nhường chỗ cho khung chat.
  const [mo, datMo] = useState(true);
  useEffect(() => { if (d) datMo(!d.daDung || !d.doan.length); }, [d?.taoLuc, d?.daDung]); // eslint-disable-line react-hooks/exhaustive-deps

  const doc = useCallback(() => { void window.ctlt.deXuatDoc(mucId).then(datD); }, [mucId]);
  useEffect(() => {
    doc();
    window.addEventListener(SU_KIEN_DE_XUAT, doc);
    return () => window.removeEventListener(SU_KIEN_DE_XUAT, doc);
  }, [doc]);
  useEffect(() => { void window.ctlt.thuVien().then((ds) => datTen(Object.fromEntries(ds.map((m) => [m.id === mucId ? '' : m.id, m.tieuDe])))); }, [mucId, d?.taoLuc]);

  if (!d) return null;
  const khoa = ban || dang !== null;
  const tenNguon = (n: string) => ten[n] ?? (n ? n.replace(/^\d{4}-\d{2}-\d{2} /, '') : 'Video chính');

  /** Người dùng sửa ⇒ chuẩn hoá lại rồi ghi (đề xuất đã sửa thì coi như chưa dựng). */
  const ghi = (moi: DeXuat) => {
    const x = chuanHoaDeXuat({ ...moi, daDung: undefined });
    if (!x) return;
    datD(x);
    void window.ctlt.deXuatGhi(mucId, x);
  };
  const suaDoan = (i: number, p: Partial<DoanDeXuat>) => ghi({ ...d, doan: d.doan.map((x, j) => (j === i ? { ...x, ...p } : x)) });
  const doiCho = (i: number, j: number) => {
    if (j < 0 || j >= d.doan.length) return;
    const doan = [...d.doan];
    [doan[i], doan[j]] = [doan[j], doan[i]];
    // B-roll bám theo đoạn của nó.
    ghi({ ...d, doan, bRoll: d.bRoll.map((b) => (b.tai === i ? { ...b, tai: j } : b.tai === j ? { ...b, tai: i } : b)) });
  };
  const boDoan = (i: number) => ghi({ ...d, doan: d.doan.filter((_, j) => j !== i), bRoll: d.bRoll.filter((b) => b.tai !== i).map((b) => (b.tai > i ? { ...b, tai: b.tai - 1 } : b)) });

  const chay = async (nhan: string, congCu: string, ts: Record<string, unknown>) => {
    datDang(nhan);
    datBao(null);
    const r = await goiCongCu(congCu, ts);
    datDang(null);
    const k = r.ketQua as { bao?: string[]; ghiChu?: string; tongGiay?: number; dangXuat?: string[] } | string | undefined;
    if (r.loi) datBao({ loi: true, chu: r.loi });
    else if (typeof k === 'string') datBao({ loi: false, chu: k });
    else if (k?.dangXuat) datBao({ loi: false, chu: `Đang xuất: ${k.dangXuat.join(' · ')}` });
    else datBao({ loi: false, chu: `Đã dựng ${typeof k?.tongGiay === 'number' ? giay(k.tongGiay) : ''} — ⌘Z một lần để gỡ cả lượt.${k?.bao?.length ? `\n${k.bao.join('\n')}` : ''}` });
    doc();
  };
  const xoa = () => { void window.ctlt.deXuatGhi(mucId, null).then(() => { datD(null); datBao(null); }); };

  const tong = daiDeXuat(d);
  const tomTat = [
    d.nhac ? `Nhạc: ${d.nhac.tim ?? 'từ kho'}` : 'Không nhạc',
    d.phuDe ? `Phụ đề động: ${d.phuDe}` : 'Không phụ đề',
    d.chuyen ? `Chuyển cảnh: ${d.chuyen.kieu}` : 'Cắt thẳng',
    d.mau ? 'Có chỉnh màu' : null,
    d.bRoll.length ? `${d.bRoll.length} B-roll` : null,
  ].filter(Boolean).join(' · ');

  return (
    <details className="nhom-tt de-xuat-dung" open={mo} onToggle={(e) => datMo((e.target as HTMLDetailsElement).open)} style={{ margin: '0 0 6px' }}>
      <summary style={{ padding: '8px 12px', cursor: 'pointer', fontSize: 'var(--co-12)' }}>
        <b>Bản đề xuất</b> <span className="goi-y">{d.doan.length ? `${d.doan.length} đoạn · ${giay(tong)} · ${d.khung}` : `${d.hook.length} phương án hook`}{d.daDung ? ' · đã dựng' : ''}</span>
      </summary>
      <div style={{ padding: '0 12px 10px', display: 'flex', flexDirection: 'column', gap: 8, maxHeight: '46vh', overflowY: 'auto' }}>
        <div className="chon-duoc" style={{ fontSize: 'var(--co-12)', fontWeight: 600 }}>{d.tieuDe}</div>
        {d.brief && <div className="goi-y chon-duoc">{d.brief}</div>}

        {d.kichBan.length > 0 && (
          <div>
            <div className="goi-y" style={{ marginBottom: 2 }}>Kịch bản theo cảnh</div>
            {d.kichBan.map((c, i) => (
              <div key={i} className="chon-duoc" style={{ fontSize: 'var(--co-11)', lineHeight: 1.5, padding: '2px 0' }}>
                <b>{TEN_VAI[c.vai]}:</b> {c.loi}{c.chu ? <span className="goi-y"> — chữ: “{c.chu}”</span> : null}
              </div>
            ))}
          </div>
        )}

        {d.doan.length > 0 && (
          <div>
            <div className="goi-y" style={{ marginBottom: 2 }}>Đoạn dùng (giây nguồn) — sửa mốc, đổi thứ tự hoặc bỏ đoạn trước khi dựng</div>
            {d.doan.map((x, i) => (
              <div key={`${i}-${x.nguon}-${x.a}`} style={{ padding: '5px 0', borderTop: '1px solid var(--vien-nhat)', fontSize: 'var(--co-11)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
                  <b>{i + 1}.</b>
                  <span title={x.nguon || 'Video chính'} style={{ flex: '1 1 80px', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{x.vai ? `${TEN_VAI[x.vai]} · ` : ''}{tenNguon(x.nguon)}</span>
                  <input className="o-nhap" type="number" step={0.1} min={0} value={x.a} disabled={khoa} aria-label={`Đoạn ${i + 1}: giây bắt đầu`} style={{ width: 58 }}
                    onKeyDown={(e) => e.stopPropagation()} onChange={(e) => { const v = Number(e.target.value); if (Number.isFinite(v) && v >= 0 && v < x.b - 0.1) suaDoan(i, { a: v }); }} />
                  <span className="goi-y">→</span>
                  <input className="o-nhap" type="number" step={0.1} min={0} value={x.b} disabled={khoa} aria-label={`Đoạn ${i + 1}: giây kết thúc`} style={{ width: 58 }}
                    onKeyDown={(e) => e.stopPropagation()} onChange={(e) => { const v = Number(e.target.value); if (Number.isFinite(v) && v > x.a + 0.1) suaDoan(i, { b: v }); }} />
                  <button className="nut trong nho" disabled={khoa || i === 0} title="Đưa đoạn lên trước" onClick={() => doiCho(i, i - 1)}>Lên</button>
                  <button className="nut trong nho" disabled={khoa || i === d.doan.length - 1} title="Đưa đoạn ra sau" onClick={() => doiCho(i, i + 1)}>Xuống</button>
                  <button className="nut trong nho" disabled={khoa || d.doan.length <= 1} title="Bỏ đoạn này khỏi bản đề xuất" onClick={() => boDoan(i)}>Bỏ</button>
                </div>
                {x.lyDo && <div className="goi-y chon-duoc">{x.lyDo}</div>}
                {x.chu && <div className="goi-y chon-duoc">Chữ: “{x.chu}”</div>}
              </div>
            ))}
            <div className="goi-y" style={{ paddingTop: 4, borderTop: '1px solid var(--vien-nhat)' }}>{tomTat}{d.catTuDem ? ' · cắt từ đệm' : ''}{d.catLang ? ' · cắt khoảng lặng' : ''}</div>
          </div>
        )}

        {d.doan.length > 0 && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button className="nut xuat nho" disabled={khoa} onClick={() => void chay('dung', 'dung_theo_de_xuat', {})}>{dang === 'dung' ? 'Đang dựng…' : 'Dựng theo đề xuất'}</button>
            <button className="nut nho" disabled={khoa} title={`Dựng rồi xuất ${(d.xuat.length ? d.xuat : (['youtube', 'tiktok', 'vuong'] as const)).map((p) => PRESET_XUAT[p].ten).join(' + ')}`}
              onClick={() => void chay('dung-xuat', 'dung_theo_de_xuat', { xuat: true })}>{dang === 'dung-xuat' ? 'Đang dựng…' : 'Dựng + xuất 3 tỉ lệ'}</button>
            <span style={{ flex: 1 }} />
            <button className="nut trong nho" disabled={khoa} onClick={xoa}>Xoá đề xuất</button>
          </div>
        )}

        {d.hook.length > 0 && (
          <div>
            <div className="goi-y" style={{ marginBottom: 2 }}>Hook 3 giây đầu — xuất mỗi phương án một tệp để so, hoặc áp một phương án lên timeline</div>
            {d.hook.map((h) => (
              <div key={h.ma} style={{ display: 'flex', alignItems: 'flex-start', gap: 6, padding: '4px 0', borderTop: '1px solid var(--vien-nhat)', fontSize: 'var(--co-11)' }}>
                <b>{h.ma}</b>
                <div style={{ flex: 1, minWidth: 0 }} className="chon-duoc">
                  <div><b>{h.chu || '(không chữ)'}</b></div>
                  {h.cau && <div className="goi-y">{h.cau}</div>}
                  <div className="goi-y">{h.canh ? `Cảnh mở: ${tenNguon(h.canh.nguon)} ${giay(h.canh.a)} → ${giay(h.canh.b)} · ${TEN_CACH[h.cach ?? 'chen']}` : TEN_CACH.chu}</div>
                </div>
                <button className="nut nho" disabled={khoa} title={`Áp hook ${h.ma} lên timeline (một bước ⌘Z)`} onClick={() => void chay(`ap-${h.ma}`, 'hook_ab', { hanhDong: 'ap', ma: h.ma })}>Áp</button>
              </div>
            ))}
            <div style={{ display: 'flex', gap: 6, paddingTop: 4 }}>
              <button className="nut nho" disabled={khoa} title="Mỗi phương án một tệp “… [Hook A].mp4” cạnh video gốc — timeline không đổi" onClick={() => void chay('hook-xuat', 'hook_ab', { hanhDong: 'xuat' })}>
                {dang === 'hook-xuat' ? 'Đang chuẩn bị…' : `Xuất ${d.hook.length} bản hook để so`}
              </button>
              {!d.doan.length && <><span style={{ flex: 1 }} /><button className="nut trong nho" disabled={khoa} onClick={xoa}>Xoá</button></>}
            </div>
          </div>
        )}

        {bao && <div className={bao.loi ? 'tin loi chon-duoc' : 'goi-y chon-duoc'} style={{ whiteSpace: 'pre-wrap' }}>{bao.chu}</div>}
      </div>
    </details>
  );
}
