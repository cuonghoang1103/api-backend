/**
 * G3 "Soát trước khi giao" + G5 "Gói đăng bài" — hai hộp, mở bằng sự kiện (`moSoat` / `moGoiDangBai`) từ nút ở hộp
 * Xuất và thẻ Khung. Cùng đường với Trợ lý (soat_ban_xuat / sua_loi_soat / goi_dang_bai) nên bảng và AI cho cùng kết
 * quả, cùng một bước ⌘Z. Gói đăng bài KHÔNG đăng đi đâu — chỉ ghi tệp vào `<mục>/goi-dang-bai/`.
 */
import { useEffect, useRef, useState } from 'react';
import { dinhGio, TEN_LOAI_SOAT, type LoiSoat } from '../../shared/soatBanXuat';
import { noiDungNhanh, type UngVienChuong } from '../../shared/goiDangBai';
import { goiCongCu } from './troLyCongCu';
import { goiGanNhat, ketQuaSoat, SU_KIEN_GOI, SU_KIEN_SOAT } from './congCu/soat';
import { Icon } from '../Hinh';

const SK_MO_SOAT = 'ctlt-mo-soat';
const SK_MO_GOI = 'ctlt-mo-goi-dang-bai';
/** Mở hộp soát (tep = tên bản xuất; bỏ trống = bản mới nhất) và chạy soát ngay. */
export const moSoat = (tep?: string): void => { window.dispatchEvent(new CustomEvent(SK_MO_SOAT, { detail: { tep: tep ?? null } })); };
export const moGoiDangBai = (): void => { window.dispatchEvent(new CustomEvent(SK_MO_GOI)); };

/** Nút ở thẻ Khung (bảng công cụ). */
export function NutSoatGoi() {
  return (
    <>
      <h3>Trước khi giao</h3>
      <div className="khoi">
        <span className="goi-y">Soát bản xuất mới nhất: độ lớn −14 LUFS, đỉnh, phụ đề lệch, chữ lọt vùng giao diện TikTok/Reels, khung đen, chính tả, im lặng, nhạc che lời. Gói đăng bài: thumbnail + tiêu đề + mô tả + hashtag + chương — không tự đăng.</span>
        <div className="hang" style={{ gap: 6, flexWrap: 'wrap' }}>
          <button className="nut trong nho" onClick={() => moSoat()}>Soát trước khi giao</button>
          <button className="nut trong nho" onClick={moGoiDangBai}>Gói đăng bài</button>
        </div>
      </div>
    </>
  );
}

/** Hai hộp (gắn một dòng trong TrinhDung). */
export function HopSoatGoi({ mucId, tua, baoToast }: { mucId: string; tua: (T: number) => void; baoToast: (m: string) => void }) {
  const [soat, datSoat] = useState<{ tep: string | null } | null>(null);
  const [goi, datGoi] = useState(false);
  useEffect(() => {
    const a = (e: Event) => datSoat({ tep: (e as CustomEvent<{ tep: string | null }>).detail?.tep ?? null });
    const b = () => datGoi(true);
    window.addEventListener(SK_MO_SOAT, a);
    window.addEventListener(SK_MO_GOI, b);
    return () => { window.removeEventListener(SK_MO_SOAT, a); window.removeEventListener(SK_MO_GOI, b); };
  }, []);
  return (
    <>
      {soat && <HopSoat key={`${soat.tep}`} mucId={mucId} tepDau={soat.tep} tua={tua} baoToast={baoToast} dong={() => datSoat(null)} />}
      {goi && <HopGoi mucId={mucId} baoToast={baoToast} dong={() => datGoi(false)} />}
    </>
  );
}

function useKetQuaSoat(mucId: string) {
  const [, datLan] = useState(0);
  useEffect(() => { const f = () => datLan((x) => x + 1); window.addEventListener(SU_KIEN_SOAT, f); return () => window.removeEventListener(SU_KIEN_SOAT, f); }, []);
  return ketQuaSoat && ketQuaSoat.mucId === mucId ? ketQuaSoat : null;
}

