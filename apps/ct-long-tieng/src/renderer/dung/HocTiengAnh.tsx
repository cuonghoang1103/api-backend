/**
 * Bảng "Học tiếng Anh" (đợt I5) ở thẻ Phụ đề: phụ đề song ngữ EN/VI, từ vựng mới, chấm phát âm, xuất danh sách từ.
 * Mọi thao tác đi qua công cụ chung của Trợ lý (congCu/hocTiengAnh.ts) ⇒ cùng đường, cùng ⌘Z với AI.
 */
import { useEffect, useRef, useState } from 'react';
import { FONT_CHU, type DuAn } from '../../shared/duAn';
import type { KetQuaCham, TuCham } from '../../shared/chamPhatAm';
import { khopTuVung, SU_KIEN_HOC_ANH, TEN_LOP_EN, type CheDoThe, type HocTiengAnh, type KieuSongNgu } from '../../shared/songNgu';
import { docHocAnhMuc } from './congCu/hocTiengAnh';
import { goiCongCu } from './troLyCongCu';
import { hoiTaiMoHinh } from '../MoHinhAi';

const tg = (x?: number) => (x === undefined ? '' : `${Math.floor(x / 60)}:${(x % 60).toFixed(1).padStart(4, '0')}`);

/** Phát lại một đoạn [a, b] giây của video nguồn (để nghe chỗ mình đọc). */
function useNgheDoan(mucId: string) {
  const am = useRef<HTMLAudioElement | null>(null);
  const hen = useRef<number>(0);
  useEffect(() => () => { am.current?.pause(); window.clearTimeout(hen.current); }, []);
  return async (a?: number, b?: number) => {
    if (a === undefined || b === undefined) return;
    if (!am.current) {
      const m = (await window.ctlt.thuVien()).find((x) => x.id === mucId);
      const url = m?.vi ?? m?.viGoc;
      if (!url) return;
      am.current = new Audio(url);
    }
    const x = am.current;
    window.clearTimeout(hen.current);
    x.currentTime = Math.max(0, a - 0.15);
    await x.play().catch(() => undefined);
    hen.current = window.setTimeout(() => x.pause(), Math.max(250, (b - a + 0.3) * 1000));
  };
}

const KIEU_TU: Record<TuCham['loai'], React.CSSProperties> = {
  dung: {},
  sai: { color: 'var(--do)', background: 'var(--do-nen)', borderRadius: 3 },
  thieu: { color: 'var(--do)', textDecoration: 'line-through', background: 'var(--do-nen)', borderRadius: 3 },
  nghi: { color: 'var(--do)', textDecoration: 'underline dashed', textUnderlineOffset: 3 },
};
const KIEU_CHEN: React.CSSProperties = { color: 'var(--vang)', background: 'var(--goc-nen)', borderRadius: 3, fontStyle: 'italic' };
const TEN_LOAI: Record<TuCham['loai'], string> = { dung: 'đúng', sai: 'đọc thành từ khác', thieu: 'bỏ sót', nghi: 'Whisper chưa chắc' };

