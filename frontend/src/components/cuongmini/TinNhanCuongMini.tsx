'use client';

/** Danh sách hỏi đáp của khung CuongMini nổi, cùng kiểu với gia sư bài học: câu hỏi bên phải, câu trả lời kèm robot, thẻ khoá/bài bấm được. */
import { memo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import ChatMarkdown from '@/components/chat/ChatMarkdown';
import DangSoanCau from '@/components/academy/giaSu/DangSoanCau';
import { useNgonNguGiaSu } from '@/components/academy/giaSu/chuGiaSu';
import { gonLienKet } from '@/lib/cuongmini/lienKetTraLoi';
import type { ChatMessage } from '@/types';
import { CuongMiniRobot } from './CuongMiniRobot';
import { TheTraLoi } from './NoiRieng';

const Mot = memo(function Mot({ m, chay }: { m: ChatMessage; chay: boolean }) {
  const en = useNgonNguGiaSu() === 'en'; const [ok, datOk] = useState(false);
  if (m.role === 'user') return <div className="gsb-luot" data-vai="user" data-tin-hoi=""><div className="gsb-bong-hoi">{m.content}</div></div>;
  const chep = async () => { try { await navigator.clipboard.writeText(m.content); datOk(true); window.setTimeout(() => datOk(false), 1800); } catch { /* trình duyệt chặn: người dùng vẫn bôi đen chép được */ } };
  return (
    <div className="gsb-luot" data-vai="assistant">
      <span style={{ marginTop: 2 }}><CuongMiniRobot size={30} choi={false} chopMat={false} tinh={!chay} mood={chay ? (m.content ? 'noi' : 'nghi') : 'thuong'} /></span>
      <div className="gsb-tra-loi">
        <div className="gsb-the" aria-busy={chay || undefined}>
          {chay && !m.content ? <span className="gsb-cho"><DangSoanCau mauNhan="var(--gsb-nhan)" /></span> : <div className="gsb-md"><ChatMarkdown content={gonLienKet(m.content, en)} renderMath={!chay} />{chay && <span className="gsb-con-tro" />}</div>}
        </div>
        {!chay && m.content && <><TheTraLoi chu={m.content} /><div className="gsb-hanh-dong"><button type="button" onClick={() => void chep()}>{ok ? <Check size={12} /> : <Copy size={12} />} {ok ? (en ? 'Copied' : 'Đã chép') : en ? 'Copy' : 'Chép'}</button></div></>}
      </div>
    </div>
  );
});

export default function TinNhanCuongMini({ ds, dangChay }: { ds: ChatMessage[]; dangChay: boolean }) {
  const cuoi = ds[ds.length - 1]; const choTraLoi = dangChay && cuoi?.role === 'user';
  return <>{ds.map((m, i) => <Mot key={m.id} m={m} chay={dangChay && i === ds.length - 1 && m.role === 'assistant'} />)}{choTraLoi && <Mot m={{ ...cuoi, id: -1, role: 'assistant', content: '' }} chay />}</>;
}
