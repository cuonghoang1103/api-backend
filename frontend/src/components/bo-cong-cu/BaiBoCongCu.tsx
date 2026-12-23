'use client';
/**
 * 🧰 Thân bài "Bộ công cụ: cần cài gì trước khi học" (Chương 0 mỗi khoá). Chưa tải được dữ liệu ⇒ hiện `duPhong`
 * (HTML tĩnh do bộ seed ghi), nên bài không bao giờ trống.
 */
import { type ReactNode } from 'react';
import Link from 'next/link';
import { canCai, dungDuoc, hienO, uocLuong, chuDungLuong, useBoCongCu, useDaCai, useHdh, type BoCongCuKhoa, type CongCu, type HeDieuHanh } from '@/lib/boCongCu';
import { pickLang } from '@/lib/utils';
import { CHU_BCC, ngayDep, TEN_HDH, type NgonNgu } from './chu';
import HangCongCu from './HangCongCu';
import HaiCach from './HaiCach';
import s from './boCongCu.module.css';

export function ChonMay({ h, dat, n }: { h: HeDieuHanh; dat: (x: HeDieuHanh) => void; n: NgonNgu }) {
  return (
    <div className={s.chonMay} role="group" aria-label={CHU_BCC[n].mayBan}>
      {(Object.keys(TEN_HDH) as HeDieuHanh[]).map((k) => <button key={k} type="button" aria-pressed={h === k} onClick={() => dat(k)}>{TEN_HDH[k]}</button>)}
    </div>
  );
}

/** Công cụ không có cho máy này: nói luôn máy đó dùng gì thay. */
export function MayKhac({ ds, h, n }: { ds: CongCu[]; h: HeDieuHanh; n: NgonNgu }) {
  const co = ds.filter((x) => x.thayO?.[h]); if (!co.length) return null;
  return (
    <div className={s.mayKhac}>
      <h3>{CHU_BCC[n].khac_may} ({TEN_HDH[h]})</h3>
      <ul className={s.gon}>{co.map((x) => <li key={x.id}><b>{x.ten}</b><p>{x.thayO![h]![n]}</p></li>)}</ul>
    </div>
  );
}

