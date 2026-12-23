'use client';

/**
 * Tra từ ngay trong đề: bật "Tra từ" rồi bấm một từ tiếng Anh ở câu hỏi, phương án hay lời giải. Nghĩa lấy từ từ điển của web
 * (/ctlanguage/tu-dien), lưu vào sổ từ chung với CT Language nên từ đã lưu được nhắc ôn ngắt quãng ở đó và trên điện thoại.
 */
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Volume2 } from 'lucide-react';
import api from '@/lib/api';
import { usePro } from '@/hooks/usePro';
import { luuTu, useSoTu } from '@/lib/ctlanguage/dongBo';
import { idTam, khoaTu, type MucTuCTL } from '@/lib/ctlanguage/soTu';
import { dangGoc, tuTai } from '@/lib/phongThi/haiNgu';
import { coGiong, docTu } from '@/lib/phongThi/tuThuoc';
import { chu, type L } from './dungChung';
import g from './goc.module.css';
import s from './on.module.css';

const nho = new Map<string, MucTuCTL | null>();
async function traMot(tu: string): Promise<MucTuCTL | null> {
  const k = tu.toLowerCase();
  if (nho.has(k)) return nho.get(k)!;
  let thay: MucTuCTL | null = null;
  for (const d of dangGoc(tu)) {
    const ds = ((await api.get('/ctlanguage/tu-dien/en/tra', { params: { q: d, gioiHan: 5 } })).data?.data ?? []) as MucTuCTL[];
    thay = ds.find((x) => x.chu.toLowerCase() === d && (x.nghiaVi || x.nghiaEn)) ?? null;
    if (thay) break;
  }
  nho.set(k, thay);
  return thay;
}

/** Từ nằm dưới điểm bấm, chỉ trong phần chữ tiếng Anh. */
function tuTaiDiem(x: number, y: number): string {
  const d = document as Document & { caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null; caretRangeFromPoint?: (x: number, y: number) => Range | null };
  const p = d.caretPositionFromPoint?.(x, y); const r = p ? null : d.caretRangeFromPoint?.(x, y);
  const nut = p?.offsetNode ?? r?.startContainer; const vt = p?.offset ?? r?.startOffset ?? 0;
  if (!nut || nut.nodeType !== Node.TEXT_NODE || (nut.parentElement?.closest('[lang]')?.getAttribute('lang') ?? 'en') !== 'en') return '';
  return tuTai(nut.textContent ?? '', vt);
}

