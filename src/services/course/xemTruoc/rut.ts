/**
 * Rút "xem trước bài" từ thân bài đã viết — không AI (mục 1 và 5, Nang-cap-khoa-hoc.md). THUẦN.
 * Gốc: Mau-khoa-hoc/rut-xem-truoc.mjs của App; thêm: chọn ngôn ngữ, câu mở gọn, chuyện thật, lệnh kèm kết quả, bài đang
 * soạn, bài liên quan theo cả liên kết trong bài. Mã trong câu giữ giữa hai dấu `…` để nơi hiện tô màu.
 */
import { dauNhac } from '../toMau/toMauDong.js';
import { chu, chuMa, chuTho, coLop, conThe, docCay, moiThe, thuocTinh, type The } from './dom.js';

/** Đổi luật rút thì tăng số này: mọi bài được rút lại ở lần chạy sau dù nội dung không đổi. */
export const PHIEN_BAN_RUT = 2;

export type NgonNgu = 'vi' | 'en';
export interface KhaiNiem { ten: string; nghia: string }
export interface Nguon { ten: string; deLam: string; url: string; trong?: boolean }
export interface ThucHanh { phut: number | null; de: string[]; dat: string | null }
export interface Chuyen { loai: 'hacker' | 'di-lam'; ten: string; chu: string }
export interface LenhRut { ten: string; lenh: string; ketQua: string[]; giaiThich: string }
/** Mẫu thật trong bài kèm lời giải từng mảnh, cũng của chính bài (bảng hoặc danh sách đứng ngay dưới mẫu). */
export interface MoXeRut { ten: string; mau: string; ma: string; truong: { t: string; nghia: string }[] }
export interface KetQuaRut {
  cauHoi: string | null;
  lienTuong: { ten: string; chu: string } | null;
  namDuoc: string[];
  khaiNiem: KhaiNiem[];
  thucHanh: ThucHanh | null;
  nguon: Nguon[];
  chuyenThat: Chuyen[];
  lenh: LenhRut[];
  moXe: MoXeRut[];
  /** Số bài ("7.2") và slug bài được nhắc tới, chưa lọc theo khoá. */
  nhac: string[];
  nhacSlug: string[];
  muc: string[];
  /** Bài mới có khung: `namDuoc` là những gì bài SẼ dạy. */
  dangSoan: boolean;
}

const LA_DAU = new Set(['h2', 'h3', 'h4', 'summary']);
const bac = (e: The) => (/^h[2-6]$/.test(e.tagName) ? Number(e.tagName[1]) : 9);
const boBieuTuong = (s: string) => s.replace(/^[\p{Extended_Pictographic}\u200d\ufe0f\s]+/u, '').trim();

