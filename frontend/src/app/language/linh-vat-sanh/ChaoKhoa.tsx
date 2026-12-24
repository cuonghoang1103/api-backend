'use client';

/**
 * Vừa vào trang chính của một khoá ngoại ngữ, CuongMini chào một câu bằng đúng tiếng đó (24/12/2026). Mỗi khoá một lần trong một lần mở trình duyệt,
 * tự ẩn sau vài giây. Trang có sẵn robot ở góc phải thì lời chào nằm ngay trên nó; trang đã nhường góc đó cho gia sư riêng (IELTS, Dekiru) thì robot chào ở góc trái. Không chào khi mở thẳng một bài (đường dẫn có tham số), khi người học đã ẩn CuongMini, hay khi khung chat đang mở.
 * Đặt ở app/language/layout.tsx nên không phải sửa trang của từng khoá.
 */
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import { useTranslation } from '@/context/LocaleContext';
import CuongMiniRobot from '@/components/cuongmini/CuongMiniRobot';
import { useNutNoiStore } from '@/components/cuongmini/nutNoiStore';
import { KHOA_CHINH } from '@/lib/khoaChinh';
import { usePreferencesStore } from '@/store/preferencesStore';
import { chonCau, CO_TIENG, NHOM_CHAO, tachDoc, type CauNoi, type TiengNoi } from './cauNoi';
import { dung, phat } from './tiengCuongMini';
import s from './linhVatSanh.module.css';

const tiengCua = (duong: string | null): TiengNoi | null => (Object.keys(CO_TIENG) as TiengNoi[]).find((t) => KHOA_CHINH[t]?.href === duong) ?? null;

export function ChaoKhoa() {
  const tieng = tiengCua(usePathname()); const vi = useTranslation().locale === 'vi'; const hienTroLy = usePreferencesStore((x) => x.hienTroLy) !== false; const ban = useNutNoiStore((x) => x.ban); const manDay = useNutNoiStore((x) => x.manDay > 0); const [cau, datCau] = useState<CauNoi | null>(null); const [coGoc, datCoGoc] = useState(false);
  useEffect(() => {
    if (!tieng || !hienTroLy || window.location.search || window.location.hash) return undefined; const khoa = `cm.chao.${tieng}`; try { if (sessionStorage.getItem(khoa)) return undefined; } catch { return undefined; }
    // Chờ trang hiện xong rồi mới chào, để câu "Vào thôi!" ở cửa tiệm nói hết đã.
    const a = window.setTimeout(() => { if (useNutNoiStore.getState().manDay) return; /* màn chào mỗi ngày của khoá đang chào rồi */ try { sessionStorage.setItem(khoa, '1'); } catch { /* chế độ riêng tư */ } const c = chonCau(NHOM_CHAO[tieng]); const nut = document.querySelector('.ai-robot-fab'); datCoGoc(!!nut && nut.getClientRects().length > 0); datCau(c); phat(CO_TIENG[tieng] ? c.id : null, () => undefined); }, 1300); const b = window.setTimeout(() => datCau(null), 10_500);
    return () => { window.clearTimeout(a); window.clearTimeout(b); datCau(null); dung(); };
  }, [tieng, hienTroLy]);
  useEffect(() => { if (manDay) { datCau(null); dung(); } }, [manDay]);
  if (!cau || ban || manDay) return null;
  return (
    <div className={s.chaoGoc} data-goc={coGoc ? 'phai' : 'trai'} role="status" data-tranh-mua>
      {!coGoc && <CuongMiniRobot size={78} mood="vay" />}
      <div className={s.loi}>
      <p><span className={s.cau} lang={cau.tieng === 'zh' ? 'zh-CN' : cau.tieng}>{tachDoc(cau.chu).map(([x, doc], i) => (doc ? <ruby key={i}>{x}<rt>{doc}</rt></ruby> : x))}</span>{cau.latin && <span className={s.latin}>{cau.latin}</span>}{(vi || cau.tieng !== 'en') && <span className={s.nghia}>{vi ? cau.vi : cau.en}</span>}</p>
      <button type="button" className={s.dongChao} onClick={() => { datCau(null); dung(); }} aria-label={vi ? 'Đóng lời chào' : 'Close greeting'}><X size={16} aria-hidden /></button>
      </div>
    </div>
  );
}
