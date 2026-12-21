/**
 * I3 — bảng "Làm sạch tiếng thu" (thẻ Âm thanh): khử ồn (học hồ sơ ồn từ đoạn im) · khử vang (gần đúng) · cổng thở · EQ giọng ·
 * nén + đều. NGHE TRƯỚC rồi mới áp: "Nghe thử A/B" dựng một đoạn 15 s quanh đầu phát ở main (gốc ⇄ đã làm sạch, cân cùng độ
 * to), "Áp vào dự án" = một bước ⌘Z. Bản xuất dùng đúng chuỗi lọc đã nghe (shared/lamSachThu.ts › chuoiLamSach).
 */
import { useEffect, useRef, useState } from 'react';
import type { DuAn } from '../../shared/duAn';
import {
  coLamSach, deXuatLamSach, LS_MAC_DINH, MUC_LS, PRESET_EQ, TEN_MUC, TEN_PRESET, type BuocLs, type DoTieng, type LamSachThu, type MucLs,
} from '../../shared/lamSachThu';
import type { ThucHien } from './TrinhDung';
import { chenhLech, doanTaiDauPhat, doTieng, ganDo, ngheThu, SU_KIEN_LAM_SACH, trangThaiLamSach, type KetQuaNghe } from './lamSachDung';

const s1 = (x: number | null | undefined, donVi = '') => (x === null || x === undefined ? '—' : `${(Math.round(x * 10) / 10).toFixed(1).replace('.', ',').replace('-', '−')}${donVi}`);
const s2 = (x: number | null | undefined) => (x === null || x === undefined ? '—' : `${x.toFixed(2).replace('.', ',')} s`);
const dau = (x: number | null) => (x === null ? '—' : `${x > 0 ? '+' : ''}${s1(x)}`);

const BUOC: Array<{ k: 'khuOn' | 'khuVang' | 'tho' | 'nen'; ten: string; goiY: string }> = [
  { k: 'khuOn', ten: 'Khử ồn', goiY: 'quạt, điều hoà, ồn nền đều — học hồ sơ ồn từ đoạn im' },
  { k: 'khuVang', ten: 'Khử vang', goiY: 'gần đúng: cắt đuôi vang sau âm tiết, không tách được vang chồng lên lời' },
  { k: 'tho', ten: 'Cổng thở', goiY: 'hạ nhẹ tiếng thở, chép miệng giữa câu' },
  { k: 'nen', ten: 'Nén + đều', goiY: 'nén nhẹ + cân câu to nhỏ (speechnorm)' },
];

