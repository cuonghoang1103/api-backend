'use client';

/**
 * Phòng thi thực hành nộp .zip: đọc đề, tải Given, chuẩn bị môi trường, nộp MỘT .zip (kiểm trước trong trình duyệt, máy chủ kiểm
 * lại). Nộp xong: tự chấm theo tiêu chí, máy chấm Code Lab chạy trong trình duyệt nếu đề có, và AI nhận xét mã (chỉ đọc, không chạy).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import ExamRichContent from '@/app/exam/ExamRichContent';
import { examMockApi, type MockAiReview, type MockPeAttempt } from '@/lib/api';
import { codeLabApi } from '@/lib/code-lab-api';
import { dungGivenZip, kiemFileZip, tepTuZip, type KiemZip } from '@/lib/examMoPhong';
import { loiCua } from '@/lib/phongThi/api';
import { bangGio } from '@/lib/phongThi/luot';
import { giaiMaThucThe, pickLang, sanitizeHtml } from '@/lib/utils';
import { useNguCanhTrang } from '@/store/nguCanhTrangStore';
import CongCuPhong, { NutThoat, TenDe, type TenGon, useCoChu } from './CongCuPhong';
import HaiNgu, { ThanhNgu, useHaiNgu } from './HaiNgu';
import SoanMa, { TEN_TEP, type TepMa } from './soanMa/SoanMa';
import { taoZip } from '@/components/code-lab/zipNho';
import TrangDeAnh from './TrangDeAnh';
import { chu, dem, diem1, Hop, ten, type L } from './dungChung';
import g from './goc.module.css';
import s from './phong.module.css';
import z from './zip.module.css';

type The = 'de' | 'chuan-bi' | 'nop';
type Chon = Record<string, Record<string, number>>;
const MUC_AI: Record<string, [string, string]> = { dat: ['Đạt', 'Met'], mot_phan: ['Một phần', 'Partly'], chua: ['Chưa', 'Missing'], khong_ro: ['Không rõ', 'Unclear'] };

export default function PhongZip({ luot, L, duongThoat, tieuDe, tenGon }: { luot: number; L: L; duongThoat: string; tieuDe: string; tenGon?: TenGon }) {
  const t = chu(L); const tRef = useRef(t); tRef.current = t;
  const router = useRouter();
  const [d, setD] = useState<MockPeAttempt | null>(null);
  const [the, setThe] = useState<The>('de'); const [cauI, setCauI] = useState(0);
  const [co, datCo] = useCoChu();
  const [file, setFile] = useState<File | null>(null); const [kiem, setKiem] = useState<(KiemZip & { kichThuoc: number }) | null>(null);
  const [keo, setKeo] = useState(false); const [dangNop, setDangNop] = useState(false); const [tienDo, setTienDo] = useState(0);
  const [chon, setChon] = useState<Chon>({}); const [dangLuu, setDangLuu] = useState(false); const [dangCham, setDangCham] = useState<string | null>(null); const [dangAi, setDangAi] = useState(false);
  const [hoi, setHoi] = useState<'nop' | 'thoat' | null>(null);
  const [ngu, datNgu] = useHaiNgu();
  // Đề có sẵn tệp khởi đầu dạng chữ: gõ ngay trong phòng được, lúc nộp máy tự gói thành .zip rồi đi đúng đường nộp cũ.
  const [tep, setTep] = useState<TepMa[] | null>(null); const khoaMa = `pt-zip-${luot}`;
  useEffect(() => { if (!tep) return; const h = setTimeout(() => { try { localStorage.setItem(khoaMa, JSON.stringify(tep)); } catch { /* đầy: vẫn còn trong trang */ } }, 500); return () => clearTimeout(h); }, [tep, khoaMa]);
  const coSoan = !!d && (!!d.paper.given?.files.length || !!d.ngon);
  const moSoan = (b: boolean) => {
    if (!b) { setTep(null); try { localStorage.removeItem(`${khoaMa}-mo`); } catch { /* bỏ qua */ } return; }
    let cu: TepMa[] | null = null; try { cu = JSON.parse(localStorage.getItem(khoaMa) || 'null') as TepMa[] | null; localStorage.setItem(`${khoaMa}-mo`, '1'); } catch { /* bỏ qua */ }
    const given = (d?.paper.given?.files ?? []).map((f) => ({ ten: f.name.replace(/^\/+/, ''), ma: f.code }));
    setTep(cu?.length ? cu : given.length ? given : [{ ten: d?.loaiPe === 'chung' ? TEN_TEP[d?.ngon ?? ''] ?? 'main.txt' : 'src/App.js', ma: '' }]);
  };
  useEffect(() => { if (d && coSoan && d.attempt.status === 'IN_PROGRESS') try { if (localStorage.getItem(`${khoaMa}-mo`)) moSoan(true); } catch { /* bỏ qua */ } }, [d?.attempt.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const goiMa = async () => {
    if (!tep || !d) return;
    if (!tep.some((x) => x.ma.trim())) { toast.error(t('Bạn chưa gõ mã nào.', 'You have not written any code yet.')); return; }
    const ds = tep.map((x) => ({ name: x.ten, code: x.ma }));
    if (d.loaiPe !== 'chung' && !tep.some((x) => x.ten === 'package.json')) ds.push({ name: 'package.json', code: '{\n  "name": "pe",\n  "private": true\n}\n' });
    await chonFile(new File([taoZip(ds)], 'bai-lam.zip', { type: 'application/zip' })); setHoi('nop');
  };
  const lech = useRef(0); const baoHet = useRef(false); const [con, setCon] = useState(0);
  useNguCanhTrang({ loai: 'thi-that', tieuDe: tieuDe || 'PE', chan: d?.attempt.mode === 'MOCK_EXAM' && d?.attempt.status === 'IN_PROGRESS' });

  const nap = useCallback(async () => {
    try { const x = (await examMockApi.getPe(luot)).data.data; lech.current = new Date(x.attempt.serverNow).getTime() - Date.now(); setD(x); if (x.tuCham?.chon) setChon(x.tuCham.chon); }
    catch (e) { toast.error(loiCua(e, tRef.current('Chưa tải được đề. Tải lại trang nhé.', 'Could not load the paper. Please reload.'))); }
  }, [luot]);
  useEffect(() => { void nap(); }, [nap]);

  const dangThi = d?.attempt.status === 'IN_PROGRESS';
  const hetHan = dangThi && d?.attempt.expiresAt ? new Date(d.attempt.expiresAt).getTime() - lech.current : null;
  useEffect(() => {
    if (!hetHan) return;
    // Hết giờ: máy không tự nén mã của bạn được nên chỉ báo một lần và mở phần nộp (90 giây ân hạn).
    const chay = () => { const x = hetHan - Date.now(); setCon(x); if (x <= 0 && !baoHet.current) { baoHet.current = true; setThe('nop'); toast(tRef.current('Hết giờ. Nộp trong 90 giây nữa, sau đó bài không được nhận.', "Time's up. Submit within 90 seconds or it will be refused.")); } };
    chay(); const h = setInterval(chay, 500); return () => clearInterval(h);
  }, [hetHan]);

  const chonFile = useCallback(async (f: File | null) => { setFile(f); setKiem(null); if (f) setKiem(await kiemFileZip(f, d?.loaiPe ?? 'node')); }, [d?.loaiPe]);
  const nop = async () => {
    if (!d || !file || !kiem || kiem.loi.length) return;
    setHoi(null); setDangNop(true); setTienDo(0);
    try { await examMockApi.submitPe(luot, file, Math.max(0, Math.floor((Date.now() + lech.current - new Date(d.attempt.startedAt).getTime()) / 1000)), setTienDo); toast.success(t('Đã nộp bài', 'Submitted')); await nap(); }
    catch (e) { toast.error(loiCua(e, t('Nộp bài chưa được. Thử lại nhé.', 'Could not submit. Please try again.'), L)); } finally { setDangNop(false); }
  };
  const taiGiven = () => {
    if (!d?.paper.given) return;
    const u = URL.createObjectURL(dungGivenZip(d.paper.given, d.paper.attachmentName || 'given.zip')); const a = document.createElement('a');
    a.href = u; a.download = d.paper.attachmentName || 'given.zip'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000);
  };
  const luuTuCham = async () => { setDangLuu(true); try { await examMockApi.selfCheck(luot, chon); toast.success(t('Đã lưu điểm tự chấm', 'Self-check saved')); await nap(); } catch (e) { toast.error(loiCua(e, t('Chưa lưu được điểm', 'Could not save the marks'), L)); } finally { setDangLuu(false); } };
  const chamMay = async () => {
    if (!d?.paper.exerciseId || !file || !kiem || kiem.goc == null) return;
    setDangCham(t('Đang đọc file .zip', 'Reading the .zip'));
    try {
      const files = await tepTuZip(file, kiem.goc); setDangCham(t('Đang tải bộ kiểm', 'Loading the checks'));
      const tr = await codeLabApi.getSubmitTests(d.paper.exerciseId); setDangCham(t('Đang chạy bài của bạn', 'Running your work'));
      const { chamBai } = await import('@/components/code-lab/cham');
      const kq = await chamBai({ exerciseId: d.paper.exerciseId, tj: tr.data.data.testsJson, files });
      await examMockApi.autoGrade(luot, [...kq.ketQua].sort((a, b) => a.i - b.i).map((k) => ({ dat: k.dat && !k.boQua, thay: k.thay, ms: k.ms })));
      toast.success(t(`Máy chấm: đạt ${kq.dat} trên ${kq.tong} phép kiểm`, `Grader: ${kq.dat} of ${kq.tong} checks passed`)); await nap();
    } catch (e) { toast.error(loiCua(e, (e as Error)?.message || t('Máy chấm chưa chạy được', 'The grader could not run'))); } finally { setDangCham(null); }
  };
  const goiAi = async () => { setDangAi(true); try { await examMockApi.aiReview(luot); await nap(); } catch (e) { toast.error(loiCua(e, t('AI chưa nhận xét được. Thử lại nhé.', 'AI review failed. Please try again.'), L)); } finally { setDangAi(false); } };

  const tam = useMemo(() => {
    if (!d) return 0; let raw = 0; let max = 0;
    for (const c of d.paper.cau) { const rb = c.rubric?.length ? c.rubric : [{ id: 'all', criterion: '', maxScore: c.points }]; const tg = rb.reduce((a, r) => a + r.maxScore, 0) || 1; raw += (rb.reduce((a, r) => a + (chon[String(c.id)]?.[r.id] ?? 0) * r.maxScore, 0) / tg) * c.points; max += c.points; }
    return Math.round((raw / (max || 1)) * d.paper.thangDiem * 100) / 100;
  }, [d, chon]);

  if (!d) return <div className={`${g.goc} ${s.pt}`}><div className={s.tai}><p className={g.mo} role="status">{t('Đang mở phòng thi', 'Opening the room')}</p></div></div>;
  const p = d.paper; const cau = p.cau[Math.min(cauI, p.cau.length - 1)];
  const nutGiven = p.attachmentUrl ? <a href={p.attachmentUrl} download className={g.phu}>{t('Tải file Given', 'Download Given files')}</a> : p.given ? <button type="button" className={g.phu} onClick={taiGiven}>{t('Tải file Given', 'Download Given files')}</button> : null;
  const cacThe: Array<[The, string]> = [['de', t('Đề', 'Paper')], ['chuan-bi', t('Chuẩn bị', 'Setup')], ['nop', t('Nộp bài', 'Hand in')]];

  return (
    <div className={`${g.goc} ${s.pt}`} data-ml={L} style={{ ['--co' as string]: co }}>
      <header className={s.dau}>
        <NutThoat L={L} onClick={() => (dangThi ? setHoi('thoat') : router.push(duongThoat))} />
        <TenDe dai={tieuDe} gon={tenGon} tienDo={dangThi ? t(`Đạt từ ${diem1(p.diemDat, L)} trên ${p.thangDiem}`, `Pass mark ${diem1(p.diemDat, L)} of ${p.thangDiem}`) : t('Đã nộp', 'Submitted')} tienDoGon={!dangThi ? t('đã nộp', 'handed in') : tenGon?.ky ? '' : t(`Đạt từ ${diem1(p.diemDat, L)}`, `Pass ${diem1(p.diemDat, L)}`)} />
        {hetHan && <div className={s.gio} role="timer" data-gap={con < 300_000}>{bangGio(con)}</div>}
        <CongCuPhong L={L} co={co} datCo={datCo} />
        {dangThi && (the !== 'nop' || tep) && <button type="button" className={g.chinh} disabled={dangNop} onClick={() => (tep ? void goiMa() : setThe('nop'))}>{t('Nộp bài', 'Submit')}</button>}
      </header>
      <div className={s.vach} />
      <div className={s.than} data-doi={dangThi && !!tep} style={dangThi && tep ? undefined : { gridTemplateColumns: 'minmax(0,1fr)' }}><main className={s.cau}><div className={s.cot}>
        {dangThi ? (<>
          {d.attempt.mode === 'MOCK_PRACTICE' && <ThanhNgu L={L} v={ngu} dat={datNgu} coVi={false} />}
          {coSoan && (
            <div className={s.xem} role="group" aria-label={t('Nơi làm bài', 'Where to work')} style={{ width: 'fit-content', marginBottom: 18 }}>
              <button type="button" aria-pressed={!tep} onClick={() => moSoan(false)}>{t('Làm trên máy, nộp .zip', 'On my computer')}</button>
              <button type="button" aria-pressed={!!tep} onClick={() => moSoan(true)}>{t('Gõ mã tại đây', 'Code here')}</button>
            </div>
          )}
          <div className={z.the} role="tablist" aria-label={t('Phần của đề', 'Paper sections')}>{cacThe.map(([k, n]) => <button key={k} type="button" role="tab" aria-selected={the === k} onClick={() => setThe(k)}>{n}</button>)}</div>
          {the === 'de' && (<>
            <div className={s.chinhCau}>
              {p.cau.length > 1 && p.cau.map((c, k) => <button key={c.id} type="button" className={g.phu} data-bat={k === cauI} aria-pressed={k === cauI} onClick={() => setCauI(k)}>{t(`Câu ${k + 1}, ${c.points} điểm`, `Task ${k + 1}, ${dem(c.points, 'mark')}`)}</button>)}
              {nutGiven}
            </div>
            <div className={s.chu} style={{ fontSize: 'calc(16.5px * var(--co, 1))' }}>{d.attempt.mode === 'MOCK_PRACTICE' ? <HaiNgu key={cau.id} html={gapMayCham(cau.prompt, L === 'vi')} muc={ngu.muc} /> : <ExamRichContent key={cau.id} html={gapMayCham(cau.prompt, L === 'vi')} L={L} />}</div>
            {cau.imageUrl && <div style={{ marginTop: 16 }}><TrangDeAnh key={cau.id} url={cau.imageUrl} so={cauI + 1} L={L} /></div>}
          </>)}
          {the === 'chuan-bi' && <section className={z.o}><h2>{t('Chuẩn bị môi trường', 'Set up your machine')}</h2>{nutGiven}<ol>{d.huongDanMoiTruong.map((b, k) => <li key={k} dangerouslySetInnerHTML={{ __html: sanitizeHtml(pickLang(b, L)) }} />)}</ol></section>}
          {the === 'nop' && (
            <section className={z.o}><h2>{t('Nộp một file .zip', 'Hand in one .zip')}</h2>
              <ul className={z.cham}>
                <li>{d.loaiPe === 'chung' ? t('Xoá thư mục build (target, bin, obj, build, dist) trước khi nén.', 'Delete build output (target, bin, obj, build, dist) before zipping.') : t('Xoá node_modules, build và dist trước khi nén.', 'Delete node_modules, build and dist before zipping.')}</li>
                <li>{d.loaiPe === 'chung' ? t('Nén cả thư mục dự án. Tối đa 20 MB.', 'Zip the whole project folder. 20 MB at most.') : t('Nén thư mục có package.json và src. Tối đa 20 MB.', 'Zip the folder with package.json and src. 20 MB at most.')}</li>
                <li>{t('Quá 90 giây sau khi hết giờ thì bài không được nhận.', 'Work sent more than 90 seconds after time is refused.')}</li>
              </ul>
              <label className={z.tha} data-keo={keo} onDragOver={(e) => { e.preventDefault(); setKeo(true); }} onDragLeave={() => setKeo(false)} onDrop={(e) => { e.preventDefault(); setKeo(false); void chonFile(e.dataTransfer.files?.[0] ?? null); }}>
                <input type="file" accept=".zip,application/zip" className="sr-only" onChange={(e) => void chonFile(e.target.files?.[0] ?? null)} />
                <b>{file ? file.name : t('Chọn hoặc kéo file .zip vào đây', 'Choose a .zip or drop it here')}</b>
                {file && <span className={g.mo}>{(file.size / 1024).toFixed(0)} KB{kiem ? t(`, ${kiem.soTep} tệp`, `, ${dem(kiem.soTep, 'file')}`) : ''}</span>}
              </label>
              <div aria-live="polite">{kiem?.loi.map((l, k) => <p key={k} className={z.loi}>{pickLang(l, L)}</p>)}{kiem?.canhBao.map((l, k) => <p key={k} className={g.mo}>{pickLang(l, L)}</p>)}{kiem && !kiem.loi.length && <p className={z.ok}>{t('File hợp lệ, nộp được rồi.', 'The file looks good, ready to hand in.')}</p>}</div>
              <div style={{ marginTop: 14 }}><button type="button" className={g.chinh} disabled={!file || !kiem || kiem.loi.length > 0 || dangNop} onClick={() => setHoi('nop')}>{dangNop ? t(`Đang tải lên ${tienDo}%`, `Uploading ${tienDo}%`) : t('Nộp bài', 'Submit')}</button></div>
            </section>
          )}
        </>) : <SauNop d={d} L={L} chon={chon} setChon={setChon} tam={tam} luuTuCham={() => void luuTuCham()} dangLuu={dangLuu} chamMay={() => void chamMay()} dangCham={dangCham} file={file} kiem={kiem} chonFile={(f) => void chonFile(f)} goiAi={() => void goiAi()} dangAi={dangAi} luot={luot} duongThoat={duongThoat} />}
      </div></main>
        {dangThi && tep && (
          <section className={s.soan} aria-label={t('Bài làm', 'Your code')}>
            <SoanMa L={L} tep={tep} doi={setTep} ngon={d.ngon ?? 'javascript'} nhan={t('Mã nguồn bài làm', 'Your source code')} cao={Math.max(360, window.innerHeight - 300)} />
            <p className={s.nhan}>{d.paper.coMayCham ? t('Mã tự giữ trên máy này. Nộp xong, máy chấm chạy được ngay trong trình duyệt.', 'Your code is kept on this device. After you submit, the grader runs in your browser.') : t('Mã tự giữ trên máy này. Khi nộp, mọi tệp được gói thành một file .zip.', 'Your code is kept on this device. Submitting packs every file into one .zip.')}</p>
          </section>
        )}
      </div>
      {hoi && (
        <Hop nhan={hoi === 'nop' ? t('Nộp bài', 'Submit') : t('Thoát phòng thi', 'Leave the room')} dong={() => setHoi(null)} nhanDong={t('Đóng', 'Close')}>
          <h2>{hoi === 'nop' ? t('Nộp bài?', 'Submit your work?') : t('Thoát phòng thi?', 'Leave the room?')}</h2>
          <p>{hoi === 'nop' ? t(`Nộp ${file?.name ?? ''}. Nộp rồi không đổi file được nữa.`, `Hand in ${file?.name ?? ''}. You cannot change the file afterwards.`) : hetHan ? t('Bạn mở lại đề này lúc nào cũng được, nhưng đồng hồ vẫn chạy.', 'You can reopen this paper, but the clock keeps running.') : t('Bạn mở lại đề này lúc nào cũng được.', 'You can reopen this paper at any time.')}</p>
          <div className={g.nut}><button type="button" className={g.phu} data-dau onClick={() => setHoi(null)}>{hoi === 'nop' ? t('Xem lại', 'Go back') : t('Ở lại', 'Stay')}</button><button type="button" className={g.chinh} onClick={() => (hoi === 'nop' ? void nop() : router.push(duongThoat))}>{hoi === 'nop' ? t('Nộp bài', 'Submit') : t('Thoát', 'Leave')}</button></div>
        </Hop>
      )}
    </div>
  );
}

