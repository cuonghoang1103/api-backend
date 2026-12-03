'use client';
/**
 * /bang-hoc — Bảng học (03/12/2026): mở ra là biết HÔM NAY học gì; lộ trình đầy đủ xếp theo NHÁNH (bấm vào một nhánh mới
 * hiện khoá của nhánh đó, tránh rối); Academy chỉ chuyên ngành hẹp; tiếng Anh theo chặng; cách học.
 * Dữ liệu: GET /api/v1/bang-hoc (src/services/bangHoc/bangHoc.service.ts).
 */
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import Link from 'next/link';
import {
  Archive, ArrowRight, BookOpen, Briefcase, Cloud, Code2, Cpu, Database, Flame, GraduationCap, Inbox,
  Languages, LayoutTemplate, Lightbulb, LogIn, Network, NotebookPen, CheckCircle2, PlayCircle, Server, Shield, Sparkles, Wrench, type LucideIcon,
} from 'lucide-react';
import { The, ThanhTienDo, cx } from '@/components/hoc-tap/ui';
import { bangHocApi, type BangHoc as DuLieu, type KhoaBangHoc, type MucSoTay, type TrangThaiKhoa } from '@/lib/bang-hoc-api';
import { khoaDu100 } from '@/lib/khoaDu100';
import { useAuthStore } from '@/store/authStore';
import { usePro } from '@/hooks/usePro';

function Khung({ children }: { children: ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const { status, isLoading } = usePro();
  // Trang học riêng của chủ web (03/12): chỉ admin thấy; API cũng chặn bằng requireAdmin.
  if (isHydrated && isAuthenticated && !isLoading && !status.isAdmin) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-3 px-6 pt-16 text-center">
        <div className="text-4xl">🔒</div>
        <h1 className="font-heading text-xl font-bold text-text-primary">Trang riêng</h1>
        <p className="max-w-sm text-sm text-text-muted">Trang này chỉ dành cho quản trị viên.</p>
      </div>
    );
  }
  if (isHydrated && !isAuthenticated) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-6 pt-16 text-center">
        <div className="text-4xl">🧭</div>
        <h1 className="font-heading text-xl font-bold text-text-primary">Bảng học</h1>
        <p className="max-w-sm text-sm text-text-muted">Đăng nhập để xem hôm nay học gì, lộ trình theo nhánh và tiến độ của bạn.</p>
        <Link href={`/login?next=${encodeURIComponent('/bang-hoc')}`} className="inline-flex items-center gap-2 rounded-xl bg-neon-violet px-5 py-2.5 text-sm font-medium text-white">
          <LogIn size={16} /> Đăng nhập
        </Link>
      </div>
    );
  }
  return (
    <div className="min-h-[calc(100dvh-var(--app-chrome-bottom,0px))] bg-[var(--bg-primary)] pt-16">
      <div className="mx-auto max-w-6xl px-4 pb-28 pt-4 sm:pb-12">{children}</div>
    </div>
  );
}

const ICON: Record<string, LucideIcon> = {
  Wrench, Code2, Database, Server, LayoutTemplate, Briefcase, Cloud, Sparkles, Cpu, Network, Shield, Archive, Inbox,
};

const NHAN_TT: Record<TrangThaiKhoa, { chu: string; lop: string; giai: string }> = {
  du: { chu: 'Đủ bài + video', lop: 'bg-emerald-500/15 text-emerald-600', giai: 'Học được trọn khoá.' },
  'dang-hoan-thien': { chu: 'Đang hoàn thiện', lop: 'bg-amber-500/15 text-amber-600', giai: 'Học được; vài bài còn thiếu video hoặc đang soạn.' },
  khung: { chu: 'Mới có khung', lop: 'bg-slate-500/15 text-text-muted', giai: 'Chưa học được — đang chờ soạn.' },
};
const NHAN_VT = { chinh: 'Lộ trình chính', 'mo-rong': 'Mở rộng', 'de-sau': 'Để sau' } as const;

type Tab = 'courses' | 'academy' | 'tieng-anh' | 'so-tay' | 'cach-hoc';
const CAC_TAB: readonly Tab[] = ['courses', 'academy', 'tieng-anh', 'so-tay', 'cach-hoc'];

function NhanTrangThai({ t }: { t: TrangThaiKhoa }) {
  const n = NHAN_TT[t];
  return <span title={n.giai} className={cx('rounded-full px-2 py-0.5 text-[11px] font-medium', n.lop)}>{n.chu}</span>;
}

