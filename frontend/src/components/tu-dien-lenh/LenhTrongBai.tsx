'use client';

/**
 * ⌨️ "Lệnh trong bài này" (28/12/2026) — ô tra lệnh ngay cuối mỗi bài học: danh sách lệnh bài gõ tới, bấm là mở nghĩa,
 * ví dụ (có nút Chép), tuỳ chọn, lỗi hay gặp mà không rời bài; ô tìm tra được cả Từ điển lệnh.
 *
 * Không làm nặng trang học: chỉ gọi API khi cuộn gần tới; cả chỉ mục chỉ tải khi người học bấm vào ô tìm; khoá không dạy
 * lệnh thì không vẽ gì. API hỏng ⇒ ẩn ô, bài học không bị ảnh hưởng.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { useNoi } from '@/lib/noi';
import {
  apiTuDien, nhacCuaMuc, TEN_HDH, timLenh, type ChiTietLenh, type LenhCuaBai, type MucChiMuc,
} from '@/lib/tuDienLenh';
import KhoiLenh, { ChuCoMa } from './KhoiLenh';
import s from './tuDienLenh.module.css';

const SO_DAU = 8;

function ChiTiet({ slug }: { slug: string }) {
  const noi = useNoi();
  const [d, datD] = useState<ChiTietLenh | null>(null);
  const [loi, datLoi] = useState(false);
  const [lan, datLan] = useState(0);
  useEffect(() => {
    let huy = false;
    datLoi(false);
    apiTuDien.lenh(slug).then((x) => { if (!huy) datD(x); }).catch(() => { if (!huy) datLoi(true); });
    return () => { huy = true; };
  }, [slug, lan]);
  if (loi) {
    return (
      <p role="alert">
        {noi('Chưa tải được lệnh này.', 'Could not load this command.')}{' '}
        <button type="button" className={s.nhungNut} onClick={() => datLan((n) => n + 1)}>{noi('Tải lại', 'Try again')}</button>
      </p>
    );
  }
  if (!d) return <p aria-live="polite">{noi('Đang mở…', 'Opening…')}</p>;
  const l = d.lenh;
  return (
    <>
      <p><ChuCoMa chu={l.moTa} /></p>
      {l.canhBao.map((c, i) => <p key={i} className={s.nhungCanh}><ChuCoMa chu={c.noiDung} /></p>)}
      {l.viDu.length > 0 && <h4>{noi('Ví dụ', 'Examples')}</h4>}
      {l.viDu.slice(0, 4).map((v, i) => (
        <div key={i}>
          <KhoiLenh lenh={v.lenh} ketQua={v.ketQua} nhan={v.tieuDe} nhacLenh={nhacCuaMuc(l)} />
          <p><ChuCoMa chu={v.giai} /></p>
        </div>
      ))}
      {l.tuyChon.length > 0 && (
        <>
          <h4>{noi('Tuỳ chọn hay dùng', 'Common options')}</h4>
          <dl>
            {l.tuyChon.slice(0, 8).map((t) => (
              <div key={t.co} style={{ display: 'contents' }}>
                <dt><code className={s.code}>{t.co}</code></dt><dd><ChuCoMa chu={t.giai} /></dd>
              </div>
            ))}
          </dl>
        </>
      )}
      {l.loiHayGap.length > 0 && (
        <>
          <h4>{noi('Lỗi hay gặp', 'Common errors')}</h4>
          <dl>
            {l.loiHayGap.slice(0, 3).map((x) => (
              <div key={x.loi} style={{ display: 'contents' }}>
                <dt><ChuCoMa chu={x.loi} /></dt><dd><ChuCoMa chu={x.sua} /></dd>
              </div>
            ))}
          </dl>
        </>
      )}
      <Link className={s.nhungNut} href={`/tu-dien-lenh/${l.slug}`} target="_blank" rel="noopener">
        {noi('Mở trang đầy đủ của lệnh này (tab mới)', 'Open the full page for this command (new tab)')}
      </Link>
    </>
  );
}

export default function LenhTrongBai({ khoa, bai }: { khoa: string; bai: string }) {
  const noi = useNoi();
  const ref = useRef<HTMLDivElement>(null);
  const [du, datDu] = useState<LenhCuaBai | null>(null);
  const [tatCa, datTatCa] = useState<MucChiMuc[] | null>(null);
  const [loiTim, datLoiTim] = useState(false);
  const dangTai = useRef(false);
  const [q, datQ] = useState('');
  const [mo, datMo] = useState<string | null>(null);
  const [het, datHet] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    let huy = false;
    const io = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      io.disconnect();
      apiTuDien.bai(khoa, bai).then((x) => { if (!huy) datDu(x); }).catch(() => { /* API hỏng ⇒ không vẽ ô này */ });
    }, { rootMargin: '400px' });
    io.observe(ref.current);
    return () => { huy = true; io.disconnect(); };
  }, [khoa, bai]);

  const taiChiMuc = () => {
    if (tatCa || dangTai.current) return;
    dangTai.current = true;
    datLoiTim(false);
    apiTuDien.chiMuc().then((c) => datTatCa(c.lenh)).catch(() => datLoiTim(true)).finally(() => { dangTai.current = false; });
  };

  const dangTim = q.trim().length > 0;
  const ds = useMemo(() => {
    if (!dangTim) return du?.lenh ?? [];
    return timLenh(tatCa ?? du?.lenh ?? [], q).slice(0, 12);
  }, [dangTim, du, tatCa, q]);

  if (!du?.khoaCoLenh) return <div ref={ref} aria-hidden />;
  const hien = dangTim || het ? ds : ds.slice(0, SO_DAU);

  return (
    <section ref={ref} className={s.nhung} aria-labelledby="lenh-trong-bai">
      <div className={s.nhungDau}>
        <h3 id="lenh-trong-bai">{noi('Lệnh trong bài này', 'Commands in this lesson')}</h3>
        <p>
          {du.lenh.length > 0
            ? noi('Quên lệnh nào thì bấm vào lệnh đó.', 'Forgot one? Select it to see how it works.')
            : noi('Bài này chưa gõ lệnh nào có trong từ điển. Bạn vẫn tra được ở ô dưới.', 'No dictionary commands in this lesson. You can still search below.')}
        </p>
      </div>
      <input
        type="search" className={s.nhungTim} value={q} maxLength={120}
        aria-label={noi('Tìm trong cả từ điển lệnh', 'Search the whole command dictionary')}
        placeholder={noi('Tìm lệnh khác, ví dụ: xem cổng đang mở', 'Find another command (search in Vietnamese or by name)')}
        onFocus={taiChiMuc} onChange={(e) => { datQ(e.target.value); datMo(null); taiChiMuc(); }}
      />
      {dangTim && loiTim && <p role="alert">{noi('Chưa tải được cả từ điển, mới tìm trong bài này. Gõ tiếp để thử lại.', 'The full dictionary did not load; showing this lesson only. Keep typing to retry.')}</p>}
      {dangTim && ds.length === 0 && (tatCa || loiTim) && <p>{noi('Không thấy lệnh nào khớp. Thử tả việc bạn muốn làm bằng vài từ ngắn.', 'Nothing matches. Try a few short words.')}</p>}
      <ul className={s.nhungDs}>
        {hien.map((m) => (
          <li key={m.slug}>
            <button type="button" className={s.nhungMuc} aria-expanded={mo === m.slug} onClick={() => datMo((c) => (c === m.slug ? null : m.slug))}>
              {/* Khi tìm có thể ra hai lệnh trùng tên (netstat của Linux và của Windows) ⇒ ghi rõ hệ. */}
              <strong className={s.mono}>{m.ten}{dangTim && m.hdh.length === 1 ? ` (${TEN_HDH[m.hdh[0]]})` : ''}</strong>
              <span><ChuCoMa chu={m.tomTat} /></span>
              <ChevronDown size={18} aria-hidden />
            </button>
            {mo === m.slug && <div className={s.nhungMo}><ChiTiet slug={m.slug} /></div>}
          </li>
        ))}
      </ul>
      {!dangTim && ds.length > SO_DAU && (
        <button type="button" className={s.nhungNut} aria-expanded={het} onClick={() => datHet((v) => !v)}>
          {het ? noi('Thu gọn', 'Show fewer') : noi(`Xem cả ${ds.length} lệnh`, `Show all ${ds.length} commands`)}
        </button>
      )}
    </section>
  );
}
