/**
 * CỔNG AI BÁO HỎNG BẰNG NHIỀU KIỂU (24/12/2026) — chỗ duy nhất nhận ra chúng. THUẦN, không đụng mạng.
 *
 * Cổng trung gian hết tiền hay hết hạn khoá không phải lúc nào cũng trả mã lỗi: có lúc là HTTP 200 kèm một câu tiếng Anh
 * ("Insufficient balance, please top up"). Không nhận ra thì câu đó tới tay người học như một câu trả lời.
 */

/**
 * Cổng trả về một CÂU BÁO LỖI dưới dạng câu trả lời. Chỉ xét câu NGẮN (câu trả lời thật dài hơn nhiều) và mẫu tiếng Anh/Trung của cổng bán lại.
 */
export function laCauLoiCong(text: string): boolean {
  const t = (text ?? '').trim();
  if (!t || t.length > 400) return false;
  return /verify your email|email (is )?not verified|insufficient (balance|quota|credits?)|quota (has been )?exceeded|account (is |has been )?(suspended|disabled|banned)|invalid (api )?key|(key|subscription|plan) (is |has )?expired|no available channel|please (log ?in|sign ?in|top ?up|recharge)|余额不足|额度不足|请先验证/i.test(t);
}

/** Chữ có dấu tiếng Việt: câu của cổng không bao giờ có, nên có dấu là câu trả lời thật ("Lỗi invalid API key là do…"). */
const CO_DAU = /[ăâđêôơưáàảãạắằẳẵặấầẩẫậéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]/i;
/** Như trên, chặt hơn, cho những việc trả lời tự do (chat, gia sư): câu ngắn và không có dấu tiếng Việt. */
export const laCauLoiTraLoiTuDo = (text: string): boolean => (text ?? '').trim().length <= 240 && !CO_DAU.test(text) && laCauLoiCong(text);

/** Lỗi không tự khỏi sau một phút: hết tiền, khoá sai, khoá hết hạn. `thong` là chữ cổng trả kèm, có thể trống. */
export function laLoiTienHoacKhoa(status: number | undefined | null, thong = ''): boolean {
  if (status === 401 || status === 402 || status === 410) return true;
  return /insufficient[ _](user[ _])?(balance|quota|credits?)|credit balance is too low|(key|subscription|plan) (is |has )?expired|invalid (x-)?(api[ _-]?)?key|余额不足|额度不足/i.test(thong);
}

const KHA_NGHI = /verif|insufficient|quota|balance|credit|account|key|channel|log ?in|sign ?in|top ?up|recharge|expired|suspend|余额|额度|验证/i;
/**
 * Giữ lại phần đầu của câu đang chảy tới khi chắc nó không phải câu báo lỗi của cổng. Câu tiếng Việt được thả ở chữ có dấu đầu tiên;
 * câu tiếng Anh chờ 60 ký tự, chỉ giữ lâu hơn (tối đa 240) khi có chữ đáng ngờ.
 */
export class GiuDauCau {
  private giu = ''; private thaRoi = false;
  day(t: string): string {
    if (this.thaRoi) return t;
    this.giu += t;
    if (!CO_DAU.test(this.giu) && this.giu.length <= 240 && (this.giu.length < 60 || KHA_NGHI.test(this.giu))) return '';
    return this.tha();
  }
  /** Phần còn giữ khi luồng đã xong. */
  tha(): string { this.thaRoi = true; const s = this.giu; this.giu = ''; return s; }
}
