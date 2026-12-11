// Twitter/X card image — dùng chung ảnh với Open Graph (./opengraph-image.tsx).
// `runtime` PHẢI là chuỗi literal ngay tại tệp này: Next không đọc được giá trị
// re-export (cảnh báo "can't recognize the exported `runtime` field").
export { default, size, contentType, alt } from './opengraph-image'
export const runtime = 'nodejs'
