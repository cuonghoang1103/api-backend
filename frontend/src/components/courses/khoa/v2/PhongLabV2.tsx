import Link from 'next/link';
import { ArrowRight, FlaskConical } from 'lucide-react';
import { LAB_OF } from '@/components/labs/CourseLabCard';
import { CHU_KHOA_V2 } from './chuKhoaV2';

const TIEN_TO_LAB_RE = /^(Phòng lab|Lab)\s*:\s*/;

export function PhongLabV2({ slug, locale }: { slug: string; locale: 'vi' | 'en' }) {
  const lab = LAB_OF[slug];
  if (!lab) return null;

  const en = locale === 'en';
  const k = CHU_KHOA_V2[en ? 'en' : 'vi'];
  const tieuDe = (en ? lab.en : lab.vi).replace(TIEN_TO_LAB_RE, '');
  const phu = en ? lab.subEn : lab.subVi;

  return (
    <Link
      href={lab.href}
      className="group ct-anim flex items-start gap-4 rounded-ct-lg border border-ct-border bg-ct-surface p-4 transition-colors duration-[120ms] ease-ct hover:border-ct-border-strong focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ct-focus"
    >
      <span
        aria-hidden="true"
        className="grid h-10 w-10 shrink-0 place-items-center rounded-ct-md bg-ct-accent-soft text-ct-accent-text"
      >
        <FlaskConical size={20} />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-ct-caption uppercase tracking-[0.04em] text-ct-text-3">
          {k.phongLab}
        </span>
        <span className="mt-0.5 block text-ct-h4 font-semibold text-ct-text">{tieuDe}</span>
        <span className="mt-1 block text-ct-sm text-ct-text-2">{phu}</span>
      </span>

      <ArrowRight
        size={16}
        aria-hidden="true"
        className="mt-1 shrink-0 text-ct-text-3 transition-[color,transform] duration-[120ms] ease-ct group-hover:translate-x-0.5 group-hover:text-ct-accent-text motion-reduce:transition-none motion-reduce:transform-none"
      />
    </Link>
  );
}