export function HocTiengAnh({ duAn, mucId, baoToast }: { duAn: DuAn; mucId: string; baoToast: (m: string) => void }) {
  const [mo, datMo] = useState(false);
  const [d, datD] = useState<HocTiengAnh | null>(null);
  const [coEn, datCoEn] = useState(false);
  const [dang, datDang] = useState<string | null>(null);
  const [the, datThe] = useState<'song-ngu' | 'tu' | 'cham'>('song-ngu');
  const nap = async () => { const r = await docHocAnhMuc(mucId); datD(r.d); datCoEn(r.coPhuDeEn); };
  useEffect(() => {
    if (!mo) return undefined;
    void nap();
    const f = () => void nap();
    window.addEventListener(SU_KIEN_HOC_ANH, f);
    window.addEventListener('ctlt-phu-de-doi', f);
    return () => { window.removeEventListener(SU_KIEN_HOC_ANH, f); window.removeEventListener('ctlt-phu-de-doi', f); };
  }, [mo, mucId]); // eslint-disable-line react-hooks/exhaustive-deps

  const chay = async (ten: string, ts: unknown, nhan: string): Promise<unknown> => {
    datDang(nhan);
    const r = await goiCongCu(ten, ts);
    datDang(null);
    if (r.loi) { baoToast(r.loi); return null; }
    const k = r.ketQua as { ghiChu?: string; tep?: string } | string;
    baoToast(typeof k === 'string' ? k : k?.tep ? `Đã ghi ${k.tep}` : k?.ghiChu ?? 'Xong.');
    return r.ketQua ?? null;
  };

  const soLop = duAn.lop.filter((l) => l.ten.startsWith(TEN_LOP_EN)).length;
  return (
    <>
      <h3 style={{ padding: '6px 0 0' }}>Học tiếng Anh</h3>
      {!mo ? (
        <div className="khoi">
          <span className="goi-y">Video bạn tự nói tiếng Anh: phụ đề song ngữ Anh–Việt, tô màu từ mới kèm nghĩa, chấm phát âm theo kịch bản, xuất từ vựng sang Anki.</span>
          <button className="nut trong nho" onClick={() => datMo(true)}>Mở công cụ học tiếng Anh</button>
        </div>
      ) : !d ? <span className="goi-y">Đang đọc…</span> : (
        <div className="khoi" style={{ display: 'grid', gap: 8 }}>
          {!coEn && (
            <div className="hang" style={{ gap: 6, flexWrap: 'wrap' }}>
              <span className="goi-y">Chưa có phụ đề tiếng Anh. Whisper trên máy chép lời kèm mốc từng từ.</span>
              <button className="nut chinh nho" disabled={!!dang} onClick={async () => {
                let r = await window.ctlt.taoPhuDe(mucId, 'en');
                if (!r.ok && r.thieuMoHinh?.length && await hoiTaiMoHinh(r.thieuMoHinh)) r = await window.ctlt.taoPhuDe(mucId, 'en');
                baoToast(r.ok ? 'Đang chép lời tiếng Anh — xem tiến độ ở danh sách việc AI.' : r.loi ?? 'Không chạy được.');
              }}>Tạo phụ đề tiếng Anh</button>
            </div>
          )}
          <div className="phan-doan" role="tablist">
            <button aria-pressed={the === 'song-ngu'} onClick={() => datThe('song-ngu')}>Song ngữ</button>
            <button aria-pressed={the === 'tu'} onClick={() => datThe('tu')}>Từ vựng ({d.tuVung.length})</button>
            <button aria-pressed={the === 'cham'} onClick={() => datThe('cham')}>Chấm phát âm{d.cham ? ` · ${d.cham.ketQua.diem}%` : ''}</button>
          </div>
          {the === 'song-ngu' && <SongNgu d={d} datD={datD} coEn={coEn} dang={dang} chay={chay} soLop={soLop} />}
          {the === 'tu' && <TuVungBang d={d} dang={dang} chay={chay} coEn={coEn} />}
          {the === 'cham' && <ChamBang d={d} mucId={mucId} dang={dang} chay={chay} />}
          {dang && <span className="goi-y">Đang làm: {dang}…</span>}
        </div>
      )}
    </>
  );
}

type Chay = (ten: string, ts: unknown, nhan: string) => Promise<unknown>;

