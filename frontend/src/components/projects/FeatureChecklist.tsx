'use client';

import { motion } from 'framer-motion';
import { CheckCircle2, Hammer, CircleDashed } from 'lucide-react';
import type { ProjectFeature, ProjectFeatureStatus } from '@/types';
import { useProjectLang } from '@/lib/projectI18n';

interface FeatureChecklistProps {
 features: ProjectFeature[];
 /** Trạng thái của CẢ dự án (COMPLETED/IN_PROGRESS/PLANNING…) — để giải thích khi lệch. */
 projectStatus?: string | null;
}

const STATUS_META: Record<ProjectFeatureStatus, {
 vi: string;
 en: string;
 pill: string;
 icon: typeof CheckCircle2;
}> = {
 DONE: {
 vi: 'Hoàn thành',
 en: 'Done',
 pill: 'bg-emerald-500/15 text-tone-emerald',
 icon: CheckCircle2,
 },
 IN_PROGRESS: {
 vi: 'Đang làm',
 en: 'In progress',
 pill: 'bg-yellow-500/15 text-tone-yellow',
 icon: Hammer,
 },
 PLANNED: {
 vi: 'Kế hoạch',
 en: 'Planned',
 pill: 'bg-blue-500/15 text-tone-blue',
 icon: CircleDashed,
 },
};

/**
 * FeatureChecklist — three-column grid (DONE / IN_PROGRESS
 * / PLANNED) of feature bullets. Each column has a coloured
 * pill at the top summarising the count, and a colour-blind-
 * safe icon next to each bullet so the status is conveyed
 * without relying on colour alone.
 */
export default function FeatureChecklist({ features, projectStatus }: FeatureChecklistProps) {
 const { lang, L, pick } = useProjectLang();
 if (!features || features.length === 0) return null;

 const grouped: Record<ProjectFeatureStatus, ProjectFeature[]> = {
 DONE: [],
 IN_PROGRESS: [],
 PLANNED: [],
 };

 for (const f of features) {
 const status = (f.status ?? 'PLANNED') as ProjectFeatureStatus;
 if (!grouped[status]) grouped[status] = [];
 grouped[status].push(f);
 }

 const total = features.length;

 return (
 <section className="mt-12">
 <div className="flex items-baseline justify-between mb-6">
 <h2 className="text-lg font-heading font-bold text-text-primary flex items-center gap-2">
 <CheckCircle2 className="w-5 h-5 text-tone-violet" />
 {L('Tính năng chính', 'Core features')}
 </h2>
 <span className="text-xs text-text-muted">{L(`${total} mục`, `${total} items`)}</span>
 </div>
 {/* 21/12/2026: dự án ghi "Hoàn thành" mà mọi tính năng còn "Kế hoạch" (vd. Library Management
 System) đọc như mâu thuẫn. Hai trường được cập nhật RIÊNG — nói rõ thay vì đoán tiến độ. */}
 {projectStatus === 'COMPLETED' && grouped.DONE.length === 0 && grouped.IN_PROGRESS.length === 0 && (
 <p className="-mt-3 mb-5 text-xs text-text-muted">
 {L(
 'Dự án đã đánh dấu Hoàn thành, nhưng tiến độ từng tính năng dưới đây chưa được cập nhật — đây là danh sách tính năng theo đặc tả.',
 'The project is marked Completed, but per-feature progress below has not been updated yet — this is the spec feature list.',
 )}
 </p>
 )}
 {/* items-start: without it, CSS Grid's default stretch makes
 every column match the TALLEST one — a lopsided status split
 (e.g. 12 done vs. 2 planned) turns the short columns into
 mostly-empty bordered boxes. Each card should size to its own
 content. */}
 <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
 {(['DONE', 'IN_PROGRESS', 'PLANNED'] as ProjectFeatureStatus[]).map((status) => {
 const items = grouped[status] ?? [];
 const meta = STATUS_META[status];
 const Icon = meta.icon;
 return (
 <div
 key={status}
 className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5"
 >
 <div className="flex items-center justify-between mb-4">
 <span className={`px-3 py-1 rounded-full text-xs font-semibold ${meta.pill}`}>
 {lang === 'en' ? meta.en : meta.vi}
 </span>
 <span className="text-xs text-text-muted">{items.length}</span>
 </div>
 {items.length === 0 ? (
 <p className="text-xs text-text-muted italic">{L('Chưa có mục nào.', 'Nothing here yet.')}</p>
 ) : (
 <ul className="space-y-2.5">
 {items.map((f, i) => (
 <motion.li
 key={f.id ?? i}
 initial={{ opacity: 0, x: -4 }}
 whileInView={{ opacity: 1, x: 0 }}
 viewport={{ once: true, margin: '-30px' }}
 transition={{ duration: 0.25, delay: i * 0.04 }}
 className="flex items-start gap-2.5 text-sm text-text-secondary"
 >
 <Icon className="w-4 h-4 mt-0.5 flex-shrink-0" />
 <div className="min-w-0">
 <p className="leading-relaxed">{pick(f.title, f.titleEn)}</p>
 {(f.description || f.descriptionEn) && (
 <p className="text-xs text-text-muted mt-0.5">{pick(f.description, f.descriptionEn)}</p>
 )}
 </div>
 </motion.li>
 ))}
 </ul>
 )}
 </div>
 );
 })}
 </div>
 </section>
 );
}