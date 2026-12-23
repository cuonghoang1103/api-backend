import { trangGiaoTrinh } from './_trang';

export const dynamic = 'force-dynamic';
const t = trangGiaoTrinh('en');
export const generateMetadata = t.generateMetadata;
export default t.Trang;
