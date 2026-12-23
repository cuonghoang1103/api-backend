'use client';

/** Những gì mình đã hỏi CuongMini về một câu: thu gọn, mở ra đọc lại, xoá từng lượt. Chỉ mình thấy. */
import { useState } from 'react';
import toast from 'react-hot-toast';
import { lietKeMarkdown } from '@/lib/phongThi/lietKe';
import ChatMarkdown from '@/components/chat/ChatMarkdown';
import { nhanCheDo } from '@/app/exam/[examId]/CuongMiniPanel';
import { phongThiApi, type LuotHoi } from '@/lib/phongThi/api';
import { chu, ngayGio, type L } from './dungChung';
import g from './goc.module.css';
import s from './on.module.css';

export default function DaHoiCau({ L, ds, doi, moSan = false }: { L: L; ds: LuotHoi[]; doi: (ds: LuotHoi[]) => void; moSan?: boolean }) {
  const t = chu(L); const [mo, setMo] = useState(moSan);
  const xoa = async (id: number) => {
    if (!window.confirm(t('Xoá lượt hỏi này?', 'Delete this one?'))) return;
    try { await phongThiApi.xoaHoi(id); doi(ds.filter((x) => x.id !== id)); } catch { toast.error(t('Chưa xoá được', 'Could not delete it')); }
  };
  return (
    <div className={s.daHoi}>
      {!moSan && <button type="button" className={g.phu} aria-expanded={mo} onClick={() => setMo((x) => !x)}>{mo ? t('Thu gọn phần đã hỏi', 'Hide what you asked') : t(`Bạn đã hỏi CuongMini ${ds.length} lần`, `You asked CuongMini ${ds.length === 1 ? 'once' : `${ds.length} times`}`)}</button>}
      {mo && ds.map((x) => (
        <article key={x.id}>
          <header><b>{x.hoi ?? nhanCheDo(x.mode, L === 'vi') ?? t('Câu hỏi', 'Question')}</b><time dateTime={x.luc}>{ngayGio(x.luc, L)}</time><button type="button" className={g.gach} onClick={() => void xoa(x.id)}>{t('Xoá', 'Delete')}</button></header>
          <div className="chat-studio" style={{ background: 'transparent' }}><ChatMarkdown content={lietKeMarkdown(x.tra)} /></div>
        </article>
      ))}
    </div>
  );
}
