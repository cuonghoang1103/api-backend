'use client';

/**
 * Một lộ trình dạng sơ đồ (/roadmap/<slug>, 22/12/2026) — cùng thành phần với sơ đồ khoá học (components/so-do-hoc).
 * Chặng ở trục giữa, bước học bên trái, thực hành / kiểm tra / dự án bên phải. Lộ trình hơn 40 bước mở ở mức tổng quan: mỗi
 * chặng một hàng, bấm mới mở bước. Tiến độ vẫn là tập id bước do RoadmapDetail giữ; `?kieu=cu` là trang danh sách cũ.
 */
import { useCallback, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, BookOpen, FlaskConical, Hammer, List, ListChecks } from 'lucide-react';
import { useNguCanhTrang } from '@/store/nguCanhTrangStore';
import { gioChu, lienQuan, nguCua, soNhieu } from '@/lib/soDoHoc';
import { doiHinh, dungSoDoLoTrinh, NGUONG_TONG_QUAN, type BuocVao, type HinhLoTrinh, type LoaiBuocT } from '@/lib/soDoLoTrinh';
import SoDoHoc, { KhungChoSoDo, lopSoDo as s, type LoaiO, type TheDang } from '@/components/so-do-hoc/SoDoHoc';
import { demTienDo } from '../roadmapUi';
import BangBuocV2, { type BuocDangMoV2 } from '../v2/BangBuocV2';
import { CHU_MOT_LO_TRINH_V2 } from '../v2/chuMotLoTrinhV2';
import type { TrangMotLoTrinhV2Props } from '../v2/TrangMotLoTrinhV2';

const T = {
  vi: {
    tim: 'Tìm trong lộ trình', ve: 'Tất cả lộ trình', kieuCu: 'Dạng danh sách', gioiThieu: 'Lộ trình này', khoa: 'Học trọn bằng khoá trên web', phu: (n: number) => `phủ ${n}\u00a0bước`,
    mo: 'Mở bước này', xong: 'Đánh dấu xong', viTri: (a: number, b: number, g: string) => `Xong ${a} trên ${b}\u00a0bước${g ? `, còn ${g}` : ''}`, tong: (b: number, g: string) => `${b}\u00a0bước${g ? `, khoảng ${g}` : ''}`,
    dangNhap: 'Đăng nhập để lưu tiến độ', dangTai: 'Đang tải lộ trình', loai: { hoc: 'Bước học', 'thuc-hanh': 'Thực hành', 'kiem-tra': 'Kiểm tra', 'du-an': 'Dự án' },
  },
  en: {
    tim: 'Search this roadmap', ve: 'All roadmaps', kieuCu: 'List view', gioiThieu: 'About this roadmap', khoa: 'Courses here that cover it', phu: (n: number) => `covers ${n}\u00a0${soNhieu(n, 'step')}`,
    mo: 'Open this step', xong: 'Mark as done', viTri: (a: number, b: number, g: string) => `${a} of ${b}\u00a0${soNhieu(b, 'step')} done${g ? `, ${g} left` : ''}`, tong: (b: number, g: string) => `${b}\u00a0${soNhieu(b, 'step')}${g ? `, about ${g}` : ''}`,
    dangNhap: 'Sign in to save your progress', dangTai: 'Loading roadmap', loai: { hoc: 'Learn', 'thuc-hanh': 'Practice', 'kiem-tra': 'Check', 'du-an': 'Project' },
  },
};
const DON_VI = { vi: () => 'bước', en: (n: number) => soNhieu(n, 'step') };
const ICON = { hoc: BookOpen, 'thuc-hanh': FlaskConical, 'kiem-tra': ListChecks, 'du-an': Hammer } as const;

