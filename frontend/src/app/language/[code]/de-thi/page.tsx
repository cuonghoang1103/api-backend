'use client';
/** /language/<ja|zh|en>/de-thi: bài xếp lớp cho người mới, rồi đề theo cấp từ dễ tới khó. Tiếng Anh: xếp lớp, còn đề IELTS ở phòng thi riêng. */
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { AoTieng } from '@/components/language/ao/AoTieng';
import { useLangUser } from '@/components/language/primitives';
import { useChu, useTieng } from '@/app/language/chu/chung';
import { apiThi } from './api';
import { Bao } from './Bao';
import { CHU_THI } from './chu';
import { tenTrongDe } from './chuDe';
import type { DanhMuc, LuotCu, NnThi, TomTatDe, TomTatNoi } from './kieu';
import { duongDangNhap } from './KetQua';
import { docKetQua, docNhap, docNhapNoi, khoMay, NGUOI_KHACH, soDaLam } from './phien';
import s from './deThi.module.css';

export default function TrangDanhSach() {
  const { code } = useParams<{ code: string }>();
  const nn = (['ja', 'zh', 'en'] as const).find((x) => x === code);
  const tx = useChu(CHU_THI);
  return <AoTieng code={code}>{nn ? <DanhSach key={nn} nn={nn} /> : <p>{tx.chuaCoTieng}</p>}</AoTieng>;
}

type TrenMay = Record<string, { do?: number; doNoi?: boolean; cu?: boolean }>;

