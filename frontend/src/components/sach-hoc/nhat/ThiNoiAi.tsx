'use client';

/**
 * 🤖🎤 Thi nói với AI — khoá Dekiru (07/12/2026).
 *
 * Giám khảo đọc từng câu hỏi (giọng Nhật) từ CƠ BẢN → NÂNG CAO; `kieu: 'tranh'` thì kèm tranh + thẻ thông tin như câu
 * có tranh của đề JPD113. Người học ghi âm (hoặc gõ) câu trả lời ⇒ POST /ielts/ai/cham-noi-nhat (Whisper tiếng Nhật →
 * model chấm thang 10): đúng/sai ngữ pháp & từ, câu đúng, câu nâng cao. Chưa đăng nhập vẫn tự luyện được bằng câu mẫu.
 * Điểm cao nhất mỗi câu lưu trên máy (localStorage) để thấy tiến bộ.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Volume2, Mic, Square, Keyboard, Send, Eye, EyeOff, ArrowRight, RotateCcw } from 'lucide-react';
import api from '@/lib/api';
import type { Block, CauNoiAi } from '../types';
import { Inline } from '../Blocks';
import { play, AI_TIMEOUT } from '../audio';
import { useMicro } from '../useMicro';
import { anhUrl } from '../HinhSlide';
import { chuDoc } from './nganHangThuan';
import st from './nganhang.module.css';

type Cham = {
  diem: number; dungTrongTam: boolean; nhanXet: string; loi: { goc: string; sua: string; vi: string }[];
  cauDung: string; cauDungRo: string; cauNangCao: string; cauNangCaoRo: string; nghiaNangCao: string;
};
type KetQua = { chu?: string | null; tuGo?: boolean; cham?: Cham | null; err?: string };

const TEN_MUC: Record<1 | 2 | 3, string> = { 1: 'Cơ bản', 2: 'Vừa', 3: 'Nâng cao' };
const KHOA = 'dekiru-thi-noi-ai-v1';
const docDiem = (): Record<string, number> => { try { return JSON.parse(localStorage.getItem(KHOA) || '{}'); } catch { return {}; } };
const LY_DO: Record<string, string> = {
  khong_nghe_thay: 'Chưa nghe thấy bạn nói — nói to, gần micro hơn rồi ghi lại nhé.',
  stt_unavailable: 'Máy nghe đang bận — thử lại, hoặc bấm "Gõ thay vì nói".',
  ai_unavailable: 'AI chấm đang tạm tắt — bấm "Xem câu mẫu" để tự so.',
  het_han_muc: 'Hôm nay đã dùng hết hạn mức AI — mai thử lại, hoặc tự so với câu mẫu.',
  het_luot_ngay: 'Bạn đã chấm rất nhiều câu hôm nay (hết lượt trong ngày) — mai luyện tiếp nhé.',
  loi_ai: 'AI chưa chấm được câu này — bấm nộp lại.',
};

export default function ThiNoiAi({ b }: { b: Extract<Block, { t: 'thiNoiAi' }> }) {
  const [i, setI] = useState(0);
  const [kq, setKq] = useState<Record<number, KetQua>>({});
  const [best, setBest] = useState<Record<string, number>>({});
  const [anChu, setAnChu] = useState(false);
  const [hienVi, setHienVi] = useState(true);
  const [xong, setXong] = useState(false);
  /** Chỉ tự đọc câu hỏi SAU khi người học đã bấm chuyển câu (trang có 2 khối — mở trang không được đọc chồng hai giọng). */
  const [tuDoc, setTuDoc] = useState(false);
  useEffect(() => { setBest(docDiem()); }, []);

  const tong = b.cau.length;
  const c = b.cau[i];

  if (xong) {
    const coDiem = b.cau.map((_, k) => kq[k]?.cham?.diem).filter((x): x is number => typeof x === 'number');
    const tb = coDiem.length ? Math.round((coDiem.reduce((a, x) => a + x, 0) / coDiem.length) * 10) / 10 : null;
    const yeu = b.cau.map((_, k) => k).filter((k) => (kq[k]?.cham?.diem ?? 0) < 7);
    return (
      <section className={st.root}>
        <div className={st.card}>
          <div className={st.title}>🏁 Kết quả — {b.title ?? 'Thi nói với AI'}</div>
          <div className={st.ketQua}>
            <b>{tb === null ? '—' : String(tb).replace('.', ',')}</b>
            <span>điểm trung bình /10 · AI đã chấm {coDiem.length}/{tong} câu</span>
          </div>
          <table className={st.tongKet}>
            <thead><tr><th>#</th><th>Câu hỏi</th><th>Điểm</th></tr></thead>
            <tbody>
              {b.cau.map((x, k) => (
                <tr key={k}>
                  <td>{k + 1}</td>
                  <td className={st.jp}><Inline text={x.hoi} /> <span className={st.vi}>({TEN_MUC[x.muc]})</span></td>
                  <td>{typeof kq[k]?.cham?.diem === 'number' ? String(kq[k]!.cham!.diem).replace('.', ',') : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className={st.row}>
            {yeu.length > 0 && <button type="button" className={st.btn} onClick={() => { setXong(false); setI(yeu[0]); }}><RotateCcw size={14} /> Luyện lại câu dưới 7 điểm ({yeu.length})</button>}
            <button type="button" className={st.ghost} onClick={() => { setKq({}); setI(0); setXong(false); }}>Thi lại từ đầu</button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className={st.root} aria-label={b.title ?? 'Thi nói với AI'}>
      <div className={st.head}>
        <div className={st.title}>🤖🎤 {b.title ?? (b.kieu === 'tranh' ? 'Thi nói với AI — nhìn tranh trả lời' : 'Thi nói với AI — nói về bản thân')}</div>
        <div className={st.sub}>
          {b.kieu === 'tranh'
            ? 'Như câu có tranh của đề JPD113: nhìn tranh + thẻ thông tin, nghe câu hỏi, trả lời TRỌN CÂU bằng đúng thông tin trên thẻ.'
            : 'Giám khảo hỏi về chính bạn (tên, nước, trường, tuổi, sinh nhật, sở thích…) — trả lời bằng thông tin THẬT của bạn, trọn câu.'}
          {' '}{tong} câu từ cơ bản → nâng cao. Ghi âm hoặc gõ ⇒ AI chấm /10, sửa lỗi, gợi ý câu hay hơn.
        </div>
      </div>
      <div className={st.row}>
        <button type="button" className={st.ghost} aria-pressed={anChu} onClick={() => setAnChu(!anChu)}>
          {anChu ? <EyeOff size={14} /> : <Eye size={14} />} {anChu ? 'Đang ẩn chữ câu hỏi (như thi thật)' : 'Ẩn chữ câu hỏi'}
        </button>
        <button type="button" className={st.ghost} aria-pressed={!hienVi} onClick={() => setHienVi(!hienVi)}>
          {hienVi ? 'Ẩn nghĩa tiếng Việt' : 'Hiện nghĩa tiếng Việt'}
        </button>
      </div>
      <Cau
        key={`${b.id}-${i}`}
        c={c} so={i + 1} tong={tong} bai={b.bai} anChu={anChu} hienVi={hienVi} tuDoc={tuDoc}
        kq={kq[i]} best={best[`${b.id}:${i}`]}
        onKq={(r) => {
          setKq((x) => ({ ...x, [i]: r }));
          const d = r.cham?.diem;
          if (typeof d === 'number') {
            const k = `${b.id}:${i}`;
            const moi = { ...docDiem() };
            if (!(moi[k] >= d)) { moi[k] = d; try { localStorage.setItem(KHOA, JSON.stringify(moi)); } catch { /* bỏ qua */ } }
            setBest(moi);
          }
        }}
        onTiep={() => { setTuDoc(true); if (i + 1 < tong) setI(i + 1); else setXong(true); }}
        onLui={i > 0 ? () => { setTuDoc(true); setI(i - 1); } : undefined}
      />
    </section>
  );
}

function Cau({ c, so, tong, bai, anChu, hienVi, tuDoc, kq, best, onKq, onTiep, onLui }: {
  c: CauNoiAi; so: number; tong: number; bai: number; anChu: boolean; hienVi: boolean; tuDoc: boolean; kq?: KetQua; best?: number;
  onKq: (r: KetQua) => void; onTiep: () => void; onLui?: () => void;
}) {
  const [blob, setBlob] = useState<Blob | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [goMode, setGoMode] = useState(false);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [mau, setMau] = useState(false);
  const luot = useRef(0);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  const mic = useMicro({ toiDaMs: 60_000, onXong: (bl) => { setBlob(bl); setUrl(URL.createObjectURL(bl)); } });
  const hoiDoc = useMemo(() => chuDoc(c.hoi), [c.hoi]);
  const nghe = () => play({ text: hoiDoc, voice: 'ja-nam' });
  // Sang câu mới (do người học bấm) ⇒ giám khảo tự đọc câu hỏi.
  useEffect(() => { if (!tuDoc) return; const t = setTimeout(nghe, 250); return () => clearTimeout(t); }, [hoiDoc]); // eslint-disable-line react-hooks/exhaustive-deps

  const nop = async () => {
    const my = ++luot.current;
    setBusy(true);
    try {
      const fd = new FormData();
      if (goMode) fd.append('traLoi', text.trim());
      else if (blob) fd.append('audio', blob, `noi.${blob.type.includes('mp4') ? 'm4a' : 'webm'}`);
      fd.append('cauHoi', hoiDoc);
      fd.append('viHoi', c.vi);
      fd.append('mau', JSON.stringify(c.mau.map(chuDoc)));
      if (c.moTa || c.the?.length) fd.append('tranh', [c.moTa, c.the?.length ? `Thẻ: ${c.the.join(' · ')}` : ''].filter(Boolean).join(' | '));
      fd.append('bai', String(bai));
      const r = await api.post('/ielts/ai/cham-noi-nhat', fd, { headers: { 'Content-Type': 'multipart/form-data' }, ...AI_TIMEOUT });
      if (my !== luot.current) return;
      const d = r.data?.data as { chu: string | null; tuGo?: boolean; cham: Cham | null; lyDo?: string };
      onKq(d?.cham ? { chu: d.chu, tuGo: d.tuGo, cham: d.cham } : { chu: d?.chu, err: LY_DO[d?.lyDo ?? 'loi_ai'] ?? LY_DO.loi_ai });
    } catch (e) {
      if (my !== luot.current) return;
      const st0 = (e as { response?: { status?: number } })?.response?.status;
      onKq({ err: st0 === 401 ? 'Đăng nhập để AI chấm. Trong lúc đó: bấm "Xem câu mẫu" và tự so câu của bạn.' : st0 === 429 ? 'Bạn nộp hơi nhanh — nghỉ vài phút rồi thử lại.' : 'Không gửi được câu trả lời — kiểm tra mạng rồi thử lại.' });
    } finally {
      if (my === luot.current) setBusy(false);
    }
  };
  const coBai = goMode ? !!text.trim() : !!blob;
  const ch = kq?.cham;

  return (
    <div className={st.card}>
      <div className={st.cardHead}>
        <span className={st.muc} data-m={c.muc}>{TEN_MUC[c.muc]}</span>
        <span>Câu {so}/{tong}{typeof best === 'number' ? ` · điểm cao nhất của bạn: ${String(best).replace('.', ',')}/10` : ''}</span>
      </div>

      {c.anh && (
        <div className={st.tranh}>
          {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh trên CDN của web */}
          <img src={anhUrl(c.anh)} alt="Tranh câu hỏi" loading="lazy" decoding="async" />
          {c.the?.length ? (
            <div className={`${st.theTT} ${st.jp}`}>
              <b>Thẻ thông tin</b>
              {c.the.map((x) => <span key={x}><Inline text={x} /></span>)}
            </div>
          ) : null}
        </div>
      )}

      <div className={st.examiner}>
        <div className={st.ava} aria-hidden>👩‍🏫</div>
        <div className={st.bubble}>
          <div className={`${st.q} ${st.jp} ${anChu && !ch ? st.an : ''}`}><Inline text={c.hoi} /></div>
          {hienVi && <div className={`${st.vi} ${anChu && !ch ? st.an : ''}`}>{c.vi}</div>}
          <div className={st.row} style={{ marginTop: 6 }}>
            <button type="button" className={st.ghost} onClick={nghe}><Volume2 size={15} /> Nghe câu hỏi</button>
          </div>
        </div>
      </div>

      <div className={st.row}>
        {!goMode && (mic.trangThai === 'ghi' ? (
          <button type="button" className={`${st.btn} ${st.rec}`} onClick={mic.dung}><Square size={14} /> Xong</button>
        ) : (
          <button type="button" className={st.btn} onClick={() => { luot.current += 1; setBlob(null); setUrl(null); void mic.batDau(); }} disabled={mic.trangThai === 'mo' || busy}>
            <Mic size={15} /> {mic.trangThai === 'mo' ? 'Đang mở micro…' : blob ? 'Ghi lại' : 'Trả lời (ghi âm)'}
          </button>
        ))}
        {!goMode && mic.trangThai === 'ghi' && <span className={st.meter} title="Mức micro"><i style={{ width: `${Math.round(mic.muc * 100)}%` }} /></span>}
        <button type="button" className={st.ghost} aria-pressed={goMode} onClick={() => setGoMode(!goMode)} disabled={mic.trangThai === 'ghi'}>
          <Keyboard size={15} /> {goMode ? 'Đang gõ — bấm để nói' : 'Gõ thay vì nói'}
        </button>
      </div>
      {goMode && (
        <textarea className={`${st.textarea} ${st.jp}`} value={text} onChange={(e) => setText(e.target.value)} lang="ja"
          placeholder="Gõ câu trả lời bằng tiếng Nhật (hiragana / chữ Hán)…" rows={2} />
      )}
      {!goMode && url && <audio src={url} controls style={{ width: '100%', maxWidth: 360 }} />}
      {mic.loi && <div className={`${st.res} ${st.resNo}`}>{mic.loi}</div>}

      <div className={st.row}>
        <button type="button" className={st.btn} onClick={nop} disabled={!coBai || busy || mic.trangThai === 'ghi'}>
          <Send size={14} /> {busy ? 'AI đang chấm…' : 'Nộp cho AI chấm'}
        </button>
        <button type="button" className={st.ghost} aria-pressed={mau} onClick={() => setMau(!mau)}>{mau ? 'Ẩn câu mẫu' : 'Xem câu mẫu'}</button>
      </div>

      {mau && (
        <div className={st.goiY}>
          <b>Câu trả lời mẫu (thay thông tin của bạn vào)</b>
          {c.mau.map((m) => (
            <button key={m} type="button" className={`${st.jp} ${st.manh}`} style={{ textAlign: 'left' }} onClick={() => play({ text: chuDoc(m), voice: 'ja-nu' })}>
              <Volume2 size={13} style={{ marginRight: 6, opacity: 0.6 }} /><Inline text={m} />
            </button>
          ))}
        </div>
      )}

      {kq?.err && <div className={`${st.res} ${st.resNo}`}>{kq.err}{kq.chu ? <span>Máy nghe được: “{kq.chu}”</span> : null}</div>}

      {ch && (
        <div className={st.card} style={{ boxShadow: 'none' }}>
          <div className={st.diem}>
            <b>{String(ch.diem).replace('.', ',')}<small style={{ fontSize: 16 }}>/10</small></b>
            <span className={`${st.res} ${ch.dungTrongTam ? st.resOk : st.resNo}`} style={{ padding: '4px 10px' }}>{ch.dungTrongTam ? '✅ Trả lời đúng câu hỏi' : '⚠️ Chưa đúng câu hỏi'}</span>
          </div>
          {kq?.chu && <div className={st.vi}>{kq.tuGo ? 'Bạn gõ' : 'Máy nghe được'}: <span className={st.jp}>“{kq.chu}”</span></div>}
          {ch.nhanXet && <div style={{ fontSize: 15, lineHeight: 1.6 }}>{ch.nhanXet}</div>}
          {ch.loi.length > 0 && (
            <ul className={st.loiList}>
              {ch.loi.map((l, k) => <li key={k}><s className={st.jp}>{l.goc}</s> → <b className={st.jp}>{l.sua}</b>{l.vi ? <> — {l.vi}</> : null}</li>)}
            </ul>
          )}
          {ch.cauDung && (
            <div className={st.goiY}>
              <b>✅ Câu đúng</b>
              <button type="button" className={`${st.jp} ${st.manh}`} style={{ textAlign: 'left' }} onClick={() => play({ text: ch.cauDung, voice: 'ja-nu' })}><Volume2 size={13} style={{ marginRight: 6, opacity: 0.6 }} />{ch.cauDung}</button>
              {ch.cauDungRo && <span className={st.ro}>{ch.cauDungRo}</span>}
            </div>
          )}
          {ch.cauNangCao && (
            <div className={st.goiY}>
              <b>🚀 Nói hay hơn (vẫn trong phạm vi bài)</b>
              <button type="button" className={`${st.jp} ${st.manh}`} style={{ textAlign: 'left' }} onClick={() => play({ text: ch.cauNangCao, voice: 'ja-nu' })}><Volume2 size={13} style={{ marginRight: 6, opacity: 0.6 }} />{ch.cauNangCao}</button>
              {ch.cauNangCaoRo && <span className={st.ro}>{ch.cauNangCaoRo}</span>}
              {ch.nghiaNangCao && <span className={st.vi}>{ch.nghiaNangCao}</span>}
            </div>
          )}
          <div className={st.vi}>⚠️ Điểm do AI ước lượng từ chữ máy nghe được — không phải điểm thi thật.</div>
        </div>
      )}

      <div className={st.row}>
        {onLui && <button type="button" className={st.ghost} onClick={onLui}>← Câu trước</button>}
        <span className={st.flex} />
        <button type="button" className={ch ? st.btn : st.ghost} onClick={onTiep}>{so < tong ? <>Câu tiếp <ArrowRight size={15} /></> : 'Xem kết quả'}</button>
      </div>
    </div>
  );
}