function SauNop({ d, L, chon, setChon, tam, luuTuCham, dangLuu, chamMay, dangCham, file, kiem, chonFile, goiAi, dangAi, luot, duongThoat }: {
  d: MockPeAttempt; L: L; chon: Chon; setChon: (f: (c: Chon) => Chon) => void; tam: number; luuTuCham: () => void; dangLuu: boolean; chamMay: () => void; dangCham: string | null;
  file: File | null; kiem: (KiemZip & { kichThuoc: number }) | null; chonFile: (f: File | null) => void; goiAi: () => void; dangAi: boolean; luot: number; duongThoat: string;
}) {
  const t = chu(L); const p = d.paper;
  if (d.attempt.status === 'EXPIRED' && !d.nop) return <div className={z.o}><h2>{t('Hết giờ, chưa có bài nộp', 'Time ran out with nothing handed in')}</h2><p>{t('Lượt này tính 0 điểm như phòng thi thật.', 'This attempt scores 0, as in a real exam.')}</p><p style={{ marginTop: 14 }}><Link className={g.chinh} href={duongThoat}>{t('Chọn đề khác', 'Pick another paper')}</Link></p></div>;
  return (<>
    <section className={z.o} style={{ marginTop: 0 }}><div className={z.diem}>
      <div><h2>{d.attempt.score == null ? t('Đã nộp, chưa chấm', 'Submitted, not marked yet') : d.attempt.passed ? t('Đạt', 'Passed') : t('Chưa đạt', 'Not passed')}</h2>
        {d.nop && <p className={g.mo} style={{ overflowWrap: 'anywhere' }}>{d.nop.tenTep}, {(d.nop.kichThuoc / 1024).toFixed(0)} KB, {t(`${d.nop.soTep} tệp mã`, dem(d.nop.soTep, 'source file'))}</p>}
        <p style={{ marginTop: 10 }}><Link className={g.phu} href={`/exam/attempt/${luot}`}>{t('Xem đề và đáp án mẫu', 'Paper and model answer')}</Link></p></div>
      <div><div className={z.so} style={{ color: d.attempt.score == null ? undefined : d.attempt.passed ? 'var(--ok)' : 'var(--cam)' }}>{d.attempt.score == null ? '–' : diem1(d.attempt.score, L)}<small> / {p.thangDiem}</small></div>
        <p className={g.mo}>{d.attempt.score == null ? t('Tự chấm ở dưới để có điểm', 'Mark it below to get a score') : d.attempt.gradingMode === 'AUTO' ? t('Điểm máy chấm', 'Grader score') : t('Điểm tự chấm', 'Self-check score')}</p></div>
    </div></section>

    {p.coMayCham && (
      <section className={z.o}><h2>{t('Máy chấm', 'Automatic grader')}</h2><p className={g.mo}>{t('Mã chạy trong khung cách ly ngay trên máy bạn, máy chủ không chạy mã. Kết quả để ôn, không phải điểm chính thức.', 'Your code runs in an isolated frame on your own device, never on our server. Use it to revise; it is not an official score.')}</p>
        {d.chamTuDong ? (<><p style={{ marginTop: 10 }}><b>{diem1(d.chamTuDong.score, L)}/{d.chamTuDong.maxScore}</b>, {t(`đạt ${d.chamTuDong.dat} trên ${d.chamTuDong.tong} phép kiểm`, `${d.chamTuDong.dat} of ${d.chamTuDong.tong} checks passed`)}</p>
          {d.chamTuDong.nhom.map((n) => <div key={n.ma} className={z.dong}><div><span>{n.ten}</span><span>{n.diemDat}/{n.diem}</span></div><div className={z.thanh}><i style={{ width: `${n.diem ? (n.diemDat / n.diem) * 100 : 0}%` }} /></div></div>)}</>)
          : <div className={s.kiem}>{!file && <label className={g.phu} style={{ cursor: 'pointer' }}><input type="file" accept=".zip" className="sr-only" onChange={(e) => chonFile(e.target.files?.[0] ?? null)} />{t('Chọn lại file .zip đã nộp', 'Pick the .zip you handed in')}</label>}<button type="button" className={g.chinh} disabled={!file || !kiem || kiem.goc == null || !!dangCham} onClick={chamMay}>{dangCham ?? t('Chạy máy chấm', 'Run the grader')}</button></div>}
      </section>
    )}

    <section className={z.o}><h2>{t('Tự chấm theo tiêu chí', 'Mark it with the rubric')}</h2><p className={g.mo}>{t('Chạy bài của bạn, thử đúng từng yêu cầu rồi đánh dấu.', 'Run your work, try each requirement, then mark it.')} <b style={{ color: 'var(--c)' }}>{t(`Tạm tính ${diem1(tam, L)}/${p.thangDiem}`, `Running total ${diem1(tam, L)}/${p.thangDiem}`)}</b></p>
      {p.cau.map((c, k) => (
        <div key={c.id} style={{ marginTop: 16 }}><h3>{t(`Câu ${k + 1}, ${c.points} điểm`, `Task ${k + 1}, ${dem(c.points, 'mark')}`)}</h3>
          {(c.rubric ?? []).map((r) => { const v = chon[String(c.id)]?.[r.id]; const nh = giaiMaThucThe(pickLang(r.criterion, L)); return (
            <div key={r.id} className={z.tc}><span>{nh} <span className={g.mo}>({t(`${r.maxScore} điểm`, dem(r.maxScore, 'mark'))})</span></span>
              <div className={z.ba} role="group" aria-label={nh}>{([[1, t('Đạt', 'Met')], [0.5, t('Một phần', 'Partly')], [0, t('Chưa', 'No')]] as const).map(([val, n]) => <button key={val} type="button" aria-pressed={v === val} onClick={() => setChon((x) => ({ ...x, [String(c.id)]: { ...(x[String(c.id)] ?? {}), [r.id]: val } }))}>{n}</button>)}</div></div>
          ); })}
        </div>
      ))}
      <div style={{ marginTop: 16 }}><button type="button" className={g.chinh} disabled={dangLuu} onClick={luuTuCham}>{dangLuu ? t('Đang lưu', 'Saving') : t('Lưu điểm tự chấm', 'Save my marks')}</button></div>
    </section>

    <section className={z.o}><h2>{t('AI nhận xét mã', 'AI code review')}</h2><p className={g.mo}>{t(`AI đọc mã (không chạy), soi từng tiêu chí và chỉ chỗ dễ mất điểm. Điểm chỉ là ước lượng. Hôm nay còn ${d.aiConLuot} lượt.`, `AI reads your code (it never runs it), checks each criterion and points out where marks are lost. Its score is an estimate. ${dem(d.aiConLuot, 'review')} left today.`)}</p>
      {d.aiNhanXet ? <NhanXet ai={d.aiNhanXet} d={d} L={L} /> : <div style={{ marginTop: 14 }}><button type="button" className={g.chinh} disabled={dangAi || d.aiConLuot <= 0} onClick={goiAi}>{dangAi ? t('AI đang đọc mã, khoảng một phút', 'AI is reading, about a minute') : t('Nhờ AI nhận xét', 'Get an AI review')}</button></div>}
    </section>
  </>);
}

