/**
 * K6 — bảng "Làm cho viral" (thẻ Trợ lý AI): một nút dựng 3 phiên bản TikTok / Reels / Shorts (công cụ `lam_viral`, cùng
 * đường với MCP), rồi DUYỆT 3 bản cạnh nhau: ảnh khung (khung thật của bản dựng + lớp chữ vẽ bằng đúng hàm của bản xuất),
 * điểm giữ chân ƯỚC LƯỢNG kèm từng thành phần và lý do, hook, tiêu đề. Người dùng chọn bản ⇒ Xuất hoặc Đưa vào hàng đợi đăng
 * bài (chờ duyệt — không bao giờ tự đăng), hoặc Mở mục con để sửa tay. Bản dựng gốc không đổi.
 */
import { useCallback, useEffect, useState } from 'react';
import type { DuAn } from '../../shared/duAn';
import { CONG_THUC_DIEM, MUC_DO_VIRAL, NEN_TANG_VIRAL, NHAN_DIEM, SU_KIEN_VIRAL, type BanViral, type BoViral, type MucDoViral } from '../../shared/viral';
import { choFont, trangThaiTai, veLopPhu } from './ve';
import { tienDoViral } from './congCu/viral';
import { goiCongCu } from './troLyCongCu';

/** Nhãn ngắn cho cột hẹp (tên đầy đủ + lý do ở tooltip). */
const NGAN: Record<string, string> = { hook: 'Hook', nhip: 'Nhịp', lang: 'Lặng', chu: 'Chữ', broll: 'B-roll', dai: 'Độ dài' };
const giay = (x: number): string => `${x.toFixed(1).replace('.', ',')} s`;

/** Ảnh khung một bản: khung màu thật (main) + lớp chữ / caption / hook vẽ bằng `veLopPhu` (cùng hàm bản xuất). */
async function anhBan(b: BanViral): Promise<string | null> {
  const md = await window.ctlt.docDuAn(b.mucId);
  const d: DuAn | null = md.duAn;
  if (!d) return null;
  const t = b.moc[0] ?? 1;
  const r = await window.ctlt.khungMau(b.mucId, d, t).catch(() => null);
  if (!r?.ok || !r.url) return null;
  const nen = await new Promise<HTMLImageElement | null>((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = r.url!; });
  if (!nen) return r.url;
  const W = 360;
  const H = Math.round((W * nen.naturalHeight) / Math.max(1, nen.naturalWidth));
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const c = cv.getContext('2d');
  if (!c) return r.url;
  c.drawImage(nen, 0, 0, W, H);
  await choFont(d);
  veLopPhu(c, d, trangThaiTai(d, t, [], []), W, H, new Map());
  return cv.toDataURL('image/jpeg', 0.85);
}

