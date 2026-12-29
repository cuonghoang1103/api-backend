/**
 * Bài nghe riêng của mục Nghe (bảng lang_listening_items). Phần soạn thêm (tựa Việt, người nói, từng lời có cách đọc, bảng từ) nằm ở
 * `questions[0].soan`, do scripts/ctlanguage/baiNgheGoi.mjs đóng gói. Bài cũ không có thì trang hiện như trước. Tệp thuần, có test.
 */
import { boDoc, type NnDoc, type TuDoc } from './baiDoc';
import type { ListeningItem, ListeningQuestion } from '@/types/language';

export interface NguoiNoi { ma: string; ten: string; giong: string }
export interface LoiNoi { ai: string; /** có ngoặc cách đọc */ t: string; v: string }
export interface HoiThoai { nguoi: NguoiNoi[]; dong: LoiNoi[] }
export interface BaiNgheMo { tuaViet?: string; gioiThieu?: string; hoiThoai?: HoiThoai; tuVung: TuDoc[] }

const chuoi = (x: unknown): x is string => typeof x === 'string' && x.trim() !== '';
const bo = (s: string) => s.replace(/\s+/g, '');
/** Lời trơn của một hội thoại, đúng dạng script nạp ghi vào `transcript`. */
export const loiTron = (h: HoiThoai): string => h.dong.map((x) => `${boDoc(h.nguoi.find((n) => n.ma === x.ai)?.ten ?? x.ai)}：${boDoc(x.t)}`).join('\n');

/** Một lời để đưa cho bộ phát. Tiếng Nhật giữ ngoặc furigana: bộ phát tự bỏ, riêng cụm có chữ số thì đọc theo kana cho đúng. */
export const clipLoi = (h: HoiThoai, x: LoiNoi, nn: NnDoc): { text: string; voice: string } => ({ text: nn === 'ja' ? x.t : boDoc(x.t), voice: h.nguoi.find((n) => n.ma === x.ai)!.giong });

/** Câu hỏi để hiện: ưu tiên bản có cách đọc, trừ chỗ chữ trơn đã bị sửa ở trang quản trị. Thứ tự lựa chọn giữ nguyên, chấm theo `correctIndex`. */
export function cauCoCachDoc(q: ListeningQuestion): { question: string; options?: string[] } {
  const lay = (tron: string, doc: string | undefined) => (chuoi(doc) && boDoc(doc) === tron ? doc : tron);
  return { question: lay(q.question, q.doc?.question), options: q.options?.map((o, i) => lay(o, q.doc?.options?.[i])) };
}

export function moBaiNghe(bai: Pick<ListeningItem, 'transcript' | 'questions'>): BaiNgheMo {
  const s = (Array.isArray(bai.questions) ? bai.questions[0]?.soan : undefined) as (Partial<HoiThoai> & { v?: number; tuaViet?: string; gioiThieu?: string; tuVung?: TuDoc[] }) | undefined;
  if (!s || s.v !== 1) return { tuVung: [] };
  const ra: BaiNgheMo = {
    tuaViet: chuoi(s.tuaViet) ? s.tuaViet : undefined, gioiThieu: chuoi(s.gioiThieu) ? s.gioiThieu : undefined,
    tuVung: (Array.isArray(s.tuVung) ? s.tuVung : []).filter((t) => chuoi(t?.chu) && chuoi(t?.nghia)),
  };
  if (Array.isArray(s.nguoi) && Array.isArray(s.dong) && s.dong.length) {
    const h = { nguoi: s.nguoi, dong: s.dong };
    const du = h.nguoi.every((n) => chuoi(n?.ma) && chuoi(n?.ten) && chuoi(n?.giong)) && h.dong.every((x) => chuoi(x?.t) && chuoi(x?.v) && h.nguoi.some((n) => n.ma === x.ai));
    // Có người sửa lời ở trang quản trị thì lời trong gói đã cũ: dùng lời trơn, đừng đọc câu cũ.
    if (du && bo(loiTron(h)) === bo(bai.transcript ?? '')) ra.hoiThoai = h;
  }
  return ra;
}
