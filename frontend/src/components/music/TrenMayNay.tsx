'use client';

/** Tệp nhạc trên máy này: của chính người dùng, và bản đã tải để nghe ngoại tuyến. Nằm trong trình duyệt, không gửi lên máy chủ. */
import { useEffect, useRef, useState } from 'react';
import { FilePlus2, Play, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { doDai, doanTen, dsTepMay, dungLuong, luuTepMay, mucThanhBai, xoaTepMay, type MucMay } from '@/lib/nhac/khoMay';
import { phatDanhSach } from '@/lib/nhac/baiMo';

const mb = (b: number) => (b >= 1024 ** 3 ? `${(b / 1024 ** 3).toFixed(1)} GB` : `${Math.max(1, Math.round(b / 1024 ** 2))} MB`).replace('.', ',');

export default function TrenMayNay() {
  const [ds, setDs] = useState<MucMay[] | null>(null);
  const [cho, setCho] = useState<{ dung: number; tong: number } | null>(null);
  const [dang, setDang] = useState(false);
  const o = useRef<HTMLInputElement>(null);
  const nap = () => { dsTepMay().then(setDs).catch(() => setDs([])); void dungLuong().then(setCho); };
  useEffect(nap, []);

  const them = async (tep: FileList | null) => {
    if (!tep?.length) return;
    setDang(true); let ok = 0;
    for (const f of [...tep]) {
      const giay = await doDai(f);
      if (giay < 0) { toast.error(`Trình duyệt không đọc được “${f.name}”.`); continue; }
      const { ten, caSi } = doanTen(f.name);
      try { await luuTepMay({ id: `may-${crypto.randomUUID()}`, ten, caSi, giay, co: f.size, luc: Date.now(), tep: f }); ok += 1; }
      catch { toast.error('Máy này hết chỗ lưu cho trang web.'); break; }
    }
    setDang(false); if (o.current) o.current.value = '';
    if (ok) toast.success(`Đã thêm ${ok} bài vào máy này.`);
    nap();
  };
  const bai = (ds ?? []).map(mucThanhBai);
  return (
    <div className="px-2 pb-2">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <input ref={o} type="file" accept="audio/*,.mp3,.m4a,.flac,.ogg,.opus,.wav" multiple className="sr-only" id="tep-nhac-may" onChange={(e) => void them(e.target.files)} />
        <label htmlFor="tep-nhac-may" className="nhac-nut-phu cursor-pointer" aria-busy={dang}><FilePlus2 className="h-4 w-4" aria-hidden /> {dang ? 'Đang thêm…' : 'Thêm tệp nhạc'}</label>
        {bai.length > 1 && <button type="button" className="nhac-nut-phu" onClick={() => phatDanhSach(bai)}><Play className="h-3.5 w-3.5" fill="currentColor" aria-hidden /> Phát tất cả</button>}
      </div>
      <p className="mb-2 text-xs leading-relaxed nhac-c2">
        Tệp nằm trong trình duyệt này, không gửi đi đâu. Xoá dữ liệu trang web là mất.{cho ? ` Đang dùng ${mb(cho.dung)}, còn khoảng ${mb(Math.max(0, cho.tong - cho.dung))}.` : ''}
      </p>
      {ds && !ds.length && <p className="py-6 text-center text-sm nhac-c2">Chưa có tệp nào.</p>}
      <ul>
        {(ds ?? []).map((m, i) => (
          <li key={m.id} className="flex items-center gap-2 rounded-xl nhac-hover-phu">
            <button type="button" className="flex min-w-0 flex-1 items-center gap-3 px-2 py-2.5 text-left" onClick={() => phatDanhSach(bai, i)}>
              <Play className="h-4 w-4 shrink-0 nhac-c3" aria-hidden />
              <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold nhac-c1">{m.ten}</span><span className="block truncate text-xs nhac-c2">{m.caSi} · {mb(m.co)}{m.id.startsWith('may-') ? '' : ' · bản tải về'}</span></span>
              <span className="text-xs tabular-nums nhac-c2">{bai[i]!.duration}</span>
            </button>
            <button type="button" className="flex h-9 w-9 items-center justify-center rounded-lg nhac-c2" aria-label={`Xoá ${m.ten} khỏi máy này`} onClick={() => { void xoaTepMay(m.id).then(nap); }}><Trash2 className="h-4 w-4" aria-hidden /></button>
          </li>
        ))}
      </ul>
    </div>
  );
}
