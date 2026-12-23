'use client';

/** Đề viết, đề nói và đề code nộp .zip cho AI chấm. Bài viết giữ thêm một bản trên máy để tải lại trang không mất chữ. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import ExamRichContent from '@/app/exam/ExamRichContent';
import { examApi } from '@/lib/api';
import { loiCua, type CauPhong, type DuLieuPhong } from '@/lib/phongThi/api';
import { useNguCanhTrang } from '@/store/nguCanhTrangStore';
import { bangGio } from '@/lib/phongThi/luot';
import CongCuPhong, { NutThoat, TenDe, useCoChu } from './CongCuPhong';
import HaiNgu, { ThanhNgu, useHaiNgu } from './HaiNgu';
import type { MucNgu } from '@/lib/phongThi/haiNgu';
import SoanMa, { TEN_TEP, type TepMa } from './soanMa/SoanMa';
import { taoZip, taiVe } from '@/components/code-lab/zipNho';
import TrangDeAnh from './TrangDeAnh';
import { chu, dem, Hop, ten, type L } from './dungChung';
import g from './goc.module.css';
import s from './phong.module.css';

/** Đề SRS bắt vẽ sơ đồ (Context, Use Case, ERD): ô chữ không trả lời được nên có thêm ô tải ảnh. */
const CAN_SO_DO = /\b(diagram|erd)\b/i;

