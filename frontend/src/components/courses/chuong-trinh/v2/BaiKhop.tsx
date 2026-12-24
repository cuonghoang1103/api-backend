'use client';

/** KH-07: "Trong các bài học" — bài khớp từ đang tìm ở /courses, bấm là vào thẳng bài. Không có bài nào khớp ⇒ không hiện gì. */
import { useEffect, useState } from 'react';
import { LinkThe } from '@/components/common/LinkThe';
import { PlayCircle } from 'lucide-react';
import api from '@/lib/api';
import { pickLang } from '@/lib/utils';

interface Bai { slug: string; title: string; khoaSlug: string; khoaTen: string }

export default function BaiKhop({ q, nn }: { q: string; nn: 'vi' | 'en' }) {
  const [ds, setDs] = useState<Bai[]>([]);
  const tu = q.trim();
  useEffect(() => {
    if (tu.length < 2) { setDs([]); return; }
    let song = true;
    const hen = setTimeout(() => {
      api.get<{ data: Bai[] }>('/tim-kiem/bai', { params: { q: tu } })
        .then((r) => { if (song) setDs(r.data.data ?? []); })
        .catch(() => { if (song) setDs([]); });
    }, 250);
    return () => { song = false; clearTimeout(hen); };
  }, [tu]);
  if (!ds.length) return null;
  return (
    <section aria-labelledby="bai-khop" className="mt-6">
      <h2 id="bai-khop" className="font-ct-heading text-ct-h4 font-semibold text-ct-text">{nn === 'en' ? 'Inside lessons' : 'Trong các bài học'}</h2>
      <ul className="mt-3 grid gap-2 md:grid-cols-2 lg:grid-cols-3" aria-live="polite">
        {ds.map((b) => (
          <li key={`${b.khoaSlug}-${b.slug}`} className="min-w-0">
            <LinkThe href={`/courses/${b.khoaSlug}/learn?lessonSlug=${encodeURIComponent(b.slug)}`} className="ct-anim ct-focus flex min-h-[60px] items-center gap-3 rounded-ct-md border border-ct-border bg-ct-surface px-3 py-2 hover:border-ct-border-strong hover:bg-ct-surface-2">
              <PlayCircle size={18} aria-hidden="true" className="shrink-0 text-ct-text-3" />
              <span className="min-w-0">
                <span className="line-clamp-2 text-ct-sm font-medium text-ct-text">{pickLang(b.title, nn)}</span>
                <span className="block truncate text-ct-xs text-ct-text-2">{pickLang(b.khoaTen, nn)}</span>
              </span>
            </LinkThe>
          </li>
        ))}
      </ul>
    </section>
  );
}
