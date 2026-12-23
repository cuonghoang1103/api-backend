'use client';

/**
 * Trang Ngoại ngữ kiểu CON PHỐ (22/12/2026): ba cửa tiệm, mỗi ngôn ngữ một tiệm đúng thế giới của khoá đó — tiệm đĩa than, nhà ga,
 * tiệm thuốc trăm chữ. Ban đêm tiệm nào cũng lên đèn; tiệm đang học hay có thẻ đến hạn thì sáng rực. Trời theo Khung cảnh (giờ, mùa, mưa) và nút sáng/tối của web.
 * Dưới phố là quầy đồ nghề: mỗi món một trang luyện. Cuối trang là danh sách chữ thường, đủ mọi trang.
 *
 * Ảnh tiệm dựng bằng Blender (kịch bản ở scripts/hinh/pho-ngoai-ngu/): nền ban ngày, nền ban đêm, và một lớp CHỈ có ánh đèn,
 * chồng lên bằng `mix-blend-mode: screen` khi tiệm sáng đèn. Ảnh nằm trong CSS nên mỗi người chỉ tải một nền.
 */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import Link from 'next/link';
import { useTranslation } from '@/context/LocaleContext';
import { useTheme } from '@/context/ThemeContext';
import { HatRoi, type LoaiHat } from '@/components/sach-hoc/vo/khung-canh/HatRoi';
import { NutKhungCanh } from '@/components/sach-hoc/vo/khung-canh/NutKhungCanh';
import { useKhungCanh } from '@/components/sach-hoc/vo/khung-canh/useKhungCanh';
import type { MaCanh } from '@/components/sach-hoc/vo/khung-canh/khungCanh';
import GauChao from '@/components/language/mascot/GauChao';
import { NutPhongCach } from '@/components/language/vo/NutPhongCach';
import { SpeakerButton } from '@/components/language/primitives';
import { KHOA_CHINH } from '@/lib/khoaChinh';
import type { MaTieng } from '@/lib/tienDoBaKhoa';
import { CHU, type ChuNN } from '../chuNgoaiNgu';
import { DanhSach } from '../DanhSach';
import { doTrenQuay } from '../doNghe';
import { useNgoaiNgu, useTuCuaNgay, type Tiem } from '../useNgoaiNgu';
import { ANH_DO } from './anh';
import { useLopHtml } from '@/hooks/useLopHtml';
import s from './pho.module.css';

const HAT: Partial<Record<MaCanh, LoaiHat>> = { xuan: 'hoa', thu: 'la', dong: 'tuyet', 'mua-dem': 'mua', ha: 'bui', rung: 'bui' };

