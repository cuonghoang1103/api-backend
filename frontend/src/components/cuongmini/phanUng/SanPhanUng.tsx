'use client';
/**
 * NGƯỜI GÁC SÂN cho con lớn, nằm sẵn trong nút góc nên phải nhẹ: nhận chuyện từ gan/tinhHuong.ts, xét lúc này có được nhảy ra không, rồi mới nạp PhanUngLon. Kiêm hai việc theo
 * đồng hồ: học lâu thì rủ nghỉ, lâu ngày quay lại thì mừng. Chạy cả ở trang ẩn nút góc (IELTS, Dekiru); người dùng đã tắt trợ lý thì không.
 */
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { usePreferencesStore } from '@/store/preferencesStore';
import { datMucVui } from '../gan/mucVui';
import { baoTinhHuong, datSan, imLang } from '../gan/tinhHuong';
import { layGiam } from '../kichBan';
import { vangNgay } from '../loiNhan/nhoLoi';
import { dangSoan, dangXem } from '../loiNhan/timCho';
import { useNutNoiStore } from '../nutNoiStore';
import { ganTiengRobot, hamTiengRobot, ngheTieng } from '../tieng/cauTieng';
import { usePhuDe } from './usePhuDe';
import type { CauDangNoi } from './PhuDeNho';
import type { LanNhay } from './PhanUngLon';

const nap = () => import('./PhanUngLon'); const PhanUngLon = dynamic(() => nap().catch(() => ({ default: () => null })), { ssr: false }); const PhuDeNho = dynamic(() => import('./PhuDeNho').catch(() => ({ default: () => null })), { ssr: false });
/** đúng, sai liên tục: con lớn không nhảy ra dày hơn chừng này (ms), giữa chừng con nhỏ diễn */ const GIAN = 4_500; const THUONG = new Set(['dung', 'sai']);
/** ngồi học liền bao lâu thì rủ nghỉ (ms); tay ngừng quá lâu thì coi như đã rời máy */ export const RU_NGHI = 27 * 60_000; const ROI_MAY = 4 * 60_000; const VANG = 3;
export const laChoHoc = (d: string): boolean => /^(?:\/vi)?\/(?:courses\/[^/]+\/learn|academy|language|code-lab|books|tu-dien-lenh|so-tay)/.test(d);

export default function SanPhanUng({ duong, ban, bat, nn, dangNhay }: { duong: string; /** khung chat mở hay đang trả lời */ ban: boolean; bat: boolean; nn: 'vi' | 'en'; dangNhay: (co: boolean) => void }) {
  const muc = usePreferencesStore((s) => s.mucCuongMini); datMucVui(muc); const [nhay, datNhay] = useState<LanNhay | null>(null); const luc = useRef({ ban, duong, lan: 0, truoc: 0, chuyen: '' }); luc.current.ban = ban; luc.current.duong = duong;
  useEffect(() => { if (!bat) return undefined;
    datSan((_, chuyen, them) => { const l = luc.current; const nay = Date.now(); /* nộp quiz vừa mừng xong, lưu tiến độ lại báo "xong bài" lần nữa */ if (chuyen === l.chuyen && !THUONG.has(chuyen) && nay - l.truoc < 6_000) return true; if (l.ban || document.hidden || layGiam() || useNutNoiStore.getState().manDay > 0 || (THUONG.has(chuyen) && nay - l.truoc < GIAN)) return false; l.truoc = nay; l.chuyen = chuyen; l.lan += 1; datNhay({ lan: l.lan, chuyen, them }); return true; });
    /* tải sẵn từ cú chạm đầu ở chỗ học, để câu trả lời đầu tiên đã kịp có mặt */ const cham = () => { if (!laChoHoc(luc.current.duong) || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return; window.removeEventListener('pointerdown', cham); ganTiengRobot(); hamTiengRobot(); void nap().catch(() => undefined); }; window.addEventListener('pointerdown', cham, { passive: true });
    return () => { datSan(null); window.removeEventListener('pointerdown', cham); datNhay(null); }; }, [bat]);
  useEffect(() => { datNhay(null); }, [duong]); useEffect(() => { if (ban) datNhay(null); }, [ban]); useEffect(() => { dangNhay(!!nhay); }, [nhay, dangNhay]);
  useEffect(() => { if (!bat || !laChoHoc(duong)) return undefined; let hoc = 0; let cuoi = Date.now(); const P = { passive: true, capture: true } as const; const DS = ['pointerdown', 'pointermove', 'keydown', 'scroll'] as const; const dong = () => { cuoi = Date.now(); }; DS.forEach((t) => window.addEventListener(t, dong, P));
    /* chào người lâu ngày quay lại: đợi cú bấm đầu, để có tiếng và không chen vào lúc trang đang tải */ const vang = vangNgay(Date.now()); const mung = () => { window.removeEventListener('pointerup', mung, true); window.setTimeout(() => { let da = true; try { da = sessionStorage.getItem('cm.quayLai') === '1'; sessionStorage.setItem('cm.quayLai', '1'); } catch { /* chế độ riêng tư: thôi khỏi chào */ } if (!da) baoTinhHuong('khoa.quayLai'); }, 700); }; if (vang !== null && vang >= VANG) window.addEventListener('pointerup', mung, true);
    const h = window.setInterval(() => { const nay = Date.now(); if (document.hidden || nay - cuoi > ROI_MAY) { hoc = nay - cuoi > ROI_MAY ? 0 : hoc; return; } hoc += 20_000; if (hoc < RU_NGHI || dangSoan() || dangXem() || imLang(window.location.pathname)) return; hoc = 0; baoTinhHuong('hoc.nghi'); }, 20_000);
    return () => { window.clearInterval(h); DS.forEach((t) => window.removeEventListener(t, dong, P)); window.removeEventListener('pointerup', mung, true); }; }, [bat, laChoHoc(duong)]); // eslint-disable-line react-hooks/exhaustive-deps
  /* con ở góc cất lời (lúc rảnh, bị bấm): chữ hiện trên đầu nó trong lúc nói */ const phuDe = usePhuDe(); const [cau, datCau] = useState<CauDangNoi | null>(null);
  useEffect(() => (bat && phuDe !== 'tat' ? ngheTieng((t) => { const [chuyen, thu] = t.cau ?? []; if (thu === undefined || (chuyen !== 'choc' && chuyen !== 'ranh')) return; const m = t.mau(); datCau((c) => ({ lan: (c?.lan ?? 0) + 1, chuyen, thu, dai: (m.data.length / m.nhip) * 1000 })); }) : undefined), [bat, phuDe]); useEffect(() => { datCau(null); }, [duong, phuDe]);
  if (!nhay && cau) return <PhuDeNho key={cau.lan} cau={cau} en={phuDe === 'en'} xong={() => datCau((c) => (c?.lan === cau.lan ? null : c))} />;
  return nhay ? <PhanUngLon key={nhay.lan} nhay={nhay} nn={nn} xong={() => datNhay((x) => (x?.lan === nhay.lan ? null : x))} /> : null;
}