function NhanXet({ ai, d, L }: { ai: MockAiReview; d: MockPeAttempt; L: L }) {
  const t = chu(L);
  return (<div style={{ marginTop: 14, display: 'grid', gap: 12 }}>
    <p><b>{t(`Điểm ước ${diem1(ai.diemUoc, L)}/${d.paper.thangDiem}`, `Estimated ${diem1(ai.diemUoc, L)}/${d.paper.thangDiem}`)}</b>{ai.catMa ? t('. Mã dài nên AI chỉ đọc phần đầu.', '. The code was long, so AI read only the first part.') : ''}</p>
    {ai.tomTat && <p>{pickLang(ai.tomTat, L)}</p>}
    {ai.ruiRo.length > 0 && <div><b>{t('Chỗ dễ mất điểm', 'Where marks are lost')}</b><ul className={z.cham}>{ai.ruiRo.map((r, k) => <li key={k}>{pickLang(r, L)}</li>)}</ul></div>}
    {ai.theoCau.map((c, k) => { const q = d.paper.cau.find((x) => x.id === c.questionId); return (
      <div key={c.questionId}><h3>{t(`Câu ${k + 1}, ước ${c.diemUoc}/${c.toiDa}`, `Task ${k + 1}, estimated ${c.diemUoc}/${c.toiDa}`)}</h3>{c.tomTat && <p>{pickLang(c.tomTat, L)}</p>}
        {c.tieuChi.map((tc) => { const r = q?.rubric?.find((x) => x.id === tc.id); const m = MUC_AI[tc.muc] ?? MUC_AI.khong_ro; return <div key={tc.id} className={z.tc}><span>{giaiMaThucThe(pickLang(r?.criterion ?? tc.id, L))}{tc.nhanXet && <span className={g.mo} style={{ display: 'block' }}>{pickLang(tc.nhanXet, L)}</span>}</span><b className={tc.muc === 'dat' ? z.ok : tc.muc === 'khong_ro' ? g.mo : z.loi}>{m[L === 'vi' ? 0 : 1]}</b></div>; })}
      </div>
    ); })}
  </div>);
}