function DongKhoa({ k, so }: { k: KhoaBangHoc; so: number }) {
  const pt = k.tongBai ? Math.round((k.baiXong / k.tongBai) * 100) : 0;
  const done = khoaDu100(k.slug);
  const hocDuoc = k.trangThai !== 'khung';
  return (
    <div className={cx('flex flex-col gap-2 rounded-xl border border-[var(--border-color)] p-3 sm:flex-row sm:items-center',
      !hocDuoc && 'opacity-70', k.vaiTro === 'de-sau' && 'border-dashed')}>
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--bg-secondary)] text-xs font-bold text-text-muted">{so}</span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <Link href={`/courses/${k.slug}`} className="font-medium text-text-primary hover:underline">
              {k.courseCode ? `${k.courseCode} · ` : ''}{k.title}
            </Link>
            <NhanTrangThai t={k.trangThai} />
            {done && <span className={cx('rounded-full px-2 py-0.5 text-[11px] font-bold text-white', done.mau === 'xanh' ? 'bg-emerald-600' : 'bg-red-600')} title={done.ghiChu}>DONE</span>}
            {k.vaiTro !== 'chinh' && <span className="text-[11px] text-text-muted">· {NHAN_VT[k.vaiTro]}</span>}
          </div>
          {k.ghiChu && <p className="mt-0.5 text-xs text-text-muted">{k.ghiChu}</p>}
          <p className="mt-0.5 text-[11px] text-text-muted">
            {k.tongBai} bài · {k.baiCoVideo} có video{k.baiDangSoan ? ` · ${k.baiDangSoan} đang soạn` : ''}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3 sm:w-64">
        <div className="flex-1">
          <ThanhTienDo tienDo={pt} />
          <p className="mt-0.5 text-[11px] text-text-muted">Bạn: {k.baiXong}/{k.tongBai} bài</p>
        </div>
        {hocDuoc ? (
          <Link href={`/courses/${k.slug}/learn`} className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-neon-violet px-3 py-1.5 text-xs font-medium text-white">
            {k.baiXong ? 'Học tiếp' : 'Bắt đầu'} <ArrowRight size={12} />
          </Link>
        ) : (
          <span className="shrink-0 text-[11px] text-text-muted">Chờ soạn</span>
        )}
      </div>
    </div>
  );
}

function HomNay({ d }: { d: DuLieu }) {
  const { khoaChinh, baiKeTiep, dangHoc } = d.homNay;
  const ta = d.tiengAnh.chang[0];
  return (
    <The className="mb-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-heading text-lg font-bold text-text-primary">Hôm nay học gì</h2>
        <div className="flex items-center gap-4 text-sm">
          <span className="inline-flex items-center gap-1 text-orange-500"><Flame size={16} /> {d.nhip.chuoiNgay} ngày liên tục</span>
          <span className="text-text-muted">{d.nhip.baiTuanNay} bài trong 7 ngày</span>
          <span className="text-text-muted">{d.nhip.soTay} trang sổ tay · {d.nhip.tuKiemDat} bài đạt tự kiểm</span>
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-xl bg-neon-violet/10 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-neon-violet">1 · Khoá chính (1,5–2 giờ)</p>
          {khoaChinh ? (
            <>
              <p className="mt-1 font-medium text-text-primary">{khoaChinh.title}</p>
              {baiKeTiep && <p className="text-xs text-text-muted">Bài tiếp: {baiKeTiep.title}</p>}
              <Link href={baiKeTiep ? `/courses/${khoaChinh.slug}/learn?lessonId=${baiKeTiep.id}` : `/courses/${khoaChinh.slug}/learn`}
                className="mt-2 inline-flex items-center gap-1 rounded-lg bg-neon-violet px-3 py-1.5 text-xs font-medium text-white">
                <PlayCircle size={14} /> Học bài này
              </Link>
              {dangHoc.length > 1 && (
                <p className="mt-2 text-[11px] text-text-muted">Đang dở: {dangHoc.slice(1).map((k) => k.title).join(' · ')}</p>
              )}
            </>
          ) : <p className="mt-1 text-sm text-text-muted">Bắt đầu từ khoá đầu tiên của lộ trình bên dưới.</p>}
        </div>
        <div className="rounded-xl bg-sky-500/10 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-sky-600">2 · Môn đang học ở trường</p>
          <p className="mt-1 text-sm text-text-primary">Làm việc hôm nay của môn trong kỳ.</p>
          <Link href="/hoc-tap" className="mt-2 inline-flex items-center gap-1 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-medium text-white">
            <GraduationCap size={14} /> Mở Huấn luyện học kỳ
          </Link>
        </div>
        <div className="rounded-xl bg-emerald-500/10 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-600">3 · Tiếng Anh (45–60 phút)</p>
          <ul className="mt-1 space-y-0.5 text-xs text-text-primary">
            {ta.moiNgay.map((m) => <li key={m.viec}><b>{m.phut}′</b> <Link href={m.lienKet} className="hover:underline">{m.viec}</Link></li>)}
          </ul>
          <p className="mt-1 text-[11px] text-text-muted">Đang ở chặng khác? Xem tab Tiếng Anh.</p>
        </div>
      </div>
      <p className="mt-3 text-xs text-text-muted">
        Mỗi bài: <b>Xem</b> 20′ → <b>Tự gõ lại</b> 45′ → <b>Phá thử</b> 10′ → <b>Ghi sổ</b> 3 dòng. Xong mới bấm hoàn thành bài.
      </p>
    </The>
  );
}

