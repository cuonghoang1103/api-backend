'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { GauMua, skinTheoNgonNgu } from '@/components/linh-vat';
import { ChuaCoNgonNgu, KhungTrang, SoNhoDongBo, datNnTroChoi } from './Chung';
import { GAME_CAU_CHU, GAME_DOI_DAP, GAME_TAI_THINH } from './danhMuc';
import { CanhHoXemThu } from './cau-chu/ManCauChu';
import { CanhLeHoiXemThu } from './tai-thinh/ManTaiThinh';
import { CanhDoiDapXemThu } from './doi-dap/ManDoiDap';
import { HOP_CAO_NHAT, TEN_HOP, TEN_NN, docChuoi, docKyLuc, docSoNho, docXu, laNnGame, useSoNho, type NnGame } from './khung';
import s from './trochoi.module.css';
import { useTranslation } from '@/context/LocaleContext';
import { CHU, type Lg } from './chu';

const NGUON = (lg: Lg): Record<NnGame, string> => ({
  ja: CHU[lg].nguonJa,
  zh: CHU[lg].nguonZh,
  en: CHU[lg].nguonEn,
});

const SAP_CO = (lg: Lg): Array<{ bieu: string; ten: string; moTa: string; nhan: string; nho: string }> => ([
  { bieu: '🏃', ten: CHU[lg].sap1, moTa: CHU[lg].sap1Mo, nhan: CHU[lg].coIos, nho: CHU[lg].sap1Nho },
  { bieu: '🖌️', ten: CHU[lg].sap2, moTa: CHU[lg].sap2Mo, nhan: CHU[lg].coIos, nho: CHU[lg].sap2Nho },
  { bieu: '🍜', ten: CHU[lg].sap3, moTa: CHU[lg].sap3Mo, nhan: CHU[lg].coIos, nho: CHU[lg].sap3Nho },
  { bieu: '☄️', ten: CHU[lg].sap4, moTa: CHU[lg].sap4Mo, nhan: CHU[lg].coIos, nho: CHU[lg].sap4Nho },
]);