export default function KhungVietNoi({ d, tieuDe, L }: { d: DuLieuPhong; tieuDe: string; L: L }) {
  const t = chu(L);
  const router = useRouter();
  const luot = d.luot!; const cau = d.cau!; const kieu = d.kieu;
  const khoa = `pt-bai-${luot.id}`;
  const [co, datCo] = useCoChu();
  const [i, setI] = useState(0);
  const [bai, setBai] = useState<Record<string, string>>(() => { try { return JSON.parse(localStorage.getItem(khoa) || '{}') as Record<string, string>; } catch { return {}; } });
  const [anh, setAnh] = useState<Record<number, File>>({});
  const [zip, setZip] = useState<File | null>(null);
  // Phòng ôn: đề hai thứ tiếng. Thi tính giờ thì theo ngôn ngữ đang chọn như cũ.
  const [ngu, datNgu] = useHaiNgu(); const muc = luot.cheDo === 'thi' ? null : ngu.muc;
  // Đề code: làm trên máy rồi nộp .zip, hoặc gõ ngay trong phòng.
  const [cho, setCho] = useState<'may' | 'phong'>(() => { try { return localStorage.getItem(`${khoa}-cho`) === 'phong' ? 'phong' : 'may'; } catch { return 'may'; } });
  const [tep, setTep] = useState<TepMa[]>(() => {
    try { const j = JSON.parse(localStorage.getItem(`${khoa}-ma`) || 'null') as TepMa[] | null; if (j?.length) return j; } catch { /* bỏ qua */ }
    if (kieu !== 'CODE') return [];
    return cau.map((x, k) => { const f = /\bfile\s*(?:<[^>]+>\s*)*([A-Za-z_]\w*\.(?:java|c|cpp|cs|py|js|jsx|ts|tsx|sql))\b/i.exec(x.prompt)?.[1] ?? TEN_TEP[x.language ?? ''] ?? 'answer.txt'; return { ten: cau.length > 1 ? `Q${k + 1}/${f}` : f, ma: x.starterCode ?? '' }; });
  });
  useEffect(() => { if (kieu !== 'CODE') return; const h = setTimeout(() => { try { localStorage.setItem(`${khoa}-ma`, JSON.stringify(tep)); localStorage.setItem(`${khoa}-cho`, cho); } catch { /* đầy: vẫn còn trong trang */ } }, 500); return () => clearTimeout(h); }, [tep, cho, khoa, kieu]);
  const daGo = tep.some((x) => x.ma.trim() && !cau.some((c) => (c.starterCode ?? '') === x.ma));
  const fileNop = useCallback((): File | null => (cho === 'phong' ? (daGo ? new File([taoZip(tep.filter((x) => x.ma.trim()).map((x) => ({ name: x.ten, code: x.ma })))], 'bai-lam.zip', { type: 'application/zip' }) : null) : zip), [cho, daGo, tep, zip]);
  const coBai = cho === 'phong' ? daGo : !!zip;
  const [thu, setThu] = useState<Record<string, Blob>>({});
  const [cauNoi, setCauNoi] = useState<{ text: string; imageUrl?: string }[]>([]);
  const [hoi, setHoi] = useState<'nop' | 'thoat' | null>(null);
  const [dangNop, setDangNop] = useState(false);
  const daNop = useRef(false); const tuNop = useRef(false); const batDau = useRef(Date.now());
  const [lech] = useState(() => new Date(luot.gioMayChu).getTime() - Date.now());
  const hetHan = luot.hetHan ? new Date(luot.hetHan).getTime() - lech : null;
  const [con, setCon] = useState(() => (hetHan ? hetHan - Date.now() : 0));
  useNguCanhTrang({ loai: 'thi-that', tieuDe, chan: luot.cheDo === 'thi' });

  useEffect(() => { const h = setTimeout(() => { try { localStorage.setItem(khoa, JSON.stringify(bai)); } catch { /* đầy: vẫn còn trong trang */ } }, 500); return () => clearTimeout(h); }, [bai, khoa]);

  const c = cau[i];
  const noi = kieu === 'NOI' ? cau.find((x) => x.kind === 'SPEAK') : undefined;
  const deNoi = useMemo(() => (noi?.speakingPrompts?.length ? noi.speakingPrompts : cauNoi), [noi, cauNoi]);
  const daLam = (x: CauPhong) => !!bai[x.id]?.trim() || !!anh[x.id];
  const soLam = kieu === 'NOI' ? deNoi.filter((_, k) => thu[k]).length : kieu === 'CODE' ? Number(coBai) : cau.filter(daLam).length;
  const tong = kieu === 'NOI' ? deNoi.length : kieu === 'CODE' ? 1 : cau.length;

  const nop = useCallback(async (auto: boolean) => {
    if (daNop.current) return;
    const nopFile = kieu === 'CODE' ? fileNop() : null;
    if (kieu === 'CODE' && !nopFile) { setHoi(null); toast.error(cho === 'phong' ? chu(L)('Bạn chưa gõ mã nào.', 'You have not written any code yet.') : chu(L)('Chọn file .zip trước khi nộp.', 'Choose a .zip file first.')); return; }
    if (kieu === 'NOI' && !Object.keys(thu).length) { setHoi(null); toast.error(chu(L)('Thu âm ít nhất một câu trước khi nộp.', 'Record at least one answer first.')); return; }
    daNop.current = true; setDangNop(true); setHoi(null);
    const giay = Math.floor((Date.now() - batDau.current) / 1000);
    try {
      if (kieu === 'CODE') await examApi.submitCode(luot.id, nopFile!, giay);
      else if (kieu === 'NOI') await examApi.submitSpeak(luot.id, noi!.id, deNoi.map((_, k) => thu[k]).filter(Boolean), giay);
      else await examApi.submitWrite(luot.id, { essays: bai, images: anh, timeSpentSeconds: giay });
      try { for (const k of [khoa, `${khoa}-ma`, `${khoa}-cho`]) localStorage.removeItem(k); } catch { /* bỏ qua */ }
      router.replace(d.duongKetQua);
    } catch (e) {
      if ((e as { response?: { status?: number } })?.response?.status === 409) { router.replace(d.duongKetQua); return; }
      daNop.current = false; setDangNop(false);
      toast.error(`${loiCua(e, chu(L)('Nộp bài chưa được.', 'Could not submit.'))} ${auto ? chu(L)('Bấm Nộp bài để thử lại.', 'Press Submit to try again.') : ''}`);
    }
  }, [kieu, fileNop, cho, thu, bai, anh, noi, deNoi, luot.id, khoa, router, d.duongKetQua, L]);
  const nopRef = useRef(nop); nopRef.current = nop;
  useEffect(() => {
    if (!hetHan) return;
    const chay = () => { const x = hetHan - Date.now(); setCon(x); if (x <= 0 && !tuNop.current && !daNop.current) { tuNop.current = true; toast(chu(L)('Hết giờ, đang nộp bài.', "Time's up, submitting.")); void nopRef.current(true); } };
    chay(); const h = setInterval(chay, 500); return () => clearInterval(h);
  }, [hetHan, L]);

  const nhieu = kieu === 'VIET' && cau.length > 1;
  const chuNut = dangNop ? t('AI đang chấm', 'AI is marking') : t('Nộp bài', 'Submit');
  return (
    <div className={`${g.goc} ${s.pt}`} data-ml={L} style={{ ['--co' as string]: co }}>
      <header className={s.dau}>
        <NutThoat L={L} onClick={() => setHoi('thoat')} />
        <TenDe dai={tieuDe} gon={{ ngan: d.de?.ngan, ky: d.de?.ky }} tienDo={kieu === 'NOI' ? t(`Đã thu ${soLam} trên ${tong} câu`, `${soLam} of ${tong} recorded`) : kieu === 'CODE' ? (coBai ? t('Có bài để nộp', 'Ready to hand in') : t('Chưa có bài để nộp', 'Nothing to hand in yet')) : t(`Đã viết ${soLam} trên ${tong} câu`, `${soLam} of ${tong} answered`)} tienDoGon={kieu === 'CODE' ? (coBai ? t('Có bài', 'Ready') : t('Chưa có bài', 'No work')) : `${soLam}/${tong}`} />
        {hetHan && <div className={s.gio} role="timer" data-gap={con < 120_000}>{bangGio(con)}</div>}
        <CongCuPhong L={L} co={co} datCo={datCo} />
        <button type="button" className={g.chinh} disabled={dangNop} onClick={() => setHoi('nop')}>{chuNut}</button>
      </header>
      <div className={s.vach}><i style={{ width: `${tong ? (soLam / tong) * 100 : 0}%` }} /></div>
      <div className={s.than} data-doi={(kieu === 'CODE' && cho === 'phong') || kieu === 'VIET'} data-ds={nhieu} style={kieu === 'VIET' || (kieu === 'CODE' && cho === 'phong') ? undefined : { gridTemplateColumns: 'minmax(0,1fr)' }}>
        <main className={s.cau}><div className={s.cot}>
          {muc && <ThanhNgu L={L} v={ngu} dat={datNgu} coVi={false} />}
          {kieu === 'CODE' && (
            <div className={s.xem} role="group" aria-label={t('Nơi làm bài', 'Where to work')} style={{ width: 'fit-content', marginBottom: 18 }}>
              <button type="button" aria-pressed={cho === 'may'} onClick={() => setCho('may')}>{t('Làm trên máy, nộp .zip', 'On my computer')}</button>
              <button type="button" aria-pressed={cho === 'phong'} onClick={() => setCho('phong')}>{t('Gõ mã tại đây', 'Code here')}</button>
            </div>
          )}
          {d.de?.given && <p style={{ marginBottom: 18 }}><a className={g.phu} href={d.de.given.url} download>{t('Tải file Given', 'Download Given files')}</a></p>}

          {kieu === 'VIET' && c && (<>
            <div className={s.hq}><b>{t(`Câu ${i + 1} trên ${cau.length}, ${c.points} điểm`, `Question ${i + 1} of ${cau.length}, ${dem(c.points, 'mark')}`)}</b></div>
            <DeBai c={c} so={i + 1} L={L} muc={muc} />
          </>)}

          {kieu === 'CODE' && (<>
            {cau.map((x, k) => (
              <div key={x.id} style={{ marginBottom: 30 }}>
                <div className={s.hq}><b>{t(`Câu ${k + 1}, ${x.points} điểm`, `Task ${k + 1}, ${dem(x.points, 'mark')}`)}{x.language ? `, ${x.language}` : ''}</b></div>
                <DeBai c={x} so={k + 1} L={L} muc={muc} />
                {x.starterCode && cho === 'may' && <div className={s.cho}><b>{t('Mã cho sẵn', 'Starter code')}</b><pre>{x.starterCode}</pre></div>}
                {x.expectedOutput && <div className={s.cho}><b>{t('Kết quả mong đợi', 'Expected output')}</b><pre>{x.expectedOutput}</pre></div>}
              </div>
            ))}
            {cho === 'may' && <div className={s.gt}><h3>{t('Nộp bài', 'Hand in')}</h3><p className={g.mo}>{t('Nén mọi file mã nguồn thành một file .zip. AI chấm từng câu theo đề và lời giải mẫu.', 'Zip all your source files into one .zip. AI marks each task against the paper and the model answer.')}</p>
              <label className={g.phu} style={{ marginTop: 12, cursor: 'pointer' }}><input type="file" accept=".zip" className="sr-only" onChange={(e) => setZip(e.target.files?.[0] ?? null)} />{zip ? zip.name : t('Chọn file .zip', 'Choose a .zip')}</label></div>}
          </>)}

          {kieu === 'NOI' && noi && (<>
            <DeBai c={noi} so={1} L={L} muc={muc} />
            {!deNoi.length && <TaoCauNoi L={L} id={noi.id} xong={setCauNoi} />}
            {deNoi.map((x, k) => <ThuAm key={k} L={L} so={k + 1} chuHoi={ten(x.text, L)} anh={x.imageUrl} blob={thu[k]} xong={(b) => setThu((y) => ({ ...y, [k]: b }))} />)}
          </>)}
        </div></main>
        {kieu === 'CODE' && cho === 'phong' && (
          <section className={s.soan} aria-label={t('Bài làm', 'Your code')}>
            <SoanMa L={L} tep={tep} doi={setTep} ngon={cau[0]?.language} nhan={t('Mã nguồn bài làm', 'Your source code')} cao={Math.max(360, (typeof window === 'undefined' ? 800 : window.innerHeight) - 330)} />
            <p className={s.nhan}>{t('Mã tự giữ trên máy này. Khi nộp, mọi tệp được gói lại và AI chấm từng câu.', 'Your code is kept on this device. When you submit, all files are packed and AI marks each task.')}</p>
            <button type="button" className={g.phu} style={{ marginTop: 10 }} onClick={() => taiVe(taoZip(tep.map((x) => ({ name: x.ten, code: x.ma }))), 'bai-lam.zip')}>{t('Tải mã về máy (.zip)', 'Download my code (.zip)')}</button>
          </section>
        )}
        {kieu === 'VIET' && c && (
          <section className={s.soan} aria-label={t('Bài làm', 'Your answer')}>
            {CAN_SO_DO.test(c.prompt) && <ChonAnh L={L} file={anh[c.id]} doi={(f) => setAnh((x) => { const y = { ...x }; if (f) y[c.id] = f; else delete y[c.id]; return y; })} />}
            <textarea className={`${s.go} ${s.goDai}`} value={bai[c.id] ?? ''} onChange={(e) => setBai((x) => ({ ...x, [c.id]: e.target.value }))} aria-label={t(`Bài làm câu ${i + 1}`, `Answer to question ${i + 1}`)}
              placeholder={t('Viết bài làm ở đây', 'Write your answer here')} />
            <p className={s.nhan}>{t(`${(bai[c.id] ?? '').trim() ? (bai[c.id] ?? '').trim().split(/\s+/).length : 0} từ. AI chấm theo tiêu chí của đề.`, `${dem((bai[c.id] ?? '').trim() ? (bai[c.id] ?? '').trim().split(/\s+/).length : 0, 'word')}. AI marks it against the rubric.`)}</p>
          </section>
        )}
        {nhieu && (
          <aside className={s.ben} data-mo={false} aria-label={t('Danh sách câu', 'Question list')}>
            <h2>{t(`${soLam} trên ${tong} câu đã viết`, `${soLam} of ${tong} answered`)}</h2>
            <div className={s.o10}>{cau.map((x, k) => <button key={x.id} type="button" data-tt={daLam(x) ? 'roi' : undefined} aria-current={k === i ? 'true' : undefined} aria-label={`${t('Câu', 'Question')} ${k + 1}`} onClick={() => setI(k)}>{k + 1}</button>)}</div>
          </aside>
        )}
      </div>
      {nhieu && <footer className={s.duoi}>
        <button type="button" className={g.phu} disabled={i === 0} onClick={() => setI(i - 1)}>{t('Câu trước', 'Previous')}</button>
        <span>{t('Bài viết tự giữ trên máy này', 'Your draft is kept on this device')}</span>
        <button type="button" className={g.phu} disabled={i === cau.length - 1} onClick={() => setI(i + 1)}>{t('Câu sau', 'Next')}</button>
      </footer>}
      {hoi && (
        <Hop nhan={hoi === 'nop' ? t('Nộp bài', 'Submit') : t('Thoát phòng thi', 'Leave the room')} dong={() => setHoi(null)} nhanDong={t('Đóng', 'Close')}>
          <h2>{hoi === 'nop' ? t('Nộp bài?', 'Submit your paper?') : t('Thoát phòng thi?', 'Leave the room?')}</h2>
          <p>{hoi === 'nop' ? (soLam < tong ? t(`Còn ${tong - soLam} phần chưa làm. Nộp rồi không sửa được. `, `${tong - soLam === 1 ? '1 part is' : `${tong - soLam} parts are`} still blank. You cannot change it after submitting. `) : t('Nộp rồi không sửa được. ', 'You cannot change it after submitting. ')) + t('AI chấm mất tới một phút.', 'AI marking takes up to a minute.')
            : kieu === 'NOI' || (kieu === 'CODE' && cho === 'may') ? t('Bản thu âm và file đã chọn chỉ nằm trong trang này, thoát là mất.', 'Recordings and the chosen file live only on this page and will be lost.') : t('Bài viết được giữ trên máy này để làm tiếp.', 'Your draft is kept on this device so you can resume.')}{hoi === 'thoat' && hetHan ? t(' Đồng hồ vẫn chạy.', ' The clock keeps running.') : ''}</p>
          <div className={g.nut}><button type="button" className={g.phu} data-dau onClick={() => setHoi(null)}>{hoi === 'nop' ? t('Làm tiếp', 'Keep working') : t('Ở lại', 'Stay')}</button>
            <button type="button" className={g.chinh} onClick={() => (hoi === 'nop' ? void nop(false) : router.push(d.duongThoat))}>{hoi === 'nop' ? t('Nộp bài', 'Submit') : t('Thoát', 'Leave')}</button></div>
        </Hop>
      )}
    </div>
  );
}

