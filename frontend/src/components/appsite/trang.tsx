/** Các trang của bộ trang chủ app — mỗi hàm nhận `AppSite`, dựng ở máy chủ. */
import Link from 'next/link';
import KhoiVideoHauTruong from '@/components/video/KhoiVideoHauTruong';
import { Check, Mail, Minus } from 'lucide-react';
import type { AppSite } from './types';
import { chuApp } from './chu';
import { layGiaWeb } from './giaWeb';
import { CHU_HAI_GIA } from '@/lib/giaPro';
import { theoPhatHanh } from './phatHanh';
import { layThongTinStore } from './store';
import { AnhMay, KhoiTai, NutXem, TieuDeMuc } from './ui';
import { DaiAnh, LinhVat } from './client';
import PixelDeco from './PixelDeco';
import s from './appsite.module.css';

const ngayVN = (iso: string, nn: 'vi' | 'en' = 'vi') => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString(nn === 'en' ? 'en-GB' : 'vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

/* ───────────────────────── Trang chủ ───────────────────────── */
export async function TrangChuApp({ site: goc }: { site: AppSite }) {
  const st = await layThongTinStore(goc.appStoreId);
  const site = theoPhatHanh(goc, st.coTren);
  const t = chuApp(site);
  const noiBat = site.tinhNang.slice(0, 6);
  return (
    <>
      <section className={s.hero}>
        <PixelDeco hinh="sao" o={4} className={s.saoPhai} mau="var(--a2)" />
        <PixelDeco hinh="tim" o={3} className={s.timDuoi} mau="#ff8fab" />
        <div className={s.heroChu}>
          <span className={s.nhanMuc}>
            {st.coTren ? t.daCo : t.sapRaMat}
          </span>
          <h1>{site.tieuDeLon}</h1>
          <p className={s.heroMoTa}>{site.moTa}</p>
          <KhoiTai site={site} st={st} lon />
        </div>
        <div className={s.heroAnh}>
          {(site.nhanDan ?? []).slice(0, 4).map((n) => (
            <span key={n} className={`${s.nhanDan} ${[...n].length > 3 ? s.nhanDanDai : ''}`} aria-hidden>{n}</span>
          ))}
          {site.anhChay[0] && <AnhMay anh={site.anhChay[0].anh} nhan={site.anhChay[0].nhan} />}
          {site.gau && (
            <span className={s.gauHero}>
              <LinhVat cam="cheer" size={150} nhan={t.gauChao(site.ten)} />
              <span className={s.bongNoi}>{site.loiChao ?? t.chaoBan(site.ten)}</span>
            </span>
          )}
        </div>
      </section>

      {site.conSo.length > 0 && (
        <ul className={s.conSo} aria-label={t.conSo}>
          {site.conSo.map((c) => (
            <li key={c.nhan} className={s.oPixel}>
              <strong>{c.so}</strong>
              <span>{c.nhan}</span>
            </li>
          ))}
        </ul>
      )}

      <section className={s.muc}>
        <TieuDeMuc nhan={t.viSao} tieuDe={t.coGiKhac(site.ten)} giua />
        <div className={s.luoi4}>
          {site.diemNoi.map((d) => (
            <div key={d.ten} className={`${s.the} ${s.oPixel}`}>
              <span className={s.emojiTo} aria-hidden>{d.emoji}</span>
              <h3>{d.ten}</h3>
              <p>{d.moTa}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={s.muc}>
        <TieuDeMuc nhan={t.xemTruoc} tieuDe={t.benTrong} moTa={st.coTren ? t.anhThat : t.anhSap} giua />
        <DaiAnh anh={site.anhChay} nhanTruoc={t.anhTruoc} nhanSau={t.anhSau} />
        {site.anhIpad && site.anhIpad.length > 0 && (
          <>
            <h3 className={s.tieuDePhu}>{t.trenIpad}</h3>
            <DaiAnh anh={site.anhIpad} nhanTruoc={t.anhTruoc} nhanSau={t.anhSau} ipad />
          </>
        )}
      </section>

      <section className={s.muc}>
        <TieuDeMuc nhan={t.tinhNang} tieuDe={t.moiThu} giua />
        <div className={s.luoi3}>
          {noiBat.map((f) => (
            <Link key={f.id} href={`${site.goc}/tinh-nang#${f.id}`} className={`${s.the} ${s.theLink} ${s.oPixel}`}>
              <span className={s.emojiTo} aria-hidden>{f.emoji}</span>
              <h3>
                {f.ten} {f.nhan && <em className={s.nhanNho}>{f.nhan}</em>}
              </h3>
              <p>{f.ngan}</p>
            </Link>
          ))}
        </div>
        <div className={s.giua}>
          <NutXem href={`${site.goc}/tinh-nang`}>{t.xemDu(site.tinhNang.length)}</NutXem>
        </div>
      </section>

      <section className={s.muc}>
        <TieuDeMuc nhan={t.batDau} tieuDe={st.coTren ? t.baBuoc : t.baBuocSap} giua />
        <ol className={s.baBuoc}>
          {(site.huongDan[0]?.buoc ?? []).slice(0, 3).map((b, i) => (
            <li key={b.ten} className={`${s.the} ${s.oPixel}`}>
              <span className={s.soBuoc}>{i + 1}</span>
              <h3>{b.ten}</h3>
              <p>{b.moTa}</p>
            </li>
          ))}
        </ol>
        <div className={s.giua}>
          <NutXem href={`${site.goc}/huong-dan`}>{t.xemHuongDan}</NutXem>
        </div>
      </section>

      {site.pro && (
        <section className={`${s.muc} ${s.khoiPro} ${s.oPixel}`}>
          <div>
            <span className={s.nhanMuc}>{site.pro.ten}</span>
            <h2>{site.pro.moTa}</h2>
            <p>{site.pro.haiGia ? `${CHU_HAI_GIA[site.nn ?? 'vi'].app}: ` : ''}{site.pro.gia}</p>
            <NutXem href={`${site.goc}/pro`}>{t.soSanh(site.pro.ten)}</NutXem>
          </div>
          {site.gau && <LinhVat cam="love" size={120} />}
        </section>
      )}

      <section className={s.muc}>
        <div className={s.haiCot}>
          <div>
            <TieuDeMuc nhan={t.congDong} tieuDe={t.hocCung} moTa={site.congDong.moTa} />
            <div className={s.dsLienKet}>
              {site.congDong.lienKet.slice(0, 4).map((l) => (
                <Link key={l.href} href={l.href} className={`${s.lienKetThe} ${s.oPixel}`}>
                  <b>{l.nhan}</b>
                  {l.moTa && <small>{l.moTa}</small>}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <TieuDeMuc nhan={t.hoiNhanh} tieuDe={t.cauHoi} />
            <HoiDapDs ds={site.hoiDap.slice(0, 5)} />
            <NutXem href={`${site.goc}/tro-giup`}>{t.xemCauHoi}</NutXem>
          </div>
        </div>
      </section>

      <section className={`${s.muc} ${s.cuoi} ${s.oPixel}`}>
        {site.gau && <LinhVat cam="celebrate" size={110} />}
        <div>
          <h2>{st.coTren ? t.sanSang : t.trongLucCho}</h2>
          <p>{st.coTren ? t.taiNgay(site.ten) : t.hocTrenWeb}</p>
          <KhoiTai site={site} st={st} />
        </div>
      </section>
    </>
  );
}

/* ───────────────────────── Tính năng ───────────────────────── */
export function TinhNangApp({ site }: { site: AppSite }) {
  const t = chuApp(site);
  return (
    <>
      <TieuDeMuc nhan={t.tinhNang} tieuDe={t.tatCaTinhNang(site.ten)} moTa={t.bamMuc} />
      <nav className={s.mucLuc} aria-label={t.mucLucTinhNang}>
        {site.tinhNang.map((f) => (
          <a key={f.id} href={`#${f.id}`} className={s.chip}>
            {f.emoji} {f.ten}
          </a>
        ))}
      </nav>
      <div className={s.dsTinhNang}>
        {site.tinhNang.map((f, i) => (
          <section key={f.id} id={f.id} className={`${s.tinhNang} ${i % 2 ? s.dao : ''}`}>
            <div className={s.tinhNangChu}>
              <span className={s.emojiTo} aria-hidden>{f.emoji}</span>
              <h2>
                {f.ten} {f.nhan && <em className={s.nhanNho}>{f.nhan}</em>}
              </h2>
              <p className={s.ngan}>{f.ngan}</p>
              <ul className={s.dsCheck}>
                {f.chiTiet.map((c) => (
                  <li key={c}><Check size={15} aria-hidden /> {c}</li>
                ))}
              </ul>
            </div>
            <div className={s.tinhNangAnh}>
              {f.anh && <AnhMay anh={f.anh} nhan={f.ten} />}
              {f.anhIpad && <AnhMay anh={f.anhIpad} nhan={t.tren(f.ten)} ipad />}
              {!f.anh && !f.anhIpad && <PixelDeco hinh="sao" o={10} mau="var(--a)" mau2="var(--a2)" />}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}

/* ───────────────────────── Hướng dẫn ───────────────────────── */
export async function HuongDanApp({ site: goc }: { site: AppSite }) {
  const site = theoPhatHanh(goc, (await layThongTinStore(goc.appStoreId)).coTren);
  const t = chuApp(site);
  return (
    <>
      <TieuDeMuc nhan={t.huongDan} tieuDe={t.dungTu(site.ten)} moTa={t.tungBuoc} />
      <nav className={s.mucLuc} aria-label={t.mucLucHuongDan}>
        {site.huongDan.map((n) => (
          <a key={n.id} href={`#${n.id}`} className={s.chip}>
            {n.emoji} {n.tieuDe}
          </a>
        ))}
      </nav>
      {site.huongDan.map((n) => (
        <section key={n.id} id={n.id} className={s.nhomHd}>
          <h2>
            <span aria-hidden>{n.emoji}</span> {n.tieuDe}
          </h2>
          {n.moTa && <p className={s.ngan}>{n.moTa}</p>}
          <ol className={s.dsBuoc}>
            {n.buoc.map((b, i) => (
              <li key={b.ten} className={`${s.buoc} ${s.oPixel}`}>
                <span className={s.soBuoc}>{i + 1}</span>
                <div>
                  <h3>{b.ten}</h3>
                  <p>{b.moTa}</p>
                  {b.meo && <p className={s.meo}>💡 {b.meo}</p>}
                </div>
                {b.anh && <AnhMay anh={b.anh} nhan={b.ten} />}
              </li>
            ))}
          </ol>
        </section>
      ))}
    </>
  );
}

/* ───────────────────────── Pro ───────────────────────── */
export async function ProApp({ site }: { site: AppSite }) {
  const st = await layThongTinStore(site.appStoreId);
  const p = site.pro;
  if (!p) return null;
  const t = chuApp(site);
  const g = CHU_HAI_GIA[site.nn ?? 'vi'];
  const giaWeb = p.haiGia ? await layGiaWeb() : [];
  const o = (v: string) =>
    v === '✓' ? <Check size={16} aria-label={t.co} className={s.co} /> : v === '—' ? <Minus size={16} aria-label={t.khong} className={s.khong} /> : v;
  return (
    <>
      <div className={s.haiCot}>
        <TieuDeMuc nhan={p.ten} tieuDe={p.moTa} moTa={p.haiGia ? undefined : p.gia} />
        {site.gau && <LinhVat cam="love" size={140} />}
      </div>
      <div className={s.bangKhung}>
        <table className={s.bang}>
          <thead>
            <tr>
              <th>{t.tinhNang}</th>
              <th>{t.mienPhi}</th>
              <th>{p.ten}</th>
            </tr>
          </thead>
          <tbody>
            {p.bang.map((d) => (
              <tr key={d.muc}>
                <td>{d.muc}</td>
                <td>{o(d.free)}</td>
                <td className={s.cotPro}>{o(d.pro)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {p.haiGia && (
        <p className={s.ghiChu}>
          <b>{g.web}:</b> {giaWeb.length > 0 && `${giaWeb.map((x) => `${g.thang(x.thang)} ${x.gia}`).join(' · ')}. `}
          <Link href="/pro">{g.xemWeb}</Link>
          <br />
          <b>{g.app}:</b> {p.gia}
          <br />
          {g.giaiThich}
        </p>
      )}
      <p className={s.ghiChu}>{p.ghiChu}</p>
      <KhoiTai site={site} st={st} />
    </>
  );
}

/* ───────────────────────── Cộng đồng ───────────────────────── */
export function CongDongApp({ site }: { site: AppSite }) {
  const t = chuApp(site);
  return (
    <>
      <div className={s.haiCot}>
        <TieuDeMuc nhan={t.congDong} tieuDe={t.hoiDapChiaSe} moTa={site.congDong.moTa} />
        {site.gau && <LinhVat cam="encourage" size={140} />}
      </div>
      <div className={s.luoi3}>
        {site.congDong.lienKet.map((l) =>
          l.ngoai ? (
            <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className={`${s.lienKetThe} ${s.oPixel}`}>
              <b>{l.nhan}</b>
              {l.moTa && <small>{l.moTa}</small>}
            </a>
          ) : (
            <Link key={l.href} href={l.href} className={`${s.lienKetThe} ${s.oPixel}`}>
              <b>{l.nhan}</b>
              {l.moTa && <small>{l.moTa}</small>}
            </Link>
          ),
        )}
      </div>
      <section className={s.muc}>
        <TieuDeMuc nhan={t.quyTac} tieuDe={t.quyTacCongDong} />
        <ul className={`${s.dsCheck} ${s.the} ${s.oPixel}`}>
          {site.congDong.quyTac.map((q) => (
            <li key={q}><Check size={15} aria-hidden /> {q}</li>
          ))}
        </ul>
      </section>
    </>
  );
}

/* ───────────────────────── Cập nhật ───────────────────────── */
export async function CapNhatApp({ site }: { site: AppSite }) {
  const t = chuApp(site);
  const st = await layThongTinStore(site.appStoreId);
  return (
    <>
      <TieuDeMuc nhan={t.capNhat} tieuDe={t.coGiMoi} moTa={st.coTren ? t.nhatKy : t.nhatKySap} />
      {st.coTren && st.phienBan && st.ghiChuBan && !site.capNhat.some((b) => b.phienBan === st.phienBan) && (
        <article className={`${s.banCn} ${s.oPixel}`}>
          <header>
            <b>{t.PhienBan} {st.phienBan}</b>
            {st.ngayBan && <time>{ngayVN(st.ngayBan, site.nn)}</time>}
          </header>
          <p className={s.ghiChuStore}>{st.ghiChuBan}</p>
        </article>
      )}
      <div className={s.dongThoiGian}>
        {site.capNhat.map((b) => (
          <article key={b.phienBan} className={`${s.banCn} ${s.oPixel}`}>
            <header>
              <b>{t.PhienBan} {b.phienBan}</b>
              <time>{st.coTren ? b.ngay : t.sapPhatHanh}</time>
            </header>
            {b.tieuDe && <h3>{b.tieuDe}</h3>}
            <ul className={s.dsCheck}>
              {b.muc.map((m) => (
                <li key={m}><Check size={15} aria-hidden /> {m}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </>
  );
}

/* ───────────────────────── Trợ giúp ───────────────────────── */
function HoiDapDs({ ds }: { ds: AppSite['hoiDap'] }) {
  return (
    <div className={s.hoiDap}>
      {ds.map((c) => (
        <details key={c.hoi} className={s.cauHoi}>
          <summary>{c.hoi}</summary>
          <p>{c.dap}</p>
        </details>
      ))}
    </div>
  );
}

export async function TroGiupApp({ site: goc }: { site: AppSite }) {
  const site = theoPhatHanh(goc, (await layThongTinStore(goc.appStoreId)).coTren);
  const t = chuApp(site);
  const nhom = [...new Set(site.hoiDap.map((c) => c.nhom ?? t.chung))];
  return (
    <>
      <div className={s.haiCot}>
        <TieuDeMuc nhan={t.troGiup} tieuDe={t.cauHoi} moTa={t.khongThay} />
        {site.gau && <LinhVat cam="think" size={130} />}
      </div>
      {nhom.map((n) => (
        <section key={n} className={s.muc}>
          <h2 className={s.tieuDePhu}>{n}</h2>
          <HoiDapDs ds={site.hoiDap.filter((c) => (c.nhom ?? t.chung) === n)} />
        </section>
      ))}
      <section className={`${s.muc} ${s.the} ${s.oPixel}`} id="lien-he">
        <h2>
          <Mail size={18} aria-hidden /> {t.lienHe}
        </h2>
        <p>
          Email: <a href={`mailto:${site.lienHe.email}`}>{site.lienHe.email}</a> — {t.traLoi}
        </p>
        <div className={s.dsLienKet}>
          {site.lienHe.kenh.map((k) =>
            k.ngoai ? (
              <a key={k.href} href={k.href} target="_blank" rel="noopener noreferrer" className={s.chip}>{k.nhan}</a>
            ) : (
              <Link key={k.href} href={k.href} className={s.chip}>{k.nhan}</Link>
            ),
          )}
          {site.chinhSach.map((c) => (
            <Link key={c.href} href={c.href} className={s.chip}>{c.nhan}</Link>
          ))}
        </div>
      </section>
    </>
  );
}

/* ───────────────────────── Giới thiệu ───────────────────────── */
export async function GioiThieuApp({ site }: { site: AppSite }) {
  const t = chuApp(site);
  const st = await layThongTinStore(site.appStoreId);
  return (
    <>
      <div className={s.haiCot}>
        <TieuDeMuc nhan={t.gioiThieu} tieuDe={t.ve(site.ten)} />
        {site.gau && <LinhVat cam="happy" size={140} />}
      </div>
      <div className={`${s.the} ${s.oPixel} ${s.vanBan}`}>
        {site.gioiThieu.doan.map((d) => (
          <p key={d}>{d}</p>
        ))}
        <p className={s.ngan}>{site.gioiThieu.nguoiLam}</p>
      </div>
      <section className={s.muc}>
        <TieuDeMuc nhan={t.giaTri} tieuDe={t.dieuGiu} giua />
        <div className={s.luoi3}>
          {site.gioiThieu.giaTri.map((g) => (
            <div key={g.ten} className={`${s.the} ${s.oPixel}`}>
              <span className={s.emojiTo} aria-hidden>{g.emoji}</span>
              <h3>{g.ten}</h3>
              <p>{g.moTa}</p>
            </div>
          ))}
        </div>
      </section>
      {site.hauTruong && (
        <section className={s.muc}>
          <KhoiVideoHauTruong v={site.hauTruong} />
        </section>
      )}
      <KhoiTai site={site} st={st} lon />
    </>
  );
}
