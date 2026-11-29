'use client';
/**
 * ✍️ Luyện viết chữ Hán TIẾNG TRUNG theo nét — HSK 3.0 cấp 1–4 (1.200 chữ giản thể), 29/11/2026.
 *
 * Ba chặng như trang /hanzi (dùng lại đúng `HanziWriterBox` — hanzi-writer): 1 · Xem thứ tự nét (hoạt hình) →
 * 2 · Tô theo nét mờ (chấm từng nét: sai báo đỏ, sai 3 lần thì gợi ý) → 3 · Viết từ trí nhớ (không mẫu). Viết bằng
 * chuột, ngón tay hoặc Apple Pencil (hanzi-writer nhận sự kiện chạm; ô có `touch-none` nên trang không cuộn giữa nét).
 *
 * Khác /hanzi (danh sách do admin soạn trong CSDL): danh sách ở đây là CHUẨN HSK, dữ liệu nét tĩnh trong repo
 * (`content/ctlanguage/zh-net`, API công khai `/ctlanguage/zh-net`) ⇒ khách luyện được, không cần đăng nhập.
 * Pinyin + âm Hán Việt + nghĩa ghép sẵn ở server từ Cầu Hán Việt; từ ghép lấy thêm từ `/ctlanguage/han-viet/:chu`.
 * Tiến độ lưu trên máy (localStorage). Chỉ tiếng Trung: `/language/ja/viet-chu` chỉ dẫn sang trang phù hợp.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Check, ChevronLeft, ChevronRight, Loader2, PenTool, Play, RotateCcw, Search, Trophy } from 'lucide-react';
import { SectionShell, EmptyState, SpeakerButton } from '@/components/language/primitives';
import { HanziWriterBox, type HanziWriterHandle } from '@/components/language/hanzi/HanziWriterBox';
import { apiHanViet, type TuGhepHV } from '@/lib/ctlanguage/api';
import { CAP_ZH_NET, apiZhNet, docTienDo, ghiLanViet, luuTienDo, type CapZhNet, type MucChuZh, type TienDoChu } from '@/lib/ctlanguage/zhNet';
import { docTruyVan, ghiTruyVan } from '@/components/sach-hoc/moiTruong';

type Chang = 'xem' | 'to' | 'nho';
const CHANG: Array<{ id: Chang; ten: string; goi: string }> = [
  { id: 'xem', ten: '1 · Xem nét', goi: 'Xem thứ tự viết từng nét' },
  { id: 'to', ten: '2 · Tô theo', goi: 'Viết đè lên nét mờ — sai nét báo đỏ' },
  { id: 'nho', ten: '3 · Nhớ & viết', goi: 'Không có mẫu — viết từ trí nhớ' },
];

const bo = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').toLowerCase();

export default function VietChuZhPage() {
  const code = String(useParams().code);
  if (code !== 'zh') {
    return (
      <SectionShell code={code} title="Luyện viết chữ Hán tiếng Trung" icon={<PenTool className="text-neon-orange" />}>
        <EmptyState
          emoji="✍️"
          title="Trang này dành cho tiếng Trung (HSK)"
          hint="Luyện viết kanji tiếng Nhật ở mục Luyện viết chữ Hán của tiếng Nhật."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Link href="/language/zh/viet-chu" className="rounded-full bg-neon-orange/15 px-4 py-2 text-sm font-semibold text-neon-orange ring-1 ring-neon-orange/40">Mở luyện viết HSK</Link>
              {code === 'ja' && <Link href="/language/ja/hanzi" className="rounded-full px-4 py-2 text-sm font-semibold text-text-muted ring-1 ring-[var(--border-color)]">Kanji tiếng Nhật</Link>}
            </div>
          }
        />
      </SectionShell>
    );
  }
  return <VietChuZh />;
}

function VietChuZh() {
  const [cap, setCap] = useState<CapZhNet>('1');
  const [ds, setDs] = useState<MucChuZh[]>([]);
  const [dangTai, setDangTai] = useState(true);
  const [loi, setLoi] = useState('');
  const [tim, setTim] = useState('');
  const [chon, setChon] = useState<string | null>(null);
  const [td, setTd] = useState<Record<string, TienDoChu>>({});

  // ?cap=2&c=爱 — mở thẳng (thẻ Cầu Hán Việt / bài học dẫn vào được).
  useEffect(() => {
    setTd(docTienDo());
    const q = docTruyVan();
    const qc = q.get('cap');
    if (qc && (CAP_ZH_NET as readonly string[]).includes(qc)) setCap(qc as CapZhNet);
    const c = q.get('c');
    if (c) setChon(c);
  }, []);

  useEffect(() => {
    let on = true;
    setDangTai(true); setLoi('');
    apiZhNet.cap(cap)
      .then((d) => { if (on) setDs(d); })
      .catch(() => { if (on) { setDs([]); setLoi('Chưa tải được danh sách chữ — kiểm tra mạng rồi thử lại.'); } })
      .finally(() => { if (on) setDangTai(false); });
    return () => { on = false; };
  }, [cap]);

  const doiCap = (c: CapZhNet) => { setCap(c); setChon(null); setTim(''); ghiTruyVan((q) => { q.set('cap', c); q.delete('c'); }); };
  const moChu = (c: string | null) => { setChon(c); ghiTruyVan((q) => { if (c) q.set('c', c); else q.delete('c'); }); };

  const loc = useMemo(() => {
    const t = bo(tim.trim());
    if (!t) return ds;
    return ds.filter((m) => m.c === tim.trim() || m.py.some((p) => bo(p).replace(/\s/g, '').startsWith(t.replace(/\s/g, '')))
      || m.hv.some((a) => bo(a).startsWith(t)) || (m.nghia && bo(m.nghia).includes(t)));
  }, [ds, tim]);

  const nhoDuoc = ds.filter((m) => td[m.c]?.nho).length;
  const idx = chon ? loc.findIndex((m) => m.c === chon) : -1;
  // Chữ mở từ ?c= có thể thuộc cấp khác / bị lọc ⇒ vẫn hiện thẻ, chỉ không có trước/sau.
  const muc = idx >= 0 ? loc[idx] : chon ? ds.find((m) => m.c === chon) ?? { c: chon, soNet: 0, py: [], hv: [], nghia: null, en: null } : null;

  const ghi = useCallback((c: string, sai: number, tuTriNho: boolean) => {
    setTd((cu) => { const moi = ghiLanViet(cu, c, sai, tuTriNho); luuTienDo(moi); return moi; });
  }, []);

  return (
    <SectionShell
      code="zh"
      title="Luyện viết chữ Hán (HSK)"
      icon={<PenTool className="text-neon-orange" />}
      right={ds.length > 0 ? (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-neon-green/10 px-3 py-1.5 text-sm font-semibold text-neon-green ring-1 ring-neon-green/25">
          <Trophy size={14} /> {nhoDuoc}/{ds.length} chữ HSK {cap} đã nhớ
        </span>
      ) : undefined}
    >
      <p className="mb-3 text-sm text-text-muted">
        Xem thứ tự nét → tô theo nét mờ → viết từ trí nhớ. Mỗi nét được chấm ngay: đúng thì giữ lại, sai thì báo đỏ (sai 3 lần sẽ gợi ý).
        Viết bằng chuột, ngón tay hoặc Apple Pencil.
      </p>

      <div className="mb-3 flex flex-wrap items-center gap-1.5">
        {CAP_ZH_NET.map((c) => (
          <button key={c} type="button" onClick={() => doiCap(c)} aria-pressed={cap === c}
            className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 transition ${cap === c ? 'bg-neon-orange/15 text-neon-orange ring-neon-orange/40' : 'bg-[var(--bg-surface)] text-text-muted ring-[var(--border-color)]'}`}>
            HSK {c}
          </button>
        ))}
        <label className="ml-auto flex min-w-[12rem] flex-1 items-center gap-2 rounded-full bg-[var(--bg-surface)] px-3 py-1.5 ring-1 ring-[var(--border-color)] sm:max-w-xs">
          <Search size={14} className="text-text-muted" />
          <input value={tim} onChange={(e) => setTim(e.target.value)} placeholder="Tìm: chữ, pinyin (ai), âm HV (ái), nghĩa"
            className="min-w-0 flex-1 bg-transparent text-sm text-text-primary outline-none" aria-label="Tìm chữ" />
        </label>
      </div>

      {muc && (
        <TheLuyen
          key={muc.c}
          muc={muc}
          tienDo={td[muc.c]}
          coTruoc={idx > 0}
          coSau={idx >= 0 && idx < loc.length - 1}
          onTruoc={() => idx > 0 && moChu(loc[idx - 1].c)}
          onSau={() => idx >= 0 && idx < loc.length - 1 && moChu(loc[idx + 1].c)}
          onDong={() => moChu(null)}
          onXong={(sai, tuTriNho) => ghi(muc.c, sai, tuTriNho)}
        />
      )}

      {dangTai ? (
        <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-neon-orange" /></div>
      ) : loi ? (
        <EmptyState emoji="📡" title={loi} />
      ) : !loc.length ? (
        <EmptyState emoji="🔍" title="Không có chữ nào khớp" hint="Thử pinyin không dấu (ai), âm Hán Việt (ai) hoặc dán thẳng chữ." />
      ) : (
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-10">
          {loc.map((m) => {
            const t = td[m.c];
            return (
              <button key={m.c} type="button" onClick={() => moChu(m.c)} aria-label={`Luyện viết ${m.c} ${m.py.join(', ')}`}
                className={`relative flex aspect-square flex-col items-center justify-center rounded-2xl ring-1 transition hover:-translate-y-0.5 ${
                  chon === m.c ? 'ring-2 ring-neon-orange' : ''} ${
                  t?.nho ? 'bg-neon-green/10 ring-neon-green/30' : t ? 'bg-neon-orange/10 ring-neon-orange/25' : 'bg-[var(--bg-surface)] ring-[var(--border-color)] hover:ring-neon-orange/40'}`}>
                {t?.nho && <Check size={12} className="absolute right-1.5 top-1.5 text-neon-green" />}
                <span className="font-serif text-3xl text-text-primary" lang="zh-CN">{m.c}</span>
                <span className="mt-0.5 line-clamp-1 px-1 text-[10px] text-text-muted">{m.py[0] ?? ''}{m.hv[0] ? ` · ${m.hv[0]}` : ''}</span>
              </button>
            );
          })}
        </div>
      )}

      <p className="mt-6 text-center text-[11px] text-text-muted">
        Nét chữ: <a href="https://github.com/skishore/makemeahanzi" target="_blank" rel="noreferrer" className="underline">Make Me a Hanzi</a>{' '}
        (hanzi-writer-data) — © Arphic Technology 1999,{' '}
        <a href="https://github.com/chanind/hanzi-writer-data/blob/master/ARPHICPL.TXT" target="_blank" rel="noreferrer" className="underline">Arphic Public License</a>.
        Danh sách chữ: HSK 3.0 (GF0025-2021).
      </p>
    </SectionShell>
  );
}

/* ── Thẻ luyện một chữ ─────────────────────────────────────────────────── */

