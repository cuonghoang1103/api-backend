/**
 * KÝ HIỆU TÌM BÀI TRONG CÂU TRẢ LỜI (24/12/2026): model viết `[[tim: rate limiting | giới hạn tần suất]]`, máy chủ thay bằng tên và link bài thật.
 *
 * Người đang vướng tả triệu chứng bằng lời đời thường, bộ tìm theo chữ không nối được với tên bài. Model thì gọi đúng tên khái niệm ngay, chỉ không biết link.
 * Để nó nêu từ khoá, máy tra kho: không thêm lượt gọi AI, không thêm độ trễ, không có link bịa. Đã đo cách "hỏi model rẻ trước để tách từ khoá" ngày
 * 24/12/2026: các cổng đang có mất 2,2 tới 10,9 giây, quá chậm để đứng trước mỗi câu trả lời.
 */
import { pickLang } from '../../utils/songNgu.js';
import { khoHienCo, laMaMon, linkBai, linkKhoa, type KhoChuDe } from '../search/khoaTheoChuDe.js';
import { tachTu } from '../search/bm25.js';

const KY = /\[\[ ?(tim|mon) ?(?:@ ?([\w-]{1,120}))? ?:([^\]\n]{1,300})\]\]/gi;
const sach = (s: string) => s.replace(/[[\]\n]/g, ' ').replace(/\s+/g, ' ').trim();
const PHU = /\b(quiz|slide|kiem tra|tu kiem|checkpoint|khoi dong|moc du an|project milestone|bat dau tai day|start here|cau hoi)\b/; const LAB = /^\W*(lab|moc)\b/;

/** THUẦN: bài khớp nhất với các cách gọi. Tên bài phải chứa trọn ít nhất một cụm. */
export function timBai(kho: KhoChuDe, cum: string[], o: { khoa?: string; en?: boolean } = {}): { slug: string; id: number; ten: string; khoa: string } | null {
  const cach = cum.map((c) => tachTu(c, false)).filter((c) => c.length && c.length <= 6); if (!cach.length) return null;
  const iKhoa = o.khoa ? kho.khoa.findIndex((k) => k.slug === o.khoa) : -1; if (o.khoa && iKhoa < 0) return null;
  const diem = new Map<number, number>();
  for (const [i, c] of cach.entries()) for (const r of kho.chiMuc.tim([{ cach: [c] }], 200)) { const t = kho.tai[r.doc]!; if (!t.bai || (iKhoa >= 0 && t.khoa !== iKhoa)) continue; diem.set(r.doc, (diem.get(r.doc) ?? 0) + r.diem * (i === 0 ? 1.2 : 1)); }
  const ds = [...diem].map(([doc, d]) => {
    const t = kho.tai[doc]!; const k = kho.khoa[t.khoa]!; const ten = new Set(tachTu(t.bai!.ten.replace('|||', ' '))); const trungTen = cach.filter((c) => c.every((w) => ten.has(w))).length;
    // Trúng ngay ở TÊN bài thì hơn hẳn trúng ở phần ý chính; bài phụ, khoá còn khung, môn trường thì lùi lại.
    return { t, k, d: d * (1 + trungTen) * (PHU.test(tachTu(t.bai!.ten).join(' ')) ? 0.35 : LAB.test(tachTu(t.bai!.ten).join(' ')) ? 0.6 : 1) * (k.dangSoan ? 0.5 : 1) * (k.ma && !o.khoa ? 0.6 : 1), trungTen };
  }).sort((a, b) => b.d - a.d);
  const x = ds.find((y) => y.trungTen) ?? (o.khoa ? ds[0] : undefined); if (!x) return null;
  const l = o.en ? 'en' : 'vi'; return { slug: x.k.slug, id: x.t.bai!.id, ten: sach(pickLang(x.t.bai!.ten, l)), khoa: sach(pickLang(x.k.ten, l)) };
}

/** Môn Academy có tên khớp trọn một cách gọi; tên ngắn hơn thì sát hơn. */
function timMon(kho: KhoChuDe, cum: string[]): KhoChuDe['khoa'][number] | undefined {
  const cach = cum.map((c) => tachTu(c.trim(), false)).filter((c) => c.length); const ds = kho.khoa.filter((k) => k.ma).flatMap((k) => { const i = cach.findIndex((c) => c.every((w) => k.tuTen.has(w))); return i < 0 ? [] : [{ k, d: cach[i]!.length * 10 - k.tuTen.size - i - (k.dangSoan ? 3 : 0) }]; });
  return ds.sort((a, b) => b.d - a.d)[0]?.k;
}

/** THUẦN. */
export function thayKyHieu(s: string, kho: KhoChuDe | null, en = false): string {
  return s.replace(KY, (_ca, loai: string, khoaDich: string | undefined, noi: string) => {
    if (loai.toLowerCase() === 'mon') { const ma = noi.trim().toLowerCase(); const k = kho?.khoa.find((x) => laMaMon(x, ma)) ?? (kho ? timMon(kho, noi.split('|')) : undefined); if (!k && !/^[a-z]{2,4}\d{3}[a-z]?$/.test(ma)) return en ? '(I have not found an Academy subject with that name yet)' : '(mình chưa tìm ra môn nào tên như vậy bên Academy)'; return k ? `[${k.ma} ${sach(pickLang(k.ten, en ? 'en' : 'vi'))}](${linkKhoa(k.slug)})` : sach(noi); }
    const cum = noi.split('|').map((x) => x.trim()).filter(Boolean).slice(0, 6); const k = khoaDich ? kho?.khoa.find((x) => x.slug === khoaDich || laMaMon(x, khoaDich.toLowerCase())) : undefined;
    const b = kho ? (k ? timBai(kho, cum, { khoa: k.slug, en }) : null) ?? timBai(kho, cum, { en }) : null;
    if (b) return `[${b.ten}](${linkBai(b.slug, b.id)}) (${en ? 'course' : 'khoá'} ${b.khoa})`;
    return k ? `[${en ? 'the' : 'khoá'} ${sach(pickLang(k.ten, en ? 'en' : 'vi'))}${en ? ' course' : ''}](${linkKhoa(k.slug)})` : en ? `(I have not found a lesson named after "${sach(cum[0] ?? '')}" yet)` : `(mình chưa tìm ra bài mang tên "${sach(cum[0] ?? '')}")`;
  });
}
const COVI = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;
/** Bản chảy chữ: giữ lại khi "[[" chưa đóng. Ký hiệu của gia sư (`[[bai:12]]`) đi qua nguyên vẹn. */
export class KyHieuTim {
  private giu = ''; private vi = false; private chu = 0;
  private thay(s: string): string { this.chu += s.length; if (!this.vi && COVI.test(s)) this.vi = true; return s.includes('[[') ? thayKyHieu(s, khoHienCo(), !this.vi && this.chu > 0) : s; }
  day(t: string): string {
    this.giu += t; const i = this.giu.lastIndexOf('[['); const cho = i >= 0 && !this.giu.slice(i).includes(']]') && this.giu.length - i < 420 ? i : this.giu.endsWith('[') ? this.giu.length - 1 : this.giu.length;
    const ra = this.thay(this.giu.slice(0, cho)); this.giu = this.giu.slice(cho); return ra;
  }
  xong(): string { const s = this.giu; this.giu = ''; return s ? this.thay(s).replace(/\[\[ ?(tim|mon)[^\]]*$/i, '') : ''; }
}
