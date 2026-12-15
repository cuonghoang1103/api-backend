/**
 * CỬA SỔ NHẮC CHỮ (BrowserWindow riêng, `#/nhac-chu-cua-so`): chữ to, nền tối, dính sát camera.
 *
 *  - Cuộn: chạy theo tốc độ chữ/phút (↑↓ chỉnh, Space chạy/dừng, ←→ lùi/tới câu). Vạch đọc ở 1/3 trên — gần camera
 *    nhất, mắt nhìn gần ống kính.
 *  - Từng câu: một câu to, câu kế mờ; ←→ / bấm để sang.
 *  - Bám giọng: Whisper trên máy nghe mic, `bamGiong` dóng hàng vào kịch bản ⇒ vị trí trượt tới chỗ đang đọc (cả hai
 *    chế độ). Chưa bấm Space mà đã đọc câu đầu ⇒ tự chạy.
 *
 * Vị trí là SỐ THỰC theo từ; mỗi khung hình chỉ đổi `transform` (không vẽ lại React), đổi chữ đã đọc theo từng từ.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { cau } from '../cauNoi';
import { Icon } from '../Hinh';
import {
  bamGiong, cauCuaViTri, CAI_DAT_NHAC_CHU_MAC_DINH, docKichBan, tachTuChuan, tuChuanCua,
  type LenhNhacChu, type TrangThaiBam, type TrangThaiNhacChu,
} from '../../shared/nhacChu';
import { batMic, type PhienMic } from './thuMic';
import './nhacChu.css';

interface VetNghe { t: number; chu: string; viTri: number; cau: number; treMs: number; doi: string; lyDo: string }

const TEN_NGHE: Record<TrangThaiNhacChu['nghe']['trangThai'], string> = {
  tat: 'Bám giọng tắt', 'dang-nap': 'Đang nạp Whisper…', 'dang-nghe': 'Đang nghe', 'khong-co': 'Chạy tay', loi: 'Bám giọng lỗi',
};

export function CuaSoNhacChu() {
  const [s, datS] = useState<TrangThaiNhacChu | null>(null);
  const [dangChay, datDangChay] = useState(false);
  const [tuDaDoc, datTuDaDoc] = useState(0);
  const [mucAm, datMucAm] = useState(0);
  const viTri = useRef(0);
  const dich = useRef(0);
  const ttBam = useRef<TrangThaiBam>({ choLui: null });
  const chayRef = useRef(false);
  const cuon = useRef<HTMLDivElement | null>(null);
  const than = useRef<HTMLDivElement | null>(null);
  const tuEl = useRef<Array<HTMLSpanElement | null>>([]);
  const yHien = useRef(0);
  const mic = useRef<PhienMic | null>(null);
  const vet = useRef<VetNghe[]>([]);
  const baoLuc = useRef(0);
  const cauBao = useRef(-1);
  const amThuLuc = useRef<number | null>(null);

  const kbChu = s?.kichBan?.chu ?? '';
  const kb = useMemo(() => docKichBan(kbChu), [kbChu]);
  const tuKb = useMemo(() => tuChuanCua(kb), [kb]);
  const c = s?.caiDat ?? CAI_DAT_NHAC_CHU_MAC_DINH;
  // Mic chỉ mở khi Whisper đã nạp xong (đỡ giữ mic vô ích lúc nạp ~2 s; đèn mic của macOS chỉ sáng khi thật sự nghe).
  const ngheDuoc = !!s && c.bamGiong && s.nghe.trangThai === 'dang-nghe';
  const ngheRef = useRef(false);
  ngheRef.current = !!s && c.bamGiong && s.nghe.trangThai === 'dang-nghe';
  const cRef = useRef(c);
  cRef.current = c;
  const kbRef = useRef(kb);
  kbRef.current = kb;

  useEffect(() => {
    void cau().nhacChuTrangThai().then((x) => {
      datS(x);
      const k = x.kichBan ? docKichBan(x.kichBan.chu) : null;
      const v = k ? Math.min(x.viTriTu, k.tu.length) : 0;
      viTri.current = v;
      dich.current = v;
    });
    return cau().onNhacChuDoi(datS);
  }, []);

  // Kịch bản mới ⇒ về đầu.
  const kbTruoc = useRef<string | null>(null);
  useEffect(() => {
    if (kbTruoc.current !== null && kbTruoc.current !== kbChu) {
      viTri.current = 0; dich.current = 0; yHien.current = 0; ttBam.current = { choLui: null }; datTuDaDoc(0);
      chayRef.current = false; datDangChay(false);
    }
    kbTruoc.current = kbChu;
  }, [kbChu]);

  const datChay = useCallback((v: boolean) => { chayRef.current = v; datDangChay(v); }, []);

  const denTu = useCallback((p: number) => {
    const n = kbRef.current.tu.length;
    const v = Math.max(0, Math.min(n, p));
    viTri.current = v;
    dich.current = v;
    ttBam.current = { choLui: null };
  }, []);

  const xuLyLenh = useCallback((l: LenhNhacChu) => {
    const k = kbRef.current;
    const ci = cauCuaViTri(k, viTri.current);
    if (l.loai === 'chay') datChay(true);
    else if (l.loai === 'dung') datChay(false);
    else if (l.loai === 'chayDung') datChay(!chayRef.current);
    else if (l.loai === 'cau') denTu(k.cau[Math.min(k.cau.length - 1, l.cau)]?.tuDau ?? 0);
    else if (l.loai === 'toi') denTu(ci + 1 < k.cau.length ? k.cau[ci + 1].tuDau : k.tu.length);
    else if (l.loai === 'lui') {
      const dau = k.cau[ci]?.tuDau ?? 0;
      denTu(viTri.current - dau > 2 ? dau : (k.cau[Math.max(0, ci - 1)]?.tuDau ?? 0));
    }
  }, [datChay, denTu]);

  useEffect(() => cau().onNhacChuLenh(xuLyLenh), [xuLyLenh]);

  // Chữ Whisper vừa nghe ⇒ dóng hàng.
  useEffect(() => cau().onNhacChuNghe((k) => {
    if (!ngheRef.current) return;
    const H = tachTuChuan(k.chu);
    const goc = Math.round(dich.current);
    const r = bamGiong(tuKb, goc, H, ttBam.current);
    ttBam.current = r.trangThai;
    if (r.doi !== 'dung-yen') {
      // Chưa chạy mà người đọc đã bắt đầu từ đầu kịch bản ⇒ tự chạy.
      if (!chayRef.current && goc <= 3 && r.doi === 'toi') datChay(true);
      if (chayRef.current) {
        dich.current = r.viTri;
        if (r.doi === 'lui') viTri.current = r.viTri;
      }
    }
    const t0 = mic.current?.batDauLuc ?? amThuLuc.current;
    const t = t0 != null ? Math.round(performance.now() - t0) : 0;
    vet.current.push({ t, chu: k.chu, viTri: dich.current, cau: cauCuaViTri(kbRef.current, dich.current), treMs: k.treMs, doi: r.doi, lyDo: r.lyDo });
    if (vet.current.length > 2000) vet.current.splice(0, 500);
  }), [tuKb, datChay]);

  // Mic: chỉ khi bám giọng bật và bộ nghe đang nghe.
  useEffect(() => {
    // 'tat' = phiên thử không có quyền mic (TCC) — tiếng đưa vào bằng móc phatThu.
    if (!ngheDuoc || localStorage.getItem('ctlt-nhac-chu-mic') === 'tat') return undefined;
    let huy = false;
    let phien: PhienMic | null = null;
    void batMic((am) => { void cau().nhacChuAm(am); }).then((p) => {
      if (huy) { p.dung(); return; }
      phien = p;
      mic.current = p;
    }).catch((e: Error) => { console.warn('[nhac-chu] mic:', e.message); });
    const h = window.setInterval(() => datMucAm(mic.current?.mucAm() ?? 0), 150);
    return () => { huy = true; window.clearInterval(h); phien?.dung(); if (mic.current === phien) mic.current = null; datMucAm(0); };
  }, [ngheDuoc]);

  // Móc thử (CDP): đo độ trễ / tỉ lệ bám.
  useEffect(() => {
    (window as unknown as Record<string, unknown>).__ctltNhacChu = {
      vet: () => vet.current, viTri: () => viTri.current, dich: () => dich.current, cau: () => cauCuaViTri(kbRef.current, viTri.current),
      micLuc: () => mic.current?.batDauLuc ?? amThuLuc.current, bayGio: () => performance.now(), lenh: xuLyLenh, xoaVet: () => { vet.current = []; },
      // Máy không cấp được quyền mic cho tiến trình thử (TCC) ⇒ phát tệp tiếng (PCM16 16 kHz mono, base64) vào ĐÚNG đường
      // mic thật dùng: mẩu 4096 mẫu, theo thời gian thực, qua cau().nhacChuAm. Trả số giây.
      phatThu: (b64: string) => {
        const nhi = atob(b64);
        const n = Math.floor(nhi.length / 2);
        const f = new Float32Array(n);
        for (let i = 0; i < n; i += 1) { const v = nhi.charCodeAt(2 * i) | (nhi.charCodeAt(2 * i + 1) << 8); f[i] = (v >= 32768 ? v - 65536 : v) / 32768; }
        const t0 = performance.now();
        amThuLuc.current = t0;
        let i = 0;
        const h = window.setInterval(() => {
          const can = Math.min(n, Math.floor(((performance.now() - t0) / 1000) * 16000));
          while (i + 4096 <= can) { void cau().nhacChuAm(f.slice(i, i + 4096)); i += 4096; }
          if (i + 4096 > n) window.clearInterval(h);
        }, 32);
        return n / 16000;
      },
    };
  }, [xuLyLenh]);

  // Vòng khung hình.
  useEffect(() => {
    let raf = 0;
    let truoc = performance.now();
    const buoc = (bayGio: number) => {
      const dt = Math.min(0.1, (bayGio - truoc) / 1000);
      truoc = bayGio;
      const k = kbRef.current;
      const n = k.tu.length;
      const cd = cRef.current;
      if (chayRef.current && n) {
        if (ngheRef.current) {
          // Bám giọng: trượt tới chỗ đang đọc — nhanh dần đều (≥ 4 từ/giây) để KHÔNG tiệm cận mãi dưới ranh giới câu.
          if (dich.current > viTri.current) viTri.current = Math.min(dich.current, viTri.current + Math.max(4 * dt, (dich.current - viTri.current) * Math.min(1, dt * 6)));
        } else if (cd.cheDo === 'cuon') {
          viTri.current = Math.min(n, viTri.current + (cd.tocDo / 60) * dt);
          dich.current = viTri.current;
        }
        if (viTri.current >= n && !ngheRef.current) datChay(false);
      }
      const p = viTri.current;
      const daDoc = Math.floor(p + 0.0001);
      datTuDaDoc((x) => (x === daDoc ? x : daDoc));
      // Cuộn: vạch đọc ở 30% chiều cao vùng chữ.
      if (cd.cheDo === 'cuon' && cuon.current && than.current) {
        const i = Math.min(Math.max(0, Math.floor(p)), Math.max(0, n - 1));
        const a = tuEl.current[i];
        const b = tuEl.current[i + 1];
        let y = 0;
        if (a) {
          const f = Math.min(1, Math.max(0, p - Math.floor(p)));
          y = a.offsetTop + a.offsetHeight / 2 + (b ? (b.offsetTop - a.offsetTop) * f : 0);
          if (p >= n) y = a.offsetTop + a.offsetHeight;
        }
        const dichY = than.current.clientHeight * 0.3 - y;
        yHien.current += (dichY - yHien.current) * Math.min(1, dt * 7);
        cuon.current.style.transform = `translate3d(0, ${yHien.current.toFixed(1)}px, 0)`;
      }
      // Báo main: đổi câu ngay, còn lại ~3 lần/giây.
      const ci = cauCuaViTri(k, p);
      if (ci !== cauBao.current || bayGio - baoLuc.current > 330) {
        cauBao.current = ci;
        baoLuc.current = bayGio;
        void cau().nhacChuViTri({ viTriTu: Math.round(p * 100) / 100, cau: ci, dangChay: chayRef.current });
      }
      raf = requestAnimationFrame(buoc);
    };
    raf = requestAnimationFrame(buoc);
    return () => cancelAnimationFrame(raf);
  }, [datChay]);

  // Phím.
  useEffect(() => {
    const phim = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const cd = cRef.current;
      const k = e.key;
      if (k === ' ' || k === 'Spacebar') xuLyLenh({ loai: 'chayDung' });
      else if (k === 'ArrowUp') void cau().nhacChuCaiDat({ tocDo: cd.tocDo + 10 });
      else if (k === 'ArrowDown') void cau().nhacChuCaiDat({ tocDo: cd.tocDo - 10 });
      else if (k === 'ArrowRight' || k === 'PageDown') xuLyLenh({ loai: 'toi' });
      else if (k === 'ArrowLeft' || k === 'PageUp') xuLyLenh({ loai: 'lui' });
      else if (k === 'Home') xuLyLenh({ loai: 'cau', cau: 0 });
      else if (k === 'Escape') xuLyLenh({ loai: 'dung' });
      else if (k === 'm' || k === 'M') void cau().nhacChuCaiDat({ latGuong: !cd.latGuong });
      else if (k === 'c' || k === 'C') void cau().nhacChuCaiDat({ cheDo: cd.cheDo === 'cuon' ? 'cau' : 'cuon' });
      else if (k === 'g' || k === 'G') void cau().nhacChuCaiDat({ bamGiong: !cd.bamGiong });
      else if (k === '=' || k === '+') void cau().nhacChuCaiDat({ coChu: cd.coChu + 4 });
      else if (k === '-' || k === '_') void cau().nhacChuCaiDat({ coChu: cd.coChu - 4 });
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', phim);
    return () => window.removeEventListener('keydown', phim);
  }, [xuLyLenh]);

  useEffect(() => { document.title = 'Máy nhắc chữ'; }, []);

  // Từng câu: câu dài hơn khung ⇒ thu chữ (tới 50 %) cho vừa câu đang đọc + câu kế, không cắt mép.
  const tungCau = useRef<HTMLDivElement | null>(null);
  const ciHien = cauCuaViTri(kb, tuDaDoc);
  const [coVua, datCoVua] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = tungCau.current;
    if (!el || c.cheDo !== 'cau') return;
    let co = c.coChu;
    el.style.setProperty('--nc-co', `${co}px`);
    while (el.scrollHeight > el.clientHeight + 1 && co > c.coChu * 0.5) {
      co = Math.round(co * 0.92);
      el.style.setProperty('--nc-co', `${co}px`);
    }
    datCoVua(co === c.coChu ? null : co);
  }, [ciHien, c.coChu, c.cheDo, c.rong, c.cao, kb]);

  if (!s) return <div className="nc-cua" />;
  const ci = cauCuaViTri(kb, tuDaDoc);
  const nghe = s.nghe;
  const het = kb.tu.length > 0 && tuDaDoc >= kb.tu.length;

  return (
    <div className="nc-cua" data-tuong-phan={c.tuongPhan} data-chay={dangChay ? '1' : '0'} style={{ ['--nc-co' as string]: `${c.coChu}px` }}>
      <div className="nc-thanh">
        <span className="nc-den" data-trang-thai={nghe.trangThai} title={nghe.loi ?? TEN_NGHE[nghe.trangThai]} />
        <span className="nc-vi-tri">{kb.cau.length ? `Câu ${Math.min(ci + 1, kb.cau.length)}/${kb.cau.length}` : 'Chưa có kịch bản'}</span>
        <span className="nc-phu">
          {c.bamGiong ? TEN_NGHE[nghe.trangThai] : `${c.tocDo} chữ/phút`}
          {c.bamGiong && nghe.trangThai === 'dang-nghe' && nghe.treMs != null ? ` · ${(nghe.treMs / 1000).toFixed(1).replace('.', ',')} s` : ''}
        </span>
        {ngheDuoc && <span className="nc-muc-am" aria-hidden><i style={{ width: `${Math.min(100, mucAm * 900)}%` }} /></span>}
        <span className="gian" />
        <button className="nut nho" aria-pressed={dangChay} onClick={() => xuLyLenh({ loai: 'chayDung' })} title="Chạy / dừng (Space)">{dangChay ? Icon.dung(12) : Icon.phat(12)}</button>
        <button className="nut nho vuong" onClick={() => xuLyLenh({ loai: 'lui' })} title="Câu trước (←)">{Icon.quayLai(12)}</button>
        <button className="nut nho" onClick={() => void cau().nhacChuCaiDat({ cheDo: c.cheDo === 'cuon' ? 'cau' : 'cuon' })} title="Đổi chế độ (C)">{c.cheDo === 'cuon' ? 'Cuộn' : 'Từng câu'}</button>
        <button className="nut nho vuong" onClick={() => void cau().nhacChuCaiDat({ tocDo: c.tocDo - 10 })} title="Chậm hơn (↓)">{Icon.xuong(12)}</button>
        <button className="nut nho vuong" onClick={() => void cau().nhacChuCaiDat({ tocDo: c.tocDo + 10 })} title="Nhanh hơn (↑)">{Icon.len(12)}</button>
        <button className="nut nho" onClick={() => void cau().nhacChuCaiDat({ coChu: c.coChu - 4 })} title="Chữ nhỏ hơn (−)">A−</button>
        <button className="nut nho" onClick={() => void cau().nhacChuCaiDat({ coChu: c.coChu + 4 })} title="Chữ to hơn (+)">A+</button>
        <button className="nut nho" aria-pressed={c.latGuong} onClick={() => void cau().nhacChuCaiDat({ latGuong: !c.latGuong })} title="Lật gương cho kính teleprompter (M)">Gương</button>
        <button className="nut nho vuong" aria-pressed={c.bamGiong} onClick={() => void cau().nhacChuCaiDat({ bamGiong: !c.bamGiong })} title="Bám giọng — nghe mic, tự đẩy theo lời đọc (G)">{Icon.micro(12)}</button>
        <button className="nut nho vuong trong" onClick={() => void cau().nhacChuDong()} title="Đóng máy nhắc chữ">{Icon.dong(12)}</button>
      </div>
      <div className="nc-than" ref={than} data-guong={c.latGuong ? '1' : '0'}>
        {!kb.cau.length ? (
          <div className="nc-trong">Dán kịch bản ở bảng "Máy nhắc chữ" trong app, hoặc nhờ Trợ lý soạn rồi nạp (nap_kich_ban_nhac_chu).</div>
        ) : c.cheDo === 'cuon' ? (
          <>
            <div className="nc-vach" aria-hidden />
            <div className="nc-cuon" ref={cuon}>
              {kb.cau.map((cu, i) => (
                <p key={i} className="nc-doan" data-hien={i === ci ? '1' : '0'}>
                  {kb.tu.slice(cu.tuDau, cu.tuCuoi).map((t, j) => {
                    const idx = cu.tuDau + j;
                    return <span key={idx} ref={(el) => { tuEl.current[idx] = el; }} className={idx < tuDaDoc ? 'da-doc' : undefined}>{t.goc} </span>;
                  })}
                </p>
              ))}
              <p className="nc-doan nc-ket">— hết —</p>
            </div>
          </>
        ) : (
          <div className="nc-tung-cau" ref={tungCau} style={coVua ? { ['--nc-co' as string]: `${coVua}px` } : undefined}>
            <p className="nc-cau-nay">
              {het ? '— hết —' : kb.tu.slice(kb.cau[ci].tuDau, kb.cau[ci].tuCuoi).map((t, j) => {
                const idx = kb.cau[ci].tuDau + j;
                return <span key={idx} className={idx < tuDaDoc ? 'da-doc' : undefined}>{t.goc} </span>;
              })}
            </p>
            {!het && kb.cau[ci + 1] && <p className="nc-cau-ke">{kb.cau[ci + 1].chu}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
