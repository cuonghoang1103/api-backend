'use client';

import { useId } from 'react';
import Link from 'next/link';
import { CheckCircle2, ChevronRight, Circle, CircleDot } from 'lucide-react';
import { chuDuAn } from '@/components/courses/du-an/chu';
import { useDuAn } from '@/components/courses/du-an/useDuAn';
import { Button } from '@/components/ui/Button';
import { soDiem } from '@/lib/duAn';
import { pickLang } from '@/lib/utils';
import { CHU_KHOA_V2, giaiMa } from './chuKhoaV2';

export function DuAnKhoaV2({
  courseSlug,
  locale,
  baiTheoSlug = {},
  coTheVaoHoc = true,
}: {
  courseSlug: string;
  locale: 'vi' | 'en';
  baiTheoSlug?: Record<string, number>;
  coTheVaoHoc?: boolean;
}) {
  const headingId = useId();
  const { data } = useDuAn(courseSlug);
  const t = chuDuAn(locale);
  const nn = locale === 'en' ? 'en' : 'vi';
  const k = CHU_KHOA_V2[nn];

  if (!data?.coDuAn || !data.duAn) return null;

  const duAn = data.duAn;
  const ct = data.cuaToi;
  const lc = ct?.luaChon ?? null;
  const tien = ct?.tienDo;
  const linkBai = (slug: string) => {
    const id = baiTheoSlug[slug];
    return `/courses/${courseSlug}/learn${id ? `?lessonId=${id}` : ''}`;
  };
  const dangKy = duAn.bai.dangKy[0];

  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId} className="text-ct-h3 font-semibold text-ct-text">
        {k.duAnCuoiKhoa}
      </h2>
      <p className="mt-1 text-ct-sm text-ct-text-3">
        {k.duAnMoTa(duAn.deTai.length, duAn.moc.length)}
      </p>

      {!data.daDangNhap ? (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-ct-lg border border-ct-border bg-ct-surface p-4">
          <p className="min-w-0 text-ct-sm text-ct-text-2">{t.moiDangNhap}</p>
          <Button
            variant="secondary"
            size="sm"
            href={`/login?callbackUrl=${encodeURIComponent(`/courses/${courseSlug}`)}`}
            prefetch={false}
          >
            {t.dangNhap}
          </Button>
        </div>
      ) : (
        <>
          <div className="mt-5 overflow-hidden rounded-ct-lg border border-ct-border bg-ct-surface">
            <div className="p-4">
              {lc ? (
                <>
                  <p className="text-ct-caption uppercase tracking-[0.04em] text-ct-text-3">
                    {t.deTaiCuaBan} · {lc.loai === 'GOI_Y' ? k.duAnGoiY : t.tuChon}
                  </p>
                  <p className="mt-0.5 break-words text-ct-body font-semibold text-ct-text">
                    {giaiMa(pickLang(lc.ten, locale))}
                  </p>
                </>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="min-w-0 text-ct-sm text-ct-text-2">{k.duAnChuaChon}</p>
                  {coTheVaoHoc && dangKy && (
                    <Link
                      href={linkBai(dangKy)}
                      className="ct-focus rounded-ct-xs text-ct-sm font-medium text-ct-accent-text underline-offset-4 hover:underline"
                    >
                      {k.duAnChonDeTai}
                    </Link>
                  )}
                </div>
              )}

              {tien && (
                <div className="mt-3">
                  <div className="mb-1.5 flex items-center justify-between gap-2 text-ct-xs tabular-nums text-ct-text-3">
                    <span>{k.duAnMoc(tien.xong, tien.tong)}</span>
                    <span>{tien.phanTram}%</span>
                  </div>
                  <div
                    role="progressbar"
                    aria-valuenow={tien.phanTram}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={t.tienDoDuAn}
                    className="h-1.5 w-full overflow-hidden rounded-full bg-ct-surface-3"
                  >
                    <div
                      className="ct-anim h-full rounded-full bg-ct-accent transition-[width] duration-[200ms] ease-ct"
                      style={{ width: `${Math.max(0, Math.min(100, tien.phanTram))}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {tien && tien.moc.length > 0 && (
              // KH-18: các mốc (có khoá 17 mốc) gập trong một dòng để "Nội dung khoá học" không bị đẩy xuống sâu.
              <details className="group border-t border-ct-border">
              <summary className="ct-focus flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 text-ct-sm font-medium text-ct-text hover:bg-ct-surface-2">
                <span>{nn === 'en' ? `See all ${tien.moc.length} milestones` : `Xem ${tien.moc.length} mốc của dự án`}</span>
                <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-ct-text-3 transition-transform group-open:rotate-90 motion-reduce:transition-none" />
              </summary>
              <ol className="divide-y divide-ct-border border-t border-ct-border">
                {tien.moc.map((m) => {
                  const tenMoc = giaiMa(pickLang(m.ten, locale));
                  const bieuTuong =
                    m.trangThai === 'XONG' ? (
                      <>
                        <CheckCircle2
                          size={18}
                          aria-hidden="true"
                          className="shrink-0 text-ct-success"
                        />
                        <span className="sr-only">{k.mocDaXong}</span>
                      </>
                    ) : m.trangThai === 'DANG_LAM' ? (
                      <>
                        <CircleDot
                          size={18}
                          aria-hidden="true"
                          className="shrink-0 text-ct-accent-text"
                        />
                        <span className="sr-only">{k.mocDangLam}</span>
                      </>
                    ) : (
                      <>
                        <Circle size={18} aria-hidden="true" className="shrink-0 text-ct-text-3" />
                        <span className="sr-only">{k.mocChuaLam}</span>
                      </>
                    );

                  const noiDung = (
                    <>
                      {bieuTuong}
                      <span className="min-w-0 flex-1 break-words text-ct-text-2">{tenMoc}</span>
                      {coTheVaoHoc && (
                        <ChevronRight
                          size={16}
                          aria-hidden="true"
                          className="shrink-0 text-ct-text-3"
                        />
                      )}
                    </>
                  );

                  return (
                    <li key={m.slug}>
                      {coTheVaoHoc ? (
                        <Link
                          href={linkBai(m.slug)}
                          className="ct-anim flex items-center gap-3 px-4 py-3 text-ct-sm transition-colors duration-[120ms] ease-ct hover:bg-ct-surface-2 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ct-focus"
                        >
                          {noiDung}
                        </Link>
                      ) : (
                        <div className="flex items-center gap-3 px-4 py-3 text-ct-sm">{noiDung}</div>
                      )}
                    </li>
                  );
                })}
              </ol>
              </details>
            )}
          </div>

          {ct?.baoVe.diemCaoNhat != null && (
            <p className="mt-3 text-ct-sm text-ct-text-2">
              {k.diemBaoVeCaoNhat}:{' '}
              <span className="font-semibold tabular-nums text-ct-success">
                {soDiem(ct.baoVe.diemCaoNhat, locale)}/10
              </span>
            </p>
          )}
        </>
      )}
    </section>
  );
}
