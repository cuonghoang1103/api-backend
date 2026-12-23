'use client';

/** Đề ảnh: đáp án lấy từ chữ in trên trang gốc hoặc câu cùng môn, chưa có người soát. Nhãn nói rõ điều đó, kèm nút báo sai từng câu. */
import { useState } from 'react';
import { gopYApi } from '@/lib/api';
import { loiCua } from '@/lib/phongThi/api';
import { chu, dem, type L } from './dungChung';
import g from './goc.module.css';

export const CHU_THAM_KHAO = (L: L) => (L === 'vi' ? 'Đáp án tham khảo, chưa có người soát' : 'Reference answers, not yet reviewed');

/** Một đoạn nói hết: nguồn đáp án và chấm được bao nhiêu câu. Không có gì cần nói thì trả null. */
export function loiVeDapAn(L: L, d: { thamKhao?: boolean; soDapAn?: number; soCau: number }): string | null {
  const t = chu(L); const co = d.soDapAn ?? d.soCau; const y: string[] = [];
  if (!co) return t('Đề này chưa có đáp án. Bạn luyện chọn đáp án, chưa có điểm.', 'This paper has no answer key yet. You can practise, but there is no score.');
  if (co * 2 < d.soCau) return t(`Mới có đáp án cho ${co} trên ${d.soCau} câu nên đề này chưa cho điểm. Bạn vẫn luyện được từng câu.`, `Only ${co} of ${dem(d.soCau, 'question')} ${co === 1 ? 'has' : 'have'} an answer key, so there is no score yet. You can still practise.`);
  if (d.thamKhao) y.push(t('Đáp án tham khảo, chưa có người soát, nên điểm chỉ để tự luyện.', 'Reference answers, not yet reviewed, so treat the score as practice only.'));
  if (co < d.soCau) y.push(t(`Chấm được ${co} trên ${d.soCau} câu; các câu còn lại chưa có đáp án và không tính điểm.`, `${co} of ${dem(d.soCau, 'question')} can be marked; the rest have no answer key and do not count.`));
  return y.length ? y.join(' ') : null;
}

export function BaoSai({ cauId, so, tenDe, L }: { cauId: number; so: number; tenDe: string; L: L }) {
  const t = chu(L);
  const [tt, setTt] = useState<'dong' | 'mo' | 'gui' | 'xong'>('dong');
  const [v, setV] = useState(''); const [loi, setLoi] = useState('');
  if (tt === 'xong') return <p className={g.mo} role="status" style={{ marginTop: 12 }}>{t('Đã ghi nhận, cảm ơn bạn. Câu này sẽ được soát lại.', 'Noted, thank you. We will review this question.')}</p>;
  if (tt === 'dong') return <button type="button" className={g.lk} style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer', textDecoration: 'underline' }} onClick={() => setTt('mo')}>{t('Báo sai câu này', 'Report this question')}</button>;
  return (
    <form style={{ marginTop: 12 }} onSubmit={async (e) => {
      e.preventDefault(); setTt('gui'); setLoi('');
      try {
        await gopYApi.gui({ loai: 'CONTENT', tieuDe: `Phòng thi: báo sai câu ${so}, ${tenDe}`.slice(0, 180), noiDung: `Câu hỏi #${cauId}\n${v.trim() || '(không ghi lý do)'}`, trang: window.location.pathname });
        setTt('xong');
      } catch (x) { setLoi(loiCua(x, t('Chưa gửi được. Thử lại nhé.', 'Could not send. Please try again.'), L)); setTt('mo'); }
    }}>
      <label style={{ display: 'block', fontWeight: 600 }}>{t('Sai ở đâu? Đáp án đúng theo bạn là gì?', 'What is wrong? Which answer do you think is right?')}
        <textarea value={v} onChange={(e) => setV(e.target.value)} rows={2} maxLength={800} style={{ display: 'block', width: '100%', marginTop: 8, padding: '11px 12px', borderRadius: 10, border: 0, boxShadow: '0 0 0 1.5px var(--v) inset', background: 'transparent', color: 'inherit', font: 'inherit', fontWeight: 400, resize: 'vertical' }} /></label>
      {loi && <p role="alert" style={{ color: 'var(--cam)', marginTop: 6 }}>{loi}</p>}
      <div className={g.nut} style={{ marginTop: 10 }}><button type="button" className={g.phu} onClick={() => setTt('dong')}>{t('Bỏ qua', 'Cancel')}</button><button type="submit" className={g.chinh} disabled={tt === 'gui'}>{tt === 'gui' ? t('Đang gửi', 'Sending') : t('Gửi', 'Send')}</button></div>
    </form>
  );
}
