'use client';

/**
 * Trang Ngoại ngữ kiểu CON PHỐ (22/12/2026): ba cửa tiệm, mỗi ngôn ngữ một tiệm đúng thế giới của khoá đó — tiệm đĩa than, nhà ga,
 * tiệm thuốc trăm chữ. Ban đêm tiệm nào cũng lên đèn; tiệm đang học hay có thẻ đến hạn thì sáng rực. Trời theo Khung cảnh (giờ, mùa, mưa) và nút sáng/tối của web.
 * CuongMini đứng dưới lòng đường: đi tới tiệm đang rê, nói tiếng Anh, bấm vào học thì chạy vào đúng cửa tiệm đó (SanKhau.tsx, vaoCua.ts).
 * Dưới phố là quầy đồ nghề: mỗi món một trang luyện. Cuối trang là danh sách chữ thường, đủ mọi trang.
 *
 * Ảnh tiệm dựng bằng Blender (kịch bản ở scripts/hinh/pho-ngoai-ngu/): nền ban ngày, nền ban đêm, và một lớp CHỈ có ánh đèn,
 * chồng lên bằng `mix-blend-mode: screen` khi tiệm sáng đèn. Ảnh nằm trong CSS nên mỗi người chỉ tải một nền.
 */
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PrefetchKind } from 'next/dist/client/components/router-reducer/router-reducer-types';
import { useTranslation } from '@/context/LocaleContext';
import { useTheme } from '@/context/ThemeContext';
import { HatRoi } from '@/components/sach-hoc/vo/khung-canh/HatRoi';
import { NutKhungCanh } from '@/components/sach-hoc/vo/khung-canh/NutKhungCanh';
import { useKhungCanh } from '@/components/sach-hoc/vo/khung-canh/useKhungCanh';
import { NutPhongCach } from '@/components/language/vo/NutPhongCach';
import { SpeakerButton } from '@/components/language/primitives';
import { docMuc, ngheMuc } from '@/components/cuongmini/mucMay';
import { useNutNoiStore } from '@/components/cuongmini/nutNoiStore';
import { bienCua, type KhoaHoc } from '@/lib/mucTieuNgonNgu';
import type { MaTieng } from '@/lib/tienDoBaKhoa';
import { CHU, type ChuNN } from '../chuNgoaiNgu';
import { DanhSach } from '../DanhSach';
import { LoiCuongMini } from '../linh-vat-sanh/LoiCuongMini';
import { NguonGiong } from '../linh-vat-sanh/NguonGiong';
import { CAU_NOI, CO_TIENG, NHOM_VAO } from '../linh-vat-sanh/cauNoi';
import { napTruoc, noiDuoc } from '../linh-vat-sanh/tiengCuongMini';
import { useChoCuaTrang } from '../linh-vat-sanh/useChoCuaTrang';
import { useCuongMiniSanh } from '../linh-vat-sanh/useCuongMiniSanh';
import { doTrenQuay } from '../doNghe';
import { HoiMucTieu } from '../muc-tieu/CauHoi';
import { DaiHoi } from '../muc-tieu/DaiHoi';
import { useNgoaiNgu, useTuCuaNgay, type Tiem } from '../useNgoaiNgu';
import { ANH_DO } from './anh';
import { ANH_TRONG, CuaMo } from './CuaMo';
import { SanKhau, type TayNam } from './SanKhau';
import { bamThuong, nenDien } from './vaoCua';
import { useLopHtml } from '@/hooks/useLopHtml';
import s from './pho.module.css';

/** Dấu nhận ra từng tiếng ngay cả khi chưa đọc chữ. */
const DAU: Record<MaTieng, string> = { en: 'Aa', ja: 'あ', zh: '文' };