export default function ConPho({ daiApp }: { daiApp?: ReactNode }) {
  useLopHtml('vo-noi');
  const nn = useTranslation().locale === 'vi' ? 'vi' : 'en';
  const c: ChuNN = CHU[nn];
  const { tiem, tiep, sanSang, sapMo, dangNhap, loi, vangNgay, streak } = useNgoaiNgu();
  const kc = useKhungCanh();
  const { theme, toggleTheme } = useTheme();
  const [toi, setToi] = useState(false); // theme chỉ biết ở trình duyệt ⇒ đọc sau khi gắn, tránh lệch hydration
  useEffect(() => setToi(theme === 'dark'), [theme]);
  const dem = toi || kc.buoi === 'toi';
  const hat = kc.canh ? HAT[kc.canh] : undefined;

  const [chon, setChon] = useState<MaTieng | null>(null);
  const quay = chon ?? tiep?.code ?? 'en';

  /* Điện thoại: phố cuộn ngang, đứng sẵn ở tiệm nên học tiếp. Chỉ cuộn dãy phố, không cuộn trang. */
  const day = useRef<HTMLUListElement>(null);
  const daCuon = useRef(false);
  const maTiep = sanSang ? tiep?.code : undefined; // chờ đủ dữ liệu, không thì cuộn nhầm tới tiệm khác
  useEffect(() => {
    const d = day.current;
    if (!d || !maTiep || daCuon.current) return;
    daCuon.current = true;
    const o = d.querySelector<HTMLElement>(`[data-tiem="${maTiep}"]`);
    if (o && d.scrollWidth > d.clientWidth) d.scrollLeft = o.offsetLeft - (d.clientWidth - o.offsetWidth) / 2;
  }, [maTiep]);

  return (
    <div className={s.trang} data-vo-noi="" data-con-pho data-canh={kc.canh ?? undefined} data-buoi={kc.buoi} data-dem={kc.canh ? (dem ? 'co' : 'khong') : undefined}>
      <div className={s.ngoaiTroi}>
        <div className={s.troi} aria-hidden>
          <NhaXa />
          {hat && kc.hieuUng && <HatRoi key={hat} loai={hat} />}
        </div>

        <header className={s.dau}>
          <div className={s.loi}>
            <h1>{c.h1}</h1>
            <p role="status">{!sanSang ? '\u00a0' : loi ? c.loi : tiep ? c.dangHoc(tiep.ten[nn], tiep.bai ?? 0, tiep.due) : c.chonTiem}</p>
            {sanSang && tiep && (
              <div className={s.nutChinh}>
                <Link href={tiep.href} className={s.to}>{c.tiep(tiep.ten[nn])}</Link>
                {tiep.due > 0 && <Link href={`/language/${tiep.code}/vocab?mode=review`} className={s.vua}>{c.on(tiep.due)}</Link>}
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

        <nav className={s.pho} aria-label={c.cacKhoa}>
          <ul ref={day}>
            {tiem.map((t) => <CuaTiem key={t.code} t={t} c={c} nn={nn} laTiep={sanSang && t.code === tiep?.code} hieuUng={kc.hieuUng} />)}
          </ul>
        </nav>
        <div className={s.duong}>
          <GauChao
            variant="bip" size={128} huong="phai" className={s.gau} bubbleClassName={s.loiGau}
            tinhHinh={{ vangNgay, due: tiep?.due ?? 0, streak, dangNhap, tenKhoa: tiep ? (nn === 'vi' ? KHOA_CHINH[tiep.code]?.ten ?? tiep.ten.vi : tiep.ten.en) : undefined }}
          />
        </div>
      </div>

      <section className={s.quay} data-tieng={quay} aria-labelledby="quay-ten">
        <div className={s.maiHien} aria-hidden />
        <div className={s.trongQuay}>
          <div className={s.quayDau}>
            <div><h2 id="quay-ten">{c.luyen}</h2><p>{c.luyenMo}</p></div>
            <div role="group" aria-label={c.cacKhoa} className={s.chonTieng}>
              {tiem.map((t) => <button key={t.code} type="button" aria-pressed={quay === t.code} onClick={() => setChon(t.code)}>{t.ten[nn]}</button>)}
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
          <DanhSach tiem={tiem} c={c} nn={nn} />
        </section>
        <footer className={s.chan}>{!dangNhap && sanSang && <p>{c.dangNhap}</p>}<p>{c.nguon}</p></footer>
      </div>
    </div>
  );
}

function CuaTiem({ t, c, nn, laTiep, hieuUng }: { t: Tiem; c: ChuNN; nn: 'vi' | 'en'; laTiep: boolean; hieuUng: boolean }) {
  const ruc = t.due > 0 || t.tu > 0 || (t.bai ?? 0) > 0;
  return (
    <li className={s.tiem} data-tiem={t.code} data-den={ruc ? 'ruc' : 'vua'}>
      <Link href={t.href}>
        <span className={s.nha} aria-hidden /><span className={s.den} aria-hidden />
        {ruc && <span className={s.song} data-chay={hieuUng || undefined} aria-hidden><i /><i /><i /></span>}
        {t.code === 'ja' && <DongHo />}
        <span className={s.bien}>
          {t.code === 'zh' && <i lang="zh" aria-hidden>百字柜</i>}
          <b>{t.ten[nn]}</b><small>{t.toi}</small>
        </span>
        <span className={s.bang}>
          <span>{t.bai === null ? '\u00a0' : c.daHoc(t.bai)}</span>
          {t.due > 0 && <strong>{c.canOn(t.due)}</strong>}
        </span>
        <span className={s.vao} data-tiep={laTiep || undefined}>{laTiep ? c.vaoTiep : c.vao}</span>
      </Link>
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