/** 🎮 Sảnh trò chơi CT Language — /language/<ja|zh|en>/tro-choi (29/11/2026). */
export default function TroChoiPage() {
  const lg = useTranslation().locale, tx = CHU[lg];
  const code = String(useParams().code);
  const nn = laNnGame(code) ? code : null;
  const [san, setSan] = useState(false);
  const { phien } = useSoNho(nn);
  useEffect(() => { if (nn) datNnTroChoi(nn); setSan(true); }, [nn]);
  const tk = useMemo(() => {
    if (!san || !nn) return null;
    const ds = Object.values(docSoNho(nn));
    const hop = new Array<number>(HOP_CAO_NHAT + 1).fill(0);
    const nay = Date.now();
    let toiHan = 0;
    for (const o of ds) { hop[o.h]! += 1; if (o.h > 0 && o.d <= nay) toiHan += 1; }
    return { hop, tong: ds.length, toiHan, thuoc: hop.slice(3).reduce((a, b) => a + b, 0) };
  }, [san, nn, phien]); // eslint-disable-line react-hooks/exhaustive-deps
  const chuoi = san ? docChuoi() : { dem: 0, homNay: false };
  const xu = san ? docXu() : 0;

  if (!nn) return <ChuaCoNgonNgu code={code} />;
  const game = [
    { g: GAME_CAU_CHU[lg], canh: <CanhHoXemThu nn={nn} />, duong: 'cau-chu', nho: tx.nho1, nhan: tx.chungBang },
    { g: GAME_TAI_THINH[lg], canh: <CanhLeHoiXemThu />, duong: 'tai-thinh', nho: tx.nho2, nhan: tx.chungBang },
    { g: GAME_DOI_DAP[lg], canh: <CanhDoiDapXemThu />, duong: 'doi-dap', nho: tx.nho3, nhan: tx.troMoi },
  ];
  return (
    <KhungTrang code={code} tieuDe={tx.sanh}>
      <header className={s.heroSanh}>
        <div className={s.heroChu}>
          <div className={s.kicker}>CT Language · {TEN_NN(lg)[nn]} · {NGUON(lg)[nn]}</div>
          <h1 className={s.h1}>{tx.h1a}{' '}<em>{tx.h1b}</em>.</h1>
          <p className={s.khauHieu}>{tx.moiVan}{' '}<b>{tx.soNho}</b>{tx.moiVanSau}</p>
          <div className={s.daySo}>
            <div><b>🔥 {chuoi.dem}</b><small>{tx.ngayLienTiep}{chuoi.homNay ? tx.homNay : ''}</small></div>
            <div><b>🪙 {xu}</b><small>{tx.xu}</small></div>
            <div><b>{tk ? tk.thuoc : '—'}<i>/{tk?.tong ?? 0}</i></b><small>{tx.daNhoKha}</small></div>
            <div><b>{tk ? tk.toiHan : '—'}</b><small>{tx.toiHan}</small></div>
          </div>
        </div>
        <div className={s.heroGau}><GauMua bieuCam="vui" dang="vayChao" skin={skinTheoNgonNgu(nn)} kichThuoc={176} nhan={tx.gauVay} /></div>
      </header>

      <div className={s.luoiGame}>
        {game.map(({ g, canh, duong, nho, nhan }) => (
          <Link key={g.ma} href={`/language/${code}/tro-choi/${duong}`} className={s.theGame} style={{ ['--c1' as string]: g.mau[0], ['--c2' as string]: g.mau[1] }}>
            <div className={s.theGameCanh}>{canh}</div>
            <div className={s.theGameThan}>
              <div className={s.theGameNhan}><span>{nhan}</span><span className={s.nhanNho}>{nho}</span></div>
              <h2 className={s.h2}>{g.ten}</h2>
              <p className={s.mo}>{g.khauHieu}</p>
              <div className={s.theGameChan}>
                <span className={s.mo}>{tx.kyLuc}{' '}<b>{san ? Math.max(docKyLuc(g.ma, '60-giay', nn), docKyLuc(g.ma, 'vuot-chang', nn)) || '—' : '—'}</b></span>
                <span className={s.nutChoi}>{tx.choi}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {tk && (
        <section className={s.the} style={{ marginTop: 28 }}>
          <h3 className={s.h3}>{tx.soNhoNn(TEN_NN(lg)[nn])}{' '}<span className={s.mo}>{tx.daGap(tk.tong)}</span></h3>
          <div className={s.soNho}>
            {tk.hop.map((n, i) => (
              <div key={i} className={s.soNhoO}>
                <div className={s.soNhoCot}><i style={{ height: `${tk.tong ? Math.max(n ? 6 : 0, (n / tk.tong) * 100) : 0}%` }} data-h={i} /></div>
                <b>{n}</b><small>{TEN_HOP(lg)[i]}</small>
              </div>
            ))}
          </div>
          <p className={s.mo}>{tx.giaiThichHopNgan}{' '}<SoNhoDongBo />.</p>
        </section>
      )}

      <h3 className={s.h3} style={{ margin: '28px 4px 12px' }}>{tx.sapLen}{' '}<span className={s.mo}>{tx.sapLenMo}</span></h3>
      <div className={s.luoiSap}>
        {SAP_CO(lg).map((x) => (
          <div key={x.ten} className={s.theSap}>
            <div className={s.theSapBieu}>{x.bieu}</div>
            <div>
              <div className={s.theGameNhan}><span>{x.nhan}</span><span className={s.nhanNho}>{x.nho}</span></div>
              <b>{x.ten}</b>
              <p className={s.mo}>{x.moTa}</p>
            </div>
          </div>
        ))}
      </div>
    </KhungTrang>
  );
}
