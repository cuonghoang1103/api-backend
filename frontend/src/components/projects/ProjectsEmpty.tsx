'use client';

// ProjectsEmpty — friendly "no results" state shown when the
// filter+search combination yields zero projects. Animates
// in (fade + slide up) and offers a "Clear filters" CTA that
// resets all filter state at once.
//
// The big circular icon has a slow rotating ring (CSS only)
// and a pulsing center to draw the eye without being loud.

import { motion } from 'framer-motion';
import { SearchX, Sparkles } from 'lucide-react';
import { useProjectLang } from '@/lib/projectI18n';

interface ProjectsEmptyProps {
 onClearFilters: () => void;
 hasFilters: boolean;
 /** Có bộ lọc nào trong bảng "Bộ lọc" (danh mục/công nghệ/mức độ/trạng thái) đang bật không. */
 panelFilters?: boolean;
}

export default function ProjectsEmpty({ onClearFilters, hasFilters, panelFilters = false }: ProjectsEmptyProps) {
 const { L } = useProjectLang();
 return (
 <motion.div
 initial={{ opacity: 0, y: 12 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
 className="text-center py-20 max-w-md mx-auto"
 role="status"
 aria-live="polite"
 >
 {/* Icon — ringed search-off glyph. */}
 <div className="relative w-24 h-24 mx-auto mb-6">
 {/* Rotating outer ring — slow, 16s. */}
 <div
 className="absolute inset-0 rounded-full"
 style={{
 background:
 'conic-gradient(from 0deg, rgba(139, 92, 246, 0.45), rgba(34, 211, 238, 0.15), rgba(139, 92, 246, 0.45))',
 WebkitMask: 'radial-gradient(closest-side, transparent 70%, #000 72%, #000 78%, transparent 80%)',
 mask: 'radial-gradient(closest-side, transparent 70%, #000 72%, #000 78%, transparent 80%)',
 animation: 'spin 16s linear infinite',
 }}
 />
 {/* Inner glass disc. */}
 <div className="absolute inset-2 rounded-full glass-frost flex items-center justify-center">
 <SearchX className="w-8 h-8 text-tone-violet" strokeWidth={1.5} />
 </div>
 {/* Subtle pulse — center glow. */}
 <div
 className="absolute inset-0 rounded-full pointer-events-none"
 style={{
 boxShadow: '0 0 40px rgba(139, 92, 246, 0.25)',
 animation: 'pulse 3s ease-in-out infinite',
 }}
 />
 </div>

 <h3 className="font-heading text-2xl font-semibold text-text-primary mb-2">
 {hasFilters
 ? L('Không có dự án nào khớp bộ lọc', 'No projects match those filters')
 : L('Chưa có dự án nào', 'No projects yet')}
 </h3>
 <p className="text-text-secondary text-sm leading-relaxed mb-6">
 {hasFilters
 // 21/12/2026: trước đây luôn khuyên "bỏ bộ lọc mức độ / trạng thái" — kể cả khi chỉ gõ từ
 // khoá, lúc các bộ lọc đó còn ẩn sau nút "Bộ lọc" (ở 1024×660 chỉ thấy ô tìm + sắp xếp).
 ? panelFilters
 ? L('Thử từ khoá khác, hoặc mở nút "Bộ lọc" để bỏ bớt danh mục / công nghệ / mức độ / trạng thái đang chọn.', 'Try another keyword, or open "Filters" to relax the category / tech / level / status you picked.')
 : L('Không dự án nào có từ khoá này trong tên, mô tả hay công nghệ. Thử từ khoá khác hoặc ngắn hơn.', 'No project mentions that keyword in its title, description or tech. Try a different or shorter keyword.')
 : L('Khi được đăng, các dự án sẽ hiện ở đây.', 'Once published, your projects will appear here in a grid.')}
 </p>

 {hasFilters && (
 <motion.button
 type="button"
 onClick={onClearFilters}
 whileHover={{ scale: 1.04 }}
 whileTap={{ scale: 0.96 }}
 transition={{ type: 'spring', stiffness: 400, damping: 22 }}
 className="magnetic-press inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-tone-violet glass-frost gradient-border-violet"
 >
 <Sparkles className="w-4 h-4" />
 {L('Xoá bộ lọc', 'Clear filters')}
 </motion.button>
 )}
 </motion.div>
 );
}
