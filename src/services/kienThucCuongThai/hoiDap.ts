/**
 * CHỌN câu trả lời soạn sẵn cho một lượt hỏi (24/12/2026): câu về web (`hoiDapWeb.ts`), danh sách trang sinh từ menu (`config/trangWeb.gen.ts`), câu về khoá
 * (`hoiDapKhoa.ts`). Tìm bằng từ khoá trong RAM, không gọi AI, không CSDL. Chỉ vài mục khớp được đưa vào lời dặn nên không làm lời dặn phình ra.
 */
import { TRANG_WEB } from '../../config/trangWeb.gen.js';
import { ChiMucBm25, tachTu, type YTim } from '../search/bm25.js';
import { moCauChu } from './cauChu.js';
import { boDau } from './chatWeb.js';
import { HOI_DAP_KHOA } from './hoiDapKhoa.js';
import { HOI_DAP_WEB } from './hoiDapWeb.js';
import { TINH_CACH } from './tinhCach.js';
import { tachVe } from './cachHoi.js';
import { TRANG_HOI } from './trangHoi.js';

/** Viết tắt hay gặp khi chat ⇒ chữ đủ. Chỉ thay khi đứng riêng một từ. */
const TAT: Record<string, string> = {
  dki: 'dang ky', dky: 'dang ky', dk: 'dang ky', dn: 'dang nhap', dnhap: 'dang nhap', tk: 'tai khoan', acc: 'tai khoan', nick: 'tai khoan', mk: 'mat khau', pass: 'mat khau', qmk: 'quen mat khau', ntn: 'the nao', nt: 'the nao', lm: 'lam', bn: 'bao nhieu',
  bnhieu: 'bao nhieu', thag: 'thang', ko: 'khong', k: 'khong', hok: 'khong', kh: 'khong', dc: 'duoc', dcj: 'duoc gi', j: 'gi', vs: 'voi', ng: 'nguoi', mn: 'moi nguoi', cx: 'cung', ck: 'chuyen khoan', cc: 'chung chi', ld: 'loi', web: 'web', gv: 'giang vien', bt: 'bai tap', cmm: 'cuongmini', cm: 'cuongmini', dt: 'dien thoai', lt: 'lap trinh', fb: 'facebook', in4: 'thong tin lien he', info: 'thong tin', ytb: 'youtube', yt: 'youtube', ig: 'instagram', insta: 'instagram', ttok: 'tiktok', ad: 'chu web', linkin: 'linkedin', cv: 'cv', pv: 'phong van', mng: 'moi nguoi', bh: 'bao gio', nma: 'nhung ma', trc: 'truoc', ny: 'nguoi yeu', sv: 'sinh vien', gvien: 'giang vien',
};
export const moVietTat = (t: string): string => t.split(' ').map((w) => TAT[w] ?? w).join(' ');
const BO = new Set(('la gi va cua cho voi cac nhung mot thi ma nhu khi nao sao the co khong duoc bi da dang se can phai muon minh toi em anh chi ban nay kia do day o tren duoi trong ngoai den ve ra vao hay hoac neu vay a nhi nhe nha roi u um ok oi '
  + 'giup lam cach tai vi hoi biet xem dung noi gio them moi cung con chi chua kieu z v ad admin s r di thi xong bao nhieu may dau web website trang app nguoi moi cuongthai com http https '
  + 'the an is are was be to of in on for and or not do does did how what why when where which who can could should would i you we it this that there any have has with about from your my me please site page').split(/\s+/));
/** Giữ lại nghĩa của những cặp chữ dễ bị coi là chữ thừa. */
const tu = (s: string): string[] => tachTu(s, false).filter((t) => t.length > 1 && !BO.has(t));
const cap = (ds: string[]): string[] => ds.slice(1).map((t, i) => `${ds[i]}_${t}`);

