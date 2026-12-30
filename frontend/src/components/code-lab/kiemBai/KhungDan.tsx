'use client';
/**
 * DÁN KẾT QUẢ CONSOLE, so với kết quả mẫu ngay trong trình duyệt. Dán vào là so luôn; chữ đọc từ ảnh thì người học sửa rồi mới so.
 * Khớp chỉ nói "chữ in ra giống mẫu": không đánh dấu đã giải. Bài không có máy chấm thì ghi riêng "đã đối chiếu".
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { codeLabApi } from '@/lib/code-lab-api';
import { baoTinhHuong } from '@/components/cuongmini/gan/tinhHuong';
import type { ChuKiemBai } from './chu';
import css from './kiem-bai.module.css';
import { soMau, timCa, type Mau } from './mauKetQua';
import SoHaiBen from './SoHaiBen';
import { DAT_VI, dm, docTuKiem, goiY, laTuKiem } from './soKetQua';

export interface DaDoiChieu { dat: number; tong: number }
const khoa = (id: number) => `codelab.doiChieu.${id}`;
/** Ảnh màn hình to thì thu lại trước khi gửi; trình duyệt không làm được thì gửi nguyên tệp. */
async function thuNho(f: File): Promise<Blob> {
  try { const b = await createImageBitmap(f); const k = Math.min(1, 2000 / b.width, 4000 / b.height); if (k === 1 && f.size < 1_500_000) return f; const c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext('2d')?.drawImage(b, 0, 0, c.width, c.height); return await new Promise((r) => c.toBlob((x) => r(x ?? f), 'image/jpeg', 0.92)); } catch { return f; }
}