function DeBai({ c, so, L, muc }: { c: CauPhong; so: number; L: L; muc: MucNgu | null }) {
  return (<>
    <div className={s.chu} style={{ fontSize: 'calc(16.5px * var(--co, 1))' }}>{muc ? <HaiNgu key={c.id} html={c.prompt} muc={muc} /> : <ExamRichContent key={c.id} html={c.prompt} L={L} />}</div>
    {c.imageUrl && <div style={{ marginTop: 14 }}><TrangDeAnh key={c.id} url={c.imageUrl} so={so} L={L} /></div>}
  </>);
}

function ChonAnh({ L, file, doi }: { L: L; file?: File; doi: (f: File | null) => void }) {
  const t = chu(L);
  const [u, setU] = useState<string | null>(null);
  useEffect(() => { if (!file) { setU(null); return; } const x = URL.createObjectURL(file); setU(x); return () => URL.revokeObjectURL(x); }, [file]);
  return (
    <div className={s.gt}><h3>{t('Ảnh sơ đồ bạn vẽ', 'Your diagram')}</h3>
      {u ? (<>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={u} alt={t('Sơ đồ đã chọn', 'Chosen diagram')} style={{ maxHeight: 280, maxWidth: '100%', borderRadius: 8, background: '#fff' }} />
        <p style={{ marginTop: 10 }}><button type="button" className={g.phu} onClick={() => doi(null)}>{t('Bỏ ảnh', 'Remove image')}</button></p>
      </>) : <label className={g.phu} style={{ cursor: 'pointer', marginTop: 6 }}><input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => doi(e.target.files?.[0] ?? null)} />{t('Chọn ảnh PNG hoặc JPG', 'Choose a PNG or JPG')}</label>}
      <p className={g.mo} style={{ marginTop: 8 }}>{t('AI chấm sơ đồ theo ảnh này.', 'AI marks the diagram from this image.')}</p>
    </div>
  );
}