function TabCourses({ d }: { d: DuLieu }) {
  const [mo, setMo] = useState<string | null>(null);
  const nhanh = d.nhanh.find((n) => n.id === mo) ?? null;
  const tenGD = (so: number) => d.giaiDoan.find((g) => g.so === so);
  return (
    <div>
      <p className="mb-3 text-sm text-text-muted">
        {d.tongKet.courses.du + d.tongKet.courses.dangHoanThien + d.tongKet.courses.khung} khoá ·{' '}
        <span className="text-emerald-600">{d.tongKet.courses.du} đủ</span> ·{' '}
        <span className="text-amber-600">{d.tongKet.courses.dangHoanThien} đang hoàn thiện</span> ·{' '}
        {d.tongKet.courses.khung} mới có khung. Bấm một nhánh để xem khoá theo thứ tự học.
      </p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {d.nhanh.map((n) => {
          const Icon = ICON[n.icon] ?? BookOpen;
          const tong = n.khoa.reduce((s, k) => s + k.tongBai, 0);
          const xong = n.khoa.reduce((s, k) => s + k.baiXong, 0);
          const gd = tenGD(n.giaiDoan);
          return (
            <button key={n.id} type="button" onClick={() => setMo(mo === n.id ? null : n.id)}
              className={cx('rounded-2xl border p-4 text-left transition', mo === n.id
                ? 'border-neon-violet bg-neon-violet/5' : 'border-[var(--border-color)] bg-[var(--bg-card)] hover:border-neon-violet/50')}>
              <div className="flex items-center gap-2">
                <Icon size={18} className="text-neon-violet" />
                <span className="font-semibold text-text-primary">{n.ten}</span>
              </div>
              <p className="mt-1 text-[11px] font-medium text-neon-violet">
                {n.giaiDoan === 9 ? 'Để sau' : `Giai đoạn ${n.giaiDoan}`}{gd && n.giaiDoan !== 9 ? ` · ${gd.ten}` : ''}
              </p>
              <p className="mt-1 line-clamp-2 text-xs text-text-muted">{n.moTa}</p>
              <div className="mt-2"><ThanhTienDo tienDo={tong ? Math.round((xong / tong) * 100) : 0} /></div>
              <p className="mt-1 text-[11px] text-text-muted">{n.khoa.length} khoá · bạn xong {xong}/{tong} bài</p>
            </button>
          );
        })}
      </div>
      {nhanh && (
        <The className="mt-4">
          <h3 className="font-heading text-base font-bold text-text-primary">{nhanh.ten}</h3>
          <p className="mb-3 text-sm text-text-muted">{nhanh.moTa}</p>
          <div className="space-y-2">{nhanh.khoa.map((k, i) => <DongKhoa key={k.slug} k={k} so={i + 1} />)}</div>
        </The>
      )}
      <The className="mt-4">
        <h3 className="mb-2 font-heading text-base font-bold text-text-primary">Lộ trình chính — thứ tự học thật</h3>
        <ol className="grid gap-1 text-sm sm:grid-cols-2">
          {d.giaiDoan.filter((g) => g.so !== 9).map((g) => (
            <li key={g.so} className="text-text-primary"><b>GĐ {g.so}</b> · {g.ten} <span className="text-text-muted">({g.thoiGian})</span></li>
          ))}
        </ol>
        <p className="mt-2 text-xs text-text-muted">Trong mỗi nhánh: khoá không có nhãn = lộ trình chính, phải học; “Mở rộng” = học khi cần; “Để sau” (viền nét đứt) = chưa cần lúc này.</p>
      </The>
    </div>
  );
}