export default function SoDoLoTrinh({ slug, lang, s: chuCu, loading, data, done, toggling, toggleDone, activeId, setActiveId, isAuthenticated, currentId, khoaPhu }: TrangMotLoTrinhV2Props) {
  const t = T[lang];
  const c = CHU_MOT_LO_TRINH_V2[lang];
  const triggerRef = useRef<HTMLElement | null>(null);
  const [hep, setHep] = useState(false);

  const hinh = (data as { hinh?: Record<string, HinhLoTrinh> } | null)?.hinh;
  const phang = useMemo(() => (data?.stages ?? []).flatMap((st) => st.nodes.map((n) => ({ n, st }))), [data]);
  const viTriId = useMemo(() => new Map(phang.map((x, i) => [x.n.id, i])), [phang]);
  const { xong: soXong, tong } = useMemo(() => demTienDo(phang.map((x) => x.n), done), [phang, done]);
  // Chưa học bước nào ⇒ không đánh dấu "bạn đang ở đây" (0% thì không chặng nào màu tím), chỉ có nút Bắt đầu.
  const dangId = soXong > 0 ? currentId : null;
  const { chang, canTruoc } = useMemo(() => dungSoDoLoTrinh(data?.stages ?? [], done, dangId, lang, hinh), [data, done, dangId, lang, hinh]);
  const lq = useMemo(() => lienQuan(activeId, canTruoc, viTriId), [activeId, canTruoc, viTriId]);
  const loai = useMemo(() => Object.fromEntries((Object.keys(ICON) as LoaiBuocT[]).map((k) => [k, { nhan: t.loai[k], icon: ICON[k] }])) as Record<string, LoaiO>, [t]);

  const changDang = chang.find((x) => x.o.some((o) => o.id === dangId));
  const oDang = changDang?.o.find((o) => o.id === dangId);
  const doiXong = useCallback((id: number) => { void toggleDone(id); }, [toggleDone]);
  const the = useMemo<TheDang>(() => ({
    phanTram: changDang?.tong ? Math.round((100 * changDang.xong) / changDang.tong) : 0, con: oDang ? gioChu(oDang.phut, lang) : '', nut: t.mo,
    phu: { nut: t.xong, onBam: () => { if (dangId != null) doiXong(dangId); } },
  }), [changDang, oDang, lang, t, dangId, doiXong]);

  const conPhut = chang.reduce((a, x) => a + x.phut, 0);
  const daPhut = phang.reduce((a, { n }) => a + (done.has(n.id) ? (n as BuocVao).phut ?? 0 : 0), 0);
  const buocTiep = currentId != null ? phang[viTriId.get(currentId) ?? -1]?.n : undefined;
  const en = lang === 'en';
  // Ngữ cảnh tổng quan cho CuongMini; bảng bước đăng ký mức cao hơn khi đang mở một bước.
  useNguCanhTrang(data ? {
    loai: 'roadmap', tieuDe: `Roadmap · ${data.title}`, muc: ['Roadmap', data.title],
    noiDung: [
      data.description ?? '', `${en ? 'Progress' : 'Tiến độ'}: ${soXong}/${tong}`, buocTiep ? `${en ? 'Next step to learn' : 'Bước học tiếp'}: ${buocTiep.title}` : '',
      ...data.stages.map((st) => `${st.stage + 1}. ${st.stageLabel}: ${st.nodes.map((n) => `${n.title}${done.has(n.id) ? ' ✓' : ''}`).join(', ')}`),
      khoaPhu.length ? `${en ? 'Courses on the site covering this roadmap' : 'Khoá trên web phủ lộ trình này'}: ${khoaPhu.map((k) => k.ten).join(' · ')}` : '',
    ].filter(Boolean).join('\n'),
    ngonNguTrang: en ? 'en' : 'vi',
  } : null);

  if (loading || !data) return <div className="pt-[var(--app-nav-h,4rem)]"><KhungChoSoDo nhan={t.dangTai} /></div>;

  const i = activeId != null ? viTriId.get(activeId) ?? -1 : -1;
  const mo = i >= 0 ? phang[i] : undefined;
  const buoc: BuocDangMoV2 | null = mo ? { node: mo.n, stageLabel: mo.st.stageLabel, stageNo: mo.st.stage + 1, stepIndex: i, totalSteps: phang.length } : null;
  const nut = (ds: number[]) => ds.map((x) => phang[viTriId.get(x)!].n);
  const bia = doiHinh(hinh?._bia, lang);
  const bang = (
    <BangBuocV2
      slug={slug} tenLoTrinh={data.title} active={buoc} lang={lang} oldStrings={chuCu} c={c} done={done} currentId={currentId} isAuthenticated={isAuthenticated}
      toggling={toggling} triggerRef={triggerRef} onToggleDone={doiXong} onClose={() => setActiveId(null)} onSelectStepId={setActiveId}
      prevId={i > 0 ? phang[i - 1].n.id : null} nextId={i >= 0 && i < phang.length - 1 ? phang[i + 1].n.id : null}
      cheDo={hep ? 'ngan' : 'cot'} canTruoc={nut(lq.truoc)} dungLai={nut(lq.sau)} lamDuoc={mo ? (mo.n as BuocVao).lamDuoc : null}
    />
  );
  return (
    <div className="pt-[var(--app-nav-h,4rem)]">
      <SoDoHoc
        key={slug} theTen="h1" ten={data.title} lang={lang} donVi={DON_VI[lang]} goiYTim={t.tim}
        viTri={soXong ? t.viTri(soXong, tong, gioChu(Math.max(0, conPhut - daPhut), lang)) : t.tong(tong, gioChu(conPhut, lang))}
        chang={chang} loai={loai} dangId={dangId} the={the} onHocTiep={() => { if (dangId != null) setActiveId(dangId); }}
        chonId={activeId} onChon={setActiveId} truoc={lq.truoc} sau={lq.sau} dongHaiBen tongQuan={phang.length > NGUONG_TONG_QUAN} onDoiHep={setHep}
        bang={hep ? null : bang}
        themDau={(
          <>
            <Link href="/roadmap" className={s.nutNho} aria-label={t.ve} title={t.ve}><ArrowLeft size={16} aria-hidden="true" /><span className={s.chuNut}>{t.ve}</span></Link>
            <a href={`/roadmap/${slug}?kieu=cu`} className={s.nutNho} aria-label={t.kieuCu} title={t.kieuCu}><List size={16} aria-hidden="true" /><span className={s.chuNut}>{t.kieuCu}</span></a>
          </>
        )}
        dauTrai={(
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- ảnh R2 đã có sẵn bản 800 px */}
            {bia && <img src={bia.url800 || bia.url} alt={bia.alt} title={bia.chuThich} width={bia.rong} height={bia.cao} loading="lazy" decoding="async" onError={(e) => { e.currentTarget.hidden = true; }} style={{ width: '100%', height: 'auto', aspectRatio: '16 / 9', objectFit: 'cover', borderRadius: 8, marginBottom: 10 }} />}
            <h3>{t.gioiThieu}</h3>{data.description && <p lang={nguCua(data.description, lang)}>{data.description}</p>}
            {!isAuthenticated && <p style={{ marginTop: 8 }}><Link href={`/login?callbackUrl=${encodeURIComponent(`/roadmap/${slug}`)}`}>{t.dangNhap}</Link></p>}
          </>
        )}
        dauPhai={khoaPhu.length > 0 ? (
          <><h3>{t.khoa}</h3><ul>{khoaPhu.slice(0, 5).map((k) => <li key={k.slug}><Link href={`/courses/${k.slug}`}>{k.academy && k.ma ? `${k.ma} · ` : ''}{k.ten}</Link> <small>{t.phu(k.buoc)}</small></li>)}</ul></>
        ) : undefined}
      />
      {hep && bang}
    </div>
  );
}
