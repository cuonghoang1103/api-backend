import { trangGiaoTrinh } from '@/app/courses/[slug]/giao-trinh/[bai]/_trang';

/** Bản tiếng Việt có địa chỉ riêng của /courses/<khoá>/giao-trinh/<bài>. Chỉ khác ngôn ngữ; mọi thứ khác ở `_trang.tsx`. */
export const dynamic = 'force-dynamic';
const t = trangGiaoTrinh('vi');
export const generateMetadata = t.generateMetadata;
export default t.Trang;