function TabAcademy({ d }: { d: DuLieu }) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-text-muted">Chỉ chuyên ngành hẹp, theo thứ tự. Môn trùng khoá Courses ⇒ học bên Courses, quay lại đây làm bài và đề của trường.</p>
      {d.academy.map((n) => (
        <The key={n.id}>
          <h3 className="font-heading text-base font-bold text-text-primary">{n.thuTu}. {n.ten}</h3>
          <p className="mb-3 text-sm text-text-muted">{n.moTa}</p>
          <div className="space-y-2">{n.khoa.map((k, i) => <DongKhoa key={k.slug} k={k} so={i + 1} />)}</div>
          {n.thieu.length > 0 && <p className="mt-2 text-xs text-text-muted">Chưa có trên web: {n.thieu.join(', ')}</p>}
        </The>
      ))}
    </div>
  );
}

function TabTiengAnh({ d }: { d: DuLieu }) {
  return (
    <div className="space-y-4">
      <The>
        <p className="text-sm text-text-primary"><b>Mỗi ngày:</b> {d.tiengAnh.tongMoiNgay}</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-text-muted">{d.tiengAnh.moiTuan.map((x) => <li key={x}>{x}</li>)}</ul>
      </The>
      {d.tiengAnh.chang.map((c) => (
        <The key={c.so}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-heading text-base font-bold text-text-primary">Chặng {c.so} · {c.ten}</h3>
            <span className="text-xs text-text-muted">{c.thoiGian}</span>
          </div>
          <p className="mb-2 text-sm text-text-muted">Đích: {c.mucTieu}</p>
          <div className="space-y-1.5">
            {c.moiNgay.map((m) => (
              <Link key={m.viec} href={m.lienKet} className="flex items-center gap-3 rounded-lg border border-[var(--border-color)] px-3 py-2 text-sm hover:border-emerald-500/60">
                <span className="w-12 shrink-0 font-bold text-emerald-600">{m.phut} phút</span>
                <span className="flex-1 text-text-primary">{m.viec}</span>
                <ArrowRight size={14} className="text-text-muted" />
              </Link>
            ))}
          </div>
        </The>
      ))}
    </div>
  );
}

function TabCachHoc({ d }: { d: DuLieu }) {
  return (
    <div className="space-y-4">
      <The>
        <h3 className="mb-2 font-heading text-base font-bold text-text-primary">Mỗi bài học theo 4 bước</h3>
        <div className="grid gap-2 sm:grid-cols-4">
          {d.cachHoc.bonBuoc.map((b, i) => (
            <div key={b.ten} className="rounded-xl bg-[var(--bg-secondary)] p-3">
              <p className="text-xs font-semibold text-neon-violet">{i + 1} · {b.ten} · {b.phut}′</p>
              <p className="mt-1 text-sm text-text-primary">{b.viec}</p>
            </div>
          ))}
        </div>
      </The>
      <The>
        <h3 className="mb-2 font-heading text-base font-bold text-text-primary">Luật</h3>
        <ul className="list-disc space-y-1 pl-5 text-sm text-text-primary">{d.cachHoc.luat.map((x) => <li key={x}>{x}</li>)}</ul>
        <h3 className="mb-2 mt-4 font-heading text-base font-bold text-text-primary">Mỗi tuần</h3>
        <ul className="list-disc space-y-1 pl-5 text-sm text-text-primary">{d.cachHoc.moiTuan.map((x) => <li key={x}>{x}</li>)}</ul>
      </The>
    </div>
  );
}

