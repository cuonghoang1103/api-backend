/**
 * Xuất danh sách câu của bảng chào mỗi ngày (sach-hoc/chaoCau.ts) cho xưởng giọng: npx tsx scripts/giong-cuongmini/chao-khoa.ts <thư mục ra>
 * Ra noi-ja.json, noi-en.json, noi-zh.json (đưa vào `./noi <tiếng> <tệp> --tung-cau`) và chép danh sách lời vào chao-khoa.json để test đối chiếu.
 * Chữ trên bảng ghi số bằng chữ số; lời đọc ghi rõ cách đọc số. Tiếng Nhật ghi thẳng cách đọc và trọng âm (dấu ' sau âm cao cuối cùng).
 */
import { writeFileSync } from 'node:fs';
import { cauCua, choDoc, MA_CAU, type NgonNgu } from '../../frontend/src/components/sach-hoc/chaoCau';
import { KANA } from './chao-khoa-kana';

const ra = process.argv[2]; const nhom: Record<string, Record<string, string>> = {};
const DV = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九']; const hanSo = (n: number) => (n < 10 ? DV[n] : `${n < 20 ? '' : DV[Math.floor(n / 10)]}十${DV[n % 10]}`);
const docZh = (x: string) => x.replace(/2天/g, (m, i: number, s: string) => (/\d/.test(s[i - 1] ?? '') ? m : '两天')).replace(/\d+/g, (s) => hanSo(Number(s)));
/** 十一天, 二十一天: chữ 一 đứng trong số giữ thanh 1; máy tự đổi thành thanh 4 nên ghi rõ. Tránh 今天再…: máy đọc 再 lên giọng ở mọi bản. */
const PY: Record<string, string> = { 'chao-1': 'xiàwú hǎo! huānyíng huílái, jīntiān wǒmen yìqǐ xuéxí ba!', 'ngay-11': 'nǐ yǐjīng liánxù xuéxí shíyī tiān le!', 'ngay-21': 'nǐ yǐjīng liánxù xuéxí èrshíyī tiān le!', 'them-11': 'jīntiān xuéwán yí kè, jiùshì shíyī tiān le!', 'them-21': 'jīntiān xuéwán yí kè, jiùshì èrshíyī tiān le!', 'them-31': 'jīntiān xuéwán yí kè, jiùshì sānshíyī tiān le!' };
for (const nn of ['ja', 'en', 'zh'] as NgonNgu[]) {
  nhom[nn] = Object.fromEntries(MA_CAU.map((m) => [m, choDoc(cauCua(nn, m))]));
  if (ra) writeFileSync(`${ra}/noi-${nn}.json`, JSON.stringify({ ten: 'chao', cau: MA_CAU.map((id) => { const x = nhom[nn][id]; return { id, loi: nn === 'zh' ? docZh(x) : x, camXuc: 'vui', ...(nn === 'ja' && KANA(id) ? { kana: KANA(id) } : {}), ...(nn === 'zh' && PY[id] ? { pinyin: PY[id] } : {}) }; }) }, null, 1));
}
if (process.argv[3] === '--ghi') writeFileSync(new URL('./chao-khoa.json', import.meta.url), JSON.stringify(nhom, null, 1) + '\n');
console.log(MA_CAU.length, 'câu mỗi tiếng');
