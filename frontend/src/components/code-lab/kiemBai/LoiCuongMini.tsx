'use client';
/**
 * CUONGMINI ĐỨNG ĐẦU DÒNG NHẬN XÉT (30/12/2026). Đang có kết quả so hay kết quả chấm thì câu nhận xét chính là lời nó, và nó có chỗ riêng trong khung,
 * không nổi lên che bảng so. Diễn một lượt rồi đứng yên. Sai thì nghĩ cùng, soi cùng; pháo giấy để dành lúc đạt.
 *
 * Cả trang chỉ có MỘT con: con trong khung đang nằm trong tầm nhìn thì con ở góc ẩn đi (lớp `co-mini-khung` trên <html>, ui-v2.css), cuộn qua hay đóng khung
 * thì nó trở lại. Hai khung cùng có lời thì con đứng ở khung vừa có chuyện mới nhất. Tiếng kêu vẫn do một nơi phát (gan/tinhHuong.ts), con ở đây không kêu.
 */
import dynamic from 'next/dynamic';
import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { CuongMiniRobot } from '@/components/cuongmini/CuongMiniRobot';
import { chonDong, DAI_DONG, SUY_NGHI } from '@/components/cuongmini/gan/khoDien';
import { docMucVui } from '@/components/cuongmini/gan/mucVui';
import { layGiam } from '@/components/cuongmini/kichBan';
import type { TenDongTac } from '@/components/cuongmini/dien/kho';
import { useLopHtml } from '@/hooks/useLopHtml';
import { usePreferencesStore } from '@/store/preferencesStore';
import css from './kiem-bai.module.css';

const PhaoGiay = dynamic(() => import('@/components/cuongmini/phanUng/PhaoGiay').then((m) => m.PhaoGiay), { ssr: false, loading: () => null });
export type TrangLoi = 'cho' | 'sai' | 'dat';
export const KHO_LOI: Record<TrangLoi, readonly TenDongTac[]> = { cho: ['lo'], sai: SUY_NGHI, dat: ['voTay', 'dung', 'phanKhich'] };
const CO = 46;

/** Các khung đang có lời, khung mới nhất đứng cuối và là khung có robot. */
let dsKhung: string[] = []; const nghe = new Set<() => void>(); const bao = () => nghe.forEach((f) => f());
const lenTruoc = (ma: string) => { dsKhung = [...dsKhung.filter((x) => x !== ma), ma]; bao(); }; const roiDi = (ma: string) => { dsKhung = dsKhung.filter((x) => x !== ma); bao(); };
const theoDoi = (f: () => void) => { nghe.add(f); return () => { nghe.delete(f); }; }; const chuKhung = () => dsKhung[dsKhung.length - 1] ?? null;

/** Riêng con robot. `lan` đổi thì diễn lại. Người dùng đã tắt trợ lý thì hiện `thay`. */
export function RobotLoi({ trang, lan, thay = null }: { trang: TrangLoi; lan?: unknown; thay?: ReactNode }) {
  const co = usePreferencesStore((s) => s.hienTroLy); const yen = docMucVui(usePreferencesStore((s) => s.mucCuongMini)) === 'yen'; const [dong, setDong] = useState<TenDongTac | undefined>(); const [phao, setPhao] = useState(0);
  const ma = useId(); const laChu = useSyncExternalStore(theoDoi, chuKhung, () => null) === ma; const o = useRef<HTMLSpanElement>(null); const [trongTam, setTrongTam] = useState(false);
  useEffect(() => { if (!co) return undefined; lenTruoc(ma); return () => roiDi(ma); }, [ma, co, trang, lan]);
  useEffect(() => { const e = o.current; if (!laChu || !e) { setTrongTam(false); return undefined; } const q = new IntersectionObserver(([x]) => setTrongTam(x.isIntersecting), { threshold: 0.4 }); q.observe(e); return () => q.disconnect(); }, [laChu]);
  useLopHtml('co-mini-khung', trongTam);
  useEffect(() => {
    if (!co || yen) { setDong(undefined); setPhao(0); return undefined; } const d = chonDong(`khung.${trang}`, KHO_LOI[trang]); setDong(d); if (trang === 'dat' && !layGiam()) setPhao((x) => x + 1); else setPhao(0); if (trang === 'cho') return undefined;
    const h = window.setTimeout(() => setDong(undefined), DAI_DONG[d] ?? 4000); return () => window.clearTimeout(h);
  }, [trang, lan, co, yen]);
  if (!co || !laChu) return <>{thay}</>;
  return <span ref={o} className={css.mini} aria-hidden><CuongMiniRobot size={CO} choi={false} tinh={yen} dongTacEp={dong} />{phao > 0 && <PhaoGiay key={phao} co={CO} lon={false} goc={phao * 37 + 11} giam={0.7} tre={150} />}</span>;
}
/** Lời nhận xét trong khung: robot đứng trước, chữ là lời nó. */
export default function LoiCuongMini({ trang, lan, children }: { trang: TrangLoi; lan?: unknown; children: ReactNode }) {
  return <div className={css.loi} data-trang={trang} data-cm-tranh role="status"><RobotLoi trang={trang} lan={lan} /><div className={css.kq} data-khop={trang === 'cho' ? undefined : trang === 'dat'}>{children}</div></div>;
}