function TheLuyen({ muc, tienDo, coTruoc, coSau, onTruoc, onSau, onDong, onXong }: {
  muc: MucChuZh; tienDo?: TienDoChu; coTruoc: boolean; coSau: boolean;
  onTruoc: () => void; onSau: () => void; onDong: () => void; onXong: (sai: number, tuTriNho: boolean) => void;
}) {
  const [chang, setChang] = useState<Chang>('xem');
  const [lan, setLan] = useState(0); // đổi key ⇒ dựng lại ô viết từ đầu
  const [dung, setDung] = useState(0);
  const [sai, setSai] = useState(0);
  const [soNet, setSoNet] = useState(muc.soNet);
  const [ketQua, setKetQua] = useState<number | null>(null);
  const [loi, setLoi] = useState('');
  const [tuGhep, setTuGhep] = useState<TuGhepHV[]>([]);
  const box = useRef<HanziWriterHandle>(null);
  const vo = useRef<HTMLDivElement>(null);
  const [co, setCo] = useState(300);

  // Ô viết vừa bề ngang (điện thoại ~300, iPad ~360) — Pencil cần ô to.
  useEffect(() => {
    const el = vo.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const tinh = () => setCo(Math.max(240, Math.min(380, Math.floor(el.clientWidth - 8))));
    tinh();
    const ro = new ResizeObserver(tinh);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let on = true;
    apiHanViet.the(muc.c)
      .then((d) => { if (on) setTuGhep(d.tuGhep.filter((t) => t.zh.includes(muc.c)).slice(0, 4)); })
      .catch(() => { /* không có từ ghép — thẻ vẫn đủ */ });
    return () => { on = false; };
  }, [muc.c]);

  const batDau = (c: Chang) => { setChang(c); setLan((x) => x + 1); setDung(0); setSai(0); setKetQua(null); };
  const mode = chang === 'xem' ? 'animate' : 'quiz';

  return (
    <div className="mb-5 grid gap-4 rounded-3xl bg-[var(--bg-surface)] p-4 ring-1 ring-[var(--border-color)] md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div ref={vo} className="min-w-0">
        <div className="mb-2 flex flex-wrap gap-1.5">
          {CHANG.map((x) => (
            <button key={x.id} type="button" onClick={() => batDau(x.id)} title={x.goi} aria-pressed={chang === x.id}
              className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 transition ${chang === x.id ? 'bg-neon-violet/15 text-neon-violet ring-neon-violet/40' : 'text-text-muted ring-[var(--border-color)]'}`}>
              {x.ten}
            </button>
          ))}
        </div>
        <HanziWriterBox
          key={`${muc.c}-${chang}-${lan}`}
          ref={box}
          char={muc.c}
          lang="zh"
          size={co}
          mode={mode}
          showOutline={chang !== 'nho'}
          loadData={apiZhNet.net}
          onReady={(n) => { setSoNet(n); setLoi(''); }}
          onError={setLoi}
          onStrokeRight={(i) => setDung(i + 1)}
          onStrokeWrong={() => setSai((x) => x + 1)}
          onQuizComplete={({ mistakes }) => { setKetQua(mistakes); onXong(mistakes, chang === 'nho'); }}
        />
        <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-sm">
          {chang === 'xem' ? (
            <>
              <button type="button" onClick={() => box.current?.animate()} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-semibold text-neon-violet ring-1 ring-neon-violet/40">
                <Play size={14} /> Chạy lại thứ tự nét
              </button>
              <button type="button" onClick={() => batDau('to')} className="inline-flex items-center gap-1.5 rounded-full bg-neon-orange/15 px-3 py-1.5 font-semibold text-neon-orange ring-1 ring-neon-orange/40">
                Tô theo <ChevronRight size={14} />
              </button>
            </>
          ) : (
            <>
              <span className="text-text-muted" aria-live="polite">
                Nét đúng <b className="text-neon-green">{dung}</b>/{soNet || '?'} · nét sai <b className={sai ? 'text-red-500' : ''}>{sai}</b>
              </span>
              <button type="button" onClick={() => batDau(chang)} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-semibold text-text-muted ring-1 ring-[var(--border-color)]">
                <RotateCcw size={14} /> Viết lại
              </button>
            </>
          )}
        </div>
        {ketQua !== null && (
          <div className={`mt-2 rounded-2xl p-3 text-center text-sm ring-1 ${ketQua === 0 ? 'bg-neon-green/10 text-neon-green ring-neon-green/30' : 'bg-neon-orange/10 text-neon-orange ring-neon-orange/30'}`}>
            {ketQua === 0 ? 'Đúng hết nét, đúng thứ tự!' : `Xong chữ — sai ${ketQua} lần. Viết lại để đúng hết nhé.`}
            {chang === 'to' && ketQua <= 1 && (
              <button type="button" onClick={() => batDau('nho')} className="ml-2 font-semibold underline">Thử viết từ trí nhớ →</button>
            )}
            {chang === 'nho' && ketQua <= 1 && coSau && (
              <button type="button" onClick={onSau} className="ml-2 font-semibold underline">Chữ tiếp theo →</button>
            )}
          </div>
        )}
        {loi && <div className="mt-2 text-center text-sm text-red-500">{loi}</div>}
      </div>

      <div className="min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="font-serif text-6xl leading-none text-text-primary" lang="zh-CN">{muc.c}</div>
            <div className="mt-2 flex items-center gap-2 text-lg font-semibold text-neon-violet">
              {muc.py.join(' · ') || '—'}
              <SpeakerButton text={muc.c} forceLang="zh-CN" label={`Nghe ${muc.c}`} />
            </div>
          </div>
          <div className="flex gap-1">
            <button type="button" onClick={onTruoc} disabled={!coTruoc} aria-label="Chữ trước" className="rounded-full p-2 ring-1 ring-[var(--border-color)] disabled:opacity-30"><ChevronLeft size={16} /></button>
            <button type="button" onClick={onSau} disabled={!coSau} aria-label="Chữ sau" className="rounded-full p-2 ring-1 ring-[var(--border-color)] disabled:opacity-30"><ChevronRight size={16} /></button>
            <button type="button" onClick={onDong} className="rounded-full px-3 py-1 text-xs font-semibold text-text-muted ring-1 ring-[var(--border-color)]">Đóng</button>
          </div>
        </div>
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-sm">
          <dt className="text-text-muted">Hán Việt</dt><dd className="font-semibold uppercase text-text-primary">{muc.hv.join(', ') || '—'}</dd>
          <dt className="text-text-muted">Nghĩa</dt><dd className="text-text-primary">{muc.nghia ?? muc.en ?? '—'}</dd>
          <dt className="text-text-muted">Số nét</dt><dd className="text-text-primary">{soNet || '—'}</dd>
          {tienDo && (<><dt className="text-text-muted">Đã viết</dt><dd className="text-text-primary">{tienDo.lan} lần{tienDo.sai !== null ? ` · ít sai nhất ${tienDo.sai}` : ''}{tienDo.nho ? ' · ✅ đã nhớ' : ''}</dd></>)}
        </dl>
        {tuGhep.length > 0 && (
          <div className="mt-3">
            <div className="mb-1 text-xs font-semibold text-text-muted">Từ ghép có chữ này</div>
            <ul className="space-y-1 text-sm">
              {tuGhep.map((t) => (
                <li key={t.zh} className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-serif text-base text-text-primary" lang="zh-CN">{t.zh}</span>
                  {t.py && <span className="text-neon-violet">{t.py}</span>}
                  <span className="text-xs uppercase text-text-muted">{t.hv}</span>
                  {t.nghiaZh && <span className="text-text-secondary">— {t.nghiaZh}</span>}
                </li>
              ))}
            </ul>
          </div>
        )}
        <Link href={`/language/zh/han-viet?c=${encodeURIComponent(muc.c)}`} className="mt-3 inline-block text-xs font-semibold text-neon-violet underline">
          Xem trong Cầu Hán Việt (Nhật · Trung · Hán Việt) →
        </Link>
      </div>
    </div>
  );
}