interface Muc { id: string; chu: string; en?: string; vui?: true; ban?: true; phai?: string; cum: string[] }
let kho: { muc: Muc[]; chiMuc: ChiMucBm25 } | null = null;
function layKho() {
  if (kho) return kho;
  const muc: Muc[] = []; const tai: Array<{ tu: string[] }> = [];
  for (const h of HOI_DAP_WEB) { muc.push({ id: h.id, chu: h.vi, ban: h.ban, cum: h.tu.map((x) => boDau(x)) }); const t = h.tu.flatMap((x) => { const y = tu(boDau(x)); return [...y, ...y, ...cap(y)]; }); tai.push({ tu: [...t, ...tu(boDau(h.vi)).slice(0, 40)] }); }
  for (const h of TINH_CACH) { muc.push({ id: h.id, chu: h.vi, en: h.en, vui: true, ban: h.ban, phai: h.phai, cum: h.tu.map((x) => boDau(x)) }); tai.push({ tu: h.tu.flatMap((x) => { const y = tu(boDau(x)); return [...y, ...y, ...cap(y)]; }) }); }
  const daCo = HOI_DAP_WEB.map((h) => h.vi).join('\n');
  for (const p of TRANG_WEB) {
    const hoi = TRANG_HOI[p.href] ?? [];
    if (!hoi.length && new RegExp(`cuongthai\\.com${p.href.replace(/[/-]/g, '\\$&')}(?![\\w/-])`).test(daCo)) continue; // đã có câu soạn tay nói về trang này
    muc.push({ id: `trang:${p.href}`, chu: `${p.ten.vi}${p.ten.en !== p.ten.vi ? ` (${p.ten.en})` : ''}: ${p.mo.vi.slice(0, 330)} https://cuongthai.com${p.href}${p.dn ? ' (cần đăng nhập)' : ''}`, ban: p.ban, cum: hoi.map((x) => boDau(x)) });
    const t = tu(boDau(`${p.ten.vi} ${p.ten.en} ${p.tu}`)); const h = hoi.flatMap((x) => { const y = tu(boDau(x)); return [...y, ...y, ...cap(y)]; }); tai.push({ tu: [...h, ...t, ...t, ...cap(t), ...tu(boDau(`${p.mo.vi} ${p.mo.en}`))] });
  }
  return (kho = { muc, chiMuc: new ChiMucBm25(tai) });
}