/** Đề luyện Code Lab có mục "id / class máy chấm dùng" mà tờ đề thật không có: gập vào <details>. */
const nhoGap = new Map<string, string>();
export function gapMayCham(html: string, isVi: boolean): string {
  if (typeof DOMParser === 'undefined' || !/auto-grader|máy chấm/i.test(html)) return html;
  const k = `${isVi ? 'v' : 'e'}${html}`; const co = nhoGap.get(k); if (co != null) return co;
  const doc = new DOMParser().parseFromString(`<div id="goc">${html}</div>`, 'text/html');
  doc.querySelectorAll('h2').forEach((h) => {
    if (!/auto-grader|máy chấm/i.test(h.textContent || '')) return;
    const det = doc.createElement('details'); const sum = doc.createElement('summary');
    sum.textContent = isVi ? 'Ghi chú cho máy chấm (không thuộc tờ đề)' : 'Notes for the grader (not part of the paper)'; det.appendChild(sum);
    let n = h.nextSibling; while (n && !(n.nodeType === 1 && (n as Element).tagName === 'H2')) { const sau = n.nextSibling; det.appendChild(n); n = sau; }
    h.replaceWith(det);
  });
  const kq = doc.getElementById('goc')?.innerHTML ?? html;
  if (nhoGap.size > 50) nhoGap.clear(); nhoGap.set(k, kq);
  return kq;
}
