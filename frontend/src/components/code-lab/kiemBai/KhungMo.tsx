'use client';
/** MỞ TỆP TỪ MÁY: chọn hay kéo thả, đọc trong trình duyệt, đưa vào khung soạn rồi chạy bộ kiểm sẵn có. Nạp muộn cùng napTep.ts. */
import { useEffect, useRef, useState } from 'react';
import { baoTinhHuong } from '@/components/cuongmini/gan/tinhHuong';
import type { ChuKiemBai } from './chu';
import css from './kiem-bai.module.css';
import type { CodeBlock } from '@/types/code-lab';
import type { NgonLam } from '../luotNop';
import { docCacTep, DUOI_NHAN, ghepTep, type KetQuaDoc, type KetQuaGhep } from './napTep';

/** Trang làm bài đưa mã hiện có cho `gop` rồi đặt kết quả vào khung soạn (napTep.ts vì vậy chỉ tải khi mở mục này). `hoi` = câu hỏi trước khi ghi đè. null = người học không muốn thay. */
export type NapVaoKhung = (gop: (files: CodeBlock[], o: { ngonCo: readonly NgonLam[] }) => KetQuaGhep, hoi: (soTep: number) => string) => { ghep: KetQuaGhep; hoanTac: () => void } | null;
const gon = (ds: string[], t: ChuKiemBai) => ds.slice(0, 5).join(', ') + (ds.length > 5 ? t.conNua(ds.length - 5) : '');

export default function KhungMo({ tha, daNhan, nap, coMayCham, coMau, t }: { /** tệp vừa thả vào khung */ tha: File[] | null; daNhan: () => void; nap: NapVaoKhung; coMayCham: boolean; coMau: boolean; t: ChuKiemBai }) {
  const o = useRef<HTMLInputElement>(null); const song = useRef(true); const [dang, setDang] = useState(false); const [bo, setBo] = useState<KetQuaDoc['bo']>([]); const [kq, setKq] = useState<ReturnType<NapVaoKhung>>(null); const [bao, setBao] = useState('');
  useEffect(() => { song.current = true; return () => { song.current = false; }; }, []);
  const mo = async (ds: File[]) => {
    if (!ds.length || dang) return; setDang(true); setBao(t.dangDoc); setKq(null); setBo([]); const r = await docCacTep(ds); if (!song.current) return; setDang(false); setBo(r.bo); if (!r.tep.length) { setBao(t.khongCo); return; }
    const x = nap((files, o) => ghepTep(files, r.tep, o), t.hoiDe); setKq(x); setBao(x ? '' : t.daHuy); if (x) baoTinhHuong('codelab.nhanTep');
  };
  const moMoi = useRef(mo); moMoi.current = mo; useEffect(() => { if (tha) { daNhan(); void moMoi.current(tha); } }, [tha, daNhan]);
  return (
    <div className={css.phan}>
      <div className={css.tha}><span>{t.keoVao}</span><button type="button" className={css.nut} onClick={() => o.current?.click()} disabled={dang}>{kq ? t.chonLai : t.chonTep}</button><input ref={o} type="file" multiple accept={DUOI_NHAN} hidden onChange={(e) => { const ds = [...(e.target.files ?? [])]; e.target.value = ''; void mo(ds); }} /></div>
      <p className={css.nho}>{t.moGhi}</p>
      {bao && <p role="status">{bao}</p>}
      {kq && <div role="status">
        <p>{t.daVao}</p>
        <ul className={css.ds}>{[...kq.ghep.thay.map(({ tu, vao }) => (tu === vao ? vao : `${tu} → ${vao}`)), ...kq.ghep.them].slice(0, 12).map((x) => <li key={x}><code>{x}</code></li>)}</ul>
        {kq.ghep.giuGoc.length > 0 && <p className={css.nho}>{t.giuGoc(gon(kq.ghep.giuGoc, t))}</p>}{kq.ghep.boQua.length > 0 && <p className={css.nho}>{t.boQua(gon(kq.ghep.boQua, t))}</p>}
        <p>{coMayCham ? t.dangChay : coMau ? t.roiDan : ''} <button type="button" className={css.chu} onClick={() => { kq.hoanTac(); setKq(null); setBao(t.daHoanTac); }}>{t.hoanTac}</button></p>
      </div>}
      {bo.length > 0 && <ul className={css.ds}>{bo.slice(0, 8).map((b, i) => <li key={i}><code>{b.ten}</code>: {t.lyDo[b.lyDo]}</li>)}</ul>}
    </div>
  );
}