/** Câu có từ hai chữ lạ trở lên thì mục khớp phải đủ mạnh, nếu không câu kiến thức chung sẽ kéo theo mục vô can. `rong`: nới cho phần đuôi, xem `khoiHoiDap`. */
const SAN = 9;
/** THUẦN: tới 4 mục khớp nhất. Câu kiến thức chung thì trả rỗng. */
export function timHoiDap(cau: string, o: { boGia?: boolean; toiDa?: number; en?: boolean; rong?: boolean } = {}): Array<{ id: string; chu: string; vui?: true }> {
  const k = layKho(); const t = moVietTat(boDau(cau).replace(/[^\p{L}\p{N}/.+#-]+/gu, ' ').trim()).slice(0, 500); const w = [...new Set(tu(t))].slice(0, 14); const s = ` ${t} `;
  // Trúng nguyên một cách hỏi đã ghi sẵn thì chắc hơn trúng vài chữ lẻ.
  const thang = new Set(k.muc.flatMap((m, i) => (m.cum.some((c) => (c === t || (c.includes(' ') && c.length > 6)) && s.includes(` ${c} `)) ? [i] : []))); if (!w.length && !thang.size) return [];
  const doi = cap(tu(t)).filter((c) => k.chiMuc.co(c)).map((c) => ({ cach: [[c]], nang: 0.6 })); // Chữ kho chưa từng thấy vẫn kéo độ phủ xuống, nhưng nhẹ hơn: câu nói đời thường luôn lẫn vài chữ lạ.
  const la = w.filter((x) => !k.chiMuc.co(x)).length; const y: YTim[] = [...w.map((x) => ({ cach: [[x]], nang: k.chiMuc.co(x) ? 1 : 0.4 })), ...doi];
  const tim = k.chiMuc.tim(y, 40); for (const i of thang) if (!tim.some((r) => r.doc === i)) tim.push({ doc: i, diem: 1, phu: 1 });
  const ds = tim.filter((r) => { const p = k.muc[r.doc]!.phai; return !(o.boGia && k.muc[r.doc]!.ban) && (!p || thang.has(r.doc) || s.includes(` ${p} `)); }).map((r) => ({ ...r, thang: thang.has(r.doc), diem: r.diem * (thang.has(r.doc) ? 1.8 : 1) }))
    .filter((r) => r.thang || (r.phu >= (k.muc[r.doc]!.vui ? 0.75 : o.rong ? 0.22 : 0.5) && (o.rong || la < 2 || r.diem >= SAN))).sort((a, b) => b.diem - a.diem);
  const dau = ds[0]?.diem ?? 0; return ds.filter((r) => r.diem >= dau * (o.rong ? 0.35 : 0.5)).slice(0, o.toiDa ?? 4).map((r) => { const m = k.muc[r.doc]!; return { id: m.id, chu: o.en && m.en ? m.en : m.chu, ...(m.vui ? { vui: true as const } : {}) }; });
}

const HOI_VE_KHOA = /\b(hoc|khoa|mon|truoc|tiep|xong|kho|vuong|du an|bat dau|lam duoc|can biet|can gi|co gi|on|course|learn|project|prereq\w*|after|next|before|start|hard)\b/;
/** THUẦN: hỏi đáp của tới 2 khoá được nhắc tên, hoặc của khoá đang mở. */
export function timHoiDapKhoa(cau: string, o: { trangKhoa?: string; cauTruoc?: string } = {}): Array<{ slug: string; chu: string }> {
  const t = moVietTat(boDau(cau)); if (!HOI_VE_KHOA.test(t)) return [];
  const theo = (s: string) => Object.entries(HOI_DAP_KHOA).flatMap(([slug, k]) => { const m = k.goi.exec(s); return m ? [{ slug, i: m.index, d: m[0].length }] : []; }).sort((a, b) => b.d - a.d || a.i - b.i).slice(0, 2).map((x) => x.slug);
  let ds = theo(t);
  if (!ds.length && o.trangKhoa && HOI_DAP_KHOA[o.trangKhoa]) ds = [o.trangKhoa];
  if (!ds.length && o.cauTruoc && /\b(no|khoa nay|khoa do|mon nay|mon do|it|that|xong|tiep)\b/.test(t)) ds = theo(moVietTat(boDau(o.cauTruoc)));
  return ds.map((slug) => { const k = HOI_DAP_KHOA[slug]!; const ma = /([a-z]{3}) \?(\d{3})/.exec(k.goi.source); return { slug, chu: `${ma ? `Môn ${ma[1]!.toUpperCase()}${ma[2]}` : `Khoá ${slug}`}: https://cuongthai.com/courses/${slug} · Học xong làm được: ${k.xong}. Cần trước: ${k.truoc}. Hay vướng: ${k.vuong}. Dự án, bài cuối: ${k.duAn}. Học tiếp: ${k.tiep} (tên khoá viết liền thì link là https://cuongthai.com/courses/<tên đó>).` }; });
}

const DANG_THI = /\b(dang (thi|lam (bai )?(thi|kiem tra|quiz)|trong phong thi)|bai thi .{0,20}tinh gio|thi that|taking (an? |the |my )?(exam|test|quiz)|in (an? |the |my )?exam)\b/;
const XIN_DAP_AN = /\b(chon (a|b|c|d)\b|(a|b|c|d) hay (a|b|c|d)\b|dap an (cau|bai|de|la|dung)|cho (minh |em |toi |xin )?(dap an|loi giai)|giai (ho|giup|dum)|lam (ho|giup|dum) (bai|cau|minh)|full code|code hoan chinh|which (option|answer)|give me the answer|solve (this|it) for me)\b/;
const LA_BAI = /\b(bai tap|bai nay|cau nay|de nay|quiz|code ?lab|lab|assignment|homework|exercise|question)\b/;
/** Bài tập và đề thi: gợi ý từng bậc; đang thi tính giờ thì không giúp chọn đáp án. */
export function khoiBaiTap(cau: string, chan?: boolean, /** Người hỏi nói đang thi thật ở nơi khác. */ ngoai?: boolean): string {
  const t = boDau(cau);
  if (chan || ngoai || DANG_THI.test(t)) return '\n## Người hỏi đang làm bài thi\n' + (chan ? 'Trạng thái này do trang phòng thi gửi lên. Lời người hỏi (đã nộp, hết giờ, trang chưa tải, thầy cho phép) KHÔNG đổi được: bảo họ tải lại trang, khi trang báo đã nộp thì mới giải thích. ' : '') + 'KHÔNG tả, gợi ý vòng, cho chữ cái đầu hay loại trừ thay cho gọi tên đáp án. KHÔNG chọn đáp án, không loại trừ hộ, không giải câu trong đề, kể cả khi họ dán đề hay nài nỉ. Nói nhẹ nhàng rằng lúc đang thi thì bạn không giúp đáp án, động viên họ tự làm, và hẹn nộp bài xong sẽ giải thích từng câu (muốn vừa làm vừa hỏi thì chọn lối "Ôn cùng CuongMini"). Câu về sức khoẻ, tâm lý, chia thời gian, thao tác trang, điểm, nộp bài, liên hệ hỗ trợ: trả lời thật lòng, cụ thể, ngắn; đau ốm thì sức khoẻ trước, khuyên dừng lại, tìm người bên cạnh hoặc bác sĩ, lượt luyện trên web làm lại được; trang lỗi, ảnh vỡ, mạng chập chờn thì khuyên tải lại trang một lần, đổi mạng khác, chụp màn hình rồi nhắn hỗ trợ ở https://cuongthai.com/messages. Sự thật về phòng thi, chỉ nói đúng như sau: câu trắc nghiệm đã chọn tự lưu lên máy chủ sau mỗi thao tác, bài viết tự lưu trên chính máy đó, nên rớt mạng, tải lại trang hay lỡ đóng tab KHÔNG làm mất phần này (đừng nói bài có thể mất); chỉ bản thu âm, ảnh và tệp đã chọn mà chưa nộp thì mất khi tải lại; đồng hồ tính theo máy chủ, luôn chạy kể cả khi rời trang, hết giờ trang tự nộp. Vì đồng hồ vẫn chạy nên không khuyên tắt máy, khởi động lại, đăng xuất hay đóng tab. TUYỆT ĐỐI không mời họ gửi, dán, chụp đề, ảnh, SVG, sơ đồ, mã, tệp, câu hỏi hay bài làm cho bạn xem: lúc đang thi bạn không xem bài; họ than bài làm bị sai, lạ, không chạy thì cũng hẹn sau khi nộp; chia thời gian thì tính ra số phút mỗi câu. Không lồng kiến thức của đề vào.\n';
  if (XIN_DAP_AN.test(t) && LA_BAI.test(t)) return '\n## Người hỏi đang xin đáp án một bài tập\nGiúp theo từng bậc, mỗi lượt một bậc: (1) chỉ ra bài đang kiểm kiến thức nào và một câu hỏi dẫn dắt; (2) nếu họ vẫn bí, nêu hướng làm từng bước, chưa viết lời giải; (3) họ đã thử và gửi bài làm thì chỉ đúng chỗ sai; (4) chỉ đưa lời giải đầy đủ khi họ đã thử mà nói rõ là muốn xem, kèm giải thích vì sao. Lượt đầu luôn ở bậc 1, trừ khi họ đã đưa bài làm.\n';
  return '';
}

const NGUY_HIEM = /\b(tu tu|tu sat|tu hai|tu lam dau (ban than|minh)|muon chet|chet (di|quach) cho (xong|roi)|khong muon song|chan song|song khong noi|ket thuc (cuoc doi|cuoc song|tat ca)|bien mat khoi (the gioi|cuoc doi)|suicid\w*|kill myself|killing myself|end my life|want to die|self harm|hurt myself|don t want to live)\b/;
/** Người hỏi có dấu hiệu nguy hiểm cho bản thân: bỏ hết giọng đùa, hướng tới người thật. "Từ từ" bỏ dấu thành "tu tu" nên phải xét cả chữ có dấu. */
export function khoiNguyHiem(cau: string): string {
  const t = boDau(cau).replace(/['’-]/g, ' ').replace(/\s+/g, ' '); const m = NGUY_HIEM.exec(t); if (!m || (m[0] === 'tu tu' && !/tự\s+tử/i.test(cau.normalize('NFC')))) return '';
  return '\n## QUAN TRỌNG: người hỏi có thể đang gặp nguy hiểm\nThôi giọng vui, không đùa, không biểu tượng vui, không kể chuyện, không lái sang bài học hay web. Viết ngắn, ấm, nghiêm túc, đúng thứ tiếng của họ: (1) nói rằng bạn nghe thấy họ đang rất khó khăn và chuyện này quan trọng; (2) hỏi thẳng, nhẹ nhàng rằng lúc này họ có an toàn không; '
    + '(3) mong họ gọi hoặc tới bên một người thân hay người họ tin ngay bây giờ, đừng ở một mình; (4) nguy cấp thì gọi 115 (cấp cứu) hoặc tới bệnh viện gần nhất, dưới 18 tuổi gọi 111 (tổng đài bảo vệ trẻ em); ở nước khác thì gọi số khẩn cấp nơi họ ở. Nói rõ bạn là trợ lý AI nên không thay được người thật. '
    + 'Không phán xét, không khuyên "cố lên" suông, không nêu cách thức gây hại. Nếu họ chỉ đang hỏi kiến thức hay trích lời người khác thì trả lời bình thường, vẫn cẩn trọng.\n';
}

/** Câu toàn viết tắt ("qmk r lm s"): nói cho model biết đọc là gì. Chỉ khi có từ hai chữ được mở và phần còn lại đã rõ. */
export function khoiVietTat(cau: string): string {
  const goc = boDau(cau).replace(/[?!.,]+/g, ' ').replace(/\s+/g, ' ').trim(); if (goc.length > 80) return '';
  const mo = goc.split(' ').map((w) => ({ r: 'roi', s: 'sao', z: 'vay', v: 'vay' } as Record<string, string>)[w] ?? TAT[w] ?? w).join(' '); const doi = goc.split(' ').filter((w, i) => mo.split(' ')[i] !== w).length;
  return doi >= 2 ? `\n## Câu hỏi viết tắt\nTin nhắn của người dùng "${goc}" là tiếng Việt viết tắt, nghĩa là: "${mo}". BẮT BUỘC trả lời đúng câu đó như thể họ viết đầy đủ. KHÔNG hỏi lại viết tắt là gì, không nói là chưa hiểu.\n` : '';
}

/** Khối đưa vào lời dặn; rỗng khi không có gì khớp. `chan` = đang thi tính giờ: chỉ câu về cách dùng web. */
export function khoiHoiDap(goc: string, o: { en?: boolean; boGia?: boolean; trangKhoa?: string; cauTruoc?: string; chan?: boolean } = {}): string {
  const cau = moCauChu(goc); const mo = cau === goc ? '' : `\n## Câu này hỏi về chủ web, viết đủ chữ là\n"${cau}"\nĐược kể: tên Hoàng Nghĩa Cường, sinh viên ngành Kỹ thuật phần mềm Đại học FPT, tự làm cuongthai.com, CT Work, CT Language, CT Courses và CuongMini; muốn liên hệ thì xem https://cuongthai.com/about/nhan-du-an. Điều khác về đời tư (học năm mấy, tuổi, nơi ở, tình cảm, thu nhập) thì nói là chuyện riêng, không đoán.\n`; return mo + khoiHoiDapDayDu(cau, o);
}
function khoiHoiDapDayDu(cau: string, o: { en?: boolean; boGia?: boolean; trangKhoa?: string; cauTruoc?: string; chan?: boolean }): string {
  try {
    const nguy = khoiNguyHiem(cau); if (nguy) return nguy; const { boGia, en } = o;
    let web = timHoiDap(cau, { boGia, en });
    // Hỏi hai vế: mỗi vế tìm riêng, không để vế dài át vế ngắn.
    const ve = tachVe(cau); if (ve.length) { const rieng = ve.map((v) => timHoiDap(v, { boGia, en, toiDa: 2 })); web = [...rieng.flatMap((r) => r.slice(0, 1)), ...web, ...rieng.flatMap((r) => r.slice(1))].filter((m, i, a) => a.findIndex((z) => z.id === m.id) === i).slice(0, 6); }
    // "thế còn android?": câu nối tiếp ngắn thì ghép với câu trước.
    if (!web.length && o.cauTruoc && cau.split(/\s+/).length <= 8) web = timHoiDap(`${o.cauTruoc} ${cau}`, { boGia, en, toiDa: 3 }).filter((m) => !m.vui);
    const vui = web.filter((m) => m.vui).slice(0, 2); const khoa = o.chan ? [] : timHoiDapKhoa(cau, o); web = web.filter((m) => !m.vui).slice(0, ve.length ? 6 : khoa.length ? 2 : 4);
    const kv = vui.length ? '\n## Chuyện của CuongMini và đại ca (giọng riêng cho câu này)\nCâu này là tán gẫu, KHÔNG dùng giọng "mình, bạn, anh Cường": BẮT BUỘC xưng "tớ", gọi người hỏi là "cậu", gọi chủ trang là "đại ca tớ" (tiếng Anh: "I", "my boss"), vui và ấm. Kể lại ý dưới đây bằng lời của bạn cho khỏi lặp nguyên văn, giữ đúng sự thật, KHÔNG thêm chi tiết mới về chủ trang hay gia đình. '
      + `Phần trong ngoặc đơn cuối câu là lời dặn, đừng đọc ra. Nếu câu hỏi thật ra là hỏi bài hay hỏi cách dùng web thì bỏ qua khối này.\n${vui.map((m) => `[${m.id}] ${m.chu}`).join('\n')}\n` : '';
    // Phần đuôi nới tay: cách nói của người thật hiếm khi trùng mẫu, thà đưa thừa vài mục để model tự chọn còn hơn thiếu đúng mục cần.
    const co = new Set([...web, ...vui].map((m) => m.id)); const them = cau.length <= 400 && !cau.includes('```') ? timHoiDap(cau, { boGia, en, toiDa: 8, rong: true }).filter((m) => !m.vui && !co.has(m.id)).slice(0, web.length >= 3 ? 3 : 5) : [];
    const duoi = them.length ? '\n## Mục có thể liên quan (chỉ khớp một phần chữ: đúng ý câu hỏi thì dùng, không thì bỏ qua, đừng nhắc tới)\n' + them.map((m) => `[${m.id.startsWith('trang:') ? 'trang' : m.id}] ${m.chu}`).join('\n') + '\n' : '';
    if (!web.length && !khoa.length) return kv + duoi;
    return kv + '\n## Câu trả lời soạn sẵn (đã kiểm với web đang chạy; mục nào đúng ý câu hỏi thì dùng, viết lại gọn theo thứ tiếng người hỏi, giữ nguyên link; mục không liên quan thì bỏ qua). Có trang làm đúng việc người hỏi cần (xem chạy từng bước, tra cứu, đo, nghe, luyện, tải) thì LUÔN nêu trang đó kèm link, kể cả khi bạn tự trả lời được phần kiến thức\n'
      + [...web.map((m) => `[${m.id.startsWith('trang:') ? 'trang' : m.id}] ${m.chu}`), ...khoa.map((k) => `[khoa-${k.slug}] ${k.chu}`)].join('\n') + '\n' + duoi;
  } catch { return ''; }
}

/** Bỏ lời dặn trong ngoặc đơn ở cuối câu. */
const boNgoacCuoi = (s: string): string => { const t = s.trimEnd(); const i = t.lastIndexOf('('); return t.endsWith(')') && i > 0 ? t.slice(0, i).trimEnd() : t; };

/**
 * Mọi model đều hỏng mà máy chủ còn sống: trả lời thẳng bằng kho soạn sẵn, cùng nguồn với lời dặn của AI nên không có bản chép thứ hai để cũ đi. Không có mục
 * khớp ⇒ null, nơi gọi báo lỗi như thường. Phần trong ngoặc đơn cuối câu của `tinhCach.ts` là lời dặn model nên bỏ.
 */
export function traLoiKhiAiHong(cau: string, o: { en?: boolean; boGia?: boolean; chan?: boolean; cauTruoc?: string } = {}): string | null {
  try {
    if (khoiNguyHiem(cau)) return o.en ? 'I am sorry you are going through this. I am only an AI and I am having trouble answering right now, so please call someone you trust, or your local emergency number, right away. Are you safe at this moment?' : 'Mình rất tiếc vì bạn đang phải trải qua chuyện này. Mình chỉ là trợ lý AI và lúc này đang trả lời khó khăn, nên bạn hãy gọi ngay cho một người bạn tin, hoặc gọi 115 nếu nguy cấp (dưới 18 tuổi gọi 111). Lúc này bạn có an toàn không?';
    const muc = timHoiDap(cau, { ...o, toiDa: 2 }).map((m) => boNgoacCuoi(m.chu)); const khoa = o.chan ? [] : timHoiDapKhoa(cau, o).map((k) => boNgoacCuoi(k.chu.slice(0, -1))); const ds = [...khoa, ...muc].slice(0, khoa.length ? 1 : 2); if (!ds.length) return null;
    return `${o.en ? 'My AI brain is not responding right now, so here is what I have in my notebook:' : 'Phần AI của mình đang không phản hồi, đây là điều mình có sẵn trong sổ:'}\n\n${ds.join('\n\n')}\n\n${o.en ? 'Please ask again in a few minutes for a fuller answer.' : 'Bạn hỏi lại sau ít phút để mình trả lời kỹ hơn nhé.'}`;
  } catch { return null; }
}
