/**
 * Đo trên TOÀN BỘ bài trong kho: mọi slide giao diện hiện ra có được máy chủ nhận là câu mẫu không, và có hai slide nào trong cùng một bài
 * trùng khoá cache không (KHOACACHE2312). Chạy tay khi đổi docSlide.ts, courseTutor.cauMau.ts hoặc khuôn slide:
 *   NODE_OPTIONS=--max-old-space-size=8192 npx tsx scripts/kiem-khoa-slide.mts      (thoát mã 1 nếu có trùng hoặc có slide không nhận ra)
 */
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { cauHoiSlide, docSlide, khoaCacheSlide } from '../frontend/src/components/academy/docSlide';
import { altAnhSlide } from '../frontend/src/lib/altAnhSlide';
import { doanSlide, docSlideHoi, khoaCacheCoVanTay } from '../src/services/courseTutor.context';
import { chuan, nhanCauMau, slideTrongBai } from '../src/services/courseTutor.cauMau';

const GOC = path.resolve(import.meta.dirname, '../content');
let bai = 0, slide = 0, khong = 0, trung = 0, baiTrung = 0, truoc = 0, tuChoi = 0, thu = 0, coGiang = 0, dai = 0; const mau: string[] = [];
const doc = (x: unknown, tep: string, qua = new Set<unknown>()): void => {
  if (!x || typeof x !== 'object' || qua.has(x)) return; qua.add(x);
  const l = x as { slug?: string; content?: string };
  if (typeof l.content === 'string' && /anh-slide|chu-thich/.test(l.content)) {
    const that = slideTrongBai(l.content); let co = false;
    for (const ngu of ['vi', 'en']) {
      const ds = docSlide(altAnhSlide(l.content, ngu), ngu); if (!ds.length) continue; co = true;
      const khoa = new Set<string>(); const cu = new Set<string>(); let lap = 0;
      for (const s of ds) {
        const khop = that.get(`${chuan(s.bo)}#${s.so}`);
        const m = khop && nhanCauMau({ cacheKey: khoaCacheSlide(s), question: cauHoiSlide(s), slide: s }, { bo: khop.bo, so: khop.so, khop });
        if (!m) { khong++; if (mau.length < 12) mau.push(`${tep} ${l.slug} ${ngu}: ${s.bo} #${s.so} "${s.ten}" ⇄ ${JSON.stringify(khop?.ten)}`); continue; }
        if (!docSlideHoi(s)) { tuChoi++; if (mau.length < 12) mau.push(`từ chối: ${s.bo}`); }
        dai = Math.max(dai, s.bo.length);
        if (s === ds[0] && ngu === 'vi') { thu++; if (doanSlide(l.content, { bo: khop!.bo, so: khop!.so, goc: khop!.goc }, false)) coGiang++; }
        const k = khoaCacheCoVanTay(m.khoa, '00000000'); if (khoa.has(k)) lap++; khoa.add(k);
        if (ngu === 'vi') { const c = `slide:${s.bo}:${s.so}`.slice(0, 40).slice(0, 30); if (cu.has(c)) truoc++; cu.add(c); }
      }
      if (ngu === 'vi') slide += ds.length;
      trung += lap; if (lap) baiTrung++;
    }
    if (co) bai++;
  }
  for (const v of Object.values(x)) if (v && typeof v === 'object') doc(v, tep, qua);
};
for (const d of ['academy', 'courses', 'academy/_khoa-flm', 'academy/_muc0-flm', 'academy/_tu-soan']) {
  for (const f of readdirSync(path.join(GOC, d)).filter((x) => x.endsWith('.mjs'))) doc((await import(pathToFileURL(path.join(GOC, d, f)).href)).default, `${d}/${f}`);
}
console.log(`${bai} bài có slide, ${slide} slide · không nhận ra: ${khong} · trùng khoá: ${trung} (${baiTrung} bài) · cách cũ trùng: ${truoc} · mã bộ bị từ chối: ${tuChoi}, dài nhất ${dai} · slide đầu bài có chữ giảng: ${coGiang}/${thu}`);
mau.forEach((x) => console.log('  ', x));
process.exit(khong || trung || tuChoi ? 1 : 0);
