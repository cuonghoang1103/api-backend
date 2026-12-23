/** Bài 9.4: dựng trang luyện nói sáu mươi câu, lấy NGUYÊN VĂN từ khối "Nói bằng tiếng Anh" của các bài.
 *    node content/courses/forward-deployed-engineer/_khach/lam_cau.mjs      ghi frontend/public/tai-lieu/fde-luyen-noi.html
 *  Câu chọn theo "chương-bài.thứ tự". Bài đổi câu mà quên chạy lại thì scripts/fde-so-lieu.test.mjs đỏ. */
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

export const NHOM = [
  ['Mở đầu và quan sát', 'Beginning and watching', '0-2.1 1-2.1 1-2.3 1-3.1 1-3.2 1-3.3 1-4.1 6-2.1 6-2.2 7-5.2'],
  ['Hỏi lại cho chắc', 'Asking again', '1-2.2 1-2.4 1-2.5 2-1.1 3-3.2 3-4.1 3-5.2 4-2.2 4-5.2 7-1.2'],
  ['Nói về con số', 'Talking about numbers', '1-5.1 1-5.2 2-3.2 3-2.2 3-5.1 5-2.3 6-1.2 7-2.1 7-6.1 7-6.3'],
  ['Báo tin không vui', 'Bad news', '0-2.2 0-2.3 2-6.1 3-4.2 5-6.3 6-2.3 6-5.3 8-5.3 8-8.1 8-8.2'],
  ['Từ chối và đặt giới hạn', 'Saying no and setting limits', '1-1.3 2-1.3 2-5.1 2-5.2 2-6.3 2-6.4 4-3.2 4-5.3 5-1.3 8-3.1'],
  ['Giao việc và bàn giao', 'Handing over', '3-1.2 4-1.3 4-7.3 5-6.1 7-5.1 8-2.1 8-3.3 8-4.1 8-6.3 8-7.2'],
];
const ch = (s) => s.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').trim();

export async function layCau() {
  const khoa = (await import(new URL('../../forward-deployed-engineer.mjs', import.meta.url).href)).default; const kho = new Map();
  for (const s of khoa.sections) for (const l of s.lessons) {
    const vi = l.content.split('\n<div class="ml-vi">').at(-1);      // khối cuối là bài chữ: bài có slide thì khối ml-vi của slide đứng trước
    const i = vi.indexOf('🗣'); const so = l.slug.match(/^fde-(\d+-\d+)/)?.[1]; if (i < 0 || !so) continue;
    [...vi.slice(i, vi.indexOf('</table>', i)).matchAll(/<tr><td>([\s\S]*?)<\/td><td>([\s\S]*?) <br><span class="ghi-chu">([\s\S]*?)<\/span>/g)].forEach((m, k) => kho.set(`${so}.${k + 1}`, { bai: so.replace('-', '.'), en: ch(m[1]), vi: ch(m[2]), khi: ch(m[3]) }));
  }
  return NHOM.map(([vi, en, ds]) => ({ vi, en, cau: ds.split(' ').map((k) => { if (!kho.has(k)) throw new Error(`Không có câu ${k}`); return kho.get(k); }) }));
}
export const trang = (nhom) => fs.readFileSync(new URL('./luyen-noi.khung.html', import.meta.url), 'utf8').replace('/*DU_LIEU*/[]', () => JSON.stringify(nhom).replace(/</g, '\\u003c'));
export const RA = 'frontend/public/tai-lieu/fde-luyen-noi.html';
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) { const n = await layCau(); fs.writeFileSync(new URL(`../../../../${RA}`, import.meta.url), trang(n)); console.log(n.reduce((t, x) => t + x.cau.length, 0), 'câu →', RA); }