function HopSoat({ mucId, tepDau, tua, baoToast, dong }: { mucId: string; tepDau: string | null; tua: (T: number) => void; baoToast: (m: string) => void; dong: () => void }) {
  const kq = useKetQuaSoat(mucId);
  const [dang, datDang] = useState<string | null>(null);
  const [loi, datLoi] = useState<string | null>(null);
  const [daSua, datDaSua] = useState(false);
  const chay = async (tep: string | null) => {
    datDang('Đang đo bản xuất (độ lớn, đỉnh, khung đen, im lặng)…');
    datLoi(null);
    const r = await goiCongCu('soat_ban_xuat', tep ? { tep } : {}).catch((e: unknown) => ({ loi: String(e) }));
    datDang(null);
    if (r.loi) datLoi(r.loi);
  };
  const daChay = useRef(false);
  useEffect(() => { if (!daChay.current) { daChay.current = true; void chay(tepDau); } }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const suaHet = async () => {
    datDang('Đang sửa…');
    const r = await goiCongCu('sua_loi_soat', {}).catch((e: unknown) => ({ loi: String(e), ketQua: undefined }));
    datDang(null);
    if (r.loi) { datLoi(r.loi); return; }
    datDaSua(true);
    // Câu trước " — " = số lỗi ĐÃ sửa thật; có lỗi không sửa được thì nêu luôn lý do trên thanh lỗi.
    const cau = String(r.ketQua).split(' — ')[0];
    baoToast(cau);
    if (cau.includes('không sửa được')) datLoi(cau);
  };
  // Cùng đường mo_xuat của Trợ lý; bản đã soát xuất theo preset (TikTok, YouTube…) ⇒ xuất lại ĐÚNG preset đó.
  const xuatLai = () => {
    const x = ketQuaSoat?.xuat ?? null;
    dong();
    void goiCongCu('mo_xuat', x?.preset ? { preset: [x.preset] } : {}).then((r) => { if (r.loi) baoToast(r.loi); });
  };
  const ds = kq?.loi ?? [];
  const soLoi = ds.filter((x) => x.muc === 'loi').length;
  const suaDuoc = ds.filter((x) => x.sua.length).length;
  return (
    <div className="nen-hop" style={{ zIndex: 71 }} onMouseDown={(e) => { if (e.target === e.currentTarget && !dang) dong(); }}>
      <div className="hop" style={{ width: 'min(640px, calc(100vw - 40px))' }} role="dialog" aria-label="Soát trước khi giao">
        <div className="bang-dau">
          <h2>Soát trước khi giao</h2>
          <span className="gian" />
          <button className="nut trong nho vuong" aria-label="Đóng" disabled={!!dang} onClick={dong}>{Icon.dong(14)}</button>
        </div>
        <div className="ds-tu-dung">
          {kq && (
            <div className="hang" style={{ flexWrap: 'wrap' }}>
              <span className="ten chon-duoc">{kq.tep ?? 'Chỉ dự án'}</span>
              <span className="gian" />
              {kq.do && <span className="goi-y">{kq.do.I !== null ? `${kq.do.I.toFixed(1)} LUFS` : 'không tiếng'} · đỉnh {kq.do.tp !== null ? `${kq.do.tp.toFixed(1)} dBTP` : '—'} · {kq.khung.rong}×{kq.khung.cao}</span>}
              <span className={`chip ${soLoi ? 'loi' : ds.length ? 'chay' : 'xong'}`}>{soLoi ? `${soLoi} lỗi` : ds.length ? `${ds.length} cảnh báo` : 'Sạch'}</span>
            </div>
          )}
          {kq && !kq.coMocTu && <span className="goi-y">Chưa có mốc từng từ (tạo phụ đề Whisper) — chưa soát được lệch phụ đề và nhạc che lời.</span>}
          {dang && <span className="goi-y">{dang}</span>}
          {loi && <div className="loi-thanh">{loi}</div>}
          {kq && !dang && !ds.length && <span className="goi-y">Không còn lỗi nào — sẵn sàng giao.</span>}
          {ds.map((l) => <DongLoi key={l.ma} l={l} tua={tua} />)}
          {daSua && !dang && <span className="goi-y">Đã sửa trên dự án (một bước ⌘Z). Bản xuất cũ chưa đổi — xuất lại rồi soát lại để xác nhận.</span>}
        </div>
        <div className="chan-hop">
          <button className="nut trong" disabled={!!dang} onClick={() => void chay(null)}>Soát lại</button>
          {suaDuoc > 0 && <button className="nut" disabled={!!dang} onClick={() => void suaHet()}>Sửa hết ({suaDuoc})</button>}
          {daSua && <button className="nut xuat" disabled={!!dang} onClick={xuatLai}>{Icon.xuat(14)} Xuất lại</button>}
        </div>
      </div>
    </div>
  );
}

function DongLoi({ l, tua }: { l: LoiSoat; tua: (T: number) => void }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '78px minmax(0, 1fr)', gap: '2px 10px', padding: '6px 0', borderTop: '1px solid var(--vien-nhat)' }}>
      {l.t !== null
        ? <button className="nut trong nho" style={{ justifySelf: 'start', fontVariantNumeric: 'tabular-nums' }} onClick={() => tua(l.t!)} data-goi-y="Tua tới chỗ này">{dinhGio(l.t)}</button>
        : <span className="goi-y">cả bài</span>}
      <div style={{ minWidth: 0 }}>
        <div className="hang" style={{ gap: 6 }}>
          <span className={`chip ${l.muc === 'loi' ? 'loi' : 'chay'}`}>{l.muc === 'loi' ? 'Lỗi' : 'Cảnh báo'}</span>
          <b style={{ fontSize: 'var(--co-12)' }}>{TEN_LOAI_SOAT[l.loai]}</b>
          {l.den !== undefined && <span className="goi-y">tới {dinhGio(l.den)}</span>}
        </div>
        <div className="chon-duoc" style={{ fontSize: 'var(--co-12)', marginTop: 2 }}>{l.moTa}</div>
        <div className="goi-y chon-duoc">{l.sua.length ? 'Sửa tự động: ' : 'Cách sửa: '}{l.cachSua}</div>
      </div>
    </div>
  );
}