export function NoiDungBoCongCu({ d, n, tenKhoa }: { d: BoCongCuKhoa; n: NgonNgu; tenKhoa: string }) {
  const c = CHU_BCC[n]; const [h, datH] = useHdh(); const daCai = useDaCai();
  const o = d.congCu.filter((x) => x.muc === 'ngay' && hienO(x, h)); const ngay = o.filter((x) => dungDuoc(x, h)); const khongMay = o.filter((x) => !dungDuoc(x, h));
  const toi = d.congCu.filter((x) => x.muc === 'toi' && dungDuoc(x, h)); const nc = d.congCu.filter((x) => x.muc === 'nangcao' && dungDuoc(x, h));
  const can = canCai(d.congCu, h); const xong = can.filter((x) => daCai[x.id]).length; const uoc = uocLuong(can);
  const bai = (b: { slug: string }) => `/courses/${d.khoa}/learn?lessonSlug=${b.slug}`;
  return (
    <div className={s.goc}>
      <p className={s.dan}>{c.dan}</p>
      <p className={s.dan}>{c.dan0}</p>
      {!d.videoKhoa && <p className={s.nho} style={{ marginTop: '0.75rem', maxWidth: '65ch' }}>{c.chuaVideo}</p>}
      {d.videoChung.video && <p className={s.nho} style={{ marginTop: '0.35rem' }}><Link href="/bo-cong-cu#vi-sao">{c.videoVi}</Link></p>}
      {ngay.length > 0 && (
        <>
          <div className={s.thanhMay}>
            <ChonMay h={h} dat={datH} n={n} />
            <p className={s.soLieu} role="status">
              <b>{c.tomTat(can.length)}</b>{uoc.mb ? `, ${c.taiVe(chuDungLuong(uoc.mb, n === 'en'), uoc.thieu)}` : ''}, {c.phut(uoc.phut)}. {xong === can.length ? c.xongHet : `${c.daCaiDem(xong, can.length)}.`}
            </p>
          </div>
          <section className={s.muc}>
            <h2>{c.muc.ngay}</h2>
            {d.baiCaiDat && <p>{c.caiKy} <Link href={bai(d.baiCaiDat)}>{pickLang(d.baiCaiDat.ten, n)}</Link>.</p>}
            <ul className={s.ds}>{ngay.map((x) => <HangCongCu key={x.id} c={x} h={h} n={n} noi={tenKhoa} />)}</ul>
            <MayKhac ds={khongMay} h={h} n={n} />
          </section>
        </>
      )}
      {toi.length > 0 && (
        <section className={s.muc}>
          <h2>{c.muc.toi}</h2><p>{c.toiGt}</p>
          <ul className={s.gon}>
            {toi.map((x) => (
              <li key={x.id}><b>{x.ten}</b><div>
                <p>{(x.ghiChu ?? x.lam)[n]}</p>
                {x.dungO && <p>{c.dungO} <Link href={bai(x.dungO)}>{pickLang(x.dungO.chuong, n)}</Link></p>}
                {!x.dungO && x.hocKy && <p>{c.hocKy} <Link href={`/courses/${x.hocKy.khoa}`}>{pickLang(x.hocKy.tenKhoa, n)}</Link></p>}
              </div></li>
            ))}
          </ul>
        </section>
      )}
      {nc.length > 0 && (
        <section className={s.muc}>
          <h2>{c.muc.nangcao}</h2><p>{c.ncGt}</p>
          <ul className={s.gon}>{nc.map((x) => <li key={x.id}><b>{x.ten}</b><div><p>{(x.ghiChu ?? x.lam)[n]}</p>{x.dungO && <p>{c.nhacO} <Link href={bai(x.dungO)}>{pickLang(x.dungO.ten, n)}</Link></p>}</div></li>)}</ul>
        </section>
      )}
      {d.nhom.length > 0 && (
        <section className={s.muc}>
          <h2>{c.hai}</h2>
          <HaiCach nhom={d.nhom} n={n} />
          <p className={s.nho} style={{ marginTop: '1rem', maxWidth: '65ch' }}>{c.docDau}</p>
        </section>
      )}
      {d.oTruong.length > 0 && (
        <section className={s.muc}>
          <h2>{c.truong}</h2>
          <table className={s.bang}>
            <thead><tr><th scope="col">{c.truongA}</th><th scope="col">{c.truongB}</th></tr></thead>
            <tbody>{d.oTruong.map((o) => <tr key={o.truong.en}><td>{o.truong[n]}</td><td>{o.oDay[n]}</td></tr>)}</tbody>
          </table>
        </section>
      )}
      {d.khongCai.length > 0 && (
        <section className={s.muc}>
          <h2>{c.khong}</h2>
          <ul className={s.ds} style={{ padding: 0 }}>
            {d.khongCai.map((o) => (
              <li key={o.en} style={{ padding: '0.75rem 0', borderBottom: '1px solid var(--c-border)' }}>
                {o[n]}{' '}{o.link && (o.link.startsWith('/') ? <Link href={o.link}>{`cuongthai.com${o.link}`}</Link> : <a href={o.link} target="_blank" rel="noopener noreferrer">{o.link.replace(/^https?:\/\//, '').replace(/\/$/, '')}</a>)}
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className={s.nho} style={{ marginTop: '2rem' }}>{c.ngayKiem(ngayDep(d.ngayKiem, n))} <Link href="/bo-cong-cu">{c.trangTong}</Link></p>
    </div>
  );
}

export default function BaiBoCongCu({ slug, locale, tenKhoa, duPhong }: { slug: string; locale: NgonNgu; tenKhoa: string; duPhong: ReactNode }) {
  const { data, dangTai } = useBoCongCu(slug);
  if (data) return <div style={{ marginTop: '1.5rem' }}><NoiDungBoCongCu d={data} n={locale} tenKhoa={tenKhoa} /></div>;
  if (dangTai) return <div aria-busy="true" style={{ minHeight: '60vh' }} />;
  return <>{duPhong}</>;
}
