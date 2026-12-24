'use client';

/**
 * Nhận xét học tập hằng tuần của CuongMini (tiếng Anh, 24/11/2026).
 * Số liệu do MÃ tính trên máy chủ (khoá IELTS Tập 1–5 + Giao tiếp, thi máy, sổ lỗi, thẻ từ, sổ tay CT Language); chữ
 * nhận xét do model viết quanh các con số đó. Mở trang mà tuần đã khép gần nhất chưa có báo cáo ⇒ tự tạo một lần.
 * API: src/routes/ctlanguage.nhanXetTuan.routes.ts · app desktop dùng lại trang này (dinhTuyenWeb.ts).
 */
import CuongMiniRobot from '@/components/cuongmini/CuongMiniRobot';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { apiNhanXetTuan, loiNhanXet, type BaoCaoTuan, type DanhSachTuan, type SoLieuTuan } from '@/lib/ctlanguage/nhanXetTuan';
import { AoTieng } from '@/components/language/ao/AoTieng';
import s from './nhanXet.module.css';
import { type Tieng, useChu, useTieng } from '@/app/language/chu/chung';
import { tenNoiDung } from '@/app/language/chu/tenNoiDung';
import { cauNhanXet } from '@/app/language/chu/nhanXet';
import { GhiChuTiengViet } from '@/app/language/chu/GhiChuTiengViet';
import { CHU_LOP } from '@/app/language/chu/lop';

type Tx = (typeof CHU_LOP)['vi'];

const ddmm = (ngay: string) => `${ngay.slice(8, 10)}/${ngay.slice(5, 7)}`;
const KY: Record<string, string> = { doc: 'Reading', nghe: 'Listening', viet: 'Writing', noi: 'Speaking' };
const TIEU_CHI: Record<string, string> = {
  TR: 'Task Response / Achievement', CC: 'Coherence & Cohesion', LR: 'Lexical Resource', GRA: 'Grammar Range & Accuracy',
  fc: 'Fluency & Coherence', lr: 'Lexical Resource', gra: 'Grammar Range & Accuracy', p: 'Pronunciation',
};
const THU_EN: Record<string, string> = { T2: 'Mon', T3: 'Tue', T4: 'Wed', T5: 'Thu', T6: 'Fri', T7: 'Sat', CN: 'Sun' };
const tenThu = (thu: string, nt: Tieng) => (nt === 'en' ? THU_EN[thu] ?? thu : thu);
const LOAI_VIEC = (tx: Tx): Record<string, string> => ({ hoc: tx.hoc, on: tx.on, thi: tx.thi, tu: tx.viecTu });

function docTuanUrl(): string | null {
  if (typeof window === 'undefined') return null;
  const t = new URLSearchParams(window.location.search).get('tuan');
  return t && /^\d{4}-\d{2}-\d{2}$/.test(t) ? t : null;
}
function ghiTuanUrl(tuan: string) {
  const u = new URL(window.location.href);
  u.searchParams.set('tuan', tuan);
  window.history.replaceState(window.history.state, '', u.toString());
}

function Delta({ nay, truoc, donVi = '' }: { nay: number; truoc: number; donVi?: string }) {
  const tx = useChu(CHU_LOP);
  const d = nay - truoc;
  if (!truoc && !nay) return <div className={s.tileDelta}>{tx.truocKhong}</div>;
  return (
    <div className={s.tileDelta}>
      <span className={d > 0 ? s.up : d < 0 ? s.down : undefined}>{d > 0 ? '▲' : d < 0 ? '▼' : '='} {Math.abs(d)}{donVi}</span> {tx.soVoiTruoc(truoc, donVi)}</div>
  );
}

