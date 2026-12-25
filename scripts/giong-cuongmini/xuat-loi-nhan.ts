/**
 * Xuất mọi lời nhắn tiếng Việt của bong bóng thành danh sách đưa đi thu. Chưa dùng trên web: phương án ở CAM-THAN.md, mục "Đọc lời nhắn".
 *   npx tsx scripts/giong-cuongmini/xuat-loi-nhan.ts > loi-nhan.json
 * Tên tệp là mã băm của chữ: sửa câu nào thì câu đó thành tệp mới, không bao giờ đọc nhầm lời cũ.
 */
import { createHash } from 'node:crypto';
import { CUA_MIENG } from '../../frontend/src/components/cuongmini/loiNhan/khoChung';
import { KHO } from '../../frontend/src/components/cuongmini/loiNhan/luat';

const DOC: Array<[RegExp, string]> = [[/CuongMini/g, 'cường mi ni'], [/Ctrl\+K hoặc ⌘K/g, 'công trôn ca, hoặc com man ca'], [/VI\/EN/g, 'vi i, i en'], [/CT Work/g, 'xê tê uốc']];
const doc = (s: string) => DOC.reduce((a, [x, y]) => a.replace(x, y), s).toLowerCase();
const ds = [...Object.entries(KHO).flatMap(([n, x]) => x.cau.map((c, i) => ({ id: `${n}-${i}`, chu: c[0] as string }))), ...CUA_MIENG.vi.map((c, i) => ({ id: `cuaMieng-${i}`, chu: c as string }))];
console.log(JSON.stringify(ds.map((x) => ({ ...x, tep: createHash('sha1').update(x.chu).digest('hex').slice(0, 12), doc: doc(x.chu) })), null, 1));