function useGoi(mucId: string) {
  const [, datLan] = useState(0);
  useEffect(() => { const f = () => datLan((x) => x + 1); window.addEventListener(SU_KIEN_GOI, f); return () => window.removeEventListener(SU_KIEN_GOI, f); }, []);
  return goiGanNhat && goiGanNhat.mucId === mucId ? goiGanNhat : null;
}

const CAU_AI = 'Làm GÓI ĐĂNG BÀI cho video đang mở: gọi goi_dang_bai (buoc du_lieu), xem ảnh + transcript, tự viết 3 tiêu đề, mô tả, hashtag, chương, chữ thumbnail đúng nội dung rồi gọi goi_dang_bai {buoc:"ghi"}. Không sửa timeline, không xuất video. Trả lời ngắn một câu.';

function HopGoi({ mucId, baoToast, dong }: { mucId: string; baoToast: (m: string) => void; dong: () => void }) {
  const goi = useGoi(mucId);
  const [dang, datDang] = useState<string | null>(null);
  const [loi, datLoi] = useState<string | null>(null);
  const [coAi, datCoAi] = useState<boolean | null>(null);
  const phien = useRef<string | null>(null);
  useEffect(() => { void window.ctlt.troLyCo().then((c) => datCoAi(c.co)); }, []);
  useEffect(() => window.ctlt.onTroLySuKien((x) => {
    const su = x as { session_id?: string; type?: string; message?: { content?: Array<{ type: string; name?: string }> } };
    if (!phien.current || su.session_id !== phien.current || su.type !== 'assistant') return;
    const cc = su.message?.content?.find((k) => k.type === 'tool_use')?.name?.replace(/^mcp__ctlt__/, '');
    if (cc === 'goi_dang_bai') datDang((d) => (d?.startsWith('Đang vẽ') ? d : d?.startsWith('Claude đang đọc') ? 'Đang vẽ thumbnail và ghi tệp…' : 'Claude đang đọc transcript và khung hình…'));
  }), []);
  const nhoAi = async () => {
    datLoi(null);
    datDang('Đang mở Claude…');
    phien.current = crypto.randomUUID();
    const model = localStorage.getItem('ctlt-tro-ly-model') || undefined;
    const r = await window.ctlt.troLyHoi(CAU_AI, phien.current, false, model).catch((e: unknown) => ({ ok: false, loi: String(e), chuaCo: false }));
    phien.current = null;
    datDang(null);
    if (!r.ok) datLoi(r.chuaCo ? 'Máy này chưa có Claude Code — dùng "Tạo nhanh".' : (r.loi ?? 'Không xong.'));
    else if (!goiGanNhat || goiGanNhat.mucId !== mucId) datLoi('Claude chưa ghi gói — thử lại hoặc dùng "Tạo nhanh".');
  };
  const nhanh = async () => {
    datLoi(null);
    datDang('Đang dò khung có mặt người…');
    try { await nhanhThat(); } catch (e) { datLoi(String(e)); } finally { datDang(null); }
  };
  const nhanhThat = async () => {
    const d = await goiCongCu('goi_dang_bai', { buoc: 'du_lieu' });
    if (d.loi) { datLoi(d.loi); return; }
    const k = d.ketQua as { tenMuc: string; tongDai: number; transcript: Array<{ a: number; chu: string }>; ungVienChuong: UngVienChuong[] };
    const nd = noiDungNhanh(k.tenMuc, k.transcript, k.ungVienChuong, k.tongDai);
    datDang('Đang vẽ thumbnail và ghi tệp…');
    const r = await goiCongCu('goi_dang_bai', { buoc: 'ghi', ...nd });
    if (r.loi) datLoi(r.loi);
    else baoToast('Đã ghi gói đăng bài.');
  };
  return (
    <div className="nen-hop" style={{ zIndex: 71 }} onMouseDown={(e) => { if (e.target === e.currentTarget && !dang) dong(); }}>
      <div className="hop" style={{ width: 'min(720px, calc(100vw - 40px))' }} role="dialog" aria-label="Gói đăng bài">
        <div className="bang-dau">
          <h2>Gói đăng bài</h2>
          <span className="gian" />
          <button className="nut trong nho vuong" aria-label="Đóng" disabled={!!dang} onClick={dong}>{Icon.dong(14)}</button>
        </div>
        <div className="ds-tu-dung">
          <span className="goi-y">3 thumbnail 1280×720 (+ 1080×1920 cho Reels/TikTok), 3 tiêu đề, mô tả, hashtag, chương YouTube — ghi vào thư mục “goi-dang-bai” của video. App không đăng đi đâu cả.</span>
          {dang && <span className="goi-y">{dang}</span>}
          {loi && <div className="loi-thanh">{loi}</div>}
          {goi && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
                {goi.anh.filter((a) => !a.ten.includes('-doc')).map((a) => (
                  <img key={a.ten} src={a.url} alt={a.ten} style={{ width: '100%', aspectRatio: '16 / 9', objectFit: 'cover', borderRadius: 'var(--bo-1)' }} />
                ))}
              </div>
              {goi.anh.some((a) => a.ten.includes('-doc')) && (
                <div style={{ display: 'flex', gap: 8 }}>
                  {goi.anh.filter((a) => a.ten.includes('-doc')).map((a) => (
                    <img key={a.ten} src={a.url} alt={a.ten} style={{ height: 150, aspectRatio: '9 / 16', objectFit: 'cover', borderRadius: 'var(--bo-1)' }} />
                  ))}
                </div>
              )}
              {goi.tieuDe.map((t, i) => <span key={t} className="ten chon-duoc" style={{ fontSize: 'var(--co-12)' }}>{i + 1}. {t}</span>)}
              {goi.canhBao.map((c) => <span key={c} className="goi-y">{c}</span>)}
              <span className="goi-y chon-duoc">{goi.thuMuc} — {goi.tep.length} tệp</span>
            </>
          )}
        </div>
        <div className="chan-hop">
          {goi && <button className="nut trong" disabled={!!dang} onClick={() => void window.ctlt.goiDangBaiMo(mucId)}>{Icon.thuMuc(14)} Mở thư mục</button>}
          <button className="nut trong" disabled={!!dang} onClick={() => void nhanh()} data-goi-y="Không cần AI: tiêu đề/mô tả/hashtag rút từ lời nói — thô hơn">Tạo nhanh (không AI)</button>
          {coAi !== false && <button className="nut xuat" disabled={!!dang || coAi === null} onClick={() => void nhoAi()}>{Icon.ai(14)} Nhờ Claude viết</button>}
        </div>
      </div>
    </div>
  );
}
