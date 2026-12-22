'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Check, Copy, Download, ExternalLink } from 'lucide-react';
import { batBuoc, chuDungLuong, coMatKhauMau, datDaCai, linkTai, useDaCai, type CongCu, type CongCuCuaKhoa, type HeDieuHanh } from '@/lib/boCongCu';
import { pickLang } from '@/lib/utils';
import { CHU_BCC, type NgonNgu } from './chu';
import s from './boCongCu.module.css';

export function LenhChep({ lenh, nhan, n }: { lenh: string; nhan: string; n: NgonNgu }) {
  const c = CHU_BCC[n]; const [xong, dat] = useState(false);
  return (
    <div className={s.lenh}>
      <span>{nhan}</span>
      <code>{lenh}</code>
      <button type="button" aria-label={`${xong ? c.daChep : c.chepNhan}: ${lenh}`} title={xong ? c.daChep : c.chepNhan}
        onClick={() => { void navigator.clipboard?.writeText(lenh).then(() => { dat(true); setTimeout(() => dat(false), 1600); }).catch(() => { /* trình duyệt chặn: người học bôi đen chép tay */ }); }}>
        {xong ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
      </button>
    </div>
  );
}

const tenKhoa = (t: string, n: NgonNgu) => pickLang(t, n);

/** Một công cụ: ô đánh dấu, để làm gì, tải, lệnh cài, cách kiểm; phần dài gập lại. `noi` = tên nơi đánh dấu (hiện ở khoá khác). */
export default function HangCongCu({ c: cc, h, n, noi }: { c: CongCu | CongCuCuaKhoa; h: HeDieuHanh; n: NgonNgu; noi: string }) {
  const c = CHU_BCC[n]; const daCai = useDaCai(); const cua = daCai[cc.id];
  const kh = 'muc' in cc ? cc : null; const tai = linkTai(cc, h); const lenh = cc.lenhCai?.[h]; const kiem = cc.lenhKiemO?.[h] ?? cc.lenhKiem; const luuY = cc.luuYO?.[h];
  const web = cc.loai === 'online'; const san = Boolean(kh?.sanCo);
  const nho = [kh?.phienBanKhoa ? c.banKhoa(kh.phienBanKhoa) : '', cc.phienBan && !(kh?.phienBanKhoa && cc.phienBan.startsWith(kh.phienBanKhoa)) ? c.banMoi(cc.phienBan) : '', cc.taiMB && !san ? chuDungLuong(cc.taiMB, n === 'en') : ''].filter(Boolean).join(' · ');
  return (
    <li className={s.hang}>
      {san ? <span className={s.san} aria-hidden="true"><Check size={18} /></span> : <label className={s.o}>
        <input type="checkbox" checked={Boolean(cua)} onChange={(e) => datDaCai(cc.id, e.target.checked, noi)} aria-label={c.danhDau(cc.ten)} />
        <span aria-hidden="true"><Check size={15} strokeWidth={3} /></span>
      </label>}
      <div style={{ minWidth: 0 }}>
        <div className={s.dauHang}>
          <span className={s.ten}>{cc.ten}</span>
          <span className={s.nhan}>{c.loai[cc.loai]}{kh && !batBuoc(kh, h) ? `, ${c.tuyChon}` : ''}{san ? `, ${c.sanCo}` : ''}</span>
        </div>
        <p className={s.lam}>{(kh?.ghiChu ?? cc.lam)[n]}</p>
        {nho && <p className={s.nho}>{nho}</p>}
        {cua && cua !== noi && <p className={`${s.nho} ${s.daO}`}>{c.tuKhoa(cua === 'trang' ? c.noiTrang : tenKhoa(cua, n))}</p>}
        {luuY && <p className={s.luuY}>{luuY[n]}</p>}
        {!san && <div className={s.viec}>
          {tai && (
            <a className={s.nut} href={tai} target="_blank" rel="noopener noreferrer">
              {web ? <ExternalLink size={16} aria-hidden="true" /> : <Download size={16} aria-hidden="true" />}{web ? c.moWeb : c.tai}
            </a>
          )}
          {lenh && <LenhChep lenh={lenh} nhan={c.lenhCai} n={n} />}
          {kiem && <LenhChep lenh={kiem} nhan={c.kiem} n={n} />}
        </div>}
        {!san && coMatKhauMau(lenh) && <p className={s.nho}>{c.mkMau}</p>}
        {cc.chep && <div className={s.viec}><LenhChep lenh={cc.chep.giaTri} nhan={cc.chep.nhan[n]} n={n} /></div>}
        {!san && !kiem && cc.kiemBangMat && <p className={s.kiemMat}><b>{c.kiem}:</b> {cc.kiemBangMat[n]}</p>}
        <details className={s.them}>
          <summary>{c.chiTiet}</summary>
          <dl>
            {cc.yeuCau && <div><dt>{c.yeuCau}</dt><dd>{cc.yeuCau[n]}</dd></div>}
            <div><dt>{c.banQuyen}</dt><dd>{cc.giayPhep[n]}</dd></div>
            {cc.loi && cc.loi.length > 0 && <div><dt>{c.loi}</dt>{cc.loi.map((l) => <dd key={l.en}>{l[n]}</dd>)}</div>}
            {kh?.hocKy && <div><dt>{c.hocKy}</dt><dd><Link href={`/courses/${kh.hocKy.khoa}${kh.hocKy.bai ? `/learn?lessonSlug=${kh.hocKy.bai}` : ''}`}>{tenKhoa(kh.hocKy.tenKhoa, n)}{kh.hocKy.tenBai ? `: ${pickLang(kh.hocKy.tenBai, n)}` : ''}</Link></dd></div>}
          </dl>
        </details>
      </div>
    </li>
  );
}
