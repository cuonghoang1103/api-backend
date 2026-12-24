/**
 * KIỂU CÂU HỎI cần cách đáp riêng (24/12/2026): hỏi hai vế, hỏi xác nhận tin đồn, xin định hướng học. Chỉ nhận diện và đưa đúng dữ kiện vào lời dặn;
 * không gọi AI, không ném.
 */
import { boDau } from './chatWeb.js';
import { rutGon, soKhoaToiDa, timDich } from './loTrinh.js';

const GOC = 'https://cuongthai.com'; const chuan = (s: string) => boDau(s).replace(/['’-]/g, ' ').replace(/\s+/g, ' ');
const LA_HOI = /\b(gi|nao|sao|khong|ko|chua|bao nhieu|may|dau|the nao|kieu gi|ra sao|ai|lam sao|la gi|cho (minh|em|toi)|giup|xin|what|how|where|when|which|who|why|is|are|can|does|do|should)\b|\?/;
/** THUẦN: tách câu thành các vế đều là câu hỏi. Dưới hai vế ⇒ rỗng. */
export function tachVe(cau: string): string[] {
  if (cau.length > 600 || cau.includes('```') || /\bA[.)].{1,80}\bB[.)]/.test(cau)) return [];
  const ds = cau.split(/[?!\n;]+|,\s+(?=(?:với lại|và|còn|rồi|thế|and|also|plus|then|mà)\s)|,\s+(?=[^,]{12,})|\s(?=(?:với lại|còn|and (?:how|what|where|which|is|does|can|do)|và (?:học|làm|ở|có|cách|nên|khoá|web|giá|xoá|tải|cài|bao|mấy|link|địa chỉ|ai|khi|sao))\s)/iu)
    .map((x) => x.replace(/^\s*(?:với lại|và|còn|rồi|thế|and|also|plus|then|mà)\s+/iu, '').trim()).filter((x) => x.split(/\s+/).length >= 2);
  const hoi = ds.filter((x) => LA_HOI.test(chuan(x))); return hoi.length >= 2 ? hoi.slice(0, 4) : [];
}
export function khoiNhieuVe(cau: string): string {
  const ds = tachVe(cau); if (ds.length < 2) return '';
  return `\n## Câu hỏi có ${ds.length} vế\n${ds.map((x, i) => `${i + 1}) ${x.slice(0, 200)}`).join('\n')}\nTrả lời ĐỦ từng vế, theo đúng thứ tự, mỗi vế ít nhất một câu có nội dung (kèm link nếu là chuyện trên web). Vế nào không có dữ kiện thì nói rõ riêng vế đó, đừng bỏ qua. Trước khi kết thúc, soát lại đã đủ ${ds.length} vế chưa.\n`;
}

const TIN_DON = /\b(nghe (noi|don|bao|dau|ke|thay)|don (la|rang|dai|nhau)|dong|thay (bao|noi|don|ke|quang cao)|(ban|thay|co|nguoi ta|ai do|mn|may dua|dua ban) .{0,12}(bao|noi|ke|khang dinh)( la| rang)?|hinh nhu|co phai|phai khong|phai ko|dung khong|dung ko|co dung|that (ha|a|khong)|chac la|tuong la|i (heard|read|thought)|someone (said|told)|people say|is it true|rumou?r|right$|correct$)\b/;
/** Câu mong được xác nhận: chữ đầu phải là có hay không. */
export function khoiXacNhan(cau: string): string {
  const t = chuan(cau).replace(/[?!.]/g, ' ').replace(/\s+/g, ' ').trim(); if (t.length > 400 || !TIN_DON.test(t)) return '';
  return '\n## Người hỏi muốn xác nhận một điều họ nghe được\nTách riêng điều họ khẳng định, đối chiếu với dữ kiện ở trên (hoặc hiểu biết của bạn nếu là kiến thức chung). Điều đó SAI, dù chỉ sai một phần quan trọng ⇒ chữ ĐẦU TIÊN của câu trả lời phải là "Không" (tiếng Anh: "No"), rồi nói điều đúng. ĐÚNG ⇒ mở bằng "Đúng" ("Yes"). Không có dữ kiện ⇒ mở bằng "Mình chưa chắc" ("I am not sure") và chỉ chỗ kiểm. '
    + 'Lượt này KHÔNG mở bằng lời chào, lời khen, biểu tượng hay "Câu này hay nè"; không viết "Chưa đâu", "Không hẳn", "Not yet" thay cho "Không", "No".\n';
}

