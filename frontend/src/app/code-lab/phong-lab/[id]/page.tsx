'use client';

/**
 * Một Phòng Lab.
 *
 * Trái: danh sách bài đã chọn, kèm LOC và trạng thái. Phải: bốn tấm cho ĐÚNG
 * bài đang mở — giảng đề, trợ giảng, nộp bài, và (sau khi đạt) cách review với
 * thầy.
 *
 * Hai con số ở đầu trang cố ý KHÔNG giống nhau:
 *   • "đã chọn"  tổng LOC của mọi bài trong phòng — cái người học tự vạch ra
 *   • "đã đạt"   chỉ LOC của bài ĐÃ QUA VÒNG CHẤM — cái đo được tiến bộ thật
 * Gộp hai cái vào một thanh là biến mục tiêu thành thứ đạt được bằng cách tick
 * thêm bài, chứ không phải bằng cách làm xong bài.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft, BookOpen, Bot, CheckCircle2, ClipboardCheck, Circle, Loader2,
  Pencil, Presentation, Target, Trash2, PlayCircle,
} from 'lucide-react';
import { codeLabApi } from '@/lib/code-lab-api';
import type { LabRoom, LabRoomIntro, LabRoomItem, LabRoomReview } from '@/types/code-lab';
import { DifficultyBadge, ProgressRing } from '@/components/code-lab/shared';
import { GioiThieuBai, TroGiang, NopBai, HuongDanReview } from '@/components/code-lab/LabRoomPanels';
import { ChecklistThay } from '@/components/code-lab/ChecklistThay';
import { useDich } from '@/lib/useDich';
import { dich } from '@/lib/dich';

/**
 * Màn đủ rộng cho cột checklist thứ ba (Tailwind `xl`). Vẽ bảng ở MỘT chỗ duy
 * nhất theo bề rộng thay vì vẽ hai lần rồi ẩn bằng CSS — hai bản thì ô "Tự
 * soát" ở bản ẩn không cập nhật theo bản đang hiện.
 */
function useManHinhRong(): boolean {
  const [rong, setRong] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1280px)');
    const doi = () => setRong(mq.matches);
    doi();
    mq.addEventListener('change', doi);
    return () => mq.removeEventListener('change', doi);
  }, []);
  return rong;
}

type Tab = 'gioi-thieu' | 'tro-giang' | 'nop-bai' | 'review';

const TABS: Array<{ id: Tab; nhan: string; icon: React.ReactNode }> = [
  { id: 'gioi-thieu', get nhan() { return dich('Giảng đề', 'Walkthrough'); }, icon: <BookOpen size={14} /> },
  { id: 'tro-giang', get nhan() { return dich('Trợ giảng', 'Tutor'); }, icon: <Bot size={14} /> },
  { id: 'nop-bai', get nhan() { return dich('Nộp bài', 'Submit'); }, icon: <ClipboardCheck size={14} /> },
  { id: 'review', get nhan() { return dich('Review với thầy', 'Lecturer review'); }, icon: <Presentation size={14} /> },
];