export function BangLamSach({ duAn, thucHien, mucId, t, baoToast }: { duAn: DuAn; thucHien: ThucHien; mucId: string; t: number; baoToast: (m: string) => void }) {
  const daLuu = duAn.amThanh.lamSach;
  const [nhap, datNhap] = useState<LamSachThu>(() => ({ ...(daLuu ?? LS_MAC_DINH), bat: true }));
  const [doK, datDo] = useState<DoTieng | null>(trangThaiLamSach.mucId === mucId ? trangThaiLamSach.do : null);
  const [nghe, datNghe] = useState<KetQuaNghe | null>(trangThaiLamSach.mucId === mucId ? trangThaiLamSach.nghe : null);
  const [dang, datDang] = useState<'' | 'do' | 'nghe'>('');
  const [phat, datPhat] = useState<'' | 'goc' | 'sach'>('');
  const aGoc = useRef<HTMLAudioElement | null>(null);
  const aSach = useRef<HTMLAudioElement | null>(null);

  // Dự án đổi từ nơi khác (⌘Z, Trợ lý áp) ⇒ bản nháp theo.
  const khoaLuu = JSON.stringify(daLuu ?? null);
  useEffect(() => { datNhap({ ...(daLuu ?? LS_MAC_DINH), bat: true }); }, [khoaLuu]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const f = () => { if (trangThaiLamSach.mucId === mucId) { datDo(trangThaiLamSach.do); datNghe(trangThaiLamSach.nghe); } };
    window.addEventListener(SU_KIEN_LAM_SACH, f);
    return () => window.removeEventListener(SU_KIEN_LAM_SACH, f);
  }, [mucId]);
  useEffect(() => () => { aGoc.current?.pause(); aSach.current?.pause(); }, []);

  const dangBat = coLamSach(daLuu);
  const khacLuu = JSON.stringify({ ...nhap, bat: true }) !== JSON.stringify(daLuu ? { ...daLuu, bat: true } : null) || !dangBat;
  const doi = (x: Partial<LamSachThu>) => datNhap((c) => ({ ...c, ...x }));
  const doiBuoc = (k: 'khuOn' | 'khuVang' | 'tho' | 'nen', x: Partial<BuocLs>) => datNhap((c) => ({ ...c, [k]: { ...c[k], ...x } }));

  const nguonDo = doanTaiDauPhat(duAn, t)?.nguon ?? '';
  const doLai = async () => {
    datDang('do');
    const r = await doTieng(mucId, duAn, nguonDo);
    datDang('');
    if (r.loi || !r.do) { baoToast(r.loi ?? 'Không đo được.'); return; }
    datNhap((c) => ganDo(c, r.do!));
    baoToast(r.do.hoSo ? `Đã học hồ sơ ồn từ đoạn im ${s1(r.do.doanIm?.a)}–${s1(r.do.doanIm?.b, ' s')}.` : 'Không thấy đoạn im có ồn — khử ồn sẽ tự bám ồn nền.');
  };
  const deXuat = () => {
    if (!doK) return;
    const r = deXuatLamSach(doK);
    datNhap({ ...r.cauHinh, bat: true });
    baoToast(r.lyDo.join(' '));
  };
  const ngheAB = async () => {
    const doan = doanTaiDauPhat(duAn, t, 15);
    if (!doan) { baoToast('Dự án chưa có clip nào.'); return; }
    datDang('nghe');
    aGoc.current?.pause(); aSach.current?.pause(); datPhat('');
    let c = nhap;
    if (!c.hoSo && c.khuOn.bat && !doK) {
      const r = await doTieng(mucId, duAn, doan.nguon);
      if (r.do) { c = ganDo(c, r.do); datNhap(c); }
    }
    const r = await ngheThu(mucId, doan, c);
    datDang('');
    if (r.loi || !r.nghe) { baoToast(r.loi ?? 'Không nghe thử được.'); return; }
    chuyen('sach', r.nghe);
  };
  // A/B: cùng vị trí, cân cùng độ to (bản to hơn bị hạ âm lượng) để tai so tiếng chứ không so độ lớn.
  const chuyen = (k: 'goc' | 'sach', n: KetQuaNghe | null = nghe) => {
    if (!n) return;
    const tu = (k === 'goc' ? aSach.current : aGoc.current)?.currentTime ?? 0;
    const den = k === 'goc' ? aGoc : aSach;
    const kia = k === 'goc' ? aSach : aGoc;
    kia.current?.pause();
    if (!den.current || den.current.dataset.src !== (k === 'goc' ? n.goc : n.sach)) {
      den.current?.pause();
      den.current = new Audio(k === 'goc' ? n.goc : n.sach);
      den.current.dataset.src = k === 'goc' ? n.goc : n.sach;
      den.current.onended = () => datPhat('');
    }
    const lGoc = n.doGoc.lufs; const lSach = n.doSach.lufs;
    const lech = lGoc !== null && lSach !== null ? (k === 'goc' ? lSach - lGoc : lGoc - lSach) : 0;
    den.current.volume = Math.max(0.05, Math.min(1, 10 ** (Math.min(0, lech) / 20)));
    den.current.currentTime = Number.isFinite(tu) && kia.current && !kia.current.ended ? tu : 0;
    void den.current.play();
    datPhat(k);
  };
  const dung = () => { aGoc.current?.pause(); aSach.current?.pause(); datPhat(''); };
  const apDung = () => {
    const x = thucHien({ loai: 'datAmThanh', lamSach: { ...nhap, bat: true } as unknown as Record<string, unknown> });
    if (!x.loi) baoToast('Đã áp "Làm sạch tiếng thu" — bản xuất dùng đúng chuỗi vừa nghe. ⌘Z để hoàn tác.');
  };
  const tat = () => { const x = thucHien({ loai: 'datAmThanh', lamSach: { bat: false } }); if (!x.loi) baoToast('Đã tắt làm sạch tiếng thu (⌘Z để bật lại).'); };
  const ch = nghe ? chenhLech(nghe) : null;

  return (
    <>
      <h3>Làm sạch tiếng thu</h3>
      <div className="thuoc-tinh" data-lam-sach>
        {BUOC.map((b) => (
          <FragmentBuoc key={b.k} ten={b.ten} goiY={b.goiY} gt={nhap[b.k]} doi={(x) => doiBuoc(b.k, x)} />
        ))}
        <label>EQ giọng</label>
        <div className="hang">
          <select value={nhap.eq.bat ? nhap.eq.preset : ''} onChange={(e) => doi({ eq: e.target.value ? { bat: true, preset: e.target.value as LamSachThu['eq']['preset'] } : { ...nhap.eq, bat: false } })} aria-label="Preset EQ giọng">
            <option value="">Tắt</option>
            {PRESET_EQ.map((p) => <option key={p} value={p}>{TEN_PRESET[p]}</option>)}
          </select>
        </div>
        <span className="goi-y rong so" data-lam-sach-do>
          {doK ? `Đo: nền ${s1(doK.nenDb, ' dBFS')} · ${s1(doK.lufs, ' LUFS')} · đỉnh ${s1(doK.dinhDb, ' dB')} · RT60 ~${s2(doK.rt60)}${doK.hoSo ? ' · đã học ồn' : ''}` : (nhap.hoSo ? 'Đã có hồ sơ ồn.' : 'Chưa đo — bấm "Đo + học ồn".')}
        </span>
      </div>
      <div className="hang" style={{ gap: 6, flexWrap: 'wrap' }}>
        <button className="nut nho" disabled={!!dang || duAn.amThanh.ranh === 'tat'} onClick={() => void doLai()} data-goi-y="Đo ồn nền, độ to, độ vang (RT60 ước lượng) và học hồ sơ ồn từ đoạn im dài nhất (tối đa 180 s đầu)">{dang === 'do' ? 'Đang đo…' : 'Đo + học ồn'}</button>
        <button className="nut nho" disabled={!doK || !!dang} onClick={deXuat} data-goi-y="Chọn mức theo phép đo (ồn nền so với lời, RT60)">Đề xuất mức</button>
        <button className="nut nho" disabled={!!dang || duAn.amThanh.ranh === 'tat'} onClick={() => void ngheAB()} data-goi-y="Dựng 15 s quanh đầu phát: gốc và đã làm sạch, cân cùng độ to">{dang === 'nghe' ? 'Đang dựng bản nghe…' : 'Nghe thử A/B'}</button>
      </div>
      {nghe && (
        <div className="thuoc-tinh" data-lam-sach-ab>
          <label>A/B</label>
          <div className="phan-doan" style={{ flexWrap: 'nowrap', justifySelf: 'start' }}>
            <button aria-pressed={phat === 'goc'} onClick={() => chuyen('goc')} data-goi-y="Bản gốc" style={{ whiteSpace: 'nowrap' }}>A gốc</button>
            <button aria-pressed={phat === 'sach'} onClick={() => chuyen('sach')} data-goi-y="Đã làm sạch" style={{ whiteSpace: 'nowrap' }}>B sạch</button>
            <button aria-pressed={false} disabled={!phat} onClick={dung}>Dừng</button>
          </div>
          <span className="goi-y rong so">
            Đoạn {s1(nghe.a)}–{s1(nghe.b, ' s')}: nền {s1(nghe.doGoc.nenDb)} → {s1(nghe.doSach.nenDb, ' dBFS')} ({dau(ch?.nenDb ?? null)} dB{nghe.doGoc.doanIm ? `, đo ở ${s1(nghe.doGoc.doanIm.a)}–${s1(nghe.doGoc.doanIm.b, ' s')}` : ''}) · RT60 ~{s2(nghe.doGoc.rt60)} → {s2(nghe.doSach.rt60)} · {s1(nghe.doGoc.lufs)} → {s1(nghe.doSach.lufs, ' LUFS')} (A/B đã cân cùng độ to)
          </span>
        </div>
      )}
      <div className="hang" style={{ gap: 6, flexWrap: 'wrap' }}>
        <button className="nut nho chinh" disabled={!khacLuu || !coLamSach({ ...nhap, bat: true })} onClick={apDung}>{dangBat ? 'Cập nhật vào dự án' : 'Áp vào dự án'}</button>
        {dangBat && <button className="nut nho" onClick={tat}>Tắt</button>}
        <span className="goi-y">{dangBat ? 'Đang áp ở bản xuất (thay "Khử ồn" + "Làm rõ giọng" bên dưới).' : 'Chưa áp — bản xuất đi đường cũ.'}</span>
      </div>
    </>
  );
}

function FragmentBuoc({ ten, goiY, gt, doi }: { ten: string; goiY: string; gt: BuocLs; doi: (x: Partial<BuocLs>) => void }) {
  return (
    <>
      <label data-goi-y={goiY}>{ten}</label>
      <div className="hang" data-goi-y={goiY}>
        <select value={gt.bat ? gt.muc : ''} onChange={(e) => doi(e.target.value ? { bat: true, muc: e.target.value as MucLs } : { bat: false })} aria-label={ten}>
          <option value="">Tắt</option>
          {MUC_LS.map((m: MucLs) => <option key={m} value={m}>{TEN_MUC[m]}</option>)}
        </select>
      </div>
    </>
  );
}
