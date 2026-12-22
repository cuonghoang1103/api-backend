'use client';

/** Bảng chi tiết một bài trong sơ đồ khoá. Thiếu phần nào ẩn phần đó — không có dòng "đang được soạn". */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ChangRoadmap, NutRoadmap } from '@/lib/roadmapKhoa';
import { coChuViet, nguCua, tachTen } from '@/lib/soDoHoc';
import { lopSoDo as s } from '@/components/so-do-hoc/SoDoHoc';

const T = {
  vi: {
    dong: 'Đóng', moRong: 'Mở rộng', thuNho: 'Thu nhỏ', nam: 'Học xong bạn nắm được', hoc: 'Học gì', khai: 'Khái niệm trong bài', truoc: 'Cần biết trước', sau: 'Sẽ dùng lại ở', kem: 'Học kèm khoá', nguon: 'Nguồn học',
    lab: (p: number | null) => (p ? `Thực hành, ${p}\u00a0phút` : 'Thực hành'), dat: 'Đạt khi: ', xemDu: 'Xem trước đầy đủ bài này', luiBai: 'Bài trước', toiBai: 'Bài sau', aria: 'Chi tiết bài', tiengViet: '', chuongHoc: 'Trong chương này',
  },
  en: {
    dong: 'Close', moRong: 'Expand', thuNho: 'Collapse', nam: 'After this lesson you can', hoc: 'What you learn', khai: 'Key terms', truoc: 'Know first', sau: 'Used again in', kem: 'Pairs with course', nguon: 'Sources',
    lab: (p: number | null) => (p ? `Practice, ${p}\u00a0min` : 'Practice'), dat: 'Done when: ', xemDu: 'Full lesson preview', luiBai: 'Previous', toiBai: 'Next', aria: 'Lesson details', tiengViet: 'The description below is currently available in Vietnamese only.', chuongHoc: 'In this chapter',
  },
};

export type RuotBai = (p: { bai: number; duPhong: ReactNode; onCo: (co: boolean) => void }) => ReactNode;

export interface BangBaiProps {
  n: NutRoadmap; c: ChangRoadmap | undefined; lang: 'vi' | 'en'; meta: string; ten: { ten: string; phu: string };
  truoc: NutRoadmap[]; sau: NutRoadmap[]; coLui: boolean; coToi: boolean; nut: string;
  onDong: () => void; onChon: (id: number) => void; onLui: () => void; onToi: () => void; onVao: () => void;
  /** Điểm gắn phần ruột "giáo trình" (`BangGiaoTrinh`): tự tải, thiếu thì tự lùi về `duPhong`; `onCo` báo có dữ liệu ⇒ hiện nút Mở rộng. */
  ruot?: RuotBai;
  xemDayDu?: string | null;
  /** Lần tự mở đầu tiên không giành con trỏ. */
  layConTro: boolean;
}