export default function ConPho({ daiApp }: { daiApp?: ReactNode }) {
  useLopHtml('vo-noi');
  const nn = useTranslation().locale === 'vi' ? 'vi' : 'en';
  const c: ChuNN = CHU[nn];
  const { tiem, tiep, dangHoc, sanSang, sapMo, dangNhap, loi, vangNgay, streak } = useNgoaiNgu();
  const kc = useKhungCanh();
  const { theme, toggleTheme } = useTheme();
  const [toi, setToi] = useState(false); // theme chỉ biết ở trình duyệt ⇒ đọc sau khi gắn, tránh lệch hydration
  useEffect(() => setToi(theme === 'dark'), [theme]);
  const dem = toi || kc.buoi === 'toi';

  const [chon, setChon] = useState<MaTieng | null>(null);
  const quay = chon ?? tiep?.code ?? 'en';

  /* Điện thoại: phố cuộn ngang, đứng sẵn ở tiệm nên học tiếp. Chỉ cuộn dãy phố, không cuộn trang. */
  const day = useRef<HTMLUListElement>(null);
  const daCuon = useRef(false);
  const cuonToi = useCallback((code: MaTieng) => { const d = day.current, o = d?.querySelector<HTMLElement>(`[data-tiem="${code}"]`); if (d && o && d.scrollWidth > d.clientWidth) d.scrollLeft = o.offsetLeft - (d.clientWidth - o.offsetWidth) / 2; }, []);
  const maTiep = sanSang ? tiep?.code : undefined; // chờ đủ dữ liệu, không thì cuộn nhầm tới tiệm khác
  useEffect(() => {
    const d = day.current;
    if (!d || !maTiep || daCuon.current) return;
    daCuon.current = true; cuonToi(maTiep);
  }, [maTiep, cuonToi]);

  /* CuongMini */
  const chay = useSyncExternalStore(ngheMuc, docMuc, () => 'du' as const) !== 'nhe' && kc.hieuUng; // máy yếu thì bỏ mưa và các chi tiết chạy hoài ở ba tiệm
  const nhom = useMemo(() => (sanSang ? { vangNgay, due: tiep?.due ?? 0, streak, dangHoc: !!tiep } : null), [sanSang, vangNgay, tiep, streak]);
  const cm = useCuongMiniSanh(nhom, () => dangO.current, () => dangMo.current || dangDi); const { noi, sangTiem, toiTiem: toiNoi } = cm; const hoi = useNutNoiStore((x) => x.mo);
  const tay = useRef<TayNam>(null); const san = useRef<HTMLDivElement>(null);
  const [co, setCo] = useState(150); const [ben, setBen] = useState<{ ben: 'trai' | 'phai'; x: number }>({ ben: 'phai', x: 0 }); const [dangDi, setDangDi] = useState(false); const [mo, setMo] = useState<MaTieng | null>(null); const [re, setRe] = useState<MaTieng | null>(null); const [rongTiem, setRongTiem] = useState(360);
  useEffect(() => { const f = () => setCo(window.innerWidth < 760 ? 108 : 150); f(); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  useChoCuaTrang(san, mo !== null);
  const datBen = useCallback((b: 'trai' | 'phai', x: number) => setBen({ ben: b, x }), []);

  /** Rê (hay vuốt, trên điện thoại) tới tiệm nào thì tiệm đó sáng, CuongMini đi tới và nói bằng tiếng của tiệm đó. Lần nào sang tiệm khác cũng nói; rê lướt qua dưới 250 ms thì không. */
  const hen = useRef(0); const dangO = useRef<MaTieng | null>(null);
  const toiTiem = useCallback((code: MaTieng, treo = 250) => {
    window.clearTimeout(hen.current); setRe(code); if (dangO.current === code) return;
    hen.current = window.setTimeout(() => { dangO.current = code; sangTiem(code); tay.current?.diToi(code, () => toiNoi(code)); }, treo);
  }, [sangTiem, toiNoi]);
  const roi = useCallback(() => { window.clearTimeout(hen.current); setRe(null); }, []);
  useEffect(() => () => window.clearTimeout(hen.current), []);
  useEffect(() => { // điện thoại: tiệm nằm giữa màn hình là tiệm đang xem. Chỉ tính từ lúc người học tự vuốt.
    const d = day.current; if (!d || !window.matchMedia('(hover: none)').matches) return undefined; let daVuot = false;
    const io = new IntersectionObserver((ds) => { if (d.scrollWidth <= d.clientWidth + 4 || !daVuot) return; const g = ds.find((x) => x.isIntersecting); const code = (g?.target as HTMLElement | undefined)?.dataset.tiem as MaTieng | undefined; if (code) toiTiem(code, 260); }, { root: d, threshold: 0.75 });
    const v = () => { daVuot = true; }; d.addEventListener('touchmove', v, { passive: true }); d.querySelectorAll('[data-tiem]').forEach((x) => io.observe(x)); return () => { io.disconnect(); d.removeEventListener('touchmove', v); };
  }, [toiTiem]);

  /** Vừa chạm là tải ngay trang học và ảnh trong tiệm; bấm xong thì diễn cảnh vào cửa, chạm lần nữa thì vào luôn. */
  const router = useRouter(); const daTai = useRef(new Set<string>()); const dangMo = useRef(false); useEffect(() => { dangMo.current = mo !== null; }, [mo]);
  const taiTruoc = useCallback((t: Tiem) => { if (daTai.current.has(t.href)) return; daTai.current.add(t.href); if (!t.hoi) router.prefetch(t.href, { kind: PrefetchKind.FULL }); const a = ANH_TRONG[t.code]; if (a) { const i = new Image(); i.src = a; void i.decode().catch(() => undefined); } const q = san.current?.closest<HTMLElement>('[data-may-quay]'); if (q && docMuc() !== 'nhe') q.style.willChange = 'transform'; /* giữ cỡ vẽ hiện tại lúc phóng: không phải vẽ lại cả phố ở cỡ lớn */ if (CO_TIENG[t.code] && noiDuoc(t.code)) CAU_NOI.forEach((x) => { if (x.nhom === NHOM_VAO[t.code]) napTruoc(x.id); }); napTruoc(`cua-${t.code}`); }, [router]);
  /** Diễn cảnh vào cửa rồi sang `den`. false = để trình duyệt (hoặc người gọi) tự chuyển trang. */
  const vaoCua = useCallback((e: MouseEvent, code: MaTieng, den: string) => {
    if (!nenDien(e.nativeEvent, window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return false;
    const o = san.current?.querySelector<HTMLElement>(`[data-tiem="${code}"]`); if (o) setRongTiem(o.clientWidth);
    roi(); const lanDau = !dangMo.current; if (!tay.current?.vaoCua(code, () => router.push(den))) return false;
    e.preventDefault(); if (lanDau) noi(NHOM_VAO[code], false, `cua-${code}`); return true;
  }, [noi, roi, router]);
  /** Người mới ở tiếng này: hỏi trước, chọn xong mới mở cửa. Người đang học: vào thẳng khoá đang học; "Đổi mục tiêu" và "Đổi khoá" mở cùng hộp đó, có thêm hàng chọn thứ tiếng. */
  const [hop, setHop] = useState<{ dau: MaTieng; doiTieng: boolean } | null>(null); const moDoi = useCallback((dau: MaTieng) => { roi(); setHop({ dau, doiTieng: true }); }, [roi]);
  const vao = useCallback((e: MouseEvent<HTMLAnchorElement>, t: Tiem) => {
    if (t.hoi && bamThuong(e.nativeEvent)) { e.preventDefault(); roi(); setHop({ dau: t.code, doiTieng: false }); return; }
    vaoCua(e, t.code, t.href);
  }, [vaoCua, roi]);
  const chonKhoa = useCallback((k: KhoaHoc, e: MouseEvent<HTMLAnchorElement>) => {
    if (!bamThuong(e.nativeEvent)) return;
    cuonToi(k.tieng); // điện thoại: tiệm của tiếng vừa chọn có thể đang ở ngoài màn hình
    if (!vaoCua(e, k.tieng, k.href)) { e.preventDefault(); router.push(k.href); }
  }, [vaoCua, router, cuonToi]);

  return (
    <div className={s.trang} data-vo-noi="" data-con-pho data-canh={kc.canh ?? undefined} data-buoi={kc.buoi} data-dem={kc.canh ? (dem ? 'co' : 'khong') : undefined}>
      <div className={s.khungHinh} data-vao={mo ?? undefined}><div className={s.ngoaiTroi} data-may-quay>
        <div className={s.troi} aria-hidden>
          <NhaXa />
          {kc.canh === 'mua-dem' && chay && <HatRoi loai="mua" />}
        </div>

        <header className={s.dau}>
          <div className={s.loi}>
            <h1>{c.h1}</h1>
            <p role="status">{!sanSang ? '\u00a0' : loi ? c.loi : tiep ? c.dangHoc(tiep.ten[nn], tiep.bai ?? 0, tiep.due) : c.chonTiem}</p>
            {sanSang && tiep && (
              <div className={s.nutChinh}>
                <Link href={tiep.href} className={s.to} data-tieng={tiep.code} onPointerDown={() => taiTruoc(tiep)} onClick={(e) => vao(e, tiep)}>{c.tiep(tiep.ten[nn], tiep.dang?.ngan[nn])}</Link>
                {tiep.due > 0 && <Link href={`/language/${tiep.code}/vocab?mode=review`} className={s.vua}>{c.on(tiep.due)}</Link>}
                <DaiHoi t={tiep} c={c} lopDai={s.dai} lopNut={s.doi} onMo={() => moDoi(tiep.code)} />
              </div>
            )}
          </div>
          <div className={s.nutPhu}>
            <a href="#danh-sach" className={s.nho}>{c.danhSach}</a>
            <NutPhongCach khoa="sanh" vo="moi" lop={s.nho} bieuTuong={false} />
            <NutKhungCanh kc={kc} lop={s.nho} />
            <button type="button" className={s.nho} aria-pressed={toi} onClick={toggleTheme}>{toi ? c.sang : c.toi}</button>
          </div>
        </header>

        <div ref={san} className={s.san}>
        <nav className={s.pho} aria-label={c.cacKhoa}>
          <ul ref={day}>
            {tiem.map((t) => <CuaTiem key={t.code} t={t} c={c} nn={nn} laTiep={sanSang && t.code === tiep?.code} hieuUng={chay} re={re === t.code || mo === t.code} mo={mo === t.code ? rongTiem : 0} onRe={toiTiem} onRoi={roi} onCham={taiTruoc} onVao={vao} onDoi={moDoi} />)}
          </ul>
        </nav>
        <div className={s.duong}>
          <div className={s.choLoi} data-ben={ben.ben} data-an={dangDi || undefined} style={{ '--x': `${ben.x}px`, '--co': `${co}px` } as CSSProperties}>
            <LoiCuongMini cau={cm.cau} nn={nn} tat={cm.tat} coNhac={cm.coNhac} onLoa={cm.doiLoa} onHoi={hoi} ben={ben.ben} />
          </div>
        </div>
        <SanKhau ref={tay} co={co} mat={cm.cau?.mat ?? 'thuong'} dangNoi={cm.dangNoi} ten={c.bamRobot} onBam={() => cm.noiRanh(dangO.current ?? 'en')} onBen={datBen} onDi={setDangDi} onMo={setMo} />
        </div>
      </div><i className={s.anhVao} data-anh-vao aria-hidden /></div>
      {hop && <HoiMucTieu dau={hop.dau} dang={dangHoc} nn={nn} doiTieng={hop.doiTieng} onChon={chonKhoa} onDong={() => setHop(null)} />}

      <section className={s.quay} data-tieng={quay} aria-labelledby="quay-ten">
        <div className={s.maiHien} aria-hidden />
        <div className={s.trongQuay}>
          <div className={s.quayDau}>
            <div><h2 id="quay-ten">{c.luyen(tiem.find((t) => t.code === quay)?.ten[nn] ?? '')}</h2><p>{c.luyenMo}</p></div>
            <div role="group" aria-label={c.cacKhoa} className={s.chonTieng}>
              {tiem.map((t) => <button key={t.code} type="button" aria-pressed={quay === t.code} data-tieng={t.code} onClick={() => setChon(t.code)}><i aria-hidden>{DAU[t.code]}</i>{t.ten[nn]}</button>)}
            </div>
          </div>
          <ul className={s.ke} style={{ '--nua': Math.ceil(doTrenQuay(quay).length / 2) } as CSSProperties}>
            {doTrenQuay(quay).map((d) => (
              <li key={d.href}>
                <Link href={d.href}>
                  <img src={ANH_DO[d.hinh]} alt="" width={360} height={330} loading="lazy" decoding="async" />
                  <span><b>{d.ten[nn]}</b><small>{d.mo[nn]}</small>{d.pro && <em>{c.pro}</em>}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className={s.duoi}>
        <div className={s.haiBen}>
          <TuNgay code={quay} c={c} />
          <div className={s.ben}>
            {daiApp && <div className={s.app}>{daiApp}</div>}
            {sapMo.length > 0 && (
              <section aria-label={c.sapMo} className={s.sapMo}>
                <h2>{c.sapMo}</h2>
                <ul>{sapMo.map((l) => <li key={l.id}>{nn === 'vi' ? l.name : l.nameEn}</li>)}</ul>
              </section>
            )}
          </div>
        </div>

        <section id="danh-sach" className={s.danhSach} aria-labelledby="ds-ten">
          <h2 id="ds-ten">{c.dsTen}</h2>
          <p>{c.dsMo}</p>
          <DanhSach tiem={tiem} c={c} nn={nn} onDoi={moDoi} />
        </section>
        <footer className={s.chan}>{!dangNhap && sanSang && <p>{c.dangNhap}</p>}<p>{c.nguon}</p><NguonGiong lop="" /></footer>
      </div>
    </div>
  );
}

type TinhTiem = { t: Tiem; c: ChuNN; nn: 'vi' | 'en'; laTiep: boolean; hieuUng: boolean; re: boolean; /** bề ngang tiệm (px) khi cửa đang mở; 0 là đóng */ mo: number; onRe: (code: MaTieng) => void; onRoi: () => void; onCham: (t: Tiem) => void; onVao: (e: MouseEvent<HTMLAnchorElement>, t: Tiem) => void; onDoi: (code: MaTieng) => void };
function CuaTiem({ t, c, nn, laTiep, hieuUng, re, mo, onRe, onRoi, onCham, onVao, onDoi }: TinhTiem) {
  const ruc = t.due > 0 || t.tu > 0 || (t.bai ?? 0) > 0;
  return (
    <li className={s.tiem} data-tiem={t.code} data-den={ruc ? 'ruc' : 'vua'} data-re={re || undefined}>
      <Link href={t.href} onPointerEnter={(e) => { if (e.pointerType === 'mouse') { onRe(t.code); onCham(t); } }} onPointerLeave={(e) => { if (e.pointerType === 'mouse') onRoi(); }} onPointerDown={() => onCham(t)} onClick={(e) => onVao(e, t)}>
        <span className={s.anh}>
          <span className={s.nha} aria-hidden /><span className={s.den} aria-hidden />
          {ruc && <span className={s.song} data-chay={hieuUng || undefined} aria-hidden><i /><i /><i /></span>}
          {t.code === 'ja' && <DongHo />}
          {mo > 0 && <CuaMo code={t.code} rongTiem={mo} />}
          <span className={s.bien} data-tranh-mua>
            <b>{t.ten[nn]}</b><small>{t.code === 'zh' && <i lang="zh" aria-hidden>百字柜</i>}{bienCua(t.code)[nn]}</small>
          </span>
          <span className={s.bang} data-viec="giay" data-tranh-mua>
            <span>{t.bai === null ? '\u00a0' : c.daHoc(t.bai)}</span>
            {t.due > 0 && <strong>{c.canOn(t.due)}</strong>}
          </span>
        </span>
        <span className={s.bangTen} data-tieng={t.code} data-doi={t.doi || undefined} data-tranh-mua>
          <i lang={t.code} aria-hidden>{DAU[t.code]}</i><span><small data-ten-dai={(t.dang?.ngan[nn].length ?? 0) > 11 || undefined}>{t.dang ? <><span>{c.vaoTiep}: </span>{t.dang.ngan[nn]}</> : t.doi || laTiep ? c.vaoTiep : c.hocGi[t.code]}</small> <b>{t.ten[nn]}</b></span><svg viewBox="0 0 24 24" aria-hidden><path d="M5 12h13M12.5 6.5 18 12l-5.5 5.5" /></svg>
        </span>
      </Link>
      {t.doi && <button type="button" className={s.doiO} data-tieng={t.code} aria-label={`${c.doiKhoa} ${t.ten[nn]}`} onClick={() => onDoi(t.code)}>{c.doiKhoa}</button>}
    </li>
  );
}

/** Đồng hồ nhà ga chạy đúng giờ máy người học. Chưa biết giờ (lần vẽ ở máy chủ) thì chỉ có mặt số. */
function DongHo() {
  const [luc, setLuc] = useState<Date | null>(null);
  useEffect(() => { const d = () => setLuc(new Date()); d(); const t = setInterval(d, 20_000); return () => clearInterval(t); }, []);
  if (!luc) return null;
  const p = luc.getMinutes(), g = (luc.getHours() % 12) + p / 60;
  return (
    <svg className={s.dongHo} viewBox="-50 -50 100 100" aria-hidden>
      <path d="M0 5V-24" transform={`rotate(${g * 30})`} strokeWidth="6" /><path d="M0 7V-36" transform={`rotate(${p * 6})`} strokeWidth="4" /><circle r="4.5" />
    </svg>
  );
}

/** Dãy mái nhà phía xa, thấy ở hai đầu phố và trên mái ga. */
const NhaXa = () => (
  <svg className={s.nhaXa} viewBox="0 0 1600 300" preserveAspectRatio="xMidYMax slice">
    <path data-lop="2" d="M0 300V150l70-44 70 44v-40h96v-34h64v62l80-50 80 50v36h70V92l50-30 50 30v70h84v-50l64-40 64 40v44h90V84h70v52l74-46 74 46v26h80v-58h92v44l66-42 66 42v152z" />
    <path data-lop="1" d="M0 300V206h60v-46l54-34 54 34v60h110v-70h78v36l60-38 60 38v44h130v-64l56-34 56 34v64h150v-46h70v-34h62v80h120v-60l58-36 58 36v36h96v-60h74v44l62-38 62 38v110z" />
  </svg>
);

function TuNgay({ code, c }: { code: MaTieng; c: ChuNN }) {
  const w = useTuCuaNgay(code);
  return (
    <section className={s.bangDen} aria-label={c.tuNgay}>
      <h2>{c.tuNgay}</h2>
      {w ? (
        <>
          <p className={s.tu}><span lang={code}>{w.word}</span><SpeakerButton text={w.word} reading={w.pronunciations?.[0]?.value} audioUrl={w.audioUrl} className={s.loa} /></p>
          {w.pronunciations?.length > 0 && <p className={s.doc}>{w.pronunciations.map((p) => p.value).join(', ')}</p>}
          <p className={s.nghia}>{w.meaningVi}</p>
          {w.exampleSentence && <p className={s.viDu} lang={code}>{w.exampleSentence}</p>}
        </>
      ) : <p className={s.doc}>&nbsp;</p>}
      <Link href={`/language/${code}/hoc-tu-vung`}>{c.hocTu}</Link>
    </section>
  );
}
