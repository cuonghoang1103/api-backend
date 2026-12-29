'use client';
/** Một câu hỏi: lời dẫn, đoạn văn, bài nghe, câu và chỗ trả lời. Dùng cho cả lúc thi, lúc luyện và lúc xem lại. */
import { useId } from 'react';
import Link from 'next/link';
import { Check, X } from 'lucide-react';
import { useChu, useTieng } from '@/app/language/chu/chung';
import { CHU_THI } from './chu';
import { chuDapAn, chuLuaChon, CO_CJK, tachLuaChon } from './chuDe';
import { daTraLoi, dungCau, type CauCoCho } from './cham';
import { AnhDe, DongChu, KhoiDe, maChu, MotDong } from './DongChu';
import type { NnThi } from './kieu';
import { NutNgheDe } from './NutNgheDe';
import { khoaNghe, soLuotDoc, type CheDo, type LuotNghe } from './phien';
import s from './deThi.module.css';

/** Câu trả lời của người học viết thành chữ. */
export function chuTraLoi(c: CauCoCho['cau'], tl: number | string | undefined, nn: 'vi' | 'en'): string {
  return c.kieu === 'chon' && typeof tl === 'number' ? chuLuaChon(c.luaChon?.[tl] ?? '', nn) : String(tl ?? '');
}

export function CauHoi({ c, nn, tl, xep, cheDo, luot, khoa, hien, onChon, onDien, onXep, onLuot }: {
  c: CauCoCho; nn: NnThi; tl?: number | string; xep?: number[]; cheDo: CheDo; luot?: LuotNghe;
  /** Không cho đổi câu trả lời nữa. */ khoa?: boolean; /** Tô đúng sai và hiện lời giải. */ hien?: boolean;
  onChon?: (i: number | undefined) => void; onDien?: (x: string) => void; onXep?: (thuTu: number[]) => void; onLuot?: (khoa: string, l: LuotNghe) => void;
}) {
  const tx = useChu(CHU_THI), tieng = useTieng(), ma = useId();
  const { cau, nhom } = c, kn = khoaNghe(c), loi = cau.nghe ?? nhom.nghe;
  const dai = (cau.luaChon ?? []).some((x) => x.length > 60);
  const chon = xep ?? [];
  return (
    <div className={s.cau} data-doan={nhom.doan ? '' : undefined}>
      <div className={s.nguCanh}>
        <p className={s.huongDan}>{nhom.huongDan}</p>
        {nhom.doan && <div className={s.doan} lang={maChu(nn)}><DongChu chu={nhom.doan} nn={nn} /></div>}
      </div>
      <div className={s.hoi}>
        {loi && kn && <NutNgheDe key={kn} loi={loi} soLuot={soLuotDoc(c)} cheDo={cheDo} luot={luot} chung={!cau.nghe} onLuot={(l) => onLuot?.(kn, l)} />}
        {cau.anh && <AnhDe key={cau.anh} slug={cau.anh} ta={cau.de ?? ''} />}
        {cau.de && <KhoiDe de={cau.de} nn={nn} />}

        {cau.kieu === 'chon' && (
          <fieldset className={s.luaChon} data-dai={dai || undefined} data-anh={cau.anhLuaChon ? '' : undefined}>
            <legend className="sr-only">{tx.chonMot}</legend>
            {(cau.luaChon ?? []).map((x, i) => {
              const d = tachLuaChon(chuLuaChon(x, tieng)), dc = tl === i, dung = hien && cau.dapAn === i, sai = hien && dc && !dung;
              return (
                <label key={i} className={s.lc} data-chon={dc || undefined} data-dung={dung || undefined} data-sai={sai || undefined} data-cjk={CO_CJK.test(x) || undefined}>
                  <input type="radio" name={ma} checked={dc} disabled={khoa} onChange={() => onChon?.(i)} />
                  <span className={s.lcSo} aria-hidden>{dung ? <Check size={18} /> : sai ? <X size={18} /> : i + 1}</span>
                  <span className={s.lcChu}>
                    {cau.anhLuaChon?.[i] && <AnhDe slug={cau.anhLuaChon[i]!} ta="" nho />}
                    <MotDong d={d} nn={nn} />
                  </span>
                  {(dung || sai) && <span className="sr-only">{dung ? tx.dapAn : tx.saiRoi}</span>}
                </label>
              );
            })}
            {daTraLoi(tl) && !khoa && <button type="button" className={s.chuNut} onClick={() => onChon?.(undefined)}>{tx.boChon}</button>}
          </fieldset>
        )}

        {cau.kieu === 'sapXep' && cau.manh && (
          <div className={s.sapXep}>
            {!khoa && <p className={s.nhac}>{tx.xepManh}</p>}
            <div className={s.cauGhep} aria-label={tx.cauCuaBan} role="group" lang={maChu(nn)}>
              {chon.map((i, vt) => <button key={i} type="button" className={s.manh} disabled={khoa} onClick={() => onXep?.(chon.filter((_, k) => k !== vt))}>{cau.manh![i]}</button>)}
            </div>
            {!khoa && (
              <div className={s.khoManh} aria-label={tx.manhCon} role="group" lang={maChu(nn)}>
                {cau.manh.map((m, i) => <button key={i} type="button" className={s.manh} disabled={chon.includes(i)} onClick={() => onXep?.([...chon, i])}>{m}</button>)}
              </div>
            )}
            {!khoa && chon.length > 0 && <button type="button" className={s.chuNut} onClick={() => onXep?.([])}>{tx.xoaManh}</button>}
          </div>
        )}

        {cau.kieu === 'dien' && (
          <label className={s.dien}>
            <span>{tx.goO}</span>
            <input type="text" lang={maChu(nn)} value={String(tl ?? '')} disabled={khoa} maxLength={40} autoComplete="off" autoCapitalize="off" spellCheck={false} onChange={(e) => onDien?.(e.target.value)} />
            {!khoa && <small>{tx.goONhac}</small>}
          </label>
        )}

        {hien && <LoiGiai c={c} nn={nn} tl={tl} />}
      </div>
    </div>
  );
}

/** Đúng hay sai, đáp án, lời bài nghe và lời giải. */
export function LoiGiai({ c, nn, tl }: { c: CauCoCho; nn: NnThi; tl?: number | string }) {
  const tx = useChu(CHU_THI), tieng = useTieng();
  const { cau, nhom } = c, dung = dungCau(cau, tl), co = daTraLoi(tl), loi = cau.nghe ?? nhom.nghe;
  return (
    <div className={s.loiGiai} data-dung={dung || undefined}>
      <p className={s.phan} role="status">{dung ? <Check size={20} aria-hidden /> : <X size={20} aria-hidden />}{dung ? tx.dungRoi : co ? tx.saiRoi : tx.chuaTraLoi}</p>
      {!dung && (
        <dl>
          {co && <><dt>{tx.banChon}</dt><dd><MotDong d={tachLuaChon(chuTraLoi(cau, tl, tieng))} nn={nn} /></dd></>}
          <dt>{tx.dapAn}</dt><dd><MotDong d={tachLuaChon(chuLuaChon(chuDapAn(cau), tieng))} nn={nn} /></dd>
        </dl>
      )}
      {loi && <details><summary>{tx.loiNghe}</summary>{loi.map((x, i) => <p key={i} lang={maChu(nn)} className={s.loiNghe}>{x.t}</p>)}</details>}
      {cau.giaiThich ? <p className={s.giai}>{cau.giaiThich}</p> : <p className={s.nhac}>{tx.giaiPro} <Link href="/pro">{tx.xemPro}</Link></p>}
    </div>
  );
}
