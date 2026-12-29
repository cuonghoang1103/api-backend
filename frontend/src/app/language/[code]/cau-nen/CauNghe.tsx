'use client';

/**
 * Một câu Anh BẤM LÀ NGHE (chạm chữ hoặc nút loa), nút 🐢 nghe chậm, và "🎙️ Nói theo" — ghi âm rồi chấm
 * phát âm từng từ bằng máy chấm sẵn có (`POST /ielts/ai/cham-phat-am`, Azure, giọng Mỹ). Dùng ở MỌI chỗ có
 * câu Anh của lộ trình (ví dụ, câu luyện, từ vựng, hội thoại, đoạn mẫu).
 */
import { useEffect, useState, type ReactNode } from 'react';
import { baoDiem } from '@/components/cuongmini/gan/baoHoc';
import { Mic, Square, Volume2, Snail } from 'lucide-react';
import api from '@/lib/api';
import { play, AI_TIMEOUT, type Voice } from '@/components/sach-hoc/audio';
import { blobToWav16k } from '@/components/sach-hoc/wav';
import { useMicro } from '@/components/sach-hoc/useMicro';
import { useLangUser } from '@/components/language/primitives';
import { Chu } from './Chu';
import s from './caunen.module.css';
import { useTranslation } from '@/context/LocaleContext';
import { CHU, type Lg } from './chuGiaoDien';

export const GIONG: Voice = 'us-nu';

type Tu = { tu: string; diem: number; loi: string };
type KetQua = { diem: { chinhXac: number; troiChay: number; dayDu: number; tong: number }; ngheRa: string; tu: Tu[] };
const LOI = (lg: Lg): Record<string, string> => ({
  chua_co_khoa: CHU[lg].eChuaBat,
  het_luot_ngay: CHU[lg].eHetNgay,
  het_luot_thang: CHU[lg].eHetThang,
  khong_nghe_thay: CHU[lg].eKhongNghe,
  loi_may_cham: CHU[lg].eLoi,
});
const mauDiem = (d: number) => (d >= 80 ? s.paG : d >= 60 ? s.paW : s.paB);
const mauTu = (d: number) => (d >= 80 ? s.paWordG : d >= 60 ? s.paWordW : s.paWordB);

/** Phát một câu tiếng Anh (khách chưa đăng nhập vẫn có giọng máy chủ qua tuyến công khai). */
export function doc(text: string, cham = false, onEnd?: () => void, voice: Voice = GIONG) {
  play({ text, voice, toc: cham ? 0.7 : 0.95, congKhai: true }, onEnd);
}

