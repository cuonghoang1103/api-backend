'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { play, stopAudio } from '@/components/sach-hoc/audio';
import { useLangUser } from '@/components/language/primitives';
import Gau from './Gau';
import {
  anhTu, congXu, danhDauHomNay, demSoNho, docKyLuc, docLuaChon, docSoNho, ghiKyLuc, ghiLuaChon, guiDiem, taiXepHang, tachFuri, xuCuaVan,
  TEN_HOP, type CachHien, type CheDo, type DongXepHang, type KetQuaVan, type KqGuiDiem, type LuaChon, type MucTroChoi,
} from './khung';
import s from './trochoi.module.css';

// ─── Âm thanh ────────────────────────────────────────────────────────────────────────────────────────────────────

/** Đọc to một từ — đúng cơ chế 🔊 của khu sách học (giọng máy chủ `/ctlanguage/doc`, lùi giọng trình duyệt). */
export function noi(m: Pick<MucTroChoi, 'jp'>, onEnd?: () => void) {
  void play({ text: m.jp, voice: 'ja-nu', congKhai: true, toc: 0.9 }, onEnd);
}
export const imTieng = () => stopAudio();

let ctx: AudioContext | null = null;
function bip(tanSo: number[], dai = 0.09, kieu: OscillatorType = 'sine', to = 0.08) {
  try {
    ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const c = ctx;
    if (c.state === 'suspended') void c.resume();
    tanSo.forEach((f, i) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = kieu; o.frequency.value = f;
      const t0 = c.currentTime + i * dai * 0.85;
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(to, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dai * 1.6);
      o.connect(g); g.connect(c.destination);
      o.start(t0); o.stop(t0 + dai * 1.7);
    });
  } catch { /* máy không có WebAudio — im lặng */ }
}
/** Tiếng hiệu ứng tổng hợp tại chỗ (không tải tệp): đúng · sai · chạm · qua chặng · kết. */
export const tieng = {
  dung: (combo = 0) => bip([660 + Math.min(combo, 8) * 30, 880 + Math.min(combo, 8) * 40], 0.08, 'triangle'),
  sai: () => bip([220, 165], 0.13, 'sawtooth', 0.05),
  cham: () => bip([520], 0.05, 'sine', 0.05),
  nuoc: () => bip([320, 240, 420], 0.05, 'sine', 0.05),
  qua: () => bip([523, 659, 784, 1047], 0.1, 'triangle'),
  ket: () => bip([784, 659, 523], 0.14, 'triangle'),
};

// ─── Chữ Nhật có furigana ────────────────────────────────────────────────────────────────────────────────────────

export function ChuNhat({ jp, kana = true, className }: { jp: string; kana?: boolean; className?: string }) {
  const doan = useMemo(() => tachFuri(jp), [jp]);
  return (
    <span lang="ja" className={`${s.jp} ${className ?? ''}`}>
      {doan.map(([c, f], i) => (f && kana ? <ruby key={i}>{c}<rt>{f}</rt></ruby> : <span key={i}>{c}</span>))}
    </span>
  );
}

// ─── Khung trang ─────────────────────────────────────────────────────────────────────────────────────────────────

