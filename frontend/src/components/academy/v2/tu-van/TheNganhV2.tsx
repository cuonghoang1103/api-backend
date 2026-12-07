'use client';

import { Fragment } from 'react';
import { Check, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { AdvisorSpecV2, BoChuTuVanV2, MarketV2 } from './chuTuVanV2';
import s from './tuVanV2.module.css';

export interface TheNganhV2Props {
  spec: AdvisorSpecV2;
  market: MarketV2;
  t: BoChuTuVanV2;
}

function MeterV2({ value }: { value: number }) {
  return (
    <div role="img" aria-label={`${value}/5`} className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          aria-hidden="true"
          className={cn(
            'h-1.5 w-5 rounded-full',
            i <= value ? 'bg-ct-accent' : 'bg-ct-surface-3',
          )}
        />
      ))}
    </div>
  );
}

export function TheNganhV2({ spec, market, t }: TheNganhV2Props) {
  const m = spec[market];

  return (
    <article className="flex flex-col space-y-4 rounded-ct-lg border border-ct-border bg-ct-surface p-5">
      <div>
        <h3 className="font-ct-heading text-ct-h4 font-semibold text-ct-text">{spec.nameVi}</h3>
        {spec.languages.length > 0 && (
          <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-ct-sm text-ct-text-2">
            {spec.languages.map((lang, idx) => (
              <Fragment key={lang}>
                {idx > 0 && (
                  <span aria-hidden="true" className="text-ct-text-3">
                    ·
                  </span>
                )}
                <span>{lang}</span>
              </Fragment>
            ))}
          </p>
        )}
      </div>

      <div className="space-y-2 border-t border-ct-border pt-4">
        <div className="flex items-center justify-between gap-3">
          <span className="text-ct-xs text-ct-text-3">{t.nhuCauTuyen}</span>
          <MeterV2 value={m.demand} />
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-ct-xs text-ct-text-3">{t.matBangLuong}</span>
          <MeterV2 value={m.salary} />
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-ct-xs text-ct-text-3">{t.doKho}</span>
          <MeterV2 value={spec.difficulty} />
        </div>

        <p className="pt-1 text-ct-sm font-semibold tabular-nums text-ct-text">{m.salaryRange}</p>
        {m.note && <p className="text-ct-xs text-ct-text-3">{m.note}</p>}
      </div>

      {spec.builds.length > 0 && (
        <div>
          <p className="text-ct-caption uppercase tracking-[0.06em] text-ct-text-3">
            {t.lamRaDuoc}
          </p>
          <ul className="mt-1.5 space-y-1 text-ct-sm text-ct-text-2">
            {spec.builds.map((b) => (
              <li key={b} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ct-text-3"
                />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {spec.products.length > 0 && (
        <div>
          <p className="text-ct-caption uppercase tracking-[0.06em] text-ct-text-3">
            {t.sanPhamTieuBieu}
          </p>
          <p className="mt-1 text-ct-sm text-ct-text-2">{spec.products.join(' · ')}</p>
        </div>
      )}

      {(spec.pros.length > 0 || spec.cons.length > 0) && (
        <div className="grid gap-4 sm:grid-cols-2">
          {spec.pros.length > 0 && (
            <div>
              <p className="text-ct-xs font-semibold text-ct-text">{t.uuDiem}</p>
              <ul className="mt-1.5 space-y-1.5 text-ct-sm text-ct-text-2">
                {spec.pros.map((p) => (
                  <li key={p} className="flex items-start gap-2">
                    <Check
                      size={14}
                      aria-hidden="true"
                      className="mt-1 shrink-0 text-ct-success"
                    />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {spec.cons.length > 0 && (
            <div>
              <p className="text-ct-xs font-semibold text-ct-text">{t.nhuocDiem}</p>
              <ul className="mt-1.5 space-y-1.5 text-ct-sm text-ct-text-2">
                {spec.cons.map((c) => (
                  <li key={c} className="flex items-start gap-2">
                    <span aria-hidden="true" className="shrink-0 font-semibold text-ct-text-3">
                      –
                    </span>
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {spec.codeSample && (
        <div>
          <p className="text-ct-caption uppercase tracking-[0.06em] text-ct-text-3">
            {t.cuPhap} — {spec.codeSample.label}
          </p>
          <pre
            className={cn(
              s.khoiMaMau,
              'mt-1.5 overflow-x-auto rounded-ct-md border p-3.5 text-ct-xs',
            )}
          >
            <code>{spec.codeSample.code}</code>
          </pre>
        </div>
      )}

      {spec.academyCourses.length > 0 && (
        <div>
          <p className="text-ct-caption uppercase tracking-[0.06em] text-ct-text-3">
            {t.monAcademyTieuBieu}
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {spec.academyCourses.map((c) => (
              <span
                key={c}
                className="inline-flex h-7 items-center rounded-ct-xs border border-ct-border bg-ct-surface-2 px-2 text-ct-xs font-semibold tabular-nums text-ct-text-2"
              >
                {c}
              </span>
            ))}
          </div>
        </div>
      )}

      {(spec.hiring.length > 0 || m.sources.length > 0) && (
        <div className="mt-auto space-y-3 border-t border-ct-border pt-4">
          {spec.hiring.length > 0 && (
            <div>
              <p className="text-ct-caption uppercase tracking-[0.06em] text-ct-text-3">
                {t.noiThuongTuyen}
              </p>
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                {spec.hiring.map((h) => (
                  <a
                    key={h.url}
                    href={h.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ct-focus inline-flex items-center gap-1 rounded-ct-xs text-ct-xs text-ct-accent-text underline-offset-4 hover:underline focus:outline-none max-sm:min-h-10"
                  >
                    <span>{h.label}</span>
                    <ExternalLink size={12} aria-hidden="true" className="shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {m.sources.length > 0 && (
            <div>
              <p className="text-ct-caption uppercase tracking-[0.06em] text-ct-text-3">
                {t.nguonThongKe(market)}
              </p>
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                {m.sources.map((r) => (
                  <a
                    key={r.url}
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ct-focus inline-flex items-center gap-1 rounded-ct-xs text-ct-xs text-ct-accent-text underline-offset-4 hover:underline focus:outline-none max-sm:min-h-10"
                  >
                    <span>{r.label}</span>
                    <ExternalLink size={12} aria-hidden="true" className="shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