function SongNgu({ d, datD, coEn, dang, chay, soLop }: { d: HocTiengAnh; datD: (x: HocTiengAnh) => void; coEn: boolean; dang: string | null; chay: Chay; soLop: number }) {
  const [sua, datSua] = useState<Record<number, string>>({});
  const k = d.kieu;
  const datKieu = (x: Partial<KieuSongNgu>) => { const kieu = { ...k, ...x }; datD({ ...d, kieu }); void chay('phu_de_song_ngu', { hanhDong: soLop ? 'dung' : 'ghi', kieu, vi: [] }, 'Đổi kiểu'); };
  const doi = Object.entries(sua).filter(([i, v]) => d.cau[Number(i)] && v.trim() !== d.cau[Number(i)].vi);
  const thieu = d.cau.filter((c) => !c.vi).length;
  return (
    <>
      <div className="hang" style={{ gap: 6, flexWrap: 'wrap' }}>
        <button className="nut nho" disabled={!coEn || !!dang || !thieu} onClick={() => void chay('phu_de_song_ngu', { hanhDong: 'dich' }, 'Dịch bằng Claude')} data-goi-y="Claude Code trên máy dịch các câu còn thiếu (tài khoản Claude của bạn, không tốn phí riêng)">Dịch {thieu || ''} câu bằng AI</button>
        <button className="nut chinh nho" disabled={!coEn || !!dang} onClick={() => void chay('phu_de_song_ngu', { hanhDong: 'dung' }, 'Dựng phụ đề song ngữ')}>{soLop ? 'Dựng lại trên video' : 'Dựng lên video'}</button>
        {soLop > 0 && <button className="nut trong nho" disabled={!!dang} onClick={() => void chay('phu_de_song_ngu', { hanhDong: 'xoa' }, 'Gỡ')}>Gỡ ({soLop} câu)</button>}
        <button className="nut trong nho" disabled={!coEn || !!dang} onClick={() => void chay('phu_de_song_ngu', { hanhDong: 'xuat', dinhDang: 'srt' }, 'Xuất .srt')}>.srt</button>
        <button className="nut trong nho" disabled={!coEn || !!dang} onClick={() => void chay('phu_de_song_ngu', { hanhDong: 'xuat', dinhDang: 'vtt' }, 'Xuất .vtt')}>.vtt</button>
      </div>
      <div style={{ display: 'grid', gap: 6 }}>
        <span className="goi-y">Dòng Anh</span>
        <div className="hang" style={{ gap: 4 }}>
          <select className="o-nhap" value={k.fontEn} onChange={(e) => datKieu({ fontEn: e.target.value })} aria-label="Font dòng Anh" style={{ flex: 1, minWidth: 0 }}>{FONT_CHU.map((f) => <option key={f}>{f}</option>)}</select>
          <input className="o-nhap" type="number" min={16} max={140} key={`en${k.coEn}`} defaultValue={k.coEn} style={{ width: 56 }} aria-label="Cỡ dòng Anh" onKeyDown={(e) => e.stopPropagation()} onBlur={(e) => { const v = Number(e.target.value); if (v && v !== k.coEn) datKieu({ coEn: v }); }} />
          <input type="color" value={k.mauEn} aria-label="Màu dòng Anh" onChange={(e) => datKieu({ mauEn: e.target.value })} style={{ width: 28, flex: 'none' }} />
        </div>
        <span className="goi-y">Dòng Việt</span>
        <div className="hang" style={{ gap: 4 }}>
          <select className="o-nhap" value={k.fontVi} onChange={(e) => datKieu({ fontVi: e.target.value })} aria-label="Font dòng Việt" style={{ flex: 1, minWidth: 0 }}>{FONT_CHU.map((f) => <option key={f}>{f}</option>)}</select>
          <input className="o-nhap" type="number" min={14} max={120} key={`vi${k.coVi}`} defaultValue={k.coVi} style={{ width: 56 }} aria-label="Cỡ dòng Việt" onKeyDown={(e) => e.stopPropagation()} onBlur={(e) => { const v = Number(e.target.value); if (v && v !== k.coVi) datKieu({ coVi: v }); }} />
          <input type="color" value={k.mauVi} aria-label="Màu dòng Việt" onChange={(e) => datKieu({ mauVi: e.target.value })} style={{ width: 28, flex: 'none' }} />
          <label className="hang" style={{ gap: 3, flex: 'none' }}><input type="checkbox" checked={k.hienVi} onChange={(e) => datKieu({ hienVi: e.target.checked })} /> Hiện</label>
        </div>
        <div className="hang" style={{ gap: 6, flexWrap: 'wrap' }}>
          <div className="phan-doan">{(['nen', 'vien', 'bong'] as const).map((x) => <button key={x} aria-pressed={k.kieu === x} onClick={() => datKieu({ kieu: x })}>{{ nen: 'Nền mờ', vien: 'Viền', bong: 'Bóng' }[x]}</button>)}</div>
          <div className="phan-doan">{(['duoi', 'tren'] as const).map((x) => <button key={x} aria-pressed={k.viTri === x} onClick={() => datKieu({ viTri: x })}>{x === 'duoi' ? 'Dưới' : 'Trên'}</button>)}</div>
        </div>
        <span className="goi-y">Từ mới: màu tô + thẻ nghĩa lúc từ được nói</span>
        <div className="hang" style={{ gap: 6, flexWrap: 'wrap' }}>
          <input type="color" value={k.mauTuMoi} aria-label="Màu từ mới" onChange={(e) => datKieu({ mauTuMoi: e.target.value })} style={{ width: 28, flex: 'none' }} />
          <div className="phan-doan">{(['lan-dau', 'moi-lan', 'tat'] as CheDoThe[]).map((x) => <button key={x} aria-pressed={k.the === x} onClick={() => datKieu({ the: x })}>{{ 'lan-dau': 'Lần đầu', 'moi-lan': 'Mỗi lần', tat: 'Tắt' }[x]}</button>)}</div>
        </div>
      </div>
      {coEn && (
        <>
          <div style={{ display: 'grid', gap: 6, maxHeight: 360, overflow: 'auto' }}>
            {d.cau.map((c, i) => {
              const tu = c.en.split(/\s+/);
              const khop = khopTuVung(tu, d.tuVung);
              return (
                <div key={i} style={{ display: 'grid', gap: 2 }}>
                  <div className="hang" style={{ gap: 6, alignItems: 'baseline' }}>
                    <small className="so goi-y" style={{ minWidth: 40 }}>{tg(c.a)}</small>
                    <span style={{ fontSize: 'var(--co-12)' }}>{tu.map((w, j) => <span key={j} style={khop[j] >= 0 ? { color: 'var(--goc)', fontWeight: 600 } : undefined}>{w} </span>)}</span>
                  </div>
                  <textarea className="o-nhap" rows={1} value={sua[i] ?? c.vi} placeholder="Bản dịch tiếng Việt…" aria-label={`Dịch câu ${i + 1}`}
                    onKeyDown={(e) => e.stopPropagation()} onChange={(e) => datSua((s) => ({ ...s, [i]: e.target.value }))} style={{ marginLeft: 46 }} />
                </div>
              );
            })}
          </div>
          <div className="hang" style={{ gap: 6 }}>
            <button className="nut chinh nho" disabled={!doi.length || !!dang} onClick={() => void chay('phu_de_song_ngu', { hanhDong: 'ghi', vi: doi.map(([i, v]) => ({ i: Number(i), vi: v })) }, 'Lưu bản dịch').then(() => datSua({}))}>Lưu {doi.length || ''} câu</button>
            <span className="goi-y">Lớp chữ "Song ngữ EN/VI" sửa được như chữ thường; xem trước = bản xuất.</span>
          </div>
        </>
      )}
    </>
  );
}