export interface TuMo { tu: string; nghia?: string; /** Có khi mở từ danh sách từ khoá trong đề. */ doc?: string; vd?: string; nn?: 'en' | 'ja' | 'zh' }
/** `khung`: vùng đề. Khi `bat`, cú bấm trong vùng đó là tra từ, không phải chọn đáp án. */
export default function TraTu({ L, bat, khung, mo, datMo, hoi }: { L: L; bat: boolean; khung: React.RefObject<HTMLElement>; mo: TuMo | null; datMo: (x: TuMo | null) => void; hoi?: (cau: string) => void }) {
  const t = chu(L);
  const { isPro } = usePro();
  const so = useSoTu();
  const [kq, setKq] = useState<MucTuCTL | null | undefined>(undefined); const [loi, setLoi] = useState(false);
  const datRef = useRef(datMo); datRef.current = datMo;
  useEffect(() => {
    const el = khung.current; if (!bat || !el) return;
    const bam = (e: MouseEvent) => {
      const dich = e.target as HTMLElement;
      if (dich.closest('[data-khong-tra]') || !dich.closest('[lang]')) return;
      e.preventDefault(); e.stopPropagation();
      const chon = window.getSelection()?.toString().trim() ?? '';
      const tu = chon.length > 1 && chon.length <= 60 ? chon : tuTaiDiem(e.clientX, e.clientY);
      if (tu.length > 1) datRef.current({ tu });
    };
    el.addEventListener('click', bam, true);
    return () => el.removeEventListener('click', bam, true);
  }, [bat, khung]);
  useEffect(() => {
    if (!mo) return;
    let song = true; setKq(undefined); setLoi(false);
    (mo.nn && mo.nn !== 'en' ? Promise.resolve(null) : traMot(mo.tu)).then((x) => { if (song) setKq(x); }).catch(() => { if (song) { setKq(null); setLoi(true); } });
    const phim = (e: KeyboardEvent) => { if (e.key === 'Escape') datRef.current(null); };
    window.addEventListener('keydown', phim);
    return () => { song = false; window.removeEventListener('keydown', phim); };
  }, [mo]);
  if (!mo) return null;
  const nghia = mo.nghia ?? kq?.nghiaVi ?? kq?.nghiaEn ?? '';
  const chuTu = kq?.chu ?? mo.tu; const nn = mo.nn ?? 'en'; const doc = mo.doc ?? kq?.doc;
  const daCo = [...so.guong.the.values()].some((x) => x.nn === nn && x.muc.chu.toLowerCase() === chuTu.toLowerCase());
  const luu = () => {
    if (so.trang !== 'san') { toast.error(t('Sổ từ chưa mở được. Thử lại sau ít giây.', 'Your word list is not ready yet. Try again in a moment.')); return; }
    const muc: MucTuCTL = kq ? { id: kq.id, chu: kq.chu, chuPhu: kq.chuPhu ?? null, doc: kq.doc ?? null, hanViet: null, nghiaVi: mo.nghia ?? kq.nghiaVi ?? null, nghiaEn: kq.nghiaEn ?? null } : { id: idTam(khoaTu(nn, chuTu)), chu: chuTu, doc: mo.doc ?? null, nghiaVi: nghia };
    const r = luuTu(nn, [muc], { laPro: isPro, nguonSo: 'phong-thi', tenSo: 'Từ trong đề thi' });
    if (r.chan) toast.error(t('Sổ từ bản miễn phí đã đủ 200 từ.', 'The free word list is full at 200 words.'));
    else toast.success(t(`Đã lưu "${chuTu}" vào sổ từ`, `"${chuTu}" saved to your word list`));
  };
  return (
    <div className={s.tu} role="dialog" aria-label={t(`Nghĩa của ${mo.tu}`, `Meaning of ${mo.tu}`)} data-khong-tra>
      <header><div><h3 lang={nn}>{chuTu}{coGiong() && <button type="button" className={s.loa} aria-label={t(`Nghe phát âm ${chuTu}`, `Hear ${chuTu}`)} onClick={() => docTu(chuTu, nn)}><Volume2 size={17} strokeWidth={1.7} aria-hidden="true" /></button>}</h3>{(doc || (kq && chuTu.toLowerCase() !== mo.tu.toLowerCase())) && <p>{[doc, chuTu.toLowerCase() !== mo.tu.toLowerCase() ? t(`trong câu: ${mo.tu}`, `in the text: ${mo.tu}`) : ''].filter(Boolean).join(', ')}</p>}</div>
        <button type="button" className={s.dong} aria-label={t('Đóng', 'Close')} onClick={() => datMo(null)}>×</button></header>
      <div className={s.nghia} role="status">{nghia || (kq === undefined ? t('Đang tra', 'Looking it up') : loi ? t('Chưa tra được, kiểm tra mạng nhé.', 'Could not look it up. Check your connection.') : t('Từ điển chưa có từ này.', 'This word is not in the dictionary.'))}</div>
      {mo.vd && <p className={s.vdTu} lang={nn}>{mo.vd}</p>}
      <div className={s.hang}>
        {nghia && <button type="button" className={g.chinh} disabled={daCo} onClick={luu}>{daCo ? t('Đã có trong sổ từ', 'In your word list') : t('Lưu vào sổ từ', 'Save to word list')}</button>}
        {hoi && <button type="button" className={g.phu} onClick={() => { hoi(t(`Từ "${mo.tu}" trong câu này nghĩa là gì? Giải thích ngắn, kèm một ví dụ.`, `What does "${mo.tu}" mean in this question? Keep it short and add one example.`)); datMo(null); }}>{t('Hỏi CuongMini từ này', 'Ask CuongMini')}</button>}
      </div>
    </div>
  );
}