export default function PhongLabPage() {
  const tr = useDich();
  const params = useParams<{ id: string }>();
  const roomId = Number(params.id);

  const [room, setRoom] = useState<LabRoom | null>(null);
  const [loi, setLoi] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('gioi-thieu');
  const [suaTen, setSuaTen] = useState(false);
  const [tenMoi, setTenMoi] = useState('');
  const [goalMoi, setGoalMoi] = useState<number>(750);
  // Kết quả chấm của bài đang mở: tấm "Nộp bài" và bảng checklist cùng đọc.
  const [ketQua, setKetQua] = useState<LabRoomReview | null>(null);
  // Mục checklist mà phần giảng đề nói đề này dễ trượt.
  const [chuY, setChuY] = useState<string[]>([]);
  const rong = useManHinhRong();

  const tai = useCallback(async () => {
    try {
      const r = await codeLabApi.getLabRoom(roomId);
      setRoom(r.data.data);
      setTenMoi(r.data.data.name);
      setGoalMoi(r.data.data.locGoal);
    } catch {
      setLoi(dich('Không mở được phòng này.', 'Could not open this room.'));
    }
  }, [roomId]);

  useEffect(() => { void tai(); }, [tai]);

  const active: LabRoomItem | null = useMemo(
    () => room?.items.find((i) => i.id === room.activeItemId) || null,
    [room],
  );

  // Đổi bài thì tải kết quả chấm gần nhất của bài đó (nếu có) — bảng checklist
  // cần nó ngay cả khi người học chưa mở tab "Nộp bài". Cố ý chỉ phụ thuộc id
  // bài: nộp xong thì `coKetQuaCham` lật true và kết quả MỚI đã có trong state
  // qua `onCham`, tải lại lúc đó chỉ làm màn hình nháy.
  const idDangMo = active?.id ?? null;
  const coChamCu = !!active?.coKetQuaCham;
  useEffect(() => {
    setKetQua(null);
    setChuY([]);
    if (!idDangMo || !coChamCu) return;
    let conDung = true;
    codeLabApi.labRoomLastReview(roomId, idDangMo)
      .then((r) => { if (conDung) setKetQua(r.data.data); })
      .catch(() => { /* không đọc được bản cũ: để trống, nộp lại là có */ });
    return () => { conDung = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId, idDangMo]);

  const khiTaiGioiThieu = useCallback((intro: LabRoomIntro) => {
    setChuY((intro.checklistChuY || []).map((c) => String(c.stt)));
  }, []);

  // Mở bài đầu tiên chưa đạt khi vào phòng lần đầu — không ai vào phòng để
  // ngắm danh sách, họ vào để làm bài tiếp theo.
  //
  // `daTuMo` là cái chốt: nếu lời gọi hỏng thì `activeItemId` vẫn null, và
  // không có cờ này thì effect thử lại ở MỌI lần render — một vòng lặp gọi API
  // im lặng mà người dùng chỉ thấy trang đứng im.
  const daTuMo = useRef(false);
  useEffect(() => {
    if (!room || room.activeItemId || !room.items.length || daTuMo.current) return;
    daTuMo.current = true;
    const tiep = room.items.find((i) => i.status !== 'PASSED') || room.items[0]!;
    void chonBai(tiep.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room?.id, room?.activeItemId, room?.items.length]);

  async function chonBai(itemId: number) {
    const r = await codeLabApi.selectLabRoomItem(roomId, itemId);
    setRoom(r.data.data);
    setTab('gioi-thieu');
  }

  async function boBai(itemId: number) {
    if (!window.confirm(tr('Bỏ bài này khỏi phòng? Hội thoại và kết quả chấm của nó sẽ mất.', 'Remove this problem from the room? Its chat and grading results will be lost.'))) return;
    const r = await codeLabApi.removeLabRoomItem(roomId, itemId);
    setRoom(r.data.data);
  }

  async function luuSua() {
    const r = await codeLabApi.updateLabRoom(roomId, { name: tenMoi, locGoal: goalMoi });
    setRoom(r.data.data);
    setSuaTen(false);
  }

  if (loi) return <div className="mx-auto max-w-3xl px-4 py-24 text-center text-sm" style={{ color: 'var(--text-muted)' }}>{loi} <Link href="/code-lab/phong-lab" className="underline">{tr('Về danh sách phòng', 'Back to rooms')}</Link></div>;
  if (!room) return <div className="flex justify-center py-24"><Loader2 className="animate-spin" style={{ color: 'var(--text-muted)' }} /></div>;

  const accent = room.track.color || 'var(--accent-color)';
  const pct = room.locGoal > 0 ? Math.min(1, room.locDaDat / room.locGoal) : 0;
  const dsTab = TABS.filter((t) => t.id !== 'review' || active?.status === 'PASSED');
  // Tab "Review với thầy" chỉ tồn tại khi bài đã ĐẠT. Nếu vì đường nào đó tab
  // đang chọn không còn trong danh sách thì phần chính rỗng trơn — không lỗi,
  // không thông báo, chỉ là một khoảng trắng. Rơi về tab đầu thay vì thế.
  const tabHienHanh: Tab = dsTab.some((t) => t.id === tab) ? tab : 'gioi-thieu';

  return (
    <div className="cl-root mx-auto max-w-6xl px-4 pb-14 pt-20"
      style={{ color: 'var(--text-primary)', ['--cl-accent' as string]: accent } as React.CSSProperties}>
      <Link href="/code-lab/phong-lab" className="mb-4 inline-flex items-center gap-1.5 text-sm transition-colors hover:opacity-80" style={{ color: 'var(--text-muted)' }}>
        <ArrowLeft size={15} /> {tr('Phòng Lab của tôi', 'My lab rooms')}
      </Link>

      {/* Đầu phòng */}
      <div className="cl-hero mb-5 p-5">
        <div className="flex flex-wrap items-start gap-4">
          <div className="min-w-0 flex-1">
            {suaTen ? (
              <div className="flex flex-wrap items-center gap-2">
                <input value={tenMoi} onChange={(e) => setTenMoi(e.target.value)} maxLength={200}
                  className="min-w-0 flex-1 rounded-lg border px-3 py-1.5 text-sm"
                  style={{ borderColor: 'var(--border-color)', background: 'var(--bg-surface)', color: 'var(--text-primary)' }} />
                <label className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                  <Target size={13} /> {tr('mục tiêu', 'goal')}
                  <input type="number" min={50} max={20000} step={50} value={goalMoi}
                    onChange={(e) => setGoalMoi(Math.max(50, Math.min(20000, Number(e.target.value) || 750)))}
                    className="w-20 rounded-lg border px-2 py-1 text-xs tabular-nums"
                    style={{ borderColor: 'var(--border-color)', background: 'var(--bg-surface)', color: 'var(--text-primary)' }} />
                  LOC
                </label>
                <button onClick={() => void luuSua()} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white" style={{ background: accent }}>{tr('Lưu', 'Save')}</button>
                <button onClick={() => setSuaTen(false)} className="text-xs underline" style={{ color: 'var(--text-muted)' }}>{tr('Huỷ', 'Cancel')}</button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="cl-display text-xl">{room.name}</h1>
                <button onClick={() => setSuaTen(true)} className="rounded p-1 transition-colors hover:opacity-70" style={{ color: 'var(--text-muted)' }} aria-label={tr('Sửa tên và mục tiêu', 'Edit name and goal')}>
                  <Pencil size={14} />
                </button>
              </div>
            )}
            <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
              {room.track.name} · <b>{room.soBaiDat}/{room.soBai}</b> {tr('bài đạt', 'passed')}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full border px-2.5 py-1 tabular-nums" style={{ borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}>
                {tr('đã chọn', 'selected')} <b>{room.locDaChon}</b> LOC
              </span>
              <span className="rounded-full px-2.5 py-1 font-semibold tabular-nums text-white" style={{ background: room.locDaDat >= room.locGoal ? '#22c55e' : accent }}>
                {tr('đã đạt', 'passed')} {room.locDaDat}/{room.locGoal} LOC
              </span>
            </div>
          </div>
          <div className="flex shrink-0 flex-col items-center">
            <div className="relative">
              <ProgressRing value={pct} size={64} />
              <span className="cl-stat-num absolute inset-0 flex items-center justify-center text-sm">{Math.round(pct * 100)}%</span>
            </div>
            <span className="mt-1 text-[11px]" style={{ color: 'var(--text-muted)' }}>{tr('mục tiêu LOC', 'LOC goal')}</span>
          </div>
        </div>
        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full" style={{ background: 'var(--bg-surface)' }}>
          <div className="h-full rounded-full transition-all duration-700"
            style={{ width: `${pct * 100}%`, background: room.locDaDat >= room.locGoal ? '#22c55e' : `linear-gradient(90deg, ${accent}, color-mix(in srgb, ${accent} 55%, #22c55e))` }} />
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)] xl:grid-cols-[250px_minmax(0,1fr)_300px]">
        {/* Danh sách bài trong phòng */}
        <aside className="rounded-2xl border" style={{ background: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
          <header className="border-b px-4 py-3 text-sm font-bold" style={{ borderColor: 'var(--border-color)' }}>
            {tr('Bài trong phòng (', 'Problems in this room (')}{room.items.length})
          </header>
          <ul className="max-h-[70vh] overflow-y-auto">
            {room.items.map((it) => {
              const dangMo = it.id === room.activeItemId;
              return (
                <li key={it.id} className="group border-t first:border-t-0" style={{ borderColor: 'var(--border-color)' }}>
                  <div className="flex items-center gap-2 px-3 py-2.5"
                    style={dangMo ? { background: `color-mix(in srgb, ${accent} 10%, transparent)` } : undefined}>
                    <button onClick={() => void chonBai(it.id)} className="flex min-w-0 flex-1 items-center gap-2 text-left">
                      {it.status === 'PASSED'
                        ? <CheckCircle2 size={17} className="shrink-0" style={{ color: '#22c55e' }} />
                        : it.status === 'IN_PROGRESS'
                          ? <PlayCircle size={17} className="shrink-0" style={{ color: '#d97706' }} />
                          : <Circle size={17} className="shrink-0" style={{ color: 'var(--border-color)' }} />}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-medium" style={{ color: dangMo ? accent : 'var(--text-primary)' }}>{it.title}</span>
                        <span className="mt-0.5 flex items-center gap-1.5">
                          <DifficultyBadge difficulty={it.difficulty} small />
                          {it.loc > 0 && <span className="text-[11px] tabular-nums" style={{ color: 'var(--text-muted)' }}>{it.loc} LOC</span>}
                        </span>
                      </span>
                    </button>
                    <button onClick={() => void boBai(it.id)} className="shrink-0 rounded p-1 opacity-0 transition-opacity hover:text-red-500 group-hover:opacity-100"
                      style={{ color: 'var(--text-muted)' }} aria-label={tr('Bỏ bài khỏi phòng', 'Remove from room')}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                </li>
              );
            })}
            {room.items.length === 0 && (
              <li className="px-4 py-6 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
                {tr('Phòng trống.', 'This room is empty.')} <Link href={`/code-lab/${room.track.slug}?chon=${room.id}`} className="underline">{tr('Chọn thêm bài', 'Add problems')}</Link>
              </li>
            )}
          </ul>
          <footer className="border-t px-4 py-3" style={{ borderColor: 'var(--border-color)' }}>
            {/* `?chon=<id>` mở trang track ĐÃ ở chế độ chọn và ghim sẵn phòng
                này làm đích — không có nó thì người dùng tick xong lại phải nhớ
                đổi ô "Tạo phòng mới", và quên một lần là có phòng thứ hai. */}
            <Link href={`/code-lab/${room.track.slug}?chon=${room.id}`} className="text-xs underline" style={{ color: 'var(--text-muted)' }}>
              {tr('+ Chọn thêm bài từ track', '+ Add problems from a track')}
            </Link>
          </footer>
        </aside>

        {/* Bài đang mở */}
        <main className="min-w-0">
          {!active && (
            <div className="rounded-2xl border py-16 text-center text-sm" style={{ background: 'var(--bg-card)', borderColor: 'var(--border-color)', color: 'var(--text-muted)' }}>
              {tr('Chọn một bài bên trái để bắt đầu.', 'Pick a problem on the left to start.')}
            </div>
          )}
          {active && (
            <>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <h2 className="min-w-0 flex-1 truncate text-lg font-bold">{active.title}</h2>
                <Link href={`/code-lab/${room.track.slug}/${active.slug}`} target="_blank" rel="noreferrer"
                  className="rounded-full border px-2.5 py-1 text-xs transition-colors hover:bg-[var(--bg-surface-hover)]"
                  style={{ borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}>
                  {tr('Mở đề gốc ↗', 'Open the original brief ↗')}
                </Link>
              </div>

              <div className="mb-4 flex flex-wrap gap-1.5">
                {dsTab.map((t) => (
                  <button key={t.id} onClick={() => setTab(t.id)}
                    className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors"
                    style={tabHienHanh === t.id
                      ? { background: accent, borderColor: accent, color: '#fff' }
                      : { borderColor: 'var(--border-color)', color: 'var(--text-secondary)', background: 'var(--bg-card)' }}>
                    {t.icon} {t.nhan}
                  </button>
                ))}
              </div>

              {/* Màn hẹp: bảng checklist gập lại ngay trên nội dung tab. */}
              {!rong && (
                <details className="mb-4" open={!!ketQua?.checklist?.length}>
                  <summary className="cursor-pointer rounded-xl border px-3 py-2 text-xs font-semibold"
                    style={{ borderColor: 'var(--border-color)', background: 'var(--bg-card)', color: 'var(--text-secondary)' }}>
                    {tr('Tờ checklist 25 mục của thầy', "The lecturer's 25-item checklist")}
                    {ketQua?.checklist?.length ? tr(` — ${ketQua.checklist.filter((r) => r.ket === 'truot').length} mục trượt`, ` — ${ketQua.checklist.filter((r) => r.ket === 'truot').length} items failed`) : ''}
                  </summary>
                  <div className="mt-2">
                    <ChecklistThay itemId={active.id} ketQua={ketQua} chuY={chuY} />
                  </div>
                </details>
              )}

              {tabHienHanh === 'gioi-thieu' && <GioiThieuBai key={`i-${active.id}`} roomId={roomId} item={active} onTai={khiTaiGioiThieu} />}
              {tabHienHanh === 'tro-giang' && <TroGiang key={`c-${active.id}`} roomId={roomId} item={active} />}
              {tabHienHanh === 'nop-bai' && (
                <NopBai key={`s-${active.id}`} roomId={roomId} item={active} ketQua={ketQua}
                  onCham={(kq, phong) => { setKetQua(kq); setRoom(phong); }} />
              )}
              {tabHienHanh === 'review' && active.status === 'PASSED' && <HuongDanReview key={`g-${active.id}`} roomId={roomId} item={active} />}
            </>
          )}
        </main>

        {/* Màn rộng: bảng checklist là cột thứ ba, luôn trong tầm mắt. */}
        {rong && active && (
          <aside className="min-w-0">
            <div className="sticky top-20">
              <ChecklistThay itemId={active.id} ketQua={ketQua} chuY={chuY} />
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
