/** Con tàu nhỏ chạy trên bản đồ tuyến và thanh tiến độ của bài trắc nghiệm. */
export const TauNho = ({ className }: { className?: string }) => (
  <svg width="62" height="44" viewBox="0 0 62 44" aria-hidden className={className}>
    <rect x="3" y="3" width="56" height="32" rx="11" fill="#F4F6F1" stroke="#14201A" strokeWidth="3" />
    <rect x="4.5" y="22" width="53" height="7" fill="#0E6B45" />
    <rect x="11" y="9" width="17" height="10" rx="3" fill="#14201A" />
    <rect x="34" y="9" width="17" height="10" rx="3" fill="#14201A" />
    <circle cx="18" cy="37" r="5" fill="#14201A" /><circle cx="44" cy="37" r="5" fill="#14201A" />
  </svg>
);