function TuVungBang({ d, dang, chay, coEn }: { d: HocTiengAnh; dang: string | null; chay: Chay; coEn: boolean }) {
  const [tu, datTu] = useState('');
  const [nghia, datNghia] = useState('');
  const [ipa, datIpa] = useState('');
  const them = () => { if (tu.trim()) void chay('danh_dau_tu', { tu: tu.trim(), nghia: nghia.trim(), ipa: ipa.trim() }, `Thêm "${tu.trim()}"`).then((k) => { if (k) { datTu(''); datNghia(''); datIpa(''); } }); };
  const ds = d.cau.flatMap((c) => c.en.split(/\s+/)).map((w) => w.replace(/^[^\p{L}']+|[^\p{L}']+$/gu, '')).filter((w) => w.length > 3);
  const goiY = [...new Set(ds.map((w) => w.toLowerCase()))].filter((w) => !d.tuVung.some((t) => t.tu.toLowerCase() === w)).slice(0, 60);
  return (
    <>
      <div className="hang" style={{ gap: 4, flexWrap: 'wrap' }}>
        <input className="o-nhap" placeholder="từ / cụm" value={tu} onChange={(e) => datTu(e.target.value)} onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Enter') them(); }} style={{ width: 110 }} aria-label="Từ" />
        <input className="o-nhap" placeholder="IPA (tuỳ)" value={ipa} onChange={(e) => datIpa(e.target.value)} onKeyDown={(e) => e.stopPropagation()} style={{ width: 90 }} aria-label="IPA" />
        <input className="o-nhap" placeholder="nghĩa (trống = AI tra)" value={nghia} onChange={(e) => datNghia(e.target.value)} onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Enter') them(); }} style={{ flex: 1, minWidth: 110 }} aria-label="Nghĩa" />
        <button className="nut chinh nho" disabled={!tu.trim() || !!dang} onClick={them}>Thêm</button>
      </div>
      <div className="hang" style={{ gap: 6, flexWrap: 'wrap' }}>
        <button className="nut nho" disabled={!coEn || !!dang} onClick={() => void chay('danh_dau_tu', { goiY: 8 }, 'AI chọn từ đáng học')}>AI gợi ý 8 từ</button>
        <button className="nut trong nho" disabled={!d.tuVung.length || !!dang} onClick={() => void chay('xuat_tu_vung', { dinhDang: 'anki' }, 'Xuất Anki')}>Xuất Anki</button>
        <button className="nut trong nho" disabled={!d.tuVung.length || !!dang} onClick={() => void chay('xuat_tu_vung', { dinhDang: 'csv' }, 'Xuất CSV')}>Xuất CSV</button>
      </div>
      {d.tuVung.length > 0 && (
        <div style={{ display: 'grid', gap: 3, maxHeight: 240, overflow: 'auto' }}>
          {d.tuVung.map((t) => (
            <div key={t.tu} className="hang" style={{ gap: 6 }}>
              <b style={{ color: 'var(--goc)' }}>{t.tu}</b>
              {t.ipa && <span className="goi-y">/{t.ipa}/</span>}
              <span style={{ flex: 1 }}>{t.nghia}</span>
              <button className="nut trong nho vuong" aria-label={`Bỏ ${t.tu}`} disabled={!!dang} onClick={() => void chay('danh_dau_tu', { tu: t.tu, xoa: true }, `Bỏ "${t.tu}"`)}>×</button>
            </div>
          ))}
        </div>
      )}
      {coEn && goiY.length > 0 && (
        <>
          <span className="goi-y">Bấm một từ trong lời để chọn:</span>
          <div className="hang" style={{ gap: 4, flexWrap: 'wrap' }}>
            {goiY.map((w) => <button key={w} className="nut trong nho" onClick={() => datTu(w)}>{w}</button>)}
          </div>
        </>
      )}
    </>
  );
}