export function KhungTrang({ code, tieuDe, children, rong }: { code: string; tieuDe: string; children: ReactNode; rong?: boolean }) {
  return (
    <div className={s.root}>
      <div className={`${s.wrap} ${rong ? s.wrapRong : ''}`}>
        <div className={s.duongDan}>
          <Link href={`/language/${code}`} className={s.back}>← Học {code === 'ja' ? 'tiếng Nhật' : code.toUpperCase()}</Link>
          <span className={s.duongDanSep}>/</span>
          <Link href={`/language/${code}/tro-choi`} className={s.back}>Trò chơi</Link>
          <span className={s.duongDanSep}>/</span>
          <span className={s.duongDanDay}>{tieuDe}</span>
          <span className={s.nhanThu}>Nguyên mẫu</span>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ChiCoNhat({ code }: { code: string }) {
  return (
    <div className={s.root}>
      <div className={s.wrap}>
        <div className={s.the} style={{ textAlign: 'center', padding: 40, marginTop: 40 }}>
          <Gau size={96} />
          <h2 className={s.h2}>Nguyên mẫu trò chơi mới có tiếng Nhật (Dekiru Bài 1–10)</h2>
          <p className={s.mo}>Bản tiếng Anh và tiếng Trung dùng cùng khung — xem bản thiết kế. Mục đang mở: <b>{code}</b>.</p>
          <Link href="/language/ja/tro-choi" className={s.nutChinh}>Mở trò chơi tiếng Nhật</Link>
        </div>
      </div>
    </div>
  );
}

// ─── Sảnh của một trò ────────────────────────────────────────────────────────────────────────────────────────────

export type MoTaGame = {
  ma: string;
  ten: string;
  khauHieu: string;
  /** Màu chủ đạo của trò (c1 → c2). */
  mau: [string, string];
  huongDan: Array<[string, string]>;
  cheDo: Array<{ ma: CheDo; ten: string; moTa: string }>;
  cachHien: Array<{ ma: CachHien; ten: string; moTa: string }>;
  soTuToiThieu: number;
  locDe: (de: MucTroChoi[]) => MucTroChoi[];
  macDinh: LuaChon;
  /** Có ở `GAME_CTL` của máy chủ ⇒ gửi điểm + bảng xếp hạng. */
  coMayChu: boolean;
};

const BAI = Array.from({ length: 10 }, (_, i) => i + 1);

export function SanhVan({ game, de, canh, onBatDau }: { game: MoTaGame; de: MucTroChoi[] | null; canh: ReactNode; onBatDau: (l: LuaChon, deVan: MucTroChoi[]) => void }) {
  const [lc, setLc] = useState<LuaChon>(game.macDinh);
  const [san, setSan] = useState(false);
  useEffect(() => { setLc(docLuaChon(game.ma, game.macDinh)); setSan(true); }, [game]);
  const so = useMemo(() => (san ? docSoNho('ja') : {}), [san]);
  const theoBai = useMemo(() => BAI.map((n) => {
    const tu = game.locDe((de ?? []).filter((m) => m.n === n));
    return { n, so: tu.length, ...demSoNho(tu, so) };
  }), [de, so, game]);
  const deVan = useMemo(() => game.locDe((de ?? []).filter((m) => lc.bai.includes(m.n))), [de, lc.bai, game]);
  const tk = useMemo(() => demSoNho(deVan, so), [deVan, so]);
  const kyLuc = san ? docKyLuc(game.ma, lc.cheDo, 'ja') : 0;
  const sua = (p: Partial<LuaChon>) => setLc((c) => { const m = { ...c, ...p }; ghiLuaChon(game.ma, m); return m; });
  const batBai = (n: number) => sua({ bai: lc.bai.includes(n) ? lc.bai.filter((x) => x !== n) : [...lc.bai, n].sort((a, b) => a - b) });
  const du = deVan.length >= game.soTuToiThieu;

  return (
    <div className={s.sanh} style={{ ['--c1' as string]: game.mau[0], ['--c2' as string]: game.mau[1] }}>
      <div className={s.sanhCanh}>
        {canh}
        <div className={s.sanhTen}>
          <div className={s.kicker}>CT Language · Trò chơi</div>
          <h1 className={s.h1}>{game.ten}</h1>
          <p className={s.khauHieu}>{game.khauHieu}</p>
        </div>
      </div>

      <div className={s.sanhLuoi}>
        <section className={s.the}>
          <h3 className={s.h3}>1 · Chọn bài <span className={s.mo}>(Dekiru · chạm để bật/tắt)</span></h3>
          <div className={s.dayBai}>
            {theoBai.map((b) => {
              const bat = lc.bai.includes(b.n);
              const pt = b.so ? Math.round((b.thuoc / b.so) * 100) : 0;
              return (
                <button key={b.n} type="button" onClick={() => batBai(b.n)} className={`${s.chipBai} ${bat ? s.chipBat : ''}`} aria-pressed={bat}>
                  <span className={s.chipVong} style={{ ['--pt' as string]: `${pt}%` }}><b>{b.n}</b></span>
                  <span className={s.chipChu}>Bài {b.n}<small>{b.so} từ{b.toiHan ? ` · ${b.toiHan} cần ôn` : ''}</small></span>
                </button>
              );
            })}
          </div>
          <div className={s.hangNut}>
            <button type="button" className={s.nutPhu} onClick={() => sua({ bai: [1, 2, 3] })}>JPD113 · Bài 1–3</button>
            <button type="button" className={s.nutPhu} onClick={() => sua({ bai: [4, 5, 6, 7] })}>JPD123 · Bài 4–7</button>
            <button type="button" className={s.nutPhu} onClick={() => sua({ bai: BAI })}>Cả 10 bài</button>
          </div>
          <div className={s.soNho} aria-label="Sổ nhớ của bộ từ đang chọn">
            {tk.hop.map((n, i) => (
              <div key={i} className={s.soNhoO} title={`${TEN_HOP[i]}: ${n} từ`}>
                <div className={s.soNhoCot}><i style={{ height: `${deVan.length ? Math.max(n ? 6 : 0, (n / deVan.length) * 100) : 0}%` }} data-h={i} /></div>
                <b>{n}</b><small>{TEN_HOP[i]}</small>
              </div>
            ))}
          </div>
          <p className={s.mo}>
            <b>{deVan.length}</b> từ trong ván · <b>{tk.toiHan}</b> từ tới hạn ôn sẽ ra trước. Trả lời đúng ⇒ từ lên một hộp và hẹn gặp lại xa hơn
            (10 phút → 1 → 3 → 7 → 16 ngày); sai ⇒ về hộp “Vừa gặp”.
          </p>
        </section>

        <section className={s.the}>
          <h3 className={s.h3}>2 · Cách chơi</h3>
          <div className={s.luaChonCot}>
            {game.cheDo.map((c) => (
              <button key={c.ma} type="button" onClick={() => sua({ cheDo: c.ma })} className={`${s.luaChon} ${lc.cheDo === c.ma ? s.luaChonBat : ''}`} aria-pressed={lc.cheDo === c.ma}>
                <b>{c.ten}</b><small>{c.moTa}</small>
              </button>
            ))}
          </div>
          {game.cachHien.length > 1 && (
            <>
              <h3 className={s.h3} style={{ marginTop: 18 }}>3 · Đề hiện gì</h3>
              <div className={s.luaChonCot}>
                {game.cachHien.map((c) => (
                  <button key={c.ma} type="button" onClick={() => sua({ cachHien: c.ma })} className={`${s.luaChon} ${lc.cachHien === c.ma ? s.luaChonBat : ''}`} aria-pressed={lc.cachHien === c.ma}>
                    <b>{c.ten}</b><small>{c.moTa}</small>
                  </button>
                ))}
              </div>
            </>
          )}
          <label className={s.congTac}>
            <input type="checkbox" checked={lc.kana} onChange={(e) => sua({ kana: e.target.checked })} />
            <span>Hiện furigana trên chữ Hán</span>
          </label>
        </section>

        <section className={`${s.the} ${s.theHuongDan}`}>
          <h3 className={s.h3}>Luật chơi</h3>
          <ul className={s.huongDan}>
            {game.huongDan.map(([i, c]) => <li key={c}><span>{i}</span>{c}</li>)}
          </ul>
          <div className={s.batDau}>
            <div className={s.kyLuc}><small>Kỷ lục của bạn</small><b>{kyLuc || '—'}</b></div>
            <button type="button" className={s.nutChinh} disabled={!du} onClick={() => onBatDau(lc, deVan)}>
              {de ? (du ? '▶ Bắt đầu' : `Cần ít nhất ${game.soTuToiThieu} từ`) : 'Đang nạp bộ từ…'}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

// ─── Màn kết ─────────────────────────────────────────────────────────────────────────────────────────────────────

export function KetThuc({ game, kq, code, onChoiLai, onVeSanh }: { game: MoTaGame; kq: KetQuaVan; code: string; onChoiLai: () => void; onVeSanh: () => void }) {
  const { isAuthenticated } = useLangUser();
  const [tt, setTt] = useState<{ kyLucMoi: boolean; xu: number; tongXu: number; chuoi: number } | null>(null);
  const [gui, setGui] = useState<KqGuiDiem | null | 'dang' | 'khach'>('dang');
  const [bang, setBang] = useState<DongXepHang[] | null>(null);

  useEffect(() => {
    const xu = xuCuaVan(kq);
    setTt({ kyLucMoi: ghiKyLuc(kq.game, kq.cheDo, kq.nn, kq.diem), xu, tongXu: congXu(xu), chuoi: kq.dung >= 5 ? danhDauHomNay() : 0 });
    tieng.ket();
    let con = true;
    if (!game.coMayChu) { setGui(null); return; }
    void (async () => {
      const r = isAuthenticated && kq.diem > 0 ? await guiDiem(kq) : null;
      if (!con) return;
      setGui(isAuthenticated ? r : 'khach');
      const b = await taiXepHang(kq.game, kq.cheDo, kq.nn);
      if (con && b?.items?.length) setBang(b.items.slice(0, 5));
    })();
    return () => { con = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kq.maVan]);

  const tong = kq.dung + kq.sai;
  const tiLe = tong ? Math.round((kq.dung / tong) * 100) : 0;
  const sao = tiLe >= 90 && kq.dung >= 8 ? 3 : tiLe >= 70 && kq.dung >= 5 ? 2 : kq.dung >= 1 ? 1 : 0;
  const saiGon = kq.tuSai.filter((m, i, a) => a.findIndex((x) => x.k === m.k) === i);

  return (
    <div className={s.ket} style={{ ['--c1' as string]: game.mau[0], ['--c2' as string]: game.mau[1] }}>
      <div className={s.ketDau}>
        <Gau tamTrang={sao >= 2 ? 'vui' : sao === 1 ? 'cho' : 'buon'} size={110} />
        <div>
          <div className={s.kicker}>{kq.ly ?? 'Xong ván'} · {game.ten}</div>
          <div className={s.ketDiem}>{kq.diem}<small> điểm</small></div>
          <div className={s.sao} aria-label={`${sao} trên 3 sao`}>{[1, 2, 3].map((i) => <span key={i} className={i <= sao ? s.saoBat : ''} style={{ animationDelay: `${i * 0.18}s` }}>★</span>)}</div>
          {tt?.kyLucMoi && kq.diem > 0 && <div className={s.kyLucMoi}>🏆 Kỷ lục mới!</div>}
        </div>
      </div>
      <div className={s.ketSo}>
        <div><b>{kq.dung}</b><small>đúng</small></div>
        <div><b>{kq.sai}</b><small>sai</small></div>
        <div><b>{tiLe}%</b><small>chính xác</small></div>
        <div><b>×{kq.comboMax}</b><small>combo dài nhất</small></div>
        {kq.cheDo === 'vuot-chang' && <div><b>{kq.chang}</b><small>chặng qua</small></div>}
        <div><b>+{tt?.xu ?? 0}</b><small>xu (có {tt?.tongXu ?? 0})</small></div>
        {!!tt?.chuoi && <div><b>🔥 {tt.chuoi}</b><small>ngày liên tiếp</small></div>}
      </div>

      {game.coMayChu && (
        <div className={s.ketMayChu}>
          {gui === 'dang' ? 'Đang gửi điểm lên bảng xếp hạng…'
            : gui === 'khach' ? 'Đăng nhập để ghi tên lên bảng xếp hạng tuần (chung với app iOS).'
              : gui?.daNhan || gui?.trung ? `Đã ghi điểm lên bảng xếp hạng tuần${gui.kyLuc ? ' — kỷ lục mới của bạn trên máy chủ!' : '.'}`
                : 'Chưa gửi được điểm (ngoại tuyến hoặc máy chủ thử chưa chạy) — kỷ lục vẫn lưu trên máy.'}
          {bang && (
            <ol className={s.bang}>
              {bang.map((d) => <li key={d.nguoi.id}><span>{d.hang}</span><b>{d.nguoi.ten}</b><i>{d.diem}</i></li>)}
            </ol>
          )}
        </div>
      )}

      {saiGon.length > 0 && (
        <div className={s.onSai}>
          <h3 className={s.h3}>Ôn lại {saiGon.length} từ vừa sai <span className={s.mo}>— chạm để nghe; ván sau các từ này ra trước</span></h3>
          <div className={s.onSaiLuoi}>
            {saiGon.map((m) => (
              <button key={m.k} type="button" className={s.theTu} onClick={() => noi(m)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={anhTu(m.anh)} alt="" loading="lazy" />
                <span><ChuNhat jp={m.jp} /><small>{m.ro}</small><em>{m.nghia}</em></span>
                <i aria-hidden>🔊</i>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className={s.hangNut} style={{ justifyContent: 'center', marginTop: 22 }}>
        <button type="button" className={s.nutChinh} onClick={onChoiLai}>↻ Chơi lại</button>
        <button type="button" className={s.nutPhu} onClick={onVeSanh}>Đổi bài / chế độ</button>
        <Link href={`/language/${code}/tro-choi`} className={s.nutPhu}>Trò khác</Link>
      </div>
    </div>
  );
}