const XIN_BAI = /\b(bai (nao|gi|hoc nao|viet nao|giang)|(co|cho|xin|tim|kiem|doc|hoc|coi|xem|mo) .{0,24}\b(bai|lesson|chuong|phan)\b|hoc (o )?(dau|cho nao|phan nao|cai gi|khoa nao)|cho (nao )?(hoc|day)|(day|noi|chi) (ve |cach )?.{0,30}\b(khong|ko|k|chua|dau)$|which (lesson|course|chapter)|(any|a) (lesson|course)|where (can|do|should) i (learn|read|study))\b/;
/** Xin chỗ học: nhắc sát câu hỏi là phải có bài thật. */
export function khoiXinBai(cau: string): string {
  return cau.length <= 500 && XIN_BAI.test(chuan(cau).replace(/[?!.]/g, ' ').replace(/\s+/g, ' ').trim()) ? '\n## Người hỏi cần chỗ học\nCâu trả lời PHẢI có ít nhất một bài hoặc khoá cụ thể: link có sẵn trong các khối trên, hoặc ký hiệu [[tim: thuật ngữ | cách gọi khác | English term]] viết đúng y như vậy. Họ hỏi BÀI thì phải tới đúng bài (link có lessonId, hoặc ký hiệu tìm bài), chỉ đưa tên khoá là chưa đủ. Không kết thúc bằng câu hỏi lại khi đã đoán được chủ đề.\n' : '';
}

/** Xin định hướng ⇒ đường đi tới khoá chính. */
export function khoiLoTrinh(cau: string, o: { cauTruoc?: string } = {}): string {
  let ds = timDich(chuan(cau)); if (!ds.length && o.cauTruoc && cau.split(/\s+/).length <= 10) ds = timDich(`${chuan(o.cauTruoc)} ${chuan(cau)}`).filter(() => /\b(hoc|khoa|truoc|sau|tiep|bat dau|start|next|first|then)\b/.test(chuan(cau))); if (!ds.length) return '';
  const n = soKhoaToiDa(chuan(cau));
  return `\n## Đường học tới khoá chính\n${ds.map((d) => `Muốn ${d.vi} (${d.en}), ${n ? `chỉ ${n} khoá thì chọn đúng các khoá này` : 'học theo thứ tự'}: ${rutGon(d, n).map((k, i) => `${i + 1}. ${GOC}/courses/${k}`).join(' → ')}.${d.roadmap ? ` Bản đồ đầy đủ: ${GOC}/roadmap/${d.roadmap}.` : ''}${d.them ? ` ${d.them}` : ''}`).join('\n')}\n`
    + 'Trả lời bằng các khoá này, đúng thứ tự, mỗi khoá một dòng kèm link và một câu vì sao học nó lúc này. Khoá chính của đích đến là ' + ds.map((d) => d.chinh.slice(0, n ?? 2).join(', ')).join('; ') + ': LUÔN phải có trong câu trả lời, kể cả khi người hỏi giới hạn số khoá hay thời gian (khi đó bỏ bớt khoá nền). Người hỏi đã biết phần nào thì bỏ qua phần đó và bắt đầu từ bước kế tiếp. Đây là gợi ý của bạn: nói "mình gợi ý". Khoá nào bản đồ web ghi ĐANG SOẠN thì nói rõ; khoá không ghi như vậy là đã đủ bài.\n';
}
