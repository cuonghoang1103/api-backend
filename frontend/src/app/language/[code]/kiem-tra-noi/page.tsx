'use client';
/**
 * /language/en/kiem-tra-noi: ba bài tự kiểm tra nói A2, B1, B2 (29/12/2026). Chạy trọn trên máy người học: ghi âm, đọc câu hỏi, tự chấm;
 * không gọi máy chủ, không cần đăng nhập. Máy chỉ biết có tiếng hay không và nói bao lâu; đúng sai do người học tự đối chiếu.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { AoTieng } from '@/components/language/ao/AoTieng';
import { useChu } from '@/app/language/chu/chung';
import { CHU_KIEM_TRA_NOI } from '@/app/language/chu/kiemTraNoi';
import { khoMay } from '../de-thi/phien';
import { CAC_CAP, CAC_PHAN, DIEM_TOI_DA, docLanTruoc, type BaiKiemTra, type CapNoi, type LanTruoc } from './kieu';
import { Phong, type TraLoi } from './Phong';
import { TuCham } from './TuCham';
import s from '../de-thi/deThi.module.css';

const NAP: Record<CapNoi, () => Promise<{ default: unknown }>> = { A2: () => import('./bai/a2.json'), B1: () => import('./bai/b1.json'), B2: () => import('./bai/b2.json') };

export default function TrangKiemTraNoi() {
  const code = String(useParams().code);
  const tx = useChu(CHU_KIEM_TRA_NOI);
  if (code !== 'en') return <AoTieng code={code}><p className={s.dan}>{tx.chiTiengAnh}</p><p><Link className={s.lien} href="/language/en/kiem-tra-noi">{tx.moBai}</Link></p></AoTieng>;
  return <AoTieng code="en"><KiemTraNoi /></AoTieng>;
}

function KiemTraNoi() {
  const tx = useChu(CHU_KIEM_TRA_NOI);
  const [cap, setCap] = useState<CapNoi | null>(null);
  const [cu, setCu] = useState<Partial<Record<CapNoi, LanTruoc>>>({});
  const chon = (c: CapNoi | null) => { setCap(c); window.scrollTo({ top: 0 }); };
  useEffect(() => { if (!cap) setCu(docLanTruoc(khoMay())); }, [cap]);
  if (cap) return <MotBai key={cap} cap={cap} onVe={() => chon(null)} />;
  return (
    <div className={s.danhSach}>
      <h1>{tx.tieuDe}</h1>
      <p className={s.dan}>{tx.mo}</p>
      <p className={s.nhac}>{tx.tuCham}</p>
      <section>
        <ul>
          {CAC_CAP.map((c) => (
            <li key={c}>
              <button type="button" className={s.dong} style={{ width: '100%', textAlign: 'left' }} onClick={() => chon(c)}>
                <span className={s.dongTen}>{tx.tenBai(c)}</span>
                <span className={s.dongMo}>{tx[`moTa${c}`]}</span>
                {cu[c] && <span className={s.dongGhi}>{tx.lanTruoc(cu[c].tong, DIEM_TOI_DA)}</span>}
                <span className={s.dongMoNut}>{tx.chonBai}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function MotBai({ cap, onVe }: { cap: CapNoi; onVe: () => void }) {
  const tx = useChu(CHU_KIEM_TRA_NOI);
  const [bai, setBai] = useState<BaiKiemTra | null>(null);
  const [hong, setHong] = useState(false);
  const [ghi, setGhi] = useState(true);
  const [man, setMan] = useState<'vao' | 'lam' | 'cham'>('vao');
  const [traLoi, setTraLoi] = useState<Record<string, TraLoi>>({});
  // Địa chỉ blob của các bản ghi: thu lại khi làm lại từ đầu và khi rời trang.
  const url = useRef<string[]>([]);
  const thuBlob = () => { url.current.forEach((u) => URL.revokeObjectURL(u)); url.current = []; };
  useEffect(() => thuBlob, []);

  const con = useRef(true);
  const tai = useCallback(() => {
    setHong(false);
    NAP[cap]().then((m) => { if (con.current) setBai(m.default as BaiKiemTra); }).catch(() => { if (con.current) setHong(true); });
  }, [cap]);
  useEffect(() => { con.current = true; tai(); return () => { con.current = false; }; }, [tai]);

  if (hong) return <div className={s.gioiThieu}><p className={s.bao} role="alert">{tx.loiTai}</p><div className={s.hang}><button type="button" className={s.nutChinh} onClick={tai}>{tx.thuLai}</button><button type="button" className={s.nutPhu} onClick={onVe}>{tx.veDanhSach}</button></div></div>;
  if (!bai) return <p className={s.dan} role="status">{tx.dangTai}</p>;

  const veVao = () => { thuBlob(); setTraLoi({}); setMan('vao'); window.scrollTo({ top: 0 }); };
  if (man === 'lam') {
    return (
      <Phong bai={bai} ghiAm={ghi} onThoat={veVao}
        onTraLoi={(id, x) => { if (x.url) url.current.push(x.url); setTraLoi((c) => ({ ...c, [id]: x })); }}
        onXong={() => { setMan('cham'); window.scrollTo({ top: 0 }); }} />
    );
  }
  if (man === 'cham') return <TuCham bai={bai} traLoi={traLoi} onLai={veVao} onVe={onVe} />;

  return (
    <div className={s.gioiThieu}>
      <p><button type="button" className={s.chuNut} onClick={onVe}>{tx.veDanhSach}</button></p>
      <h1>{tx.tenBai(cap)}</h1>
      <p className={s.dan}>{tx[`moTa${cap}`]}</p>
      <section>
        <h2>{tx.gomCo}</h2>
        <ul className={s.phanDs}>
          {CAC_PHAN.map((p) => {
            const ds = bai.cau.filter((c) => c.phan === p), c = ds[0];
            return <li key={p}><span>{tx[`phan_${p}`]}</span><b>{tx.soCau(ds.length)}</b><small>{c.giayChuanBi ? tx.giayCaHai(c.giayChuanBi, c.giayNoi) : tx.giayNoi(c.giayNoi)}</small></li>;
          })}
        </ul>
      </section>
      <fieldset className={s.cheDo}>
        <legend>{tx.cachLam}</legend>
        {[true, false].map((x) => (
          <label key={String(x)} data-chon={ghi === x || undefined}>
            <input type="radio" name="cach-lam" checked={ghi === x} onChange={() => setGhi(x)} />
            <span><b>{x ? tx.coGhi : tx.khongGhi}</b>{x ? tx.coGhiMo : tx.khongGhiMo}</span>
          </label>
        ))}
      </fieldset>
      {ghi && <p className={s.nhac}>{tx.rieng}</p>}
      <p className={s.nhac}>{tx.tuCham}</p>
      <div className={s.hang}><button type="button" className={s.nutChinh} onClick={() => setMan('lam')}>{tx.batDau}</button></div>
    </div>
  );
}
