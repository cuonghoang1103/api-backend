'use client';
/** /language/<ja|zh|en>/de-thi/<đề>: giới thiệu, phòng thi, kết quả. Đề nói HSKK (đuôi -giam-khao) sang PhongNoi. */
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { AoTieng } from '@/components/language/ao/AoTieng';
import { useLangUser } from '@/components/language/primitives';
import { useChu, useTieng } from '@/app/language/chu/chung';
import { apiThi, hetLuot, maLoi } from '../api';
import { chiaKhoi, docKetQua, docNhap, ghiKetQua, ghiNhap, khoMay, NGUOI_KHACH, phienMoi, soDaLam, xoaNhap, type BaiDaNop, type CheDo, type Phien } from '../phien';
import { CHU_THI } from '../chu';
import { tenTrongDe } from '../chuDe';
import { duongDangNhap, KetQua, type TrangLuu } from '../KetQua';
import type { DeThi, NnThi, TomTatDe } from '../kieu';
import { PhongNoi } from '../PhongNoi';
import { PhongThi } from '../PhongThi';
import { Bao, ngayMo } from '../Bao';
import s from '../deThi.module.css';

export default function TrangDe() {
  const { code, id } = useParams<{ code: string; id: string }>();
  const nn = (['ja', 'zh', 'en'] as const).find((x) => x === code);
  const tx = useChu(CHU_THI);
  if (!nn) return <AoTieng code={code}><p>{tx.chuaCoTieng}</p></AoTieng>;
  return <AoTieng code={nn}>{/^hskk-/.test(id) ? <PhongNoi id={/-giam-khao$/.test(id) ? id : `${id}-giam-khao`} nn={nn} /> : <MotDe id={id} nn={nn} />}</AoTieng>;
}

type Man = { o: 'vao' } | { o: 'lam'; p: Phien } | { o: 'gui' } | { o: 'kq'; p: Pick<Phien, 'traLoi' | 'cheDo'>; luu: TrangLuu; hang: number | null };