export default function KhungDan({ mau, nhapLieu, runOut, exId, tuDoiChieu, isAuthed, t, en }: {
  mau: Mau[]; /** đang ở mục Dán: có ô dán. Không thì chỉ xem mẫu cạnh kết quả gần nhất */ nhapLieu: boolean; /** chữ console vừa chạy trên trang */ runOut: string | null; exId: number; /** bài không có máy chấm */ tuDoiChieu: boolean; isAuthed: boolean; t: ChuKiemBai; en: boolean;
}) {
  const [ca, setCa] = useState(0); const [chu, setChu] = useState<Record<number, string>>({}); const [daSo, setDaSo] = useState<Record<number, string>>({}); const [khop, setKhop] = useState<ReadonlySet<number>>(new Set());
  const [bao, setBao] = useState(''); const [docAnh, setDocAnh] = useState(false); const [ghi, setGhi] = useState<DaDoiChieu | null>(null); const [chep, setChep] = useState(false); const oDan = useRef<HTMLTextAreaElement>(null); const oAnh = useRef<HTMLInputElement>(null); const song = useRef(true); useEffect(() => { song.current = true; return () => { song.current = false; }; }, []);
  const m = mau[Math.min(ca, mau.length - 1)]; const cua = daSo[ca] ?? (runOut || ''); const kq = useMemo(() => soMau(m, cua), [m, cua]);

  useEffect(() => { if (!tuDoiChieu) return undefined; let con = true; if (isAuthed) codeLabApi.getDoiChieu(exId).then((r) => { if (con) setGhi(r.data.data); }).catch(() => {}); else try { const x = JSON.parse(localStorage.getItem(khoa(exId)) ?? 'null') as DaDoiChieu | null; if (x && Number.isInteger(x.dat) && Number.isInteger(x.tong)) setGhi(x); } catch { /* chế độ riêng tư */ } return () => { con = false; }; }, [exId, isAuthed, tuDoiChieu]);

  const tuKiem = tuDoiChieu && laTuKiem(m.ra); const tk = useMemo(() => (tuKiem && daSo[ca] !== undefined ? docTuKiem(daSo[ca]) : null), [tuKiem, daSo, ca]);
  const soVoi = (s: string, tuNhay = true) => {
    if (tuKiem) { const r = docTuKiem(s); setDaSo((x) => ({ ...x, [ca]: s })); setBao(r.dat === null ? t.tkKhong : ''); setKhop(new Set(r.dat ? [ca] : [])); if (r.dat !== null) baoTinhHuong(r.dat ? 'codelab.khopMau' : 'codelab.lechMau', r.dat ? {} : { keo: r.truoc[0] ? dm(`Khối kiểm nói: ${r.truoc[0].slice(0, 90)}`, `The check said: ${r.truoc[0].slice(0, 90)}`) : dm('Chạy lại khối kiểm, đọc dòng báo đầu tiên.', 'Run the check again and read its first message.') }); return; }
    const i = tuNhay ? timCa(mau, s, ca) : ca; setBao(i !== ca ? t.sangCa(i + 1) : ''); if (i !== ca) { setCa(i); setChu((x) => ({ ...x, [ca]: '', [i]: s })); } setDaSo((x) => ({ ...x, [i]: s }));
    const r = soMau(mau[i], s); if (r.trong) { setBao(t.trong); return; } setKhop((k) => { const n = new Set(k); if (r.khop) n.add(i); else n.delete(i); return n; });
    if (r.lech) baoTinhHuong('codelab.lechMau', { keo: goiY(r.lech) }); else baoTinhHuong('codelab.khopMau');
  };
  /* Chữ trong ô đã khác lần so trước: bỏ kết luận cũ, đừng để "giống mẫu" đứng cạnh chữ chưa so. */
  const boSo = (i: number) => { setDaSo((x) => { if (!(i in x)) return x; const n = { ...x }; delete n[i]; return n; }); setKhop((k) => { if (!k.has(i)) return k; const n = new Set(k); n.delete(i); return n; }); };
  const nhanAnh = async (f: File | null | undefined) => {
    if (!f || docAnh) return; if (!isAuthed) { setBao(t.canDangNhap); return; } if (f.size > 25 * 1024 * 1024) { setBao(t.loiAnh.CODELAB_ANH_QUA_LON); return; } setDocAnh(true); setBao(t.dangDocAnh); baoTinhHuong('codelab.nhanAnh');
    try { const r = await codeLabApi.docAnhConsole(await thuNho(f)); if (!song.current) return; const d = r.data.data; setChu((x) => ({ ...x, [ca]: d.chu })); boSo(ca); setBao(`${t.anhXong} ${t.anhCon(d.con)}`); oDan.current?.focus(); }
    catch (e) { if (song.current) setBao(t.loiAnh[(e as { response?: { data?: { code?: string } } })?.response?.data?.code ?? ''] ?? t.loiAnhKhac); } finally { if (song.current) setDocAnh(false); }
  };
  const ghiLai = async () => { const x = { dat: khop.size, tong: mau.length }; try { if (isAuthed) await codeLabApi.putDoiChieu(exId, x); else localStorage.setItem(khoa(exId), JSON.stringify(x)); if (song.current) setGhi(x); } catch { if (song.current) setBao(t.loiGhi); } };
  const l = kq.trong ? null : kq.lech; const soDongMau = kq.hang.filter((h) => h.mong !== null).length;

  return (
    <div className={css.phan}>
      {mau.length > 1 && <div className={css.ca}>{mau.map((_, i) => <button key={i} type="button" aria-pressed={i === ca} data-khop={khop.has(i) || undefined} onClick={() => { setCa(i); setBao(''); }}>{t.ca(i + 1)}</button>)}</div>}
      {!tuKiem && !!m.nhap.trim() && <details className={css.nhap} open={m.nhap.length < 200 || undefined} key={ca}><summary>{m.giaTri ? t.dauVao : t.goVao}</summary><pre>{m.nhap.replace(/\n$/, '')}</pre><button type="button" className={css.chu} onClick={() => { void navigator.clipboard?.writeText(m.nhap).then(() => { setChep(true); window.setTimeout(() => { if (song.current) setChep(false); }, 1500); }).catch(() => {}); }}>{chep ? t.daChep : t.chep}</button></details>}
      {nhapLieu && <div className={css.o}>
        <label htmlFor="cl-kb-dan">{t.oDan}</label>
        <textarea id="cl-kb-dan" ref={oDan} value={chu[ca] ?? ''} placeholder={tuKiem ? t.tkDan : t.oDanGoi} spellCheck={false} autoCapitalize="off" autoCorrect="off" onChange={(e) => { const v = e.target.value; setChu((x) => ({ ...x, [ca]: v })); if (v !== daSo[ca]) boSo(ca); }}
          onPaste={(e) => { const anh = [...e.clipboardData.files].find((f) => f.type.startsWith('image/')); if (anh && !e.clipboardData.getData('text/plain')) { e.preventDefault(); void nhanAnh(anh); return; } /* đợi ô nhận chữ xong rồi so cả ô, không chỉ đoạn vừa dán */ const o = e.currentTarget; window.setTimeout(() => { if (song.current && o.value.trim()) soVoi(o.value); }, 0); }} />
        <div className={css.hangNut}>
          <button type="button" className={css.nut} data-chinh onClick={() => soVoi(chu[ca] ?? '')} disabled={docAnh || !(chu[ca] ?? '').trim()}>{t.so}</button>
          <button type="button" className={css.nut} onClick={() => (isAuthed ? oAnh.current?.click() : setBao(t.canDangNhap))} disabled={docAnh}>{docAnh ? t.dangDocAnh : t.tuAnh}</button>
          {(chu[ca] || daSo[ca]) && <button type="button" className={css.chu} onClick={() => { setChu((x) => ({ ...x, [ca]: '' })); boSo(ca); setBao(''); }}>{t.xoa}</button>}
          <input ref={oAnh} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => { void nhanAnh(e.target.files?.[0]); e.target.value = ''; }} />
        </div>
        <p className={css.nho}>{t.anhGhi}</p>
      </div>}
      {bao && <p role="status">{bao}</p>}
      {tuKiem && (tk && tk.dat !== null ? <div className={css.kq} data-khop={tk.dat} data-cm-tranh role="status">
        <p><b>{tk.dat ? t.tkDat : t.tkChua}</b></p>{!tk.dat && tk.truoc.length > 0 && <><p>{t.tkVi}</p><ul className={css.ds}>{tk.truoc.map((x, i) => <li key={i}><code>{x}</code></li>)}</ul></>}<p className={css.nho}>{tk.dat ? t.tkDatGhi : t.tkBuoc}</p>
      </div> : <p>{t.tkDung} <code>{DAT_VI}</code>.</p>)}
      {!tuKiem && !kq.trong && <div className={css.kq} data-khop={kq.khop} data-cm-tranh role="status">
        {l ? <><p><b>{t.lech(l.dong, l.kieu)}</b> {kq.soLech > 1 && t.conLech(kq.soLech - 1)}</p><p>{goiY(l)[en ? 1 : 0]}</p></> : <><p><b>{t.khop(soDongMau)}</b></p><p className={css.nho}>{t.khopGhi}</p></>}
        {kq.boGo > 0 && <p className={css.nho}>{t.boGo}</p>}
      </div>}
      {!tuKiem && <SoHaiBen kq={kq} t={t} />}
      {!tuKiem && kq.trong && <p className={css.nho}>{t.choDan}</p>}
      {tuDoiChieu && (ghi || khop.size > 0) && <div className={css.hangNut}>
        {khop.size > (ghi && ghi.tong === mau.length ? ghi.dat : 0) && <button type="button" className={css.nut} onClick={() => void ghiLai()}>{tuKiem ? t.tkLuu : t.ghi}</button>}
        {ghi && <p className={css.nho}>{tuKiem ? t.tkDaLuu : `${t.daGhi(ghi.dat, ghi.tong)} ${t.daGhiRo}`}</p>}
      </div>}
    </div>
  );
}