function DanhSach({ nn }: { nn: NnThi }) {
  const tx = useChu(CHU_THI), tieng = useTieng();
  const { user, isAuthenticated } = useLangUser();
  const nguoi = isAuthenticated && user ? String(user.id) : NGUOI_KHACH;
  const [d, setD] = useState<DanhMuc | null>(null);
  const [noi, setNoi] = useState<TomTatNoi[]>([]);
  const [lich, setLich] = useState<LuotCu[] | null>(null);
  const [loi, setLoi] = useState(false);
  const [may, setMay] = useState<TrenMay>({});

  const tai = useCallback(() => {
    setLoi(false);
    apiThi.danhMuc(nn).then((x) => {
      setD(x);
      const kho = khoMay(), ra: TrenMay = {};
      for (const e of [x.xepLop, ...x.cap.flatMap((c) => c.de)]) {
        if (!e) continue;
        const p = docNhap(kho, nguoi, e.id);
        ra[e.id] = { do: p ? soDaLam(p) : undefined, doNoi: !!docNhapNoi(kho, nguoi, `${e.id}-giam-khao`), cu: !!docKetQua(kho, nguoi, e.id) };
      }
      setMay(ra);
    }).catch(() => setLoi(true));
    if (nn === 'zh') apiThi.danhMucNoi(nn).then((x) => setNoi(x.items)).catch(() => setNoi([]));
    if (nguoi === NGUOI_KHACH) setLich(null); else apiThi.lichSu(nn).then((x) => setLich(x.items)).catch(() => setLich(null));
  }, [nn, nguoi]);
  useEffect(tai, [tai]);
  // Từ trang kết quả xếp lớp sang đúng cấp: danh sách vẽ sau khi tải nên trình duyệt không tự cuộn tới neo.
  useEffect(() => { if (d && location.hash.startsWith('#cap-')) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView(); }, [d]);

  const xl = d?.xepLop;
  // Đề IELTS có phòng thi riêng với đủ dạng câu hỏi; trang này chỉ mở JLPT, HSK, HSKK và đề môn JPD.
  const cap = nn === 'en' ? [] : (d?.cap ?? []).filter((c) => c.de.length);
  const kyThi = cap.filter((c) => c.kyThi !== 'JPD'), mon = cap.filter((c) => c.kyThi === 'JPD');

  const motDe = (e: TomTatDe) => {
    const laNoi = e.kyThi === 'HSKK', m = may[e.id] ?? {}, tn = noi.find((x) => x.id === `${e.id}-giam-khao`);
    const cao = laNoi ? tn?.diemCaoNhat : e.diemCaoNhat, dangDo = laNoi ? m.doNoi : m.do !== undefined;
    const ghi = laNoi ? (m.doNoi ? tx.dangDoNoi : '') : m.do !== undefined ? tx.dangDo(m.do, e.soCau) : '';
    return (
      <li key={e.id}>
        <Link href={`/language/${nn}/de-thi/${e.id}${laNoi ? '-giam-khao' : ''}`} className={s.dong}>
          <span className={s.dongTen}>{tenTrongDe(e.ten, tieng)}</span>
          <span className={s.dongMo}>{laNoi ? tx.cauNoi(e.soCau) : tx.cau(e.soCau)}, {tx.phut(laNoi ? 17 : e.phut)}{e.diemDat > 0 ? `, ${tx.dat(e.diemDat, e.diemToiDa)}` : ''}. {laNoi ? tx.thiNoi : e.phan.some((p) => p.kyNang === 'nghe') ? tx.coNghe : tx.khongNghe}.</span>
          {(ghi || cao != null) && <span className={s.dongGhi}>{ghi || tx.caoNhat(cao!, e.diemToiDa)}</span>}
          <span className={s.dongMoNut} aria-hidden>{dangDo ? tx.lamTiep : tx.moDe}</span>
        </Link>
      </li>
    );
  };
  const nhom = (ten: string, ds: typeof cap) => ds.length > 0 && (
    <section>
      <h2>{ten}</h2>
      {ds.map((c) => (
        <div key={c.cap} id={`cap-${c.cap}`} className={s.capKhoi}>
          <h3>{tx.capSo[c.cap] ?? (c.kyThi === 'HSK' ? c.cap.replace(/^HSK/, 'HSK ') : `${c.kyThi} ${c.cap}`)}</h3>
          <ul>{c.de.map(motDe)}</ul>
        </div>
      ))}
    </section>
  );

  return (
    <div className={s.danhSach}>
      <h1>{tx.tieuDe[nn]}</h1>
      <p className={s.dan}>{tx.dan[nn]}</p>
      <p className={s.nhac}>{tx.tuSoan[nn]}</p>
      {loi && !d && <Bao chu={tx.loiTai} nn={nn} onLai={tai} oDanhSach />}
      {!d && !loi && <p className={s.dan} role="status">{tx.dangTai}</p>}

      {xl && (
        <section className={s.xepLop}>
          <div>
            <h2>{tx.xepLopHoi}</h2>
            <p>{tx.xepLopMo(xl.soCau, xl.phut)}</p>
            {may[xl.id]?.do !== undefined && <p className={s.dongGhi}>{tx.dangDo(may[xl.id].do!, xl.soCau)}</p>}
          </div>
          <Link className={s.nutChinh} href={`/language/${nn}/de-thi/${xl.id}`}>{may[xl.id]?.do !== undefined ? tx.lamTiep : may[xl.id]?.cu ? tx.xemLai : tx.xepLopNut}</Link>
        </section>
      )}
      {nn === 'en' && <section className={s.xepLop}><div><h2>{tx.ielts}</h2><p>{tx.ieltsMo}</p></div><Link className={s.nutPhu} href="/language/en/ielts/thi-may">{tx.ieltsNut}</Link></section>}
      {nguoi === NGUOI_KHACH && d && <p className={s.bao}>{tx.khach} <Link href={duongDangNhap(nn)}>{tx.dangNhap}</Link></p>}

      {nhom(tx.theoKyThi, kyThi)}
      {nhom(tx.theoMon, mon)}

      {lich && nn !== 'en' && (
        <section>
          <h2>{tx.lichSu}</h2>
          {lich.length ? (
            <ul className={s.lich}>
              {lich.slice(0, 8).map((l) => (
                <li key={l.luotId}>
                  <span>{tenTrongDe(l.tenDe, tieng)}</span>
                  <b>{l.xepLop ? tx.mucGoiY(l.xepLop.cap.replace(/^HSK(\d)/, 'HSK $1')) : `${l.diem}/${l.diemToiDa}`}</b>
                  <small>{new Date(l.nopLuc).toLocaleDateString(tieng === 'vi' ? 'vi-VN' : 'en-GB')}</small>
                </li>
              ))}
            </ul>
          ) : <p className={s.nhac}>{tx.lichSuTrong}</p>}
        </section>
      )}
    </div>
  );
}