function ChamBang({ d, mucId, dang, chay }: { d: HocTiengAnh; mucId: string; dang: string | null; chay: Chay }) {
  const [kb, datKb] = useState(d.kichBan ?? '');
  const nghe = useNgheDoan(d.cham?.nguon || mucId);
  const k: KetQuaCham | undefined = d.cham?.ketQua;
  return (
    <>
      <textarea className="o-nhap" rows={4} value={kb} placeholder="Dán kịch bản tiếng Anh bạn đã đọc trong video…" aria-label="Kịch bản" onKeyDown={(e) => e.stopPropagation()} onChange={(e) => datKb(e.target.value)} />
      <div className="hang" style={{ gap: 6, flexWrap: 'wrap' }}>
        <button className="nut chinh nho" disabled={!kb.trim() || !!dang} onClick={() => void chay('cham_phat_am', { kichBan: kb }, 'Nghe bản thu và chấm')}>Chấm phát âm</button>
        <span className="goi-y">Whisper trên máy nghe lại bản thu, so từng từ với kịch bản.</span>
      </div>
      {k && (
        <>
          <div className="hang" style={{ gap: 10, alignItems: 'baseline', flexWrap: 'wrap' }}>
            <b style={{ fontSize: 22, color: k.diem >= 90 ? 'var(--viet)' : k.diem >= 70 ? 'var(--vang)' : 'var(--do)' }}>{k.diem}%</b>
            <span className="goi-y">{k.dung}/{k.tongTu} từ đúng · {k.sai} sai · {k.thieu} bỏ sót · {k.nghi} chưa rõ · {k.ngap} ngập ngừng · {k.lap} lặp · {k.thua} thừa</span>
          </div>
          <div style={{ display: 'grid', gap: 6, maxHeight: 380, overflow: 'auto' }}>
            {k.cau.map((c, ci) => {
              const tu = k.tu.map((t, i) => ({ t, i })).filter((x) => x.t.cau === ci);
              return (
                <div key={ci} style={{ lineHeight: 1.7 }}>
                  <small className="so" style={{ color: c.diem >= 90 ? 'var(--viet)' : c.diem >= 70 ? 'var(--vang)' : 'var(--do)', marginRight: 6 }}>{c.diem}%</small>
                  {k.chen.filter((x) => x.sau === -1 && ci === 0).map((x, j) => <span key={`d${j}`} style={KIEU_CHEN} role="button" tabIndex={0} title={`Chèn thêm: ${x.w}`} onClick={() => void nghe(x.a, x.b)}>{x.w} </span>)}
                  {tu.map(({ t, i }) => (
                    <span key={i}>
                      <span role="button" tabIndex={0} style={{ ...KIEU_TU[t.loai], cursor: 'pointer' }} onClick={() => void nghe(t.a, t.b)}
                        title={`${TEN_LOAI[t.loai]}${t.nghe ? ` — nghe thành "${t.nghe}"` : ''}${typeof t.p === 'number' ? ` · Whisper ${Math.round(t.p * 100)}%` : ''} · ${tg(t.a)} (bấm để nghe)`}>{t.goc}</span>{' '}
                      {k.chen.filter((x) => x.sau === i).map((x, j) => <span key={j} style={{ ...KIEU_CHEN, cursor: 'pointer' }} title={`${x.loai === 'ngap' ? 'Ngập ngừng' : x.loai === 'lap' ? 'Lặp lại' : 'Từ thừa'} · ${tg(x.a)}`} onClick={() => void nghe(x.a, x.b)}>{x.w} </span>)}
                    </span>
                  ))}
                </div>
              );
            })}
          </div>
          <span className="goi-y">Đỏ = đọc thành từ khác / bỏ sót (gạch) / Whisper chưa chắc (gạch chân đứt); vàng = ngập ngừng, lặp, thừa. Bấm từ để nghe lại. Giới hạn: Whisper chép lời, không chấm âm vị — đọc lệch âm mà vẫn ra đúng từ (trọng âm, âm cuối) thường không bị bắt.</span>
        </>
      )}
    </>
  );
}