function SoLieu({ sl }: { sl: SoLieuTuan }) {
  const tx = useChu(CHU_LOP);
  const nt = useTieng();
  const baiXong = sl.khoa.reduce((a, k) => a + k.baiXong, 0);
  const baiXongTruoc = sl.khoa.reduce((a, k) => a + k.baiXongTruoc, 0);
  const tuMoi = sl.tuVung.ielts.moi + sl.tuVung.ctl.moi;
  const tuMoiTruoc = sl.tuVung.ielts.moiTruoc + sl.tuVung.ctl.moiTruoc;
  const maxPhut = Math.max(30, ...sl.theoNgay.map((x) => x.phut));
  const khoaCo = sl.khoa.filter((k) => k.daXongTong > 0 || k.baiXong > 0);
  const kyCo = (['doc', 'nghe', 'viet', 'noi'] as const).filter((k) => sl.thi.kyNang[k].so > 0 || sl.thi.kyNang[k].bandTruoc != null);
  return (
    <>
      <section className={s.card}>
        <div className={s.cardHead}><h2 className={s.h2}>{tx.soLieuTuan}</h2><span className={s.note}>{tx.doHeThong}</span></div>
        <div className={s.tiles}>
          <div className={s.tile}><div className={s.tileLabel}>{tx.ngayCoHoc}</div><div className={s.tileValue}>{sl.ngayHoc.so}/{sl.soNgayTinh}</div><Delta nay={sl.ngayHoc.so} truoc={sl.ngayHoc.truoc} /></div>
          <div className={s.tile}><div className={s.tileLabel}>{tx.thoiGian}</div><div className={s.tileValue}>{sl.phut.tong}′</div><Delta nay={sl.phut.tong} truoc={sl.phut.truoc} donVi="′" /></div>
          <div className={s.tile}><div className={s.tileLabel}>{tx.baiXong}</div><div className={s.tileValue}>{baiXong}</div><Delta nay={baiXong} truoc={baiXongTruoc} /></div>
          <div className={s.tile}><div className={s.tileLabel}>{tx.tuMoi}</div><div className={s.tileValue}>{tuMoi}</div><Delta nay={tuMoi} truoc={tuMoiTruoc} /></div>
          <div className={s.tile}><div className={s.tileLabel}>{tx.luotThi}</div><div className={s.tileValue}>{sl.thi.soLuot}</div><Delta nay={sl.thi.soLuot} truoc={sl.thi.soLuotTruoc} /></div>
          <div className={s.tile}><div className={s.tileLabel}>{tx.chuoiNgay}</div><div className={s.tileValue}>{sl.chuoi}</div><div className={s.tileDelta}>{tx.ngayLienTuan}</div></div>
        </div>
        <div className={s.chart} role="img" aria-label={tx.phutTheoNgay}>
          {sl.theoNgay.map((x) => (
            <div key={x.ngay} className={s.col} title={tx.phutNgay(tenThu(x.thu, nt), ddmm(x.ngay), x.phut, x.coHoc ? '' : tx.khongHoc)}>
              <span className={s.barVal}>{x.phut || (x.coHoc ? '✓' : '')}</span>
              <div className={`${s.bar} ${x.coHoc ? s.barOn : ''}`} style={{ height: `${Math.max(2, (x.phut / maxPhut) * 110)}px` }} />
              <span className={s.barDay}>{tenThu(x.thu, nt)}</span>
            </div>
          ))}
        </div>
        <p className={s.note} style={{ marginTop: 8 }}>{tx.cachTinhPhut(sl.phut.baiHoc, sl.phut.thiMay, sl.phut.appCTL, sl.phut.onThe)}</p>
      </section>

      {(khoaCo.length > 0 || sl.tuVung.ielts.luotOn > 0 || sl.tuVung.ctl.tongThe > 0) && (
        <section className={s.card}>
          <div className={s.cardHead}><h2 className={s.h2}>{tx.khoaVaTu}</h2></div>
          <div className={s.rows}>
            {khoaCo.map((k) => (
              <div key={k.stage} className={s.row}>
                <Link href={k.buoiKeTiep ? `${k.duong}?buoi=${k.buoiKeTiep}` : k.duong} className={s.link}>{tenNoiDung(k.ten, nt)}</Link>
                <div className={s.track} title={tx.xBai(k.daXongTong, k.tongBai)}><div className={s.fill} style={{ width: `${k.tiLe}%` }} /></div>
                <div className={s.rowMeta}>{tx.themBai(k.baiXong, k.tiLe, k.baiTap.tb != null ? tx.diemBt(k.baiTap.tb) : '')}</div>
              </div>
            ))}
          </div>
          <ul className={s.list} style={{ marginTop: 12 }}>
            {sl.tuVung.ielts.luotOn > 0 && (
              <li>{tx.theIelts(sl.tuVung.ielts.luotOn, sl.tuVung.ielts.moi, sl.tuVung.ielts.tiLeNho != null ? tx.nhoPhanTram(sl.tuVung.ielts.tiLeNho) : '', sl.tuVung.ielts.daThuoc)}</li>
            )}
            {sl.tuVung.ctl.tongThe > 0 && (
              <li>{tx.soTayCtl(sl.tuVung.ctl.moi, sl.tuVung.ctl.daOn, sl.tuVung.ctl.nhoSau, sl.tuVung.ctl.tongThe, sl.tuVung.ctl.denHan)}</li>
            )}
            {sl.tuVung.loTrinh && sl.tuVung.loTrinh.ngayDaXong > 0 && (
              <li>{tx.loTrinhTu(sl.tuVung.loTrinh.ngayDaXong, sl.tuVung.loTrinh.tongNgay, sl.tuVung.loTrinh.ngayKeTiep ? tx.tiepTheo(tenNoiDung(sl.tuVung.loTrinh.ngayKeTiep.ten, nt)) : '')}</li>
            )}
            {(sl.soLoi.moi > 0 || sl.soLoi.denHan > 0) && (
              <li>{tx.soLoi(sl.soLoi.moi, sl.soLoi.vung, sl.soLoi.denHan)}</li>
            )}
          </ul>
        </section>
      )}

      {kyCo.length > 0 && (
        <section className={s.card}>
          <div className={s.cardHead}><h2 className={s.h2}>{tx.thiMayIelts}</h2>{sl.thi.bandTong != null && <span className={s.badge}>Full test: band {sl.thi.bandTong}</span>}</div>
          <table className={s.table}>
            <thead><tr><th>{tx.kyNang}</th><th>{tx.luot}</th><th>{tx.bandTuanNay}</th><th>{tx.tuanTruoc}</th><th>{tx.phanTramDung}</th></tr></thead>
            <tbody>
              {kyCo.map((k) => {
                const x = sl.thi.kyNang[k];
                return (
                  <tr key={k}>
                    <td>{KY[k]}</td><td className={s.num}>{x.so}</td>
                    <td className={s.num}>{x.bandTb ?? '—'}</td><td className={s.num}>{x.bandTruoc ?? '—'}</td>
                    <td className={s.num}>{x.dungTb != null ? `${x.dungTb}%` : '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {[['Writing', sl.thi.tieuChiViet], ['Speaking', sl.thi.tieuChiNoi]].map(([ten, tc]) => tc && (
            <div key={ten as string} style={{ marginTop: 14 }}>
              <div className={s.note} style={{ marginBottom: 6 }}>{ten as string}{' '}{tx.tieuChi}</div>
              <div className={s.rows}>
                {Object.entries(tc as Record<string, number>).map(([ma, band]) => (
                  <div key={ma} className={s.row}>
                    <span>{TIEU_CHI[ma] ?? ma}</span>
                    <div className={s.track}><div className={s.fill} style={{ width: `${(band / 9) * 100}%` }} /></div>
                    <span className={s.rowMeta}>{band}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
          {sl.thi.azure != null && <p className={s.note} style={{ marginTop: 8 }}>{tx.azure(sl.thi.azure)}</p>}
        </section>
      )}
    </>
  );
}

function BaoCao({ bc, onTaoLai, dangTao }: { bc: BaoCaoTuan; onTaoLai: () => void; dangTao: boolean }) {
  const tx = useChu(CHU_LOP);
  const nt = useTieng();
  const nx = bc.nhanXet;
  const sl = bc.soLieu;
  const hetLuot = bc.conLanTaoLai != null && bc.conLanTaoLai <= 0;
  return (
    <div>
      <section className={s.card}>
        <div className={s.cardHead}>
          <h2 className={s.h2}>{tx.tuanTu(ddmm(bc.tuNgay), ddmm(bc.denNgay), bc.dangDo ? tx.dangHocTuan : '')}</h2>
          <span style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <span className={`${s.badge} ${bc.nguon === 'ma' ? s.badgeWarn : ''}`} title={bc.nguon === 'ai' ? tx.chuCuongMini : tx.chuHeThong}>
              {bc.nguon === 'ai' ? tx.cuongMiniViet : tx.banTuDong}
            </span>
            <button type="button" className={s.btn} onClick={onTaoLai} disabled={dangTao || hetLuot}
              title={hetLuot ? tx.hetLuotTao : tx.tinhLai}>
              {dangTao ? tx.dangTao : tx.taoLai(bc.conLanTaoLai != null ? tx.conLuot(bc.conLanTaoLai) : '')}
            </button>
          </span>
        </div>
        <GhiChuTiengViet chu={cauNhanXet(nx.tongQuan, nt)} className={s.note} />
        <p className={s.lead}>{cauNhanXet(nx.tongQuan, nt)}</p>
      </section>

      <SoLieu sl={sl} />

      {nx.diemManh.length > 0 && (
        <section className={s.card}>
          <div className={s.cardHead}><h2 className={s.h2}>{tx.diemManh}</h2></div>
          <ul className={s.list}>{nx.diemManh.map((x, i) => <li key={i}>{cauNhanXet(x, nt)}</li>)}</ul>
        </section>
      )}

      {bc.diemYeu.length > 0 && (
        <section className={s.card}>
          <div className={s.cardHead}><h2 className={s.h2}>{tx.diemYeu(bc.diemYeu.length)}</h2><span className={s.note}>{tx.xepTheo}</span></div>
          {bc.diemYeu.map((y, i) => {
            const v = nx.diemYeu.find((x) => x.ma === y.ma);
            return (
              <div key={y.ma} className={s.weak}>
                <div className={s.weakHead}><span className={s.weakNo}>{i + 1}</span><span className={s.weakTitle}>{cauNhanXet(y.tieuDe, nt)}</span></div>
                <div className={s.evidence}>📊 {cauNhanXet(y.bangChung, nt)}</div>
                {v && v.nhanXet !== y.bangChung && <p className={s.weakText}><b>{tx.viSao}</b> {cauNhanXet(v.nhanXet, nt)}</p>}
                {v && <p className={s.weakText}><b>{tx.cachSua}</b> {cauNhanXet(v.cachSua, nt)}</p>}
                <Link href={y.lienKet.href} className={s.link}>{cauNhanXet(y.lienKet.nhan, nt)} →</Link>
              </div>
            );
          })}
        </section>
      )}

      <section className={s.card}>
        <div className={s.cardHead}><h2 className={s.h2}>{tx.keHoach}</h2><span className={s.note}>{tx.bamViec}</span></div>
        <div className={s.plan}>
          {bc.keHoach.map((d) => (
            <div key={d.ngay} className={s.day}>
              <div className={s.dayHead}>{tenThu(d.thu, nt)}<span className={s.dayDate}>{ddmm(d.ngay)}</span></div>
              {d.viec.map((v, i) => (
                <Link key={i} href={v.href} className={s.task}>
                  {cauNhanXet(v.nhan, nt)}<span className={s.taskMeta}>{tx.viecPhut(LOAI_VIEC(tx)[v.loai] ?? v.loai, v.phut)}</span>
                </Link>
              ))}
              {nx.keHoachGhiChu[d.thu] && <div className={s.dayNote}>{nx.keHoachGhiChu[d.thu]}</div>}
            </div>
          ))}
        </div>
      </section>

      <div className={s.msg}>
        <CuongMiniRobot size={46} tinh />
        <div><div className={s.msgName}>{tx.cuongMiniNhan}</div><p className={s.lead} style={{ fontSize: 15 }}>{cauNhanXet(nx.loiNhan, nt)}</p></div>
      </div>

      {sl.nguonDuLieu && (
        <details className={s.card}>
          <summary className={s.h2} style={{ cursor: 'pointer' }}>{tx.nguonDuLieu}</summary>
          <div className={s.src} style={{ marginTop: 12 }}>
            {sl.nguonDuLieu.map((n) => (
              <div key={n.ma} style={{ display: 'contents' }}>
                <span className={n.co ? s.srcOk : s.srcNo}>{n.co ? '✓' : '–'}</span>
                <span>{tenNoiDung(n.ten, nt)}{n.ghiChu && <span className={s.srcNote}> — {tenNoiDung(n.ghiChu, nt)}</span>}</span>
              </div>
            ))}
          </div>
          <p className={s.note} style={{ marginTop: 10 }}>{tx.nguonGiai}</p>
        </details>
      )}
    </div>
  );
}

export default function NhanXetTuanPage() {
  const tx = useChu(CHU_LOP);
  const code = String(useParams().code ?? '');
  const isAuthenticated = useAuthStore((x) => x.isAuthenticated);
  const isHydrated = useAuthStore((x) => x.isHydrated);
  const [ds, setDs] = useState<DanhSachTuan | null>(null);
  const [chon, setChon] = useState<string | null>(null);
  const [bc, setBc] = useState<BaoCaoTuan | null>(null);
  const [dangTai, setDangTai] = useState(false);
  const [dangTao, setDangTao] = useState(false);
  const [loi, setLoi] = useState<string | null>(null);
  const daTuTao = useRef(false);

  const taiDs = useCallback(async () => {
    const d = await apiNhanXetTuan.danhSach();
    setDs(d);
    return d;
  }, []);

  const tao = useCallback(async (tuan: string, lamLai = false) => {
    setDangTao(true); setLoi(null);
    try {
      const r = await apiNhanXetTuan.tao(tuan, lamLai);
      setBc(r); setChon(r.tuan); ghiTuanUrl(r.tuan);
      await taiDs();
    } catch (e) { setLoi(loiNhanXet(e)); } finally { setDangTao(false); }
  }, [taiDs]);

  const mo = useCallback(async (tuan: string) => {
    setChon(tuan); setLoi(null); setDangTai(true); ghiTuanUrl(tuan);
    try { setBc(await apiNhanXetTuan.mot(tuan)); } catch (e) { setBc(null); setLoi(loiNhanXet(e)); } finally { setDangTai(false); }
  }, []);

  useEffect(() => {
    if (code !== 'en' || !isHydrated || !isAuthenticated) return;
    let huy = false;
    (async () => {
      try {
        const d = await taiDs();
        if (huy) return;
        const tuUrl = docTuanUrl();
        if (tuUrl && d.ds.some((x) => x.tuan === tuUrl)) { void mo(tuUrl); return; }
        // Mở trang mà tuần đã khép gần nhất chưa có báo cáo ⇒ tạo một lần (máy chủ cũng tự làm lại báo cáo tuần dở).
        if (!d.coTuanGoiY && !daTuTao.current) { daTuTao.current = true; void tao(d.tuanGoiY); return; }
        void mo(d.coTuanGoiY ? d.tuanGoiY : d.ds[0]?.tuan ?? d.tuanGoiY);
      } catch (e) { if (!huy) setLoi(loiNhanXet(e)); }
    })();
    return () => { huy = true; };
  }, [code, isHydrated, isAuthenticated, taiDs, tao, mo]);

  const coTuanNay = useMemo(() => !!ds?.ds.some((x) => x.tuan === ds.tuanHienTai), [ds]);

  const doiEmail = async (v: boolean) => {
    try { const r = await apiNhanXetTuan.datCaiDat(v); setDs((d) => (d ? { ...d, caiDat: r } : d)); } catch (e) { setLoi(loiNhanXet(e)); }
  };

  if (code !== 'en') {
    return (
      <main className={s.root}><div className={`${s.wrap} ${s.center}`}>{tx.chiTiengAnh}{' '}<Link href="/language/en/nhan-xet-tuan" className={s.link}>{tx.moNhanXetAnh}</Link>
      </div></main>
    );
  }

  return (
    <AoTieng code="en">
    <main className={s.root}>
      <div className={s.wrap}>
        <h1 className={s.h1}>{tx.nhanXetHocTap}</h1>
        <p className={s.sub}>{tx.nhanXetMo}</p>

        {!isHydrated ? (
          <div className={s.center}><div className={s.spinner} />{tx.dangTai}</div>
        ) : !isAuthenticated ? (
          <div className={s.center}>{tx.canDangNhap}{' '}<Link href="/login" className={s.link}>{tx.dangNhap}</Link>
          </div>
        ) : (
          <div className={s.layout} style={{ marginTop: 20 }}>
            <aside className={s.side} aria-label={tx.cacTuan}>
              <div className={s.dsTuan}>
                {ds?.ds.map((w) => (
                  <button key={w.tuan} type="button" className={`${s.week} ${chon === w.tuan ? s.weekOn : ''}`} onClick={() => void mo(w.tuan)}>
                    {ddmm(w.tuNgay)} – {ddmm(w.denNgay)}{w.dangDo ? tx.dangDo : ''}
                    <div className={s.weekMeta}>{w.trong ? tx.chuaHoatDong : tx.tomTatTuan(w.ngayHoc, w.soNgayTinh, w.phut, w.baiXong)}</div>
                  </button>
                ))}
              </div>
              {ds && !coTuanNay && (
                <button type="button" className={s.btn} disabled={dangTao} onClick={() => void tao(ds.tuanHienTai)}>{tx.themTuanNay}</button>
              )}
              {ds && (
                <>
                  <label className={s.toggle} style={{ marginTop: 10 }}>
                    <input type="checkbox" checked={ds.caiDat.guiEmail} onChange={(e) => void doiEmail(e.target.checked)} />{tx.guiEmail}</label>
                  <p className={s.sideNote}>{tx.baoCaoTuTao(ds.tranTaoLai != null ? tx.tranTaoLai(ds.tranTaoLai) : '')}</p>
                </>
              )}
            </aside>

            <div>
              {loi && <div className={s.error} role="alert">{loi}</div>}
              {dangTao ? (
                <div className={`${s.card} ${s.center}`}><div className={s.spinner} />{tx.dangDocSoLieu}</div>
              ) : dangTai ? (
                <div className={`${s.card} ${s.center}`}><div className={s.spinner} />{tx.dangMo}</div>
              ) : bc ? (
                <BaoCao bc={bc} dangTao={dangTao} onTaoLai={() => void tao(bc.tuan, true)} />
              ) : ds && !loi ? (
                <div className={`${s.card} ${s.center}`}>{tx.chuaCoBaoCao}</div>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </main>
    </AoTieng>
  );
}
