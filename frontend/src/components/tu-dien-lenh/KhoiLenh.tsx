'use client';

/**
 * Khối terminal của Từ điển lệnh: dòng lệnh tô màu + nút Chép (+ nút "Hỏi" tuỳ chọn) + output mẫu mờ hơn bên dưới.
 * `ChuCoMa`: chữ thường có `mã` trong dấu backtick ⇒ <code>.
 */
import { Fragment, useState, type ReactNode } from 'react';
import { Check, Copy, MessageCircleQuestion } from 'lucide-react';
import { toMauDong, type LoaiManh } from '@/lib/tuDienLenh';
import s from './tuDienLenh.module.css';

const LOP: Partial<Record<LoaiManh, string>> = {
  lenh: s.mLenh, co: s.mCo, chuoi: s.mChuoi, bien: s.mBien, toan: s.mToan, ghi: s.mGhi, so: s.mSo,
};

export async function chepChu(t: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(t); return true; }
  } catch { /* rơi xuống cách cũ */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = t; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch { return false; }
}

export function NutChep({ chu, nhan = 'Chép', className }: { chu: string; nhan?: string; className?: string }) {
  const [xong, datXong] = useState<'' | 'ok' | 'loi'>('');
  return (
    <button
      type="button"
      className={className ?? s.termNut}
      data-xong={xong === 'ok' ? '' : undefined}
      aria-label={`${nhan}: ${chu}`}
      onClick={async () => {
        const ok = await chepChu(chu);
        datXong(ok ? 'ok' : 'loi');
        window.setTimeout(() => datXong(''), 1600);
      }}
    >
      {xong === 'ok' ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
      <span aria-live="polite">{xong === 'ok' ? 'Đã chép' : xong === 'loi' ? 'Không chép được' : nhan}</span>
    </button>
  );
}

export function DongMau({ dong }: { dong: string }) {
  return (
    <>
      {toMauDong(dong).map((m, i) => (LOP[m.loai]
        ? <span key={i} className={LOP[m.loai]}>{m.t}</span>
        : <Fragment key={i}>{m.t}</Fragment>))}
    </>
  );
}

export default function KhoiLenh({ lenh, ketQua, nhan, onHoi, nhacLenh = '$' }: {
  lenh: string; ketQua?: string; nhan?: string; onHoi?: () => void; nhacLenh?: string;
}) {
  const dong = lenh.split('\n');
  // Xuống dòng cho output dài (21/12/2026): ở 1024px output grep/ls -l phải cuộn ngang. Chỉ đổi CÁCH HIỆN — nút Chép vẫn chép nguyên văn.
  const [xuongDong, datXuongDong] = useState(false);
  const raDai = !!ketQua && ketQua.split('\n').some((d) => d.length > 70);
  return (
    <div className={s.term}>
      <div className={s.termDau}>
        <span className={s.cham} aria-hidden><i /><i /><i /></span>
        <span className={`${s.termNhan} ${s.mono}`}>{nhan ?? ''}</span>
        {onHoi ? (
          <button type="button" className={s.termNut} onClick={onHoi} title="Hỏi CuongMini về dòng lệnh này">
            <MessageCircleQuestion size={14} aria-hidden /> <span>Hỏi</span>
          </button>
        ) : null}
        {raDai ? (
          <button type="button" className={s.termNut} onClick={() => datXuongDong((v) => !v)} aria-pressed={xuongDong}
            title={xuongDong ? 'Hiện output trên một dòng (cuộn ngang)' : 'Xuống dòng cho output dài (nội dung chép không đổi)'}>
            <span>{xuongDong ? 'Không xuống dòng' : 'Xuống dòng'}</span>
          </button>
        ) : null}
        <NutChep chu={lenh} />
      </div>
      <pre className={`${s.termThan} ${s.mono}`}>
        {dong.map((d, i) => (
          <Fragment key={i}>
            <span className={s.p} aria-hidden>{nhacLenh}</span><DongMau dong={d} />{i < dong.length - 1 ? '\n' : ''}
          </Fragment>
        ))}
      </pre>
      {ketQua ? (
        <pre className={`${s.termRa} ${s.mono}`} aria-label="Kết quả mẫu" tabIndex={0}
          style={xuongDong ? { whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' } : undefined}>{ketQua}</pre>
      ) : null}
    </div>
  );
}

/** Chữ có `mã` trong backtick ⇒ <code>. */
export function ChuCoMa({ chu }: { chu: string }): ReactNode {
  const phan = String(chu ?? '').split(/(`[^`]+`)/g);
  return (
    <>
      {phan.map((p, i) => (p.length > 2 && p.startsWith('`') && p.endsWith('`')
        ? <code key={i} className={s.code}>{p.slice(1, -1)}</code>
        : <Fragment key={i}>{p}</Fragment>))}
    </>
  );
}