export function BangViral({ mucId, ban }: { mucId: string; ban: boolean }) {
  const [bo, datBo] = useState<BoViral | null>(null);
  const [anh, datAnh] = useState<Record<string, string | null>>({});
  const [mucDo, datMucDo] = useState<MucDoViral>(() => (localStorage.getItem('ctlt-viral-muc-do') as MucDoViral) || 'vua');
  const [, datNhip] = useState(0);
  const [bao, datBao] = useState<{ loi: boolean; chu: string } | null>(null);
  const [mo, datMo] = useState(false);

  const doc = useCallback(() => { void window.ctlt.viralDoc(mucId).then(datBo); datNhip((x) => x + 1); }, [mucId]);
  useEffect(() => {
    doc();
    window.addEventListener(SU_KIEN_VIRAL, doc);
    return () => window.removeEventListener(SU_KIEN_VIRAL, doc);
  }, [doc]);
  useEffect(() => {
    if (!bo) return;
    let huy = false;
    void (async () => {
      for (const b of bo.ban) { const u = await anhBan(b).catch(() => null); if (!huy) datAnh((x) => ({ ...x, [`${b.mucId}@${bo.taoLuc}`]: u })); }
    })();
    return () => { huy = true; };
  }, [bo?.taoLuc]); // eslint-disable-line react-hooks/exhaustive-deps

  const dang = tienDoViral.dang && tienDoViral.mucId === mucId;
  const khoa = ban || tienDoViral.dang;
  const chay = async (ts: Record<string, unknown>, xong: (k: Record<string, unknown>) => string) => {
    datBao(null);
    datMo(true);
    const r = await goiCongCu('lam_viral', ts);
    if (r.loi) datBao({ loi: true, chu: r.loi });
    else datBao({ loi: false, chu: typeof r.ketQua === 'string' ? r.ketQua : xong((r.ketQua ?? {}) as Record<string, unknown>) });
    doc();
  };

  return (
    <details className="nhom-tt" open={mo || dang} onToggle={(e) => datMo((e.target as HTMLDetailsElement).open)} style={{ margin: '0 0 6px' }}>
      <summary style={{ padding: '8px 12px', cursor: 'pointer', fontSize: 'var(--co-12)' }}>
        <b>Làm cho viral</b> <span className="goi-y">{dang ? tienDoViral.buoc || 'đang dựng…' : bo ? `${bo.ban.length} bản · ${new Date(bo.taoLuc).toLocaleString('vi-VN')}` : 'TikTok · Reels · Shorts một chạm'}</span>
      </summary>
      <div style={{ padding: '0 12px 10px', display: 'flex', flexDirection: 'column', gap: 8, maxHeight: '62vh', overflowY: 'auto' }}>
        <div className="goi-y">Dựng 3 phiên bản thành 3 mục con trong thư viện — bản dựng đang mở không đổi. Mỗi bản: hook 3 giây, cắt nhanh, B-roll theo lời, caption, nhạc + SFX, vùng an toàn, độ dài hợp nền tảng.</div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          <div className="phan-doan" role="group" aria-label="Mức cắt">
            {(Object.keys(MUC_DO_VIRAL) as MucDoViral[]).map((k) => (
              <button key={k} aria-pressed={mucDo === k} disabled={khoa} title={`Cắt lặng từ ${MUC_DO_VIRAL[k].langToiThieu} s${MUC_DO_VIRAL[k].tuDem ? ' + từ đệm' : ''}`}
                onClick={() => { datMucDo(k); localStorage.setItem('ctlt-viral-muc-do', k); }}>{MUC_DO_VIRAL[k].ten}</button>
            ))}
          </div>
          <button className="nut xuat nho" disabled={khoa} onClick={() => void chay({ mucDo }, (k) => `Đã dựng ${String(k.daDung ?? 0)} bản trong ${String(k.giayDung ?? '?')} s.${Array.isArray(k.loi) ? ` ${k.loi.join('; ')}` : ''}${typeof k.canhBao === 'string' ? ` ${k.canhBao}` : ''}`)}>
            {dang ? 'Đang dựng…' : bo ? 'Làm lại 3 bản' : 'Làm cho viral'}
          </button>
          {bo && <button className="nut trong nho" disabled={khoa} onClick={() => void chay({ hanhDong: 'xoa' }, () => 'Đã bỏ bộ viral.')}>Bỏ bộ này</button>}
        </div>
        {bao && <div className="goi-y chon-duoc" style={{ whiteSpace: 'pre-wrap', color: bao.loi ? 'var(--do)' : undefined }}>{bao.chu}</div>}

        {bo && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${bo.ban.length}, minmax(0, 1fr))`, gap: 8 }}>
              {bo.ban.map((b) => {
                const cfg = NEN_TANG_VIRAL[b.ma];
                const u = anh[`${b.mucId}@${bo.taoLuc}`];
                return (
                  <div key={b.ma} style={{ border: '1px solid var(--vien-nhat)', borderRadius: 6, padding: 6, display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0, fontSize: 'var(--co-11)' }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, whiteSpace: 'nowrap', overflow: 'hidden' }}><b>{cfg.ten}</b><span className="goi-y">{giay(b.tong)}</span></div>
                    <div style={{ aspectRatio: '9 / 16', background: 'var(--nen-sau)', borderRadius: 4, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {u ? <img src={u} alt={`Khung đầu bản ${cfg.ten}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span className="goi-y">{u === null ? 'Không có ảnh' : 'Đang vẽ…'}</span>}
                    </div>
                    <div title={NHAN_DIEM}><span style={{ fontSize: 'var(--co-12)', fontWeight: 600 }}>{b.diem.tong}/100</span> <span className="goi-y">điểm ước lượng (heuristic)</span></div>
                    <div>
                      {b.diem.thanhPhan.map((x) => (
                        <div key={x.ma} className="chon-duoc" title={`${x.ten} — ${x.ly}`} style={{ lineHeight: 1.4, marginBottom: 2 }}>
                          <div style={{ display: 'flex', gap: 4 }}>
                            <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{NGAN[x.ma] ?? x.ten}</span>
                            <span style={{ whiteSpace: 'nowrap' }}>{x.diem}/{x.toiDa}</span>
                          </div>
                          <div className="goi-y" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{x.giaTri}</div>
                        </div>
                      ))}
                    </div>
                    {b.hook && <div className="chon-duoc"><span className="goi-y">Hook{b.hook.nguon === 'ai' ? ' (AI chọn)' : ''}:</span> <b>{b.hook.chu}</b><div className="goi-y">“{b.hook.cau.slice(0, 90)}”</div></div>}
                    <div className="chon-duoc"><span className="goi-y">Tiêu đề:</span> {b.tieuDe || '—'}</div>
                    <div className="goi-y">{b.tep ? `Đã xuất: ${b.tep}` : 'Chưa xuất'}{b.soat ? ` · soát: ${b.soat.soLoi} lỗi, ${b.soat.soCanhBao} cảnh báo` : ''}</div>
                    <details>
                      <summary className="goi-y" style={{ cursor: 'pointer' }}>Đã làm gì</summary>
                      {b.buoc.map((s, i) => <div key={i} className="goi-y chon-duoc" style={{ lineHeight: 1.45 }}>{s}</div>)}
                      {b.soat?.loi.map((s, i) => <div key={`s${i}`} className="goi-y chon-duoc">{s}</div>)}
                    </details>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 'auto' }}>
                      <button className="nut nho" disabled={khoa} title="Xuất vào thư mục mục con rồi soát tệp" onClick={() => void chay({ hanhDong: 'xuat', ma: [b.ma] }, () => `Đã xuất + soát bản ${cfg.ten}.`)}>Xuất</button>
                      <button className="nut nho" disabled={khoa} title="Đưa vào Lịch đăng ở trạng thái chờ duyệt — bạn tự bấm Duyệt ở đó"
                        onClick={() => void chay({ hanhDong: 'hang_dang', ma: [b.ma] }, (k) => (Array.isArray(k.ban) ? k.ban.join(' ') : 'Đã đưa vào hàng đợi (chờ duyệt).'))}>Đưa vào hàng đăng</button>
                      <button className="nut trong nho" disabled={khoa} title="Mở mục con để xem / sửa tay" onClick={() => { location.hash = `#/dung/${encodeURIComponent(b.mucId)}`; }}>Mở</button>
                    </div>
                  </div>
                );
              })}
            </div>
            <details>
              <summary className="goi-y" style={{ cursor: 'pointer' }}>Điểm tính thế nào</summary>
              <div className="goi-y chon-duoc" style={{ lineHeight: 1.5 }}>{NHAN_DIEM}. {CONG_THUC_DIEM}</div>
            </details>
          </>
        )}
      </div>
    </details>
  );
}