/** Bảng "Nói theo": ghi âm ⇒ chấm ⇒ tô màu từng từ. Gọi `onDiem` khi có điểm (để cộng XP / đánh dấu đã nhắc). */
export function NoiTheo({ text, onDiem }: { text: string; onDiem?: (d: number) => void }) {
  const lg = useTranslation().locale, tx = CHU[lg];
  const { isAuthenticated } = useLangUser();
  const [busy, setBusy] = useState(false);
  const [kq, setKq] = useState<KetQua | null>(null);
  const [err, setErr] = useState('');
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  const cham = async (blob: Blob) => {
    setBusy(true); setErr('');
    try {
      const wav = await blobToWav16k(blob);
      const fd = new FormData();
      fd.append('audio', wav, 'noi-theo.wav');
      fd.append('cau', text);
      fd.append('giong', 'us');
      const r = await api.post('/ielts/ai/cham-phat-am', fd, { headers: { 'Content-Type': 'multipart/form-data' }, ...AI_TIMEOUT });
      const d = r.data?.data as { ketQua: KetQua | null; lyDo?: string };
      if (d?.ketQua) { setKq(d.ketQua); baoDiem(d.ketQua.diem.tong, 1, { cau: text }); onDiem?.(d.ketQua.diem.tong); } else setErr(LOI(lg)[d?.lyDo ?? ''] ?? tx.chuaCham);
    } catch (e) {
      const m = (e as { response?: { status?: number; data?: { message?: string } } })?.response;
      setErr(m?.status === 401 ? tx.dangNhapPa : m?.data?.message || tx.loiGuiGhi);
    } finally { setBusy(false); }
  };
  const mic = useMicro({
    toiDaMs: 15_000,
    tuDung: { imMs: 1200 },
    onXong: (blob, { coTieng }) => {
      if (!coTieng) { setErr(tx.chuaNghe); return; }
      setUrl(URL.createObjectURL(blob));
      void cham(blob);
    },
  });

  if (!isAuthenticated) return <div className={s.pa}>{tx.khachGhi}</div>;
  const that = (kq?.tu ?? []).filter((w) => w.loi !== 'Insertion');
  const yeu = [...that].sort((a, b) => a.diem - b.diem)[0];
  return (
    <div className={s.pa}>
      <div className={s.paTop}>
        {mic.trangThai === 'ghi' ? (
          <button type="button" className={`${s.chipBtn} ${s.chipRec}`} onClick={mic.dung}><Square size={13} />{' '}{tx.xong}</button>
        ) : (
          <button type="button" className={s.chipBtn} disabled={busy || mic.trangThai === 'mo'} onClick={() => { setKq(null); setErr(''); setUrl(null); void mic.batDau(); }}>
            <Mic size={14} /> {mic.trangThai === 'mo' ? tx.moMic : busy ? tx.dangCham : kq ? tx.noiLai : tx.batDauNoi}
          </button>
        )}
        {mic.trangThai === 'ghi' && <span className={s.muted}>{tx.dangNghe}{' '}<span className={s.meter}><i style={{ width: `${Math.round(mic.muc * 100)}%` }} /></span></span>}
        {kq && <span className={`${s.paScore} ${mauDiem(kq.diem.tong)}`}>{kq.diem.tong}</span>}
        {kq && <span className={s.muted}>{tx.diemPa(kq.diem.chinhXac, kq.diem.troiChay, kq.diem.dayDu)}</span>}
      </div>
      {(err || mic.loi) && <div className={s.loi} style={{ color: 'var(--lh-bad)' }}>{err || mic.loi}</div>}
      {kq && (
        <>
          <div className={s.paWords}>
            {kq.tu.map((w, i) => (
              <span key={i} className={`${s.paWord} ${w.loi === 'Omission' ? s.paWordB : mauTu(w.diem)}`} title={w.loi === 'Omission' ? tx.docThieu : tx.diem(w.diem)}>
                {w.tu}{w.loi === 'Omission' ? tx.thieuSau : ''}
              </span>
            ))}
          </div>
          {yeu && yeu.diem < 75 && <div className={s.loi}>{tx.tuCanSua}{' '}<b>{yeu.tu}</b>{' '}{tx.tuCanSuaMo(yeu.diem)}</div>}
          {kq.ngheRa && <div className={s.muted}>{tx.mayNghe(kq.ngheRa)}</div>}
          {url && <audio src={url} controls style={{ marginTop: 8, width: '100%', maxWidth: 360 }} />}
        </>
      )}
    </div>
  );
}

/** Một dòng câu: chạm để nghe, 🐢 chậm, 🎙️ Nói theo. `vi` / `phu` hiện dưới. */
export function CauNghe({ en, vi, phu, voice, an, onNghe, onDiem, them }: {
  en: string; vi?: string; phu?: ReactNode; voice?: Voice;
  /** Che tiếng Anh (chế độ tự nhớ) — chạm vẫn nghe được. */
  an?: boolean;
  onNghe?: () => void; onDiem?: (d: number) => void; them?: ReactNode;
}) {
  const tx = CHU[useTranslation().locale];
  const [on, setOn] = useState(false);
  const [noi, setNoi] = useState(false);
  const nghe = (cham = false) => { doc(en, cham, () => setOn(false), voice ?? GIONG); setOn(true); onNghe?.(); };
  return (
    <div className={`${s.cau} ${on ? s.cauOn : ''}`}>
      <button type="button" className={`${s.cauNut} ${on ? s.cauNutOn : ''}`} aria-label={tx.ngheCau(en)} onClick={() => nghe()}><Volume2 size={17} /></button>
      <div className={s.cauBody}>
        <button type="button" className={s.cauEn} onClick={() => nghe()} style={an ? { filter: 'blur(7px)' } : undefined}>{en}</button>
        {vi && <div className={s.cauVi}><Chu text={vi} /></div>}
        {phu && <div className={s.cauMeta}>{phu}</div>}
        <div className={s.cauTools}>
          <button type="button" className={s.chipBtn} onClick={() => nghe(true)}><Snail size={14} />{' '}{tx.cham}</button>
          <button type="button" className={s.chipBtn} onClick={() => setNoi((x) => !x)}><Mic size={14} />{' '}{tx.noiTheo}</button>
          {them}
        </div>
        {noi && <NoiTheo text={en} onDiem={onDiem} />}
      </div>
    </div>
  );
}