function MotDe({ id, nn }: { id: string; nn: NnThi }) {
  const tx = useChu(CHU_THI), tieng = useTieng();
  const { user, isAuthenticated } = useLangUser();
  const nguoi = isAuthenticated && user ? String(user.id) : NGUOI_KHACH;
  const [de, setDe] = useState<DeThi | null>(null);
  const [tom, setTom] = useState<{ de: TomTatDe; hetTuan: string } | null>(null);
  const [loi, setLoi] = useState<'mang' | 'khong' | null>(null);
  const [nhap, setNhap] = useState<Phien | null>(null);
  const [cu, setCu] = useState<BaiDaNop | null>(null);
  const [man, setMan] = useState<Man>({ o: 'vao' });
  const [cheDo, setCheDo] = useState<CheDo>('thi');
  const [dangGui, setDangGui] = useState(false);

  const tai = useCallback(() => {
    setLoi(null);
    apiThi.de(id).then((d) => { if (d.nn === nn) setDe(d); else setLoi('khong'); }).catch((e) => setLoi(maLoi(e) === 404 ? 'khong' : 'mang'));
  }, [id, nn]);
  // Đăng nhập xong thì lời giải của gói Pro mở ra, nên tải lại theo người.
  useEffect(() => { tai(); }, [tai, nguoi]);
  useEffect(() => {
    if (nguoi === NGUOI_KHACH) { setTom(null); return; }
    let con = true;
    apiThi.danhMuc(nn).then((d) => { const t = [d.xepLop, ...d.cap.flatMap((c) => c.de)].find((x) => x?.id === id); if (con && t) setTom({ de: t, hetTuan: d.hetTuanLuc }); })
      .catch(() => { /* chỉ để báo trước lượt; phòng thi vẫn tự xử lý khi máy chủ từ chối */ });
    return () => { con = false; };
  }, [nn, id, nguoi]);
  const docMay = useCallback(() => { setNhap(docNhap(khoMay(), nguoi, id)); setCu(docKetQua(khoMay(), nguoi, id)); }, [nguoi, id]);
  useEffect(docMay, [docMay]);

  /** Gửi lên máy chủ; hỏng thì giữ nguyên câu trả lời trên máy để gửi lại, không cho sửa. */
  const gui = useCallback(async (p: Phien) => {
    const kho = khoMay();
    const xong = (luu: TrangLuu, hang: number | null) => {
      const giay = Math.round(Object.values(p.daDung).reduce((a, b) => a + b, 0) / 1000);
      ghiKetQua(kho, nguoi, id, { cheDo: p.cheDo, traLoi: p.traLoi, giay, luu: luu === 'luu', hang, luc: Date.now() });
      xoaNhap(kho, nguoi, id); setNhap(null);
      setMan({ o: 'kq', p, luu, hang });
    };
    if (p.cheDo === 'luyen' || !soDaLam(p)) { xong('luyen', null); return; } // chưa trả lời câu nào: không tạo lượt trên máy chủ
    if (nguoi === NGUOI_KHACH) { xong('khach', null); return; }
    if (p.khongLuu) { xong('het-luot', null); return; }
    setDangGui(true);
    let luotId = p.luotId;
    try {
      luotId ??= (await apiThi.batDau(id)).luotId;
      const r = await apiThi.nop(luotId, p.traLoi);
      xong('luu', r.hangTuan);
    } catch (e) {
      if (hetLuot(e)) xong('het-luot', null);
      else {
        const giu = { ...p, luotId, choGui: true };
        ghiNhap(kho, nguoi, giu); setNhap(giu);
        setMan({ o: 'kq', p: giu, luu: 'chua-gui', hang: null });
      }
    } finally { setDangGui(false); }
  }, [id, nguoi]);
  const onNop = useCallback((p: Phien) => { setMan({ o: 'gui' }); void gui(p); }, [gui]);
  const veVao = () => { docMay(); setMan({ o: 'vao' }); window.scrollTo({ top: 0 }); };

  if (loi) return <Bao chu={loi === 'khong' ? tx.khongCo : tx.loiTai} nn={nn} onLai={loi === 'mang' ? tai : undefined} />;
  if (!de) return <p className={s.dan} role="status">{tx.dangTai}</p>;
  if (man.o === 'gui') return <p className={s.dan} role="status">{tx.dangNop}</p>;
  if (man.o === 'lam') return <PhongThi de={de} dau={man.p} nguoi={nguoi} dangNhap={isAuthenticated} onNop={onNop} onThoat={veVao} />;
  if (man.o === 'kq') return <KetQua de={de} traLoi={man.p.traLoi} luu={man.luu} hang={man.hang} dangGui={dangGui} onGuiLai={() => { if (nhap) void gui(nhap); }} onLamLai={() => { setCheDo(man.p.cheDo); veVao(); }} />;

  const xep = de.kyThi === 'XEP-LOP', khoi = chiaKhoi(de), tong = khoi.reduce((a, k) => a + k.cau.length, 0), phut = khoi.reduce((a, k) => a + k.phut, 0);
  const coNghe = khoi.some((k) => k.cau.some((c) => c.cau.nghe || c.nhom.nghe));
  const het = tom?.de.duocThi === false;
  const cd: CheDo = xep ? 'thi' : het ? 'luyen' : cheDo;

  return (
    <div className={s.gioiThieu}>
      <p><Link className={s.lien} href={`/language/${nn}/de-thi`}>{tx.veDanhSach}</Link></p>
      <h1>{tenTrongDe(de.ten, tieng)}</h1>
      <p className={s.dan}>{tx.cau(tong)}, {tx.phut(phut)}{de.diemDat > 0 ? `, ${tx.dat(de.diemDat, de.phan.reduce((a, p) => a + p.diemToiDa, 0))}` : ''}.</p>
      <p className={s.nhac}>{tx.tuSoan[nn]}</p>

      {nhap ? (
        <section className={s.dangDo}>
          <h2>{nhap.choGui ? tx.choGui : tx.dangDoHoi}</h2>
          <p>{nhap.choGui ? tx.choGuiMo : tx.dangDoMo(soDaLam(nhap), tong, nhap.cheDo === 'thi')}</p>
          <div className={s.hang}>
            <button type="button" className={s.nutChinh} onClick={() => (nhap.choGui ? onNop(nhap) : setMan({ o: 'lam', p: nhap }))}>{nhap.choGui ? tx.guiLai : tx.lamTiep}</button>
            {nhap.choGui && <button type="button" className={s.nutPhu} onClick={() => setMan({ o: 'kq', p: nhap, luu: 'chua-gui', hang: null })}>{tx.xemKetQua}</button>}
            <button type="button" className={s.chuNut} onClick={() => { xoaNhap(khoMay(), nguoi, id); setNhap(null); }}>{tx.boBai}</button>
          </div>
        </section>
      ) : (
        <>
          {!xep && (
            <section>
              <h2>{tx.gomCo}</h2>
              <ul className={s.phanDs}>{khoi.map((k) => <li key={k.id}><span>{tenTrongDe(k.ten, tieng)}</span><b>{tx.phut(k.phut)}</b><small>{tx.cau(k.cau.length)}</small></li>)}</ul>
            </section>
          )}
          {xep ? <p className={s.dan}>{tx.moXep}</p> : (
            <fieldset className={s.cheDo}>
              <legend>{tx.chonThi}</legend>
              {(['thi', 'luyen'] as const).map((x) => (
                <label key={x} data-chon={cd === x || undefined}>
                  <input type="radio" name="che-do" checked={cd === x} disabled={x === 'thi' && het} onChange={() => setCheDo(x)} />
                  <span><b>{x === 'thi' ? tx.cheDoThi : tx.cheDoLuyen}</b>{x === 'thi' ? tx.moThi : tx.moLuyen}</span>
                </label>
              ))}
            </fieldset>
          )}
          {het && !xep && <p className={s.bao}>{tx.hetLuot(ngayMo(tom!.hetTuan, tieng))} <Link href="/pro">{tx.xemPro}</Link></p>}
          {coNghe && <p className={s.nhac}>{tx.coTai}</p>}
          {tx.loiGiaiViet && <p className={s.nhac}>{tx.loiGiaiViet}</p>}
          {nguoi === NGUOI_KHACH && <p className={s.nhac}>{tx.khach} <Link href={duongDangNhap(nn, id)}>{tx.dangNhap}</Link></p>}
          <div className={s.hang}>
            <button type="button" className={s.nutChinh} onClick={() => setMan({ o: 'lam', p: phienMoi(de.id, cd) })}>{xep ? tx.batDauXep : cd === 'thi' ? tx.batDauThi : tx.batDauLuyen}</button>
            {cu && <button type="button" className={s.nutPhu} onClick={() => setMan({ o: 'kq', p: cu, luu: cu.cheDo === 'luyen' ? 'luyen' : cu.luu ? 'luu' : nguoi === NGUOI_KHACH ? 'khach' : 'het-luot', hang: cu.hang })}>{tx.xemLai}</button>}
          </div>
        </>
      )}
    </div>
  );
}
