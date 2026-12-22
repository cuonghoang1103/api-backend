/**
 * Ba câu tự kiểm tra của một bài, chọn từ quiz của chính chương đó (câu và lời giải lấy nguyên văn, không soạn mới). THUẦN.
 * Mỗi câu về với MỘT bài: bài được lời giải gọi tên ("Bài 8.3"), không thì bài có nhiều chữ riêng trùng nhất. Không rõ
 * ràng thì bỏ — hỏi lạc bài tệ hơn không hỏi.
 */
import { pickLang } from '../../../utils/songNgu.js';
import { noiMu, soMu } from './dom.js';
import { laTiengViet } from './rut.js';
import type { CauHoiBai } from './kieu.js';

export interface CauQuiz { question?: string; options?: unknown[]; correctIndex?: number; correctIndexes?: number[]; explanation?: string; code?: string }
export interface BaiTim { id: number; so: string | null; chu: string }

/** Đề hay phương án gọi nhau bằng chữ cái ("cả A và B", "đáp án C") ⇒ rời khỏi thứ tự gốc là sai. */
const GOI_CHU_CAI = /(?:đáp án|phương án|câu|option|answer)\s+[A-E]\b|\b[A-E]\s+(?:và|or|and|hoặc)\s+[A-E]\b|tất cả (?:các )?(?:đáp án|phương án|ý)|all of the above|none of the above/i;
const BO = new Set('một những được không trong ngoài này kia khi thì là của và cho với các có phải đúng sai nào điều gì vì sao như thế sau trước đây đó dùng chạy viết bài chương câu cách nhất the and for with that this what which when from your you are not how why does'.split(' '));
/** Quiz viết cả thẻ HTML lẫn dấu ngược: đưa về chữ thường với mã giữa hai dấu `…`. */
const sach = (s: string) => noiMu(s.replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, '`$1`').replace(/<br\s*\/?>/gi, ' ').replace(/<(sup|sub)>([^<>]*)<\/\1>/gi, (_, the: string, s: string) => soMu(s, the.toLowerCase() === 'sup'))).replace(/<(strong|b|em|i|span|p|u|small)(?:\s[^<>]*)?>([^<>]*)<\/\1>/gi, '$2')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const CO_DAU = /[ăâđêôơưàáạảãầấậẩẫằắặẳẵèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]/i;
/** Câu tiếng Việt mà lời giải hay cả bộ phương án dài còn nguyên tiếng Anh ⇒ bản dịch thiếu. */
const lanNgon = (hoi: string, dapAn: string[], vi: string) => !CO_DAU.test(hoi) || (vi !== '' && !CO_DAU.test(vi)) || (dapAn.some((d) => d.split(' ').length >= 5) && !dapAn.some((d) => CO_DAU.test(d)));
const tuCua = (s: string) => new Set((s.toLowerCase().match(/[\p{L}\p{N}_][\p{L}\p{N}_./:-]{2,}/gu) ?? []).map((w) => w.replace(/[./:-]+$/, '')).filter((w) => w.length > 2 && !BO.has(w)));

export function chonCauHoi(quiz: readonly CauQuiz[], bai: readonly BaiTim[], ngon: 'vi' | 'en'): Map<number, CauHoiBai[]> {
  const tuBai = bai.map((b) => ({ b, tu: tuCua(b.chu) }));
  const soBaiCo = new Map<string, number>();
  for (const { tu } of tuBai) for (const w of tu) soBaiCo.set(w, (soBaiCo.get(w) ?? 0) + 1);
  const gom = new Map<number, { diem: number; c: CauHoiBai }[]>();
  const thay = new Set<string>();
  for (const q of quiz) {
    const hoi = sach(pickLang(q.question, ngon));
    const dapAn = (q.options ?? []).map((o) => (typeof o === 'string' ? sach(pickLang(o, ngon)) : ''));
    // Lời giải của quiz mở bằng nhãn "EN:" / "VI:" — nhãn cho người soạn, không cho người học.
    const vi = sach(pickLang(q.explanation, ngon)).replace(/^(?:EN|VI)\s*:\s*/, '');
    if (!hoi || thay.has(hoi) || q.code || hoi.length > 320 || dapAn.length < 2 || dapAn.length > 6 || dapAn.some((d) => !d || d.length > 220) || new Set(dapAn).size !== dapAn.length) continue;
    if ((q.correctIndexes?.length ?? 1) > 1 || !(typeof q.correctIndex === 'number' && q.correctIndex >= 0 && q.correctIndex < dapAn.length)) continue;
    if (GOI_CHU_CAI.test(`${hoi} ${dapAn.join(' ')} ${vi}`) || /```|<pre|\n.*\n/.test(hoi)) continue;
    if (ngon === 'vi' && lanNgon(hoi, dapAn, vi)) continue;
    if (ngon === 'en' && [hoi, vi, ...dapAn].some(laTiengViet)) continue;
    thay.add(hoi);
    const toan = `${hoi} ${dapAn[q.correctIndex]} ${vi}`;
    const goi = [...toan.matchAll(/(?:Bài|Lesson)\s+(\d{1,2}\.\d{1,2})/gi)].map((m) => m[1]);
    const tu = tuCua(toan);
    const diem = tuBai.map(({ b, tu: tb }) => {
      let d = b.so && goi.includes(b.so) ? 20 : 0;
      for (const w of tu) if (tb.has(w)) d += 1 / (soBaiCo.get(w) ?? 1) ** 2;
      return { id: b.id, d };
    }).sort((x, y) => y.d - x.d);
    const nhat = diem[0];
    if (!nhat || nhat.d < 2 || nhat.d < (diem[1]?.d ?? 0) * 1.4) continue;
    gom.set(nhat.id, [...(gom.get(nhat.id) ?? []), { diem: nhat.d, c: { hoi, dapAn, dung: q.correctIndex, vi } }]);
  }
  // Dưới hai câu thì chưa thành phần tự kiểm tra.
  return new Map([...gom].filter(([, ds]) => ds.length >= 2).map(([id, ds]) => [id, ds.sort((a, b) => b.diem - a.diem).slice(0, 3).map((x) => x.c)]));
}