const RE = {
  thuatNgu: /thuật ngữ|từ vựng (?:trong|của) bài|glossary|key terms|terms in this lesson/i,
  tomTat: /^(?:tóm tắt|ghi nhớ|tổng kết|chốt lại|điều cần nhớ|summary|takeaways?|key takeaways?|recap|remember)|^(?:chapter|lab|cs)[\s.\d]*summary$/i,
  thucHanh: /^(?:thực hành|bài tập|tự làm|thử ngay|practice|exercises?|your turn|hands-on)/i,
  lienTuong: /liên tưởng|đời thường|hình dung|everyday|in real life|real-life (?:link|and)|\banalogy|^(?:[\d.\s]*)the .*(?:picture|metaphor)|^the picture:|think of it/i,
  hacker: /góc (?:hacker|kẻ xấu|kẻ tấn công|nhìn hacker)|hacker'?s? (?:corner|angle|view)|attacker(?:['’]?s?['’]?) (?:angle|view|corner|perspective)|sự cố (?:thật|có thật)|chuyện (?:có )?thật|real(?:-world)? (?:incidents?|cases?|stor(?:y|ies))|really happened|true stor/i,
  diLam: /tình huống (?:đời|đi làm|thực|thật)|ở công ty làm thế nào|khi đi làm|\bhow (?:[\w-]+ ){0,3}(?:compan(?:y|ies)|teams?|industry)\b|\bhow (?:it|this)(?:['’]s| is| works).*(?:compan|at work|industry)|\b(?:at|on|in) (?:work|the job|a real job)\b|real-(?:life|world) (?:situation|scenario|perspective)|real situations?/i,
  seDay: /bài này sẽ dạy|what this lesson will cover/i,
};

/** "Bước 2 — đọc free" ⇒ "Đọc free". */
const tenDau = (s: string) => hoaDau(s.replace(/^(?:Bước|Step)\s*\d+\s*[—–:.-]\s*/i, '').trim());
/** Một dòng nói nguồn này để làm gì; thẻ nối môn học viết cả đoạn thì chỉ giữ câu đầu. */
const gonDeLam = (s: string) => { const c = s.length > 140 ? haiBaCau(s, 1) : s; return c.length > 180 ? `${c.slice(0, 170).replace(/\s+\S*$/, '')}…` : c; };
/** Viết hoa chữ đầu; tên lệnh, tên hàm (`grep-c`, `useState`) thì giữ nguyên. */
const hoaDau = (s: string) => (/^\p{Ll}\p{Ll}*(?:[\s,:]|$)/u.test(s) && !/^(?:git|npm|docker|kubectl|curl|grep|awk|sed|ssh|sudo|psql|nginx|systemd|journald|journalctl|dmesg|logrotate|auditd|useradd|iptables|ufw|jq|less|tail|npx|node)\b/.test(s) ? s[0]!.toUpperCase() + s.slice(1) : s);

/** Cắt còn 2–3 câu đầu. Dấu chấm trong `mã`, trong số, trong tên miền không phải hết câu. */
export function haiBaCau(s: string, tran = 360): string {
  const cau: string[] = [];
  let dau = 0;
  let trongMa = false;
  for (let i = 0; i < s.length; i += 1) {
    if (s[i] === '`') trongMa = !trongMa;
    if (trongMa || !/[.!?…]/.test(s[i]!)) continue;
    const duoi = /^[.!?…]*["”')]*(?=\s|$)/.exec(s.slice(i));
    if (!duoi || /\b(?:vd|v\.v|e\.g|i\.e|vs|TS|ThS|St|Mr|Mrs|Dr)$/i.test(s.slice(dau, i))) continue;
    i += Math.max(duoi[0].length - 1, 0);
    cau.push(s.slice(dau, i + 1));
    dau = i + 1;
  }
  if (dau < s.length) cau.push(s.slice(dau));
  let ra = '';
  for (const c of cau.slice(0, 3)) { if (ra && (ra + c).length > tran) break; ra += c; }
  return ra.trim();
}

/** `x` đứng trong `s` như một mẩu trọn vẹn, không phải khúc giữa của chữ khác ("ab" trong "labflow"). */
function coTu(s: string, x: string): boolean {
  for (let i = s.indexOf(x); i >= 0; i = s.indexOf(x, i + 1)) {
    const tr = s[i - 1] ?? ' '; const sa = s[i + x.length] ?? ' ';
    if (!(/\w/.test(x[0]!) && /\w/.test(tr)) && !(/\w/.test(x[x.length - 1]!) && /\w/.test(sa))) return true;
  }
  return false;
}

/** "Thuật ngữ: nghĩa" ⇒ hai nửa. Dấu hai chấm nằm trong `mã` không phải chỗ tách. */
function tachHai(s: string): KhaiNiem | null {
  const m = /^((?:`[^`]*`|[^`]){1,70}?)\s*(?::|—|–|=)\s+(\S.*)$/.exec(s);
  return m ? { ten: m[1]!.trim(), nghia: m[2]!.trim() } : null;
}
const boNhay = (s: string) => s.replace(/`/g, '');

const CO_DAU = /[ăâđêôơưàáạảãầấậẩẫằắặẳẵèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]/i;
/** Chữ Việt vốn không có dấu và không trùng từ tiếng Anh nào ("read_only + tmpfs cho /tmp"). Bộ kiểm: scripts/chu-viet-khong-dau.mjs. */
export const VIET_KHONG_DAU = new Set('ai sai khi cho theo xem hai trong ghi giao xong xoay nhanh nhau quay trang tranh trung ngay khung khoa nghe nghi trao thay thua chung danh canh kho sau qua ra chia hay gom'.split(' '));
/** Câu viết bằng tiếng Việt (tên người, địa danh, chữ trích trong ngoặc kép hay trong mã thì không tính). */
export function laTiengViet(s: string): boolean {
  const tu = s.replace(/`[^`]*`/g, ' ').replace(/["“«'‘][^"”»'’]*["”»'’]/g, ' ').match(/\p{L}+/gu) ?? [];
  const viet = tu.filter((w) => CO_DAU.test(w)).length;
  if (viet > 0 && viet / tu.length >= 0.3 && (viet > 1 || tu.length <= 3)) return true;
  // Chữ đầu câu viết hoa vẫn tính ("Theo dõi…"); viết hoa giữa câu là tên riêng ("Trang").
  const khongDau = tu.filter((w, i) => VIET_KHONG_DAU.has(i ? w : w.toLowerCase())).length;
  return khongDau > 0 && (khongDau > 1 || viet > 0 || tu.length <= 12);
}
/** Bài tiếng Anh hay chua nghĩa Việt trong ngoặc cho người học: "closure (bao đóng)". Bản xem trước tiếng Anh bỏ phần đó. */
const boChuaViet = (s: string) => s.replace(/`[^`]*`|\s*\((?=\p{Ll})[^()`]*\)/gu, (m) => (m[0] !== '`' && laTiengViet(m) ? '' : m));
/** Bản tiếng Anh: phần nào bài chỉ có tiếng Việt thì bỏ, thà thiếu còn hơn trộn hai thứ tiếng. */
function chiTiengAnh(r: KetQuaRut): KetQuaRut {
  const g = boChuaViet;
  const v = laTiengViet;
  const mien = (u: string) => u.replace(/^https?:\/\/(?:www\.)?/, '').replace(/[/?#].*$/, '');
  const de = r.thucHanh?.de.map(g).filter((x) => !v(x)) ?? [];
  const dat = r.thucHanh?.dat && !v(g(r.thucHanh.dat)) ? g(r.thucHanh.dat) : null;
  return {
    ...r,
    cauHoi: r.cauHoi && !v(g(r.cauHoi)) ? g(r.cauHoi) : null,
    lienTuong: r.lienTuong && !v(g(r.lienTuong.chu)) ? { ten: v(r.lienTuong.ten) ? '' : g(r.lienTuong.ten), chu: g(r.lienTuong.chu) } : null,
    namDuoc: r.namDuoc.map(g).filter((x) => !v(x)),
    // "Trung toàn — roughly mid-thigh up": giữ vế tiếng Anh.
    khaiNiem: r.khaiNiem.map((k) => { const n = g(k.nghia); const i = n.indexOf(' — '); return { ten: g(k.ten), nghia: i > 0 && v(n.slice(0, i)) && !v(n.slice(i + 3)) ? hoaDau(n.slice(i + 3)) : n }; }).filter((k) => k.ten && k.nghia && !v(k.ten) && !v(k.nghia)),
    thucHanh: r.thucHanh && (de.length || dat) ? { phut: r.thucHanh.phut, de, dat } : null,
    // Tên bài của web chỉ ghi tiếng Việt ("Middleware: helmet và CORS"): một chữ thường có dấu là đủ biết.
    nguon: r.nguon.filter((n) => !(n.trong && (n.ten.match(/\p{L}+/gu) ?? []).some((w) => /^\p{Ll}/u.test(w) && (CO_DAU.test(w) || VIET_KHONG_DAU.has(w))))).map((n) => ({ ...n, ten: v(n.ten) ? mien(n.url) : g(n.ten), deLam: v(n.deLam) ? '' : g(n.deLam) })),
    chuyenThat: r.chuyenThat.map((c) => ({ ...c, ten: g(c.ten), chu: g(c.chu) })).filter((c) => !v(c.ten) && !v(c.chu)),
    // Lệnh mà chương trình in ra tiếng Việt thì bỏ; bài soạn tay có bản dịch kèm dòng gốc.
    lenh: r.lenh.filter((l) => !v(l.ketQua.join(' ')) && !v(l.lenh)).map((l) => ({ ...l, ten: v(l.ten) ? '' : g(l.ten), giaiThich: v(l.giaiThich) ? '' : g(l.giaiThich) })),
    moXe: r.moXe.filter((m) => !v(m.mau)).map((m) => ({ ...m, ten: v(m.ten) ? '' : g(m.ten), truong: m.truong.map((t) => ({ ...t, nghia: g(t.nghia) })).filter((t) => !v(t.nghia)) })).filter((m) => m.truong.length >= 2),
  };
}

export function rutXemTruoc(html: string, { so = null, ngonNgu = 'vi' }: { so?: string | null; ngonNgu?: NgonNgu } = {}): KetQuaRut {
  const cay = docCay(html);
  const lopBo = ngonNgu === 'vi' ? 'ml-en' : 'ml-vi';
  const bo = (e: The) => e.tagName === 'style' || e.tagName === 'script' || coLop(e, lopBo) || (ngonNgu === 'vi' && coLop(e, 'en'));
  // Gỡ hẳn nhánh ngôn ngữ kia để mọi phép gom chữ phía sau không lẫn hai thứ tiếng.
  const tia = (n: { childNodes: The['childNodes'] }) => {
    n.childNodes = n.childNodes.filter((c) => !('tagName' in c) || !bo(c));
    for (const c of conThe(n)) tia(c);
  };
  // "“MongoDB không có giao dịch”": cả câu trong ngoặc kép là điều đang được đính chính, không phải tên khái niệm.
  const cauTrich = (t: string) => /^["“«](?:\S+\s+){3}/.test(t);
  const tenNgan = (t: string) => t.split(' ').length <= 4 && !cauTrich(t);
  // Tính trên cả hai thứ tiếng để bản Việt và bản Anh của một bài luôn ra cùng một mục.
  const tenKv = moiThe(cay, (e) => coLop(e, 'kv')).map((e) => chu(moiThe(e, (x) => coLop(x, 'k'))[0])).filter(Boolean);
  const kvLaKhaiNiem = tenKv.filter(tenNgan).length * 2 >= tenKv.length || moiThe(cay, (e) => LA_DAU.has(e.tagName)).some((h) => RE.thuatNgu.test(chu(h)) && chu(h).length < 140);
  tia(cay);

  const dau = moiThe(cay, (e) => LA_DAU.has(e.tagName));
  const chuDau = new Map(dau.map((h) => [h, boBieuTuong(chu(h))]));
  const tim = (re: RegExp) => dau.find((h) => re.test(chuDau.get(h)!) && chuDau.get(h)!.length < 140);
  const anhEm = (e: The): The[] => { const cha = e.parentNode; return cha && 'childNodes' in cha ? conThe(cha as unknown as The) : []; };
  /** Các thẻ sau một tiêu đề, tới tiêu đề ngang bậc hoặc cao hơn. `<summary>` ⇒ phần còn lại của khối gập. */
  const sau = (h: The | undefined): The[] => {
    if (!h) return [];
    const ds = anhEm(h);
    const ra: The[] = [];
    for (const e of ds.slice(ds.indexOf(h) + 1)) { if (/^h[2-4]$/.test(e.tagName) && bac(e) <= Math.max(3, bac(h) === 9 ? 3 : bac(h))) break; ra.push(e); }
    return ra;
  };
  const trong = (ds: The[], loc: (e: The) => boolean) => ds.flatMap((e) => [...(loc(e) ? [e] : []), ...moiThe(e, loc)]);
  const dong = (ds: The[]) => trong(ds, (e) => e.tagName === 'li').filter((li) => !moiThe(li, (x) => x.tagName === 'li').length).map(chuMa).filter(Boolean);

  // 1. Khái niệm: lưới .kv; không có thì bảng hoặc danh sách ngay dưới tiêu đề "Thuật ngữ".
  const hTn = tim(RE.thuatNgu);
  const phanTn = sau(hTn);
  const kv = (ds: The[]) => ds.map((e) => {
    const k = moiThe(e, (x) => coLop(x, 'k'))[0];
    const v = moiThe(e, (x) => coLop(x, 'v'))[0];
    const ten = chu(k);
    return { ten, nghia: v ? chuMa(v) : chuMa(e).slice(chuMa(k).length).trim() };
  });
  let khaiNiem = kv(trong(phanTn, (e) => coLop(e, 'kv')));
  if (!khaiNiem.length) khaiNiem = trong(phanTn, (e) => e.tagName === 'tr').map((r) => conThe(r)).filter((c) => c.length > 1 && c[0]!.tagName !== 'th').map((c) => ({ ten: chu(c[0]), nghia: c.slice(1).map(chuMa).join('. ') }));
  if (!khaiNiem.length) khaiNiem = trong(phanTn, (e) => e.tagName === 'li').map((e) => tachHai(chuMa(e))).filter((x): x is KhaiNiem => !!x).map((x) => ({ ...x, ten: boNhay(x.ten) }));
  // 2. Tóm tắt ⇒ "Học xong bạn nắm được". Khung đang soạn ⇒ "Bài sẽ dạy".
  const hSeDay = tim(RE.seDay);
  const dangSoan = !!hSeDay;
  const hTt = dangSoan ? hSeDay : dau.filter((h) => RE.tomTat.test(chuDau.get(h)!)).pop();
  const tomTat = dong(sau(hTt)).filter((s) => s.length > 8);

  // Không có mục Thuật ngữ: lưới .kv rời chỉ là khái niệm khi tên ngắn; tên là cả một câu thì đó là các điều cần nhớ.
  // Loại nào cũng giữ đủ mục: tên dài không phải lý do để bỏ.
  let dieuNho: string[] = [];
  if (!khaiNiem.length) {
    // Dòng điểm của bài lab ("Đúng — 6 điểm", "1 pt") không phải kiến thức. Mục đánh số ("2 · 20 cùng lúc, một bản") là việc cần làm: giữ khi là điều cần nhớ, bỏ khi là khái niệm.
    const dongCham = (t: string) => /(?:^|\s—\s)\d+(?:[.,]\d+)?\s*(?:điểm|pts?|points?)$/i.test(t) || /\s—\s\d$/.test(t);
    const danhSo = (t: string) => /^\d+\s*·\s/.test(t);
    const roi = kv(moiThe(cay, (e) => coLop(e, 'kv'))).filter((x) => x.ten && x.nghia && !dongCham(x.ten));
    const nho = (x: KhaiNiem) => `${hoaDau(x.ten.replace(/^\d+\s*·\s/, ''))}: ${haiBaCau(x.nghia, 120)}`;
    if (!kvLaKhaiNiem) dieuNho = roi.map(nho);
    else if (tomTat.length) khaiNiem = roi.filter((x) => !danhSo(x.ten));
    else { khaiNiem = roi.filter((x) => !cauTrich(x.ten) && !danhSo(x.ten)); dieuNho = roi.filter((x) => cauTrich(x.ten)).map(nho); }
  }
  const thay = new Set<string>();
  khaiNiem = khaiNiem.filter((k) => {
    const id = k.ten.toLowerCase();
    if (!k.ten || !k.nghia || k.ten.length >= 90 || thay.has(id)) return false;
    thay.add(id);
    return true;
  }).slice(0, 24);

  const namDuoc = tomTat.length ? tomTat.slice(0, 6) : dieuNho.slice(0, 12);

  // 3. Thực hành: số phút, đề, tiêu chí đạt.
  // Bài có hai mục giống nhau ("Bài tập phỏng vấn", rồi "Thực hành (20 phút)") ⇒ lấy mục có ghi số phút.
  const dsTh = dangSoan ? [] : dau.filter((h) => RE.thucHanh.test(chuDau.get(h)!) && chuDau.get(h)!.length < 140);
  const hTh = dsTh.find((h) => /\d+\s*(?:phút|min)/i.test(chuDau.get(h)!)) ?? dsTh[0];
  const phanTh = sau(hTh);
  let thucHanh: ThucHanh | null = null;
  if (hTh) {
    const khoi = phanTh.map(chuMa).join(' ');
    const phut = Number((/(\d+)\s*(?:phút|min)/i.exec(chuDau.get(hTh)!) ?? [])[1]) || null;
    const ol = trong(phanTh, (e) => e.tagName === 'ol')[0];
    const de = dong(ol ? [ol] : phanTh).filter((s) => !/^(?:Đạt khi|Pass when|Done when)/i.test(s)).slice(0, 8);
    const dat = (/(?:Đạt khi|Pass when|Done when)\s*:?\s*(.+)$/i.exec(khoi)?.[1] ?? '').trim();
    if (de.length || dat) thucHanh = { phut, de, dat: dat ? haiBaCau(dat, 420) : null };
  }

  // 4. Nguồn: thẻ .link-card; không có thì mọi liên kết ngoài.
  const the = moiThe(cay, (e) => e.tagName === 'a' && /^(?:https?:\/\/|\/)/.test(thuocTinh(e, 'href')));
  const thanhNguon = (a: The): Nguon => {
    const con = (lop: string) => chu(moiThe(a, (x) => coLop(x, lop))[0]);
    const url = thuocTinh(a, 'href');
    const nhan = boBieuTuong(con('lc-title') || con('lc-t') || chu(a));
    // "(Nguồn)", "tại đây", "link": tên không nói được gì ⇒ lấy tên miền.
    const ten = /^\W*(?:nguồn|source|tại đây|ở đây|here|link|xem thêm|docs?)\W*$/i.test(nhan) ? url.replace(/^https?:\/\/(?:www\.)?/, '').replace(/[?#].*$/, '').replace(/\/$/, '').slice(0, 60) : nhan;
    return { ten, deLam: gonDeLam(con('lc-sub') || con('lc-d')), url, ...(/^\/|\/\/(?:www\.)?cuongthai\.com/.test(url) ? { trong: true } : {}) };
  };
  let nguon = the.filter((a) => coLop(a, 'link-card') && !coLop(a, 'codelab')).map(thanhNguon);
  if (!nguon.some((n) => !n.trong)) nguon = [...nguon, ...the.filter((a) => !coLop(a, 'link-card')).map(thanhNguon).filter((n) => !n.trong)];
  const thayUrl = new Set<string>();
  nguon = nguon.filter((n) => n.ten && n.ten.length < 200 && !/\/(?:code-lab|exp-hub)\b/.test(n.url) && !thayUrl.has(n.url) && thayUrl.add(n.url)).slice(0, 12);

  // 5. Chuyện thật và lúc đi làm: mỗi đoạn mở bằng chữ đậm là một chuyện.
  const chuyenThat: Chuyen[] = [];
  for (const [loai, re] of [['hacker', RE.hacker], ['di-lam', RE.diLam]] as const) {
    const h = tim(re);
    if (!h || dangSoan) continue;
    const ds = sau(h);
    const khoi = trong(ds, (e) => e.tagName === 'li' || (e.tagName === 'p' && !(e.parentNode && 'tagName' in e.parentNode && e.parentNode.tagName === 'li')));
    let so2 = 0;
    for (const e of khoi) {
      const dauDam = conThe(e)[0];
      const toan = chuMa(e);
      const ten = dauDam && (dauDam.tagName === 'strong' || dauDam.tagName === 'b') && toan.startsWith(chuMa(dauDam)) ? chuMa(dauDam) : '';
      const than = toan.slice(ten.length).replace(/^\s*[,;:—–.→]\s*/, '').trim();
      // "Chuyện đã xảy ra thật" phải là chuyện có ngày tháng; góc kẻ xấu còn hay liệt kê cách tấn công, đó không phải chuyện.
      if (loai === 'hacker' && !/\b(?:19|20)\d\d\b/.test(`${ten} ${haiBaCau(than, 480)}`)) continue;
      if (chuyenThat.some((c) => c.ten === ten.replace(/[:.]$/, '').trim())) continue; // một mục khớp cả hai tiêu đề
      if (!ten || than.length < 40 || (loai === 'hacker' && /^(?:Nếu|If|What if|Luật|Legal)\b|\?$/i.test(ten))) continue;
      chuyenThat.push({ loai, ten: ten.replace(/[:.]$/, '').trim(), chu: hoaDau(haiBaCau(than, 480)) });
      so2 += 1;
      if (so2 >= 3) break;
    }
  }

  // 6. Lệnh và kết quả đã ghi trong bài (khối phiên terminal ngắn).
  const lenh: LenhRut[] = [];
  let tieuDe = '';
  for (const e of moiThe(cay, (x) => LA_DAU.has(x.tagName) || coLop(x, 'out') || x.tagName === 'pre')) {
    if (LA_DAU.has(e.tagName)) { tieuDe = chuDau.get(e) ?? ''; continue; }
    const [d0, ...con] = chuTho(e).replace(/\n+$/, '').split('\n');
    const nh = d0 ? dauNhac(d0) : null;
    if (!nh || con.some((x) => dauNhac(x)) || !con.length || con.length > 10) continue;
    const cau = d0!.slice(nh.length);
    if (cau.length > 150 || new Set(con).size < con.length - 1 || /\\\s*$|<<|#\s*←/.test(cau) || (cau.split("'").length - 1) % 2 || con.some((x) => x.length > 220)) continue;
    const ke = anhEm(e)[anhEm(e).indexOf(e) + 1];
    lenh.push({ ten: tenDau(tieuDe), lenh: cau, ketQua: con, giaiThich: ke?.tagName === 'p' ? haiBaCau(chuMa(ke), 260) : '' });
  }
  // Ưu tiên lệnh có lời giải ngay dưới; giữ thứ tự trong bài.
  const uuTien = lenh.filter((x) => x.giaiThich);
  const lenhChon = (uuTien.length ? uuTien : lenh).slice(0, 4);

  // 6b. Mổ xẻ: khối mẫu, rồi ngay sau nó là bảng/danh sách giải nghĩa từng mảnh có mặt trong mẫu.
  const moXe: MoXeRut[] = [];
  tieuDe = '';
  for (const e of moiThe(cay, (x) => LA_DAU.has(x.tagName) || coLop(x, 'out') || x.tagName === 'pre')) {
    if (LA_DAU.has(e.tagName)) { tieuDe = chuDau.get(e) ?? ''; continue; }
    if (dangSoan || moXe.length >= 4) break;
    const ruot = chuTho(e).replace(/^\n+|\s+$/g, '');
    const ma = /language-([\w+#-]+)/.exec(`${thuocTinh(e, 'class')} ${conThe(e).map((x) => thuocTinh(x, 'class')).join(' ')}`)?.[1] ?? '';
    if (!ruot || ma === 'mermaid' || /[│├└┌▼►═║]/.test(ruot)) continue;
    const ke = anhEm(e).slice(anhEm(e).indexOf(e) + 1);
    // Cho phép đúng một đoạn dẫn ("Đọc từng trường:") xen giữa mẫu và lời giải.
    const giai = ke[0]?.tagName === 'p' && chu(ke[0]).length < 220 ? ke[1] : ke[0];
    if (!giai || !['table', 'ul', 'ol', 'div'].includes(giai.tagName) || coLop(giai, 'out')) continue;
    const cap = trong([giai], (x) => x.tagName === 'tr').map((r) => conThe(r)).filter((o) => o.length > 1 && o[0]!.tagName === 'td')
      .map((o) => ({ manh: moiThe(o[0]!, (x) => x.tagName === 'code').map((x) => chuTho(x).trim()), nghia: chuMa(o[1]) }))
      .concat(trong([giai], (x) => x.tagName === 'li').map((li) => {
        const dau2 = conThe(li)[0];
        const c0 = dau2 && (dau2.tagName === 'code' ? dau2 : moiThe(dau2, (x) => x.tagName === 'code')[0]);
        const toan = chuMa(li);
        const t = c0 ? chuTho(c0).trim() : '';
        const m = t && toan.startsWith(`\`${t.replace(/\s+/g, ' ')}\``) ? /^`[^`]+`\s*(?:\([^)]*\)\s*)?(?:[:—–=]|là|nghĩa là|means|is)\s*(\S.*)$/.exec(toan) : null;
        return { manh: m ? [t] : [], nghia: m?.[1] ?? '' };
      }));
    const dongMau = ruot.split('\n');
    const truong: MoXeRut['truong'] = [];
    for (const c of cap) {
      const t = c.manh.map((x) => x.replace(/\s*…$/, '')).find((x) => x.length >= 3 && x.length <= 70 && coTu(ruot, x));
      if (t && c.nghia.length >= 8 && !truong.some((y) => y.t === t)) truong.push({ t, nghia: haiBaCau(c.nghia, 260) });
    }
    if (truong.length < 2 || truong.length * 2 < cap.length) continue;
    // Mẫu ngắn giữ nguyên; mẫu dài chỉ giữ những dòng có mảnh được giải nghĩa.
    const mau0 = dongMau.length <= 9 ? ruot : dongMau.filter((d) => truong.some((t) => coTu(d, t.t))).slice(0, 8).join('\n');
    const lui = Math.min(...mau0.split('\n').filter((d) => d.trim()).map((d) => /^ */.exec(d)![0].length));
    const mau = mau0.split('\n').map((d) => d.slice(lui)).join('\n');
    const con2 = truong.filter((t) => coTu(mau, t.t)).slice(0, 8);
    if (con2.length < (dongMau.length <= 9 ? 2 : 3) || mau.length > 900 || /^=+ /m.test(mau)) continue;
    moXe.push({ ten: tenDau(tieuDe).slice(0, 60), mau, ma, truong: con2 });
  }

  // 7. Câu mở và liên tưởng.
  const dan = moiThe(cay, (e) => coLop(e, 'lead'))[0] ?? (dangSoan ? undefined : moiThe(cay, (e) => e.tagName === 'p' && chu(e).length > 60)[0]);
  const hLt = dau.find((h) => h.tagName !== 'h2' && RE.lienTuong.test(chuDau.get(h)!) && !/bằng lời đời thường/i.test(chuDau.get(h)!));
  const doanLt = sau(hLt).filter((e) => e.tagName === 'p').map(chuMa).filter((s) => s.length > 40);
  const lienTuong = doanLt.length ? { ten: chuDau.get(hLt!)!.replace(/^[^:—]*[:—]\s*/, '').trim(), chu: haiBaCau(doanLt.join(' '), 520) } : null;

  // 8. Bài liên quan: số bài trong lời văn (không tính mã, kết quả), cộng liên kết tới bài cùng khoá.
  const van: string[] = [];
  const di = (n: { childNodes: The['childNodes'] }) => {
    for (const c of n.childNodes) {
      if ('value' in c && typeof c.value === 'string') van.push(c.value);
      else if ('tagName' in c && !['pre', 'code', 'a'].includes(c.tagName) && !coLop(c, 'out')) { di(c); van.push(' '); }
    }
  };
  di(cay);
  const nhac = [...van.join('').matchAll(/(?:\bbài|\blab|\blesson|\bmục|\bsection)s?\s*(\d{1,2}\.\d{1,2}(?:\s*(?:,|và|and|–|&)\s*\d{1,2}\.\d{1,2})*)(?![\d.])/giu)].flatMap((m) => m[1]!.match(/\d+\.\d+/g)!);
  const nhacSlug = the.map((a) => /[?&]lessonSlug=([\w-]+)/.exec(thuocTinh(a, 'href'))?.[1] ?? '').filter(Boolean);

  const ra: KetQuaRut = {
    cauHoi: dan ? haiBaCau(chuMa(dan).replace(/^(?:Chào bạn|Welcome|Hi there|Hello)[.!,]\s*/i, '')) || null : null,
    lienTuong, namDuoc, khaiNiem, thucHanh, nguon, chuyenThat, lenh: dangSoan ? [] : lenhChon, moXe,
    nhac: [...new Set(nhac)].filter((x) => x !== so), nhacSlug: [...new Set(nhacSlug)],
    muc: dau.filter((h) => h.tagName === 'h3').map((h) => chuDau.get(h)!).filter(Boolean).slice(0, 30),
    dangSoan,
  };
  return ngonNgu === 'en' ? chiTiengAnh(ra) : ra;
}

export interface BaiNoi { id: number; slug: string | null; so: string | null; thuTu: number; nhac: string[]; nhacSlug: string[] }

/** Số của bài theo tên ("8.3 — Đọc auth.log"); tên không có số (KH-16) thì lấy số chương + vị trí. */
export function soCuaBai(tenBai: string, tenChuong: string, viTri: number): string | null {
  const m = /^\s*[^\p{L}\p{N}]*(\d{1,2}\.\d{1,2})\s*[—–:.-]/u.exec(tenBai);
  if (m) return m[1]!;
  const c = /(?:Chương|Mục|Chapter|Section)\s*(\d+)/i.exec(tenChuong);
  return c ? `${c[1]}.${viTri}` : null;
}

/** Bài được nhắc ⇒ "nên học trước" (đứng trước) và "sẽ dùng lại ở" (đứng sau, hoặc bài sau nhắc ngược lại). */
export function noiBai(bai: readonly BaiNoi[]): Map<number, { nenHocTruoc: number[]; dungLaiO: number[] }> {
  const theoSo = new Map<string, BaiNoi>();
  for (const b of bai) if (b.so && !theoSo.has(b.so)) theoSo.set(b.so, b);
  const theoSlug = new Map(bai.filter((b) => b.slug).map((b) => [b.slug!, b]));
  const den = new Map(bai.map((b) => [b.id, new Set([...b.nhac.map((s) => theoSo.get(s)), ...b.nhacSlug.map((s) => theoSlug.get(s))].filter((x): x is BaiNoi => !!x && x.id !== b.id))]));
  const nguoc = new Map<number, BaiNoi[]>();
  for (const b of bai) for (const x of den.get(b.id)!) nguoc.set(x.id, [...(nguoc.get(x.id) ?? []), b]);
  return new Map(bai.map((b) => {
    const co = [...den.get(b.id)!];
    const truoc = co.filter((x) => x.thuTu < b.thuTu).sort((x, y) => y.thuTu - x.thuTu).slice(0, 3).map((x) => x.id);
    const sau = [...new Set([...co, ...(nguoc.get(b.id) ?? [])].filter((x) => x.thuTu > b.thuTu))].sort((x, y) => x.thuTu - y.thuTu).slice(0, 4).map((x) => x.id);
    return [b.id, { nenHocTruoc: truoc, dungLaiO: sau }];
  }));
}