function TaoCauNoi({ L, id, xong }: { L: L; id: number; xong: (x: { text: string }[]) => void }) {
  const t = chu(L); const [dang, setDang] = useState(false);
  return (
    <div className={s.gt}><p>{t('Đề chưa có câu hỏi nói. Tạo câu hỏi từ chủ đề của đề để luyện.', 'This paper has no speaking questions yet. Create some from its topic.')}</p>
      <button type="button" className={g.chinh} style={{ marginTop: 12 }} disabled={dang} onClick={async () => { setDang(true); try { xong((await examApi.genSpeakingQuestions(id, 4)).data.data); } catch (e) { toast.error(loiCua(e, t('Chưa tạo được câu hỏi.', 'Could not create questions.'), L)); } finally { setDang(false); } }}>{dang ? t('Đang tạo câu hỏi', 'Creating questions') : t('Tạo câu hỏi', 'Create questions')}</button></div>
  );
}

function ThuAm({ L, so, chuHoi, anh, blob, xong }: { L: L; so: number; chuHoi: string; anh?: string; blob?: Blob; xong: (b: Blob) => void }) {
  const t = chu(L);
  const [dang, setDang] = useState(false); const [u, setU] = useState<string | null>(null);
  const may = useRef<MediaRecorder | null>(null); const manh = useRef<BlobPart[]>([]);
  useEffect(() => { if (!blob) return; const x = URL.createObjectURL(blob); setU(x); return () => URL.revokeObjectURL(x); }, [blob]);
  useEffect(() => () => { if (may.current?.state === 'recording') may.current.stop(); }, []);
  const bat = async () => {
    try {
      const st = await navigator.mediaDevices.getUserMedia({ audio: true }); const mr = new MediaRecorder(st); manh.current = [];
      mr.ondataavailable = (e) => { if (e.data.size) manh.current.push(e.data); };
      mr.onstop = () => { xong(new Blob(manh.current, { type: 'audio/webm' })); st.getTracks().forEach((x) => x.stop()); };
      mr.start(); may.current = mr; setDang(true);
    } catch { toast.error(t('Chưa dùng được micro. Cho phép micro trong trình duyệt rồi thử lại.', 'Microphone blocked. Allow it in your browser and try again.')); }
  };
  return (
    <div className={s.gt}><h3>{so}. {chuHoi}</h3>
      {anh && <div style={{ margin: '10px 0', maxWidth: 420 }}><TrangDeAnh url={anh} so={so} L={L} /></div>}
      <div className={s.kiem} style={{ alignItems: 'center' }}>
        {dang ? <button type="button" className={g.chinh} onClick={() => { may.current?.stop(); setDang(false); }}>{t('Dừng thu', 'Stop')}</button> : <button type="button" className={g.phu} onClick={() => void bat()}>{blob ? t('Thu lại', 'Record again') : t('Thu âm', 'Record')}</button>}
        {dang && <span role="status" className={g.mo}>{t('Đang thu âm', 'Recording')}</span>}
        {u && !dang && <audio src={u} controls aria-label={t(`Nghe lại câu ${so}`, `Play answer ${so}`)} style={{ height: 44, maxWidth: '100%' }} />}
      </div>
    </div>
  );
}
