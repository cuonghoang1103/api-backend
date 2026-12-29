'use client';
/**
 * Thi nói HSKK. Giám khảo đọc bằng giọng máy chủ, người học trả lời vào micro, máy chép lời ngay trong lúc sang câu sau; cuối buổi
 * máy chủ chấm trên CHỮ. Luyện: từng câu một, nghe lại giọng mình, xem câu mẫu.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Mic, Square, Volume2, X } from 'lucide-react';
import { stopAudio } from '@/components/sach-hoc/audio';
import { useMicro } from '@/components/sach-hoc/useMicro';
import { useLangUser } from '@/components/language/primitives';
import { loiMayChu, useChu, useTieng } from '@/app/language/chu/chung';
import { GhiChuTiengViet } from '@/app/language/chu/GhiChuTiengViet';
import { apiThi, hetLuot, maLoi } from './api';
import { Bao } from './Bao';
import { CHU_THI } from './chu';
import { mauNoi, tachDe, tenTrongDe } from './chuDe';
import { MotDong } from './DongChu';
import { Hop, Phu } from './Hop';
import { hocTiep } from './hocTiep';
import { duongDangNhap, HocTiep } from './KetQua';
import type { BuocNoi, ChamCau, DeNoi, DeThi, KetQuaNoi, NnThi } from './kieu';
import { phatLoi } from './nghe';
import { docNhapNoi, ghiNhapNoi, hienGio, khoMay, NGUOI_KHACH, noiTrong, xoaNhapNoi, type CauNoi, type PhienNoi } from './phien';
import s from './deThi.module.css';

const doc = (b: BuocNoi) => [{ g: 'zh-nu' as const, t: b.loi }];
const viec = (b: BuocNoi, tx: (typeof CHU_THI)['vi']['noi']) => (b.khongCham ? tx.thuGiong : b.kieu === 'nhacLai' ? tx.nhacLai : b.kieu === 'noiDai' ? tx.noiDai : tx.traLoi);

export function PhongNoi({ id, nn }: { id: string; nn: NnThi }) {
  const tx = useChu(CHU_THI), n = tx.noi, tieng = useTieng();
  const { user, isAuthenticated } = useLangUser();
  const nguoi = isAuthenticated && user ? String(user.id) : NGUOI_KHACH;
  const [de, setDe] = useState<DeNoi | null>(null);
  const [goc, setGoc] = useState<DeThi | null>(null);
  const [loi, setLoi] = useState<'mang' | 'khong' | null>(null);
  const [het, setHet] = useState(false);
  const [nhap, setNhap] = useState<PhienNoi | null>(null);
  const [man, setMan] = useState<{ o: 'vao' } | { o: 'thi'; p: PhienNoi } | { o: 'luyen' } | { o: 'kq'; kq: KetQuaNoi; banGhi: CauNoi[] }>({ o: 'vao' });

  const tai = useCallback(() => {
    setLoi(null);
    apiThi.deNoi(id).then((d) => { setDe(d); if (d.nguon) apiThi.de(d.nguon).then(setGoc).catch(() => { /* thiếu câu mẫu, bài vẫn thi được */ }); })
      .catch((e) => setLoi(maLoi(e) === 404 ? 'khong' : 'mang'));
  }, [id]);
  useEffect(tai, [tai]);
  useEffect(() => {
    if (nguoi === NGUOI_KHACH) { setHet(false); return; }
    let con = true;
    apiThi.danhMucNoi(nn).then((d) => { if (con) setHet(d.items.find((x) => x.id === id)?.duocThi === false); }).catch(() => { /* máy chủ vẫn kiểm lại lúc mở lượt */ });
    return () => { con = false; };
  }, [nn, id, nguoi]);
  const docMay = useCallback(() => setNhap(docNhapNoi(khoMay(), nguoi, id)), [nguoi, id]);
  useEffect(docMay, [docMay]);
  const ve = () => { docMay(); setMan({ o: 'vao' }); window.scrollTo({ top: 0 }); };

  if (loi) return <Bao chu={loi === 'khong' ? tx.khongCo : tx.loiTai} nn={nn} onLai={loi === 'mang' ? tai : undefined} />;
  if (!de) return <p className={s.dan} role="status">{tx.dangTai}</p>;
  if (man.o === 'thi') return <BuoiThi de={de} dau={man.p} nguoi={nguoi} onXong={(kq, banGhi) => { setMan({ o: 'kq', kq, banGhi }); setNhap(null); window.scrollTo({ top: 0 }); }} onThoat={ve} onHetLuot={() => { setHet(true); ve(); }} />;
  if (man.o === 'luyen') return <Luyen de={de} mau={mauNoi(de, goc)} dangNhap={isAuthenticated} onThoat={ve} />;
  if (man.o === 'kq') return <KetQuaHskk de={de} kq={man.kq} banGhi={man.banGhi} mau={mauNoi(de, goc)} onLai={ve} />;

  const khach = nguoi === NGUOI_KHACH;
  return (
    <div className={s.gioiThieu}>
      <p><Link className={s.lien} href={`/language/${nn}/de-thi`}>{tx.veDanhSach}</Link></p>
      <h1>{n.tren}</h1>
      <p className={s.dan}>{tenTrongDe(de.ten, tieng)}: {tx.cauNoi(de.buoc.filter((b) => b.giayNoi > 0 && !b.khongCham).length)}, {tx.phut(de.phut)}, {tx.dat(de.diemDat, de.diemToiDa)}.</p>
      <p className={s.nhac}>{tx.tuSoan[nn]}</p>
      <p className={s.dan}>{n.cachThi} {n.chuanBi} {n.cauDau}</p>
      <p className={s.nhac}>{n.guiAm}</p>
      {nhap && !khach ? (
        <section className={s.dangDo}>
          <h2>{n.dangDo}</h2>
          <p>{n.dangDoMo(nhap.banGhi.filter((x) => x.text).length)}</p>
          <div className={s.hang}>
            <button type="button" className={s.nutChinh} onClick={() => setMan({ o: 'thi', p: nhap })}>{tx.lamTiep}</button>
            <button type="button" className={s.chuNut} onClick={() => { xoaNhapNoi(khoMay(), nguoi, id); setNhap(null); }}>{tx.boBai}</button>
          </div>
        </section>
      ) : (
        <>
          {khach && <p className={s.bao}>{n.canDangNhap}</p>}
          {het && <p className={s.bao}>{n.hetLuot} <Link href="/pro">{tx.xemPro}</Link></p>}
          <div className={s.hang}>
            {khach ? <Link className={s.nutChinh} href={duongDangNhap(nn, id)}>{tx.dangNhap}</Link>
              : <button type="button" className={s.nutChinh} disabled={het} onClick={() => setMan({ o: 'thi', p: { deId: de.id, buoc: 0, banGhi: [], luc: 0 } })}>{tx.batDauThi}</button>}
            <button type="button" className={s.nutPhu} onClick={() => setMan({ o: 'luyen' })}>{tx.batDauLuyen}</button>
          </div>
          <p className={s.nhac}>{n.luyen}</p>
        </>
      )}
    </div>
  );
}