export default function BangBai({ n, c, lang, meta, ten, truoc, sau, coLui, coToi, nut, onDong, onChon, onLui, onToi, onVao, ruot, xemDayDu, layConTro }: BangBaiProps) {
  const t = T[lang];
  const dauRef = useRef<HTMLHeadingElement>(null);
  const cuonRef = useRef<HTMLDivElement>(null);
  const [kn, setKn] = useState(0);
  const [rong, setRong] = useState(false);
  const [coGiaoTrinh, setCoGiaoTrinh] = useState(false);
  useEffect(() => {
    setKn(0); cuonRef.current?.scrollTo({ top: 0 });
    if (layConTro) dauRef.current?.focus({ preventScroll: true });
  }, [n.id, layConTro]);
  // Đổi VI/EN khi đang đọc: ruột tải lại bản kia nên khung bị kéo về đầu. Nhớ tiêu đề gần nhất phía trên + khoảng lệch, có chữ mới
  // thì đưa về đúng tiêu đề đó (hai bản cùng khung nên cùng số thứ tự tiêu đề).
  const cho = useRef<{ thu: number; lech: number; so: number } | null>(null);
  const nguTruoc = useRef(lang);
  const nhoCho = () => {
    const k = cuonRef.current; if (!k || nguTruoc.current !== lang) return;
    const tren = k.getBoundingClientRect().top; const h = [...k.querySelectorAll('h2,h3')];
    let thu = -1; h.forEach((e, i) => { if (e.getBoundingClientRect().top <= tren + 90) thu = i; });
    cho.current = thu < 0 ? null : { thu, lech: h[thu].getBoundingClientRect().top - tren, so: h.length };
  };
  useEffect(() => { cho.current = null; }, [n.id]);
  useEffect(() => {
    if (nguTruoc.current === lang) return;
    const c = cho.current; const k = cuonRef.current;
    if (!c || !k) { nguTruoc.current = lang; return; }
    const ve = () => {
      const h = k.querySelectorAll('h2,h3'); if (h.length < c.so) return false;
      k.scrollTop += h[c.thu].getBoundingClientRect().top - k.getBoundingClientRect().top - c.lech; nguTruoc.current = lang; return true;
    };
    if (ve()) return;
    const mo = new MutationObserver(() => { if (ve()) mo.disconnect(); }); mo.observe(k, { childList: true, subtree: true });
    const het = window.setTimeout(() => { mo.disconnect(); nguTruoc.current = lang; }, 4000);
    return () => { mo.disconnect(); window.clearTimeout(het); };
  }, [lang]);
  const x = n.xemTruoc;
  // KH-15: web tiếng Anh mà nội dung chưa có bản dịch ⇒ nói rõ một nhãn, không để lẫn ngôn ngữ không giải thích.
  const chuaDich = lang === 'en' && coChuViet([n.hoc, n.lamDuoc, ...(x.namDuoc ?? [])].join(' '));
  const lk = (ds: NutRoadmap[], tieuDe: string, lop: string) => ds.length > 0 && (
    <><h3>{tieuDe}</h3><div className={cn(s.lq, lop)}>{ds.map((k) => <button key={k.id} type="button" onClick={() => onChon(k.id)}><i>{k.so ?? '•'}</i><span title={k.ten} lang={nguCua(k.ten, lang)}>{tachTen(k.ten).ten}</span></button>)}</div></>
  );
  const duPhong = (
    <>
      {x.namDuoc?.length ? <><h3>{t.nam}</h3><ul className={s.cot} lang={nguCua(x.namDuoc.join(' '), lang)}>{x.namDuoc.slice(0, 5).map((l) => <li key={l}>{l}</li>)}</ul></>
        : n.lamDuoc ? <><h3>{t.nam}</h3><p className={s.doan} lang={nguCua(n.lamDuoc, lang)}>{n.lamDuoc}</p></> : null}
      {n.hoc && !x.namDuoc?.length && <><h3>{t.hoc}</h3><p className={s.doan} lang={coChuViet(n.hoc) ? 'vi' : lang}>{n.hoc}</p></>}
      {x.khaiNiem?.length ? (
        <><h3>{t.khai}</h3><div className={s.tn} lang={nguCua(x.khaiNiem.map((k) => k.ten + k.nghia).join(' '), lang)}>{x.khaiNiem.map((k, i) => <button key={k.ten} type="button" aria-pressed={i === kn} onClick={() => setKn(i)}>{k.ten}</button>)}</div>
          <p className={s.nghia} aria-live="polite" lang={nguCua(x.khaiNiem[Math.min(kn, x.khaiNiem.length - 1)].nghia, lang)}>{x.khaiNiem[Math.min(kn, x.khaiNiem.length - 1)].nghia}</p></>
      ) : null}
      {(x.thucHanh?.de?.length || x.thucHanh?.phut) ? <><h3>{t.lab(x.thucHanh.phut)}</h3>{x.thucHanh.de?.length ? <ul className={s.cot}>{x.thucHanh.de.map((d) => <li key={d}>{d}</li>)}</ul> : null}{x.thucHanh.dat && <p className={s.mo}>{t.dat}{x.thucHanh.dat}</p>}</> : null}
    </>
  );
  return (
    <aside className={cn(s.phai, rong && coGiaoTrinh && s.phaiRong)} aria-label={t.aria}>
      <div className={s.cuon} ref={cuonRef} onScroll={nhoCho}>
        <button type="button" className={s.dongBang} onClick={onDong}>{t.dong}</button>
        {coGiaoTrinh && <button type="button" className={s.dongBang} aria-pressed={rong} onClick={() => setRong((v) => !v)}>{rong ? t.thuNho : t.moRong}</button>}
        <p className={s.mo}>{meta}</p>
        <h2 ref={dauRef} tabIndex={-1} lang={nguCua(ten.ten, lang)}>{ten.ten}</h2>
        {ten.phu && <p className={s.mo} lang={nguCua(ten.phu, lang)}>{ten.phu}</p>}
        {(chuaDich || (lang === 'en' && coChuViet(c?.hoc ?? '') && !n.coMoTa)) && !coGiaoTrinh && <p className={s.mo}>{t.tiengViet}</p>}
        {ruot ? ruot({ bai: n.id, duPhong, onCo: setCoGiaoTrinh }) : duPhong}
        {n.canBiet && truoc.length === 0 && <><h3>{t.truoc}</h3><p className={s.doan} lang={nguCua(n.canBiet, lang)}>{n.canBiet}</p></>}
        {lk(truoc, t.truoc, s.lqTruoc)}
        {lk(sau, t.sau, s.lqSau)}
        {n.ketHopKhoa.length > 0 && <><h3>{t.kem}</h3><div className={s.ng}>{n.ketHopKhoa.map((k) => <a key={k.slug} href={`/courses/${k.slug}`} target="_blank" rel="noopener noreferrer">{k.ten}</a>)}</div></>}
        {!coGiaoTrinh && x.nguon?.length ? (
          <><h3>{t.nguon}</h3><div className={s.ng}>{x.nguon.map((k) => <a key={k.url} href={k.url} target="_blank" rel="noopener noreferrer">{k.ten} <ExternalLink size={13} aria-hidden="true" style={{ display: 'inline' }} />{k.deLam && <small>{k.deLam}</small>}</a>)}</div></>
        ) : null}
        {!n.coMoTa && c?.hoc && c.hoc !== n.hoc && <><h3>{t.chuongHoc}</h3><p className={cn(s.doan, s.mo)} lang={coChuViet(c.hoc) ? 'vi' : lang}>{c.hoc}</p></>}
        {xemDayDu && coGiaoTrinh && <div className={s.xemThem}><a className={s.vien} href={xemDayDu}>{t.xemDu}</a></div>}
      </div>
      <div className={s.chan}>
        <button type="button" className={s.vien} disabled={!coLui} onClick={onLui}>{t.luiBai}</button>
        <button type="button" className={s.vien} disabled={!coToi} onClick={onToi}>{t.toiBai}</button>
        <button type="button" className={s.chinh} onClick={onVao}>{nut}</button>
      </div>
    </aside>
  );
}
