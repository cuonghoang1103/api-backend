'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { BookOpen, PlayCircle, CheckCircle, ArrowRight, Award } from 'lucide-react';
import { useTranslation } from '@/context/LocaleContext';
import { pickLang } from '@/lib/utils';
import { duongHocTiep, trangThaiHoc, type TrangThaiHoc } from '@/lib/hocTiep';
import type { Enrollment } from '@/types';

interface MyCourseCardProps {
  enrollment: Enrollment;
  index?: number;
}

const CHU = {
  en: { xong: 'Completed', dang: 'In progress', 'da-mo': 'Opened', chua: 'Not started', tienDo: 'Progress', ganNhat: 'Last opened:', chungChi: 'View certificate', onLai: 'Review course', hocTiep: 'Continue learning', batDau: 'Start learning' },
  vi: { xong: 'Đã xong', dang: 'Đang học', 'da-mo': 'Đã mở', chua: 'Chưa bắt đầu', tienDo: 'Tiến độ', ganNhat: 'Mở gần nhất:', chungChi: 'Xem chứng nhận', onLai: 'Ôn lại khoá', hocTiep: 'Học tiếp', batDau: 'Bắt đầu học' },
};

const KIEU: Record<TrangThaiHoc, { className: string; icon: typeof BookOpen }> = {
  xong: { className: 'bg-green-500/20 text-tone-green border-green-500/30', icon: CheckCircle },
  dang: { className: 'bg-yellow-500/20 text-tone-yellow border-yellow-500/30', icon: PlayCircle },
  'da-mo': { className: 'bg-sky-500/15 text-tone-violet border-sky-500/30', icon: BookOpen },
  chua: { className: 'bg-gray-500/20 text-text-secondary border-gray-500/30', icon: BookOpen },
};

export default function MyCourseCard({ enrollment, index = 0 }: MyCourseCardProps) {
  const { locale } = useTranslation();
  const t = CHU[locale];
  const trangThai = trangThaiHoc(enrollment);
  const isCompleted = trangThai === 'xong';
  const { className: lopNhan, icon: IconNhan } = KIEU[trangThai];
  const tenKhoa = pickLang(enrollment.courseTitle, locale);
  const baiGanNhat = pickLang(enrollment.lastLessonTitle, locale);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.06 }}
    >
      <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl overflow-hidden hover:border-neon-violet/40 transition-all duration-300">
        <Link href={`/courses/${enrollment.courseSlug}`} className="block relative aspect-video overflow-hidden">
          {enrollment.courseThumbnail ? (
            <img
              src={enrollment.courseThumbnail}
              alt={tenKhoa}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-neon-indigo/30 to-neon-violet/30 flex items-center justify-center">
              <BookOpen className="w-12 h-12 text-neon-violet/40" />
            </div>
          )}
          {/* Progress overlay */}
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/50">
            <div
              className="h-full bg-gradient-to-r from-neon-indigo to-neon-violet transition-all"
              style={{ width: `${enrollment.progressPercent || 0}%` }}
            />
          </div>
        </Link>

        <div className="p-4">
          {/* Header */}
          <div className="flex items-start justify-between gap-2 mb-3">
            <Link href={`/courses/${enrollment.courseSlug}`}>
              <h3 className="text-sm font-heading font-bold text-text-primary hover:text-tone-violet transition-colors line-clamp-2">
                {tenKhoa}
              </h3>
            </Link>
            <span className={`shrink-0 px-2 py-0.5 text-xs rounded-md border flex items-center gap-1 ${lopNhan}`}>
              <IconNhan className="w-3 h-3" />
              {t[trangThai]}
            </span>
          </div>

          {/* Progress */}
          <div className="mb-3">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-text-muted">{t.tienDo}</span>
              <span className="text-tone-violet font-semibold">{enrollment.progressPercent || 0}%</span>
            </div>
            <div className="h-2 bg-[var(--bg-primary)] rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isCompleted
                    ? 'bg-green-500'
                    : 'bg-gradient-to-r from-neon-indigo to-neon-violet'
                }`}
                style={{ width: `${enrollment.progressPercent || 0}%` }}
              />
            </div>
          </div>

          {/* Meta */}
          {baiGanNhat && (
            <p className="text-xs text-text-muted mb-3 line-clamp-1">
              {t.ganNhat} {baiGanNhat}
            </p>
          )}

          {/* CTA */}
          {isCompleted && enrollment.certificateNumber ? (
            <Link
              href={`/certificates/${enrollment.certificateNumber}`}
              className="flex items-center justify-center gap-2 w-full py-2.5 bg-green-500/20 border border-green-500/30 text-tone-green text-sm font-medium rounded-xl hover:bg-green-500/30 transition-opacity"
            >
              <Award className="w-4 h-4" />
              {t.chungChi}
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <Link
              href={isCompleted ? `/courses/${enrollment.courseSlug}` : duongHocTiep(enrollment)}
              className="flex items-center justify-center gap-2 w-full py-2.5 bg-gradient-to-r from-neon-indigo to-neon-violet text-white text-sm font-medium rounded-xl hover:opacity-90 transition-opacity"
            >
              {isCompleted ? (
                <>
                  {t.onLai}
                  <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  <PlayCircle className="w-4 h-4" />
                  {trangThai === 'chua' ? t.batDau : t.hocTiep}
                </>
              )}
            </Link>
          )}
        </div>
      </div>
    </motion.div>
  );
}