/** Đếm lùi theo giờ thật; hết giờ gọi `onHet` một lần. */
function DemLui({ giay, onHet }: { giay: number; onHet?: () => void }) {
  const [con, setCon] = useState(giay);
  const goi = useRef(onHet); goi.current = onHet;
  useEffect(() => {
    const het = Date.now() + giay * 1000;
    const t = setInterval(() => {
      const c = Math.max(0, het - Date.now());
      setCon(c / 1000);
      if (c <= 0) { clearInterval(t); goi.current?.(); }
    }, 250);
    return () => clearInterval(t);
  }, [giay]);
  return <p className={s.demLui} role="timer">{hienGio(con * 1000)}</p>;
}

type Pha = 'doc' | 'dut' | 'chuanBi' | 'ghi' | 'xong';
type ViecChep = { buoc: number; giay: number; blob: Blob };

function BuoiThi({ de, dau, nguoi, onXong, onThoat, onHetLuot }: { de: DeNoi; dau: PhienNoi; nguoi: string; onXong: (kq: KetQuaNoi, banGhi: CauNoi[]) => void; onThoat: () => void; onHetLuot: () => void }) {
  const tx = useChu(CHU_THI), n = tx.noi, tieng = useTieng();
  const cuoi = de.buoc.length;
  const [p, setP] = useState<PhienNoi>(() => ({ ...dau, buoc: Math.min(Math.max(0, dau.buoc), cuoi) }));
  const [pha, setPha] = useState<Pha>(p.buoc >= cuoi ? 'xong' : 'doc');
  const [cam, setCam] = useState(false);
  const [dangChep, setDangChep] = useState(0);
  const [hong, setHong] = useState<ViecChep[]>([]);
  const [cham, setCham] = useState<'dang' | string | null>(null);
  const [hoiThoat, setHoiThoat] = useState(false);
  const moi = useRef(p); moi.current = p;
  const song = useRef(true), the = useRef(0), batDauGhi = useRef(0), boDi = useRef(false), moLuot = useRef<Promise<number> | null>(null);
  const b = de.buoc[p.buoc];

  useEffect(() => { if (!boDi.current) ghiNhapNoi(khoMay(), nguoi, p); }, [p, nguoi]);
  useEffect(() => { song.current = true; return () => { song.current = false; the.current++; stopAudio(); }; }, []);

  /** Mở lượt khi câu trả lời đầu tiên có tiếng, để xem thử rồi thoát thì không mất lượt trong tuần. */
  const layLuot = useCallback((): Promise<number> => {
    if (moi.current.luotId !== undefined) return Promise.resolve(moi.current.luotId);
    moLuot.current ??= apiThi.batDauNoi(de.id).then((r) => { if (song.current) setP((x) => ({ ...x, luotId: r.luotId })); return r.luotId; })
      .catch((e) => { moLuot.current = null; throw e; });
    return moLuot.current;
  }, [de.id]);

  const chep = useCallback((v: ViecChep) => {
    setDangChep((x) => x + 1);
    apiThi.chepLoi(v.blob, 'zh')
      .then((text) => {
        const them = (x: PhienNoi): PhienNoi => ({ ...x, banGhi: [...x.banGhi.filter((y) => y.buoc !== v.buoc), { buoc: v.buoc, text: text.trim(), giay: v.giay }] });
        if (song.current) setP(them);
        else if (!boDi.current) ghiNhapNoi(khoMay(), nguoi, them(docNhapNoi(khoMay(), nguoi, de.id) ?? moi.current)); // đã thoát lúc đang chép: ghi thẳng vào bản nháp
      })
      .catch(() => { if (song.current) setHong((x) => [...x, v]); })
      .finally(() => { if (song.current) setDangChep((x) => x - 1); });
  }, [nguoi, de.id]);

  const mic = useMicro({
    toiDaMs: (b?.giayNoi ?? 10) * 1000,
    tuDung: b && b.kieu !== 'noiDai' ? { imMs: 2500 } : undefined,
    onXong: (blob, { coTieng }) => {
      if (!song.current || phaMoi.current !== 'ghi') return;
      const i = moi.current.buoc;
      if (coTieng) {
        chep({ buoc: i, giay: Math.max(1, Math.round((Date.now() - batDauGhi.current) / 1000)), blob });
        if (!de.buoc[i].khongCham) layLuot().catch((e) => { if (song.current && hetLuot(e)) { boDi.current = true; xoaNhapNoi(khoMay(), nguoi, de.id); onHetLuot(); } });
      }
      sang(i + 1);
    },
  });
  const sang = (i: number) => { the.current++; setCam(false); setP((x) => ({ ...x, buoc: i })); setPha(i >= cuoi ? 'xong' : 'doc'); };
  const batMic = () => { setPha('ghi'); void mic.batDau(); };
  useEffect(() => { if (mic.trangThai === 'ghi') batDauGhi.current = Date.now(); }, [mic.trangThai]);

  /** Đọc lời giám khảo của bước đang đứng; trọn lời mới sang phần trả lời. */
  const hoiCau = () => {
    if (!b) return;
    const my = ++the.current;
    setPha('doc'); setCam(false);
    phatLoi(doc(b), 1, (k) => {
      if (my !== the.current || !song.current) return;
      if (k !== 'xong') { setCam(k === 'cam'); setPha('dut'); return; }
      if (b.giayChuanBi) setPha('chuanBi');
      else if (b.giayNoi > 0) batMic();
      else sang(moi.current.buoc + 1);
    });
  };
  const goiHoi = useRef(hoiCau); goiHoi.current = hoiCau;
  const phaMoi = useRef(pha); phaMoi.current = pha;
  // Chỉ tự đọc khi sang bước mới; đọc lại trong cùng bước là do người học bấm.
  useEffect(() => { if (phaMoi.current === 'doc') goiHoi.current(); }, [p.buoc]);
  // Micro mở xong sau khi người học đã bấm Thoát: tắt ngay.
  const { trangThai: ttMic, huy: huyMic } = mic;
  useEffect(() => { if (pha !== 'ghi' && ttMic === 'ghi') huyMic(); }, [pha, ttMic, huyMic]);

  const chamBai = async () => {
    setCham('dang');
    try {
      if (noiTrong(p)) { setCham(n.itLuot); return; }
      const r = await apiThi.chamNoi(await layLuot(), p.banGhi);
      if (!song.current) return;
      if (r.ketQua) { boDi.current = true; xoaNhapNoi(khoMay(), nguoi, de.id); onXong(r.ketQua, p.banGhi); return; }
      setCham(r.lyDo === 'it_luot' ? n.itLuot : n.loiCham);
    } catch (e) {
      if (!song.current) return;
      if (hetLuot(e)) { boDi.current = true; xoaNhapNoi(khoMay(), nguoi, de.id); onHetLuot(); return; }
      setCham(maLoi(e) === 429 ? n.nghiChut : n.loiCham);
    }
  };
  // Chép xong hết thì chấm luôn, khỏi bắt bấm thêm.
  const tuCham = useRef(false);
  useEffect(() => {
    if (pha === 'xong' && !dangChep && !hong.length && !tuCham.current) { tuCham.current = true; void chamBai(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pha, dangChep, hong.length]);

  const thoat = () => { the.current++; stopAudio(); mic.huy(); if (noiTrong(p) && !dangChep) { boDi.current = true; onThoat(); } else { if (pha !== 'xong') setPha('dut'); setHoiThoat(true); } };
  const phanTen = b ? tenTrongDe(de.phan.find((x) => x.id === b.phan)?.ten ?? '', tieng) : '';
  const cauDem = de.buoc.map((x, i) => ({ x, i })).filter((y) => y.x.giayNoi > 0 && !y.x.khongCham), thu = cauDem.findIndex((y) => y.i === p.buoc);

  return (
    <div className={s.phong}>
      <header className={s.tren}>
        <button type="button" className={s.nutNhe} onClick={thoat}><X size={20} aria-hidden /> {tx.thoat}</button>
        <p className={s.tenPhan}>{phanTen}</p>
        <p className={s.dongHo}>{thu >= 0 ? `${thu + 1}/${cauDem.length}` : ''}</p>
      </header>
      <div className={s.tien} aria-hidden><i style={{ width: `${(p.buoc / cuoi) * 100}%` }} /></div>
      <div className={s.than}>
        <section className={s.giua}>
          {pha === 'xong' || !b ? (
            <>
              <h1>{n.camOn}</h1>
              {dangChep > 0 ? <p className={s.dan} role="status">{n.dangChep(dangChep)}</p>
                : hong.length > 0 ? (
                  <>
                    <p className={s.bao} role="alert">{n.hongChep(hong.length)}</p>
                    <div className={s.hang}>
                      <button type="button" className={s.nutChinh} onClick={() => { const ds = hong; setHong([]); ds.forEach(chep); }}>{n.chepLai}</button>
                      <button type="button" className={s.nutPhu} onClick={() => setHong([])}>{n.vanCham}</button>
                    </div>
                  </>
                ) : cham === 'dang' || cham === null ? <p className={s.dan} role="status">{n.dangCham}</p>
                  : <><p className={s.bao} role="alert">{cham}</p><div className={s.hang}><button type="button" className={s.nutChinh} onClick={() => void chamBai()}>{n.chamBai}</button><button type="button" className={s.nutPhu} onClick={onThoat}>{tx.thoat}</button></div></>}
            </>
          ) : (
            <>
              {b.giayNoi > 0 && <p className={s.nhac}>{viec(b, n)}</p>}
              {b.the && <div className={s.theDe}><p className={s.nhac}>{n.cauCoTheNoi}</p>{b.the.goiY.map((x) => <CauTrung key={x} chu={x} nn={de.nn} />)}</div>}
              {b.hien && <CauTrung chu={b.hien} nn={de.nn} />}
              {pha === 'doc' && <p className={s.pha} role="status"><Volume2 size={30} aria-hidden /> {n.giamKhao}</p>}
              {pha === 'dut' && (
                <>
                  {cam && <p className={s.bao} role="alert">{tx.camTieng}</p>}
                  <div className={s.hang}>
                    <button type="button" className={s.nutChinh} onClick={hoiCau}><Volume2 size={20} aria-hidden /> {n.nghe}</button>
                    <button type="button" className={s.nutPhu} onClick={() => sang(p.buoc + 1)}>{n.boCau}</button>
                  </div>
                </>
              )}
              {pha === 'chuanBi' && <><p className={s.pha}>{n.chuanBiCon}</p><DemLui giay={b.giayChuanBi ?? 0} onHet={() => sang(p.buoc + 1)} /><button type="button" className={s.nutPhu} onClick={() => sang(p.buoc + 1)}>{n.vaoNoi}</button></>}
              {pha === 'ghi' && (mic.trangThai === 'ghi' ? (
                <>
                  <p className={s.pha} role="status"><Mic size={30} aria-hidden /> {n.noiDi}</p>
                  <Muc muc={mic.muc} />
                  <DemLui giay={b.giayNoi} />
                  <button type="button" className={s.nutChinh} onClick={mic.dung}><Square size={18} aria-hidden /> {n.xongCau}</button>
                </>
              ) : mic.loi ? (
                <>
                  <p className={s.bao} role="alert">{mic.loi}</p>
                  <div className={s.hang}><button type="button" className={s.nutChinh} onClick={batMic}>{n.thuMicro}</button><button type="button" className={s.nutPhu} onClick={() => sang(p.buoc + 1)}>{n.boCau}</button></div>
                </>
              ) : <p className={s.pha} role="status">{n.moMicro}</p>)}
            </>
          )}
        </section>
      </div>
      {hoiThoat && (
        <Hop tieuDe={tx.thoatHoi} dong={tx.oLai} onDong={() => setHoiThoat(false)}>
          <Phu>{tx.thoatMo}</Phu>
          <button type="button" className={s.nutChinh} onClick={onThoat}>{tx.thoatLuu}</button>
          <button type="button" className={s.nutPhu} onClick={() => setHoiThoat(false)}>{tx.oLai}</button>
          <button type="button" className={s.chuNut} onClick={() => { boDi.current = true; xoaNhapNoi(khoMay(), nguoi, de.id); onThoat(); }}>{tx.xacBo}</button>
        </Hop>
      )}
    </div>
  );
}

const Muc = ({ muc }: { muc: number }) => <div className={s.muc} aria-hidden><i style={{ transform: `scaleX(${Math.max(0.04, muc)})` }} /></div>;
/** "请介绍… Qǐng… — Hãy giới thiệu…": chữ Hán, phiên âm, nghĩa. */
function CauTrung({ chu, nn }: { chu: string; nn: NnThi }) {
  const [cau, nghia] = chu.split(' — ');
  return <div className={s.de} data-cjk>{tachDe(cau).map((d, i) => <p key={i}><MotDong d={d} nn={nn} /></p>)}{nghia && <p className={s.nghia}>{nghia}</p>}</div>;
}

/* ── luyện từng câu ── */
function Luyen({ de, mau, dangNhap, onThoat }: { de: DeNoi; mau: Record<number, string>; dangNhap: boolean; onThoat: () => void }) {
  const tx = useChu(CHU_THI);
  const ds = useMemo(() => de.buoc.map((b, i) => ({ b, i })).filter((x) => x.b.giayNoi > 0 && !x.b.khongCham), [de]);
  const [v, setV] = useState(0);
  return (
    <div className={s.phong}>
      <header className={s.tren}>
        <button type="button" className={s.nutNhe} onClick={onThoat}><X size={20} aria-hidden /> {tx.thoat}</button>
        <p className={s.tenPhan}>{tx.cheDoLuyen}</p>
        <p className={s.dongHo}>{v + 1}/{ds.length}</p>
      </header>
      <div className={s.tien} aria-hidden><i style={{ width: `${((v + 1) / ds.length) * 100}%` }} /></div>
      <div className={s.than}><MotCauNoi key={ds[v].i} de={de} b={ds[v].b} i={ds[v].i} mau={mau[ds[v].i]} dangNhap={dangNhap} /></div>
      <footer className={s.duoi}>
        <button type="button" className={s.nutPhu} disabled={!v} onClick={() => { stopAudio(); setV(v - 1); }}><ArrowLeft size={20} aria-hidden /> {tx.truoc}</button>
        <button type="button" className={s.nutChinh} onClick={() => { stopAudio(); if (v < ds.length - 1) setV(v + 1); else onThoat(); }}>{v < ds.length - 1 ? <>{tx.tiep} <ArrowRight size={20} aria-hidden /></> : tx.dong}</button>
      </footer>
    </div>
  );
}

function MotCauNoi({ de, b, i, mau, dangNhap }: { de: DeNoi; b: BuocNoi; i: number; mau?: string; dangNhap: boolean }) {
  const tx = useChu(CHU_THI), n = tx.noi, tieng = useTieng();
  const [dangDoc, setDangDoc] = useState(false);
  const [bao, setBao] = useState('');
  const [am, setAm] = useState<{ blob: Blob; url: string; giay: number } | null>(null);
  const [hienMau, setHienMau] = useState(false);
  const [cham, setCham] = useState<'dang' | { nghe: string; kq: ChamCau } | null>(null);
  const con = useRef(true), tu = useRef(0), cu = useRef<string | null>(null);
  useEffect(() => { con.current = true; return () => { con.current = false; stopAudio(); if (cu.current) URL.revokeObjectURL(cu.current); }; }, []);
  const mic = useMicro({
    toiDaMs: b.giayNoi * 1000, tuDung: b.kieu === 'noiDai' ? undefined : { imMs: 2500 },
    onXong: (blob, { coTieng }) => {
      if (!con.current) return;
      if (!coTieng) { setBao(n.chuaNghe); return; }
      if (cu.current) URL.revokeObjectURL(cu.current);
      cu.current = URL.createObjectURL(blob);
      setAm({ blob, url: cu.current, giay: Math.max(1, Math.round((Date.now() - tu.current) / 1000)) });
    },
  });
  useEffect(() => { if (mic.trangThai === 'ghi') tu.current = Date.now(); }, [mic.trangThai]);
  const nghe = () => {
    if (dangDoc) { stopAudio(); return; }
    phatLoi([{ g: 'zh-nu', t: b.hoi ?? b.loi }], 1, (k) => { if (con.current) { setDangDoc(false); if (k === 'cam') setBao(tx.camTieng); } });
    setBao(''); setDangDoc(true);
  };
  const chamCau = async () => {
    if (!am) return;
    setCham('dang'); setBao('');
    try {
      const text = (await apiThi.chepLoi(am.blob, 'zh')).trim();
      if (!con.current) return;
      if (!text) { setCham(null); setBao(n.chuaNghe); return; }
      const kq = await apiThi.chamCau({ deId: de.id, buoc: i, traLoi: text, giay: am.giay });
      if (con.current) setCham({ nghe: text, kq });
    } catch (e) { if (con.current) { setCham(null); setBao(loiMayChu(e, tieng, n.loiCham)); } }
  };
  const ghi = mic.trangThai !== 'nghi';
  return (
    <section className={s.giua}>
      <p className={s.nhac}>{viec(b, n)}</p>
      {b.hien && <CauTrung chu={b.hien} nn={de.nn} />}
      <div className={s.hang}>
        <button type="button" className={s.nutPhu} disabled={ghi} onClick={nghe}>{dangDoc ? <Square size={18} aria-hidden /> : <Volume2 size={20} aria-hidden />} {dangDoc ? tx.dung : n.nghe}</button>
        {mic.trangThai === 'ghi' ? <button type="button" className={s.nutChinh} onClick={mic.dung}><Square size={18} aria-hidden /> {n.xongCau}</button>
          : <button type="button" className={s.nutChinh} disabled={ghi || cham === 'dang'} onClick={() => { setBao(''); setCham(null); void mic.batDau(); }}><Mic size={20} aria-hidden /> {ghi ? n.moMicro : n.ghiAm}</button>}
      </div>
      {mic.trangThai === 'ghi' && <><Muc muc={mic.muc} /><DemLui giay={b.giayNoi} /></>}
      {(bao || mic.loi) && <p className={s.bao} role="alert">{bao || mic.loi}</p>}
      {am && !ghi && (
        <div className={s.giongMinh}>
          <p className={s.nhac}>{n.ngheMinh}</p>
          <audio controls src={am.url} onPlay={() => stopAudio()} />
          {dangNhap && b.kieu !== 'noiDai' && <button type="button" className={s.nutPhu} disabled={cham === 'dang'} onClick={() => void chamCau()}>{cham === 'dang' ? n.dangCham : n.chamCau}</button>}
        </div>
      )}
      {cham && cham !== 'dang' && (
        <div className={s.loiGiai} data-dung={cham.kq.diem >= cham.kq.toiDa * 0.6 || undefined}>
          <p className={s.phan} role="status">{cham.kq.diem}/{cham.kq.toiDa}</p>
          <dl><dt>{n.banNoi}</dt><dd lang="zh-Hans">{cham.nghe}</dd></dl>
          <GhiChuTiengViet chu={cham.kq.nhanXet} className={s.nhac} />
          <p className={s.giai}>{cham.kq.nhanXet}</p>
          {cham.kq.loi.map((l) => <p key={l.goc} className={s.giai}><s lang="zh-Hans">{l.goc}</s> <b lang="zh-Hans">{l.sua}</b> {l.giaiThich}</p>)}
        </div>
      )}
      {mau && (hienMau ? <div className={s.loiGiai}><p className={s.nhac}>{n.cauMau}</p><p lang="zh-Hans" className={s.loiNghe}>{mau}</p></div>
        : <button type="button" className={s.chuNut} onClick={() => setHienMau(true)}>{n.xemMau}</button>)}
    </section>
  );
}

/* ── kết quả ── */
function KetQuaHskk({ de, kq, banGhi, mau, onLai }: { de: DeNoi; kq: KetQuaNoi; banGhi: CauNoi[]; mau: Record<number, string>; onLai: () => void }) {
  const tx = useChu(CHU_THI), n = tx.noi;
  const dau = useRef<HTMLHeadingElement>(null);
  useEffect(() => { dau.current?.focus({ preventScroll: true }); }, []);
  const theo = new Map(banGhi.map((x) => [x.buoc, x.text]));
  return (
    <div className={s.ketQua}>
      <header className={s.kqDau}>
        <p className={s.nhac}>{n.tren}</p>
        <h1 ref={dau} tabIndex={-1} className={s.diem}><span className="sr-only">{tx.ketQua} </span>{kq.tong}<small>/{de.diemToiDa}</small></h1>
        <p className={s.dan}>{kq.dat ? tx.datRoi : tx.chuaDat(Math.max(0, de.diemDat - kq.tong))}.</p>
        <GhiChuTiengViet chu={kq.nhanXet} className={s.nhac} />
        <p className={s.dan}>{kq.nhanXet}</p>
        <p className={s.nhac}>{n.guiAm}</p>
        <p className={s.nhac} role="status">{tx.daLuu}</p>
      </header>
      <section>
        <h2>{n.tieuChi}</h2>
        <ul className={s.phanDs}>{kq.tieuChi.map((t) => <li key={t.ma}><span>{n.tenTieuChi[t.ma] ?? t.ten}</span><b>{t.diem}/100</b><i aria-hidden><em style={{ width: `${Math.min(100, t.diem)}%` }} /></i><small>{t.nhanXet}</small></li>)}</ul>
      </section>
      {kq.goiY.length > 0 && <section><h2>{n.viecSau}</h2><ul className={s.goiY}>{kq.goiY.map((x) => <li key={x}>{x}</li>)}</ul></section>}
      {kq.loi.length > 0 && <section><h2>{n.suaCau}</h2>{kq.loi.map((l) => <p key={l.goc} className={s.giai}><s lang="zh-Hans">{l.goc}</s> <b lang="zh-Hans">{l.sua}</b> {l.vi}</p>)}</section>}
      <HocTiep ds={hocTiep({ nn: de.nn, cap: de.cap, phan: [{ id: 'noi', ten: '', kyNang: 'noi', dung: kq.tong, tong: 100, diem: kq.tong, diemToiDa: 100 }] })} />
      <section>
        <h2>{tx.locHet}</h2>
        <ol className={s.dsXem}>
          {de.buoc.map((b, i) => (b.giayNoi > 0 && !b.khongCham ? (
            <li key={i}>
              {b.kieu !== 'nhacLai' && <CauTrung chu={b.hien ?? b.hoi ?? b.loi} nn={de.nn} />}
              <dl className={s.soSanh}><dt>{n.banNoi}</dt><dd lang="zh-Hans">{theo.get(i) || tx.chuaTraLoi}</dd>{mau[i] && <><dt>{b.kieu === 'nhacLai' ? tx.dapAn : n.cauMau}</dt><dd lang="zh-Hans">{mau[i]}</dd></>}</dl>
            </li>
          ) : null))}
        </ol>
      </section>
      <div className={s.hang}><button type="button" className={s.nutChinh} onClick={onLai}>{tx.lamLai}</button><Link className={s.nutPhu} href={`/language/${de.nn}/de-thi`}>{tx.veDanhSach}</Link></div>
    </div>
  );
}