function TabSoTay() {
  const [trang, setTrang] = useState(1);
  const [kq, setKq] = useState<{ tong: number; soTrang: number; muc: MucSoTay[] } | null>(null);
  const [loc, setLoc] = useState('');
  const [loi, setLoi] = useState('');
  useEffect(() => { setKq(null); bangHocApi.soTay(trang).then(setKq).catch(() => setLoi('Không tải được sổ tay.')); }, [trang]);
  if (!kq) return <p className="py-10 text-center text-sm text-text-muted">{loi || 'Đang tải…'}</p>;
  const q = loc.trim().toLowerCase();
  const ds = q ? kq.muc.filter((m) => [m.baiHoc, m.khoa, m.hieuGi, m.maChot, m.loiGap].some((x) => x.toLowerCase().includes(q))) : kq.muc;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-text-muted">{kq.tong} bài đã ghi sổ. Dòng “Lỗi đã gặp” chính là kinh nghiệm của bạn — đọc lại trước khi phỏng vấn.</p>
        <input value={loc} onChange={(e) => setLoc(e.target.value)} placeholder="Tìm trong trang này…"
          className="w-56 rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-1.5 text-sm text-text-primary outline-none focus:border-neon-violet" />
      </div>
      {kq.tong === 0 && (
        <The><p className="text-sm text-text-muted">Chưa có trang nào. Mở một bài học, kéo xuống cuối bài là thấy ô <b>Sổ tay 3 dòng</b> và <b>3 câu tự kiểm</b>.</p></The>
      )}
      {ds.map((m) => (
        <The key={m.lessonId}>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <Link href={`/courses/${m.khoaSlug}/learn?lessonId=${m.lessonId}`} className="font-medium text-text-primary hover:underline">{m.baiHoc}</Link>
            <span className="flex items-center gap-2 text-[11px] text-text-muted">
              {m.tuKiemDat && <span className="inline-flex items-center gap-1 text-emerald-600"><CheckCircle2 size={12} /> Đạt tự kiểm</span>}
              {m.khoa} · {new Date(m.capNhat).toLocaleDateString('vi-VN')}
            </span>
          </div>
          {m.hieuGi && <p className="text-sm text-text-primary"><b>Hiểu:</b> {m.hieuGi}</p>}
          {m.maChot && <pre className="mt-1 overflow-x-auto whitespace-pre-wrap rounded-lg bg-[var(--bg-secondary)] p-2 font-mono text-[12px] text-text-primary">{m.maChot}</pre>}
          {m.loiGap && <p className="mt-1 text-sm text-text-primary"><b>Lỗi + cách sửa:</b> {m.loiGap}</p>}
        </The>
      ))}
      {kq.soTrang > 1 && (
        <div className="flex items-center justify-center gap-3 text-sm">
          <button type="button" disabled={trang <= 1} onClick={() => setTrang(trang - 1)} className="rounded-lg border border-[var(--border-color)] px-3 py-1 disabled:opacity-40">← Trước</button>
          <span className="text-text-muted">Trang {trang}/{kq.soTrang}</span>
          <button type="button" disabled={trang >= kq.soTrang} onClick={() => setTrang(trang + 1)} className="rounded-lg border border-[var(--border-color)] px-3 py-1 disabled:opacity-40">Sau →</button>
        </div>
      )}
    </div>
  );
}

export default function BangHoc() {
  const [d, setD] = useState<DuLieu | null>(null);
  const [loi, setLoi] = useState('');
  const [tab, setTabState] = useState<Tab>('courses');
  useEffect(() => { bangHocApi.tai().then(setD).catch(() => setLoi('Không tải được bảng học — thử tải lại trang.')); }, []);
  // ?tab=so-tay (link "Xem cả sổ tay" trong trang học) — đọc một lần lúc vào trang, đổi tab thì ghi lại vào URL.
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get('tab') as Tab | null;
    if (t && CAC_TAB.includes(t)) setTabState(t);
  }, []);
  const setTab = (t: Tab) => {
    setTabState(t);
    const u = new URL(window.location.href);
    if (t === 'courses') u.searchParams.delete('tab'); else u.searchParams.set('tab', t);
    window.history.replaceState(null, '', u.toString());
  };

  const tabs = useMemo(() => [
    { id: 'courses' as const, ten: 'Courses', icon: BookOpen },
    { id: 'academy' as const, ten: 'Academy chuyên ngành', icon: GraduationCap },
    { id: 'tieng-anh' as const, ten: 'Tiếng Anh', icon: Languages },
    { id: 'so-tay' as const, ten: 'Sổ tay', icon: NotebookPen },
    { id: 'cach-hoc' as const, ten: 'Cách học', icon: Lightbulb },
  ], []);

  if (!d) return <Khung><p className="py-20 text-center text-sm text-text-muted">{loi || 'Đang tải…'}</p></Khung>;
  return (
    <Khung>
      <div className="mb-4">
        <h1 className="font-heading text-2xl font-bold text-text-primary">Bảng học</h1>
        <p className="text-sm text-text-muted">Kỹ sư phần mềm + kỹ sư AI — một con đường, mở ra là biết hôm nay học gì.</p>
      </div>
      <HomNay d={d} />
      <div className="mb-4 flex gap-1 overflow-x-auto rounded-xl bg-[var(--bg-secondary)] p-1">
        {tabs.map((t) => (
          <button key={t.id} type="button" onClick={() => setTab(t.id)}
            className={cx('inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm',
              tab === t.id ? 'bg-[var(--bg-card)] font-semibold text-text-primary shadow-sm' : 'text-text-muted')}>
            <t.icon size={14} /> {t.ten}
          </button>
        ))}
      </div>
      {tab === 'courses' && <TabCourses d={d} />}
      {tab === 'academy' && <TabAcademy d={d} />}
      {tab === 'tieng-anh' && <TabTiengAnh d={d} />}
      {tab === 'so-tay' && <TabSoTay />}
      {tab === 'cach-hoc' && <TabCachHoc d={d} />}
    </Khung>
  );
}
