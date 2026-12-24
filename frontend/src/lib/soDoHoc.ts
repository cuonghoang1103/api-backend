/**
 * Lõi thuần của SƠ ĐỒ HỌC dùng chung (22/12/2026) — sơ đồ khoá/môn (components/courses/so-do/SoDoKhoa) và sơ đồ lộ trình
 * (components/roadmap/so-do/SoDoLoTrinh) đều đổi dữ liệu của mình về `ChangSoDo[]` rồi vẽ bằng components/so-do-hoc.
 *
 * Bố cục (chủ máy chốt): trục chương ở giữa, bài học bên trái, thực hành và kiểm tra bên phải, cuộn hết trên một mặt.
 * Mọi ô có chiều cao biết trước ⇒ toạ độ TÍNH ra, không đo DOM: vẽ một lượt, không nhảy, và đường nối chắc chắn chỉ nằm
 * trong khe giữa hai cột (không cắt ngang ô) — có test.
 */
export type TrangThaiO = 'xong' | 'dang' | 'chua';

export interface OSoDo {
  id: number;
  so: string | null;
  /** Phần đầu của tên (chữ lớn) và phần sau dấu hai chấm (chữ nhỏ). */
  ten: string;
  phu: string;
  /** Tên đầy đủ — tooltip và trình đọc màn hình. */
  tenDu: string;
  moTa: string;
  loai: string;
  ben: 'trai' | 'phai';
  trangThai: TrangThaiO;
  phut: number;
  /** Vị trí trong thứ tự học toàn sơ đồ (0-based). */
  thuTu: number;
  tuyChon?: boolean;
  /** Bước học được dồn sang cột phải cho cân (canHaiBen) — vẫn vẽ như bước học, không mang màu thực hành. */
  don?: boolean;
  /** Nhóm "chọn một": các ô cùng khoá nằm trong một khung chung. */
  nhom?: string | null;
}
export interface AnhSoDo { url: string; url800?: string; rong: number; cao: number; alt: string; chuThich?: string }
export interface ChangSoDo {
  id: number;
  /** Số in ở thanh chặng; null ⇒ mục không mang số. */
  so: number | string | null;
  nhan: string;
  ten: string;
  phu: string;
  moTa: string;
  o: OSoDo[];
  tong: number;
  xong: number;
  phut: number;
  trangThai: TrangThaiO;
  anh?: AnhSoDo | null;
  /** Chặng dài được chia: phần thứ mấy trên mấy (1-based). */
  phan?: { thu: number; tong: number };
}

// ── Kích thước (px, chưa phóng) ─────────────────────────────────────────────
export const KT = {
  rong: 1004, cot: 350, truc: 502, chuong: 230, xChuong: 387, xPhai: 654,
  o: 66, khe: 12, the: 158, chuongCao: 150, dem: 28, khungDau: 26, khungDem: 8, anhCao: 116,
} as const;

export interface OXep { id: number; x: number; y: number; h: number; o: OSoDo }
export interface KhungXep { nhom: string; ben: 'trai' | 'phai'; x: number; y: number; w: number; h: number; xong: boolean }
export interface DayNoi { khoa: string; d: string; trangThai: TrangThaiO }
export interface ChangXep { cao: number; giua: number; o: OXep[]; khung: KhungXep[]; day: DayNoi[]; coAnh: boolean }

/** Gom các ô cùng nhóm "chọn một" về liền nhau, ở vị trí của ô đầu tiên trong nhóm. */
export function gomNhom(o: readonly OSoDo[]): OSoDo[][] {
  const ra: OSoDo[][] = [];
  const viTri = new Map<string, number>();
  for (const x of o) {
    const i = x.nhom ? viTri.get(x.nhom) : undefined;
    if (i !== undefined) ra[i].push(x);
    else { if (x.nhom) viTri.set(x.nhom, ra.length); ra.push([x]); }
  }
  return ra;
}

/** Đường cong từ mép ô chương tới mép ô bài; mọi điểm nằm giữa x1 và x2 (hai điểm điều khiển ở chính giữa khe). */
export function duongNoi(x1: number, y1: number, x2: number, y2: number): string {
  const g = (x1 + x2) / 2;
  return `M${x1},${y1}C${g},${y1} ${g},${y2} ${x2},${y2}`;
}

export function xepChang(c: Pick<ChangSoDo, 'o' | 'anh'>, dangId: number | null): ChangXep {
  // Nhóm trải hai bên ⇒ cả nhóm về cột của ô đầu tiên (một khung không thể nằm ở hai cột).
  const cum = gomNhom(c.o).map((g) => ({ g, ben: g[0].ben, khung: g.length > 1 }));
  const caoO = (o: OSoDo) => (o.id === dangId ? KT.the : KT.o);
  const caoCum = (k: (typeof cum)[number]) =>
    k.g.reduce((t, o) => t + caoO(o) + KT.khe, -KT.khe) + (k.khung ? KT.khungDau + KT.khungDem : 0);
  const cot = { trai: cum.filter((k) => k.ben === 'trai'), phai: cum.filter((k) => k.ben === 'phai') };
  const caoCot = (ds: typeof cum) => (ds.length ? ds.reduce((t, k) => t + caoCum(k) + KT.khe, -KT.khe) : 0);
  const cao = Math.max(KT.chuongCao, caoCot(cot.trai), caoCot(cot.phai)) + KT.dem * 2;
  const giua = cao / 2;
  const o: OXep[] = []; const khung: KhungXep[] = []; const day: DayNoi[] = [];
  for (const ben of ['trai', 'phai'] as const) {
    const x = ben === 'trai' ? 0 : KT.xPhai;
    const mepChuong = ben === 'trai' ? KT.xChuong : KT.xChuong + KT.chuong;
    let y = (cao - caoCot(cot[ben])) / 2;
    for (const k of cot[ben]) {
      const h = caoCum(k);
      if (k.khung) {
        const xong = k.g.some((n) => n.trangThai === 'xong');
        khung.push({ nhom: k.g[0].nhom!, ben, x: x - KT.khungDem, y, w: KT.cot + KT.khungDem * 2, h, xong });
        // Chọn MỘT ⇒ chỉ một đường tới khung, không phải một đường cho từng lựa chọn.
        day.push({ khoa: `n${k.g[0].nhom}`, d: duongNoi(mepChuong, giua, ben === 'trai' ? KT.cot + KT.khungDem : KT.xPhai - KT.khungDem, y + h / 2),
          trangThai: xong ? 'xong' : k.g.some((n) => n.id === dangId) ? 'dang' : 'chua' });
      }
      let yo = y + (k.khung ? KT.khungDau : 0);
      for (const n of k.g) {
        const hn = caoO(n);
        o.push({ id: n.id, x, y: yo, h: hn, o: n });
        if (!k.khung) day.push({ khoa: `o${n.id}`, d: duongNoi(mepChuong, giua, ben === 'trai' ? KT.cot : KT.xPhai, yo + hn / 2), trangThai: n.id === dangId ? 'dang' : n.trangThai });
        yo += hn + KT.khe;
      }
      y += h + KT.khe;
    }
  }
  // Thứ tự DOM = thứ tự học ⇒ Tab và trình đọc màn hình đi đúng đường học.
  o.sort((a, b) => a.o.thuTu - b.o.thuTu);
  return { cao, giua, o, khung, day, coAnh: Boolean(c.anh) && giua - KT.chuongCao / 2 >= KT.anhCao + 14 };
}

/** Chặng dài (lộ trình hơn 200 bước) ⇒ chia đều thành các phần ≤ `toiDa` ô, không tách một nhóm "chọn một". */
export function chiaPhan(c: ChangSoDo, dangId: number | null, toiDa = 12): ChangSoDo[] {
  if (c.o.length <= toiDa) return [c];
  const soPhan = Math.ceil(c.o.length / toiDa);
  const co = Math.ceil(c.o.length / soPhan);
  const khuc: OSoDo[][] = [[]];
  for (const g of gomNhom(c.o)) {
    if (khuc[khuc.length - 1].length && khuc[khuc.length - 1].length + g.length > co) khuc.push([]);
    khuc[khuc.length - 1].push(...g);
  }
  return khuc.map((o, i) => {
    const xong = o.filter((x) => x.trangThai === 'xong').length;
    return {
      ...c, o, tong: o.length, xong, phut: o.reduce((t, x) => t + x.phut, 0), anh: i === 0 ? c.anh : null,
      trangThai: xong === o.length ? 'xong' : o.some((x) => x.id === dangId) ? 'dang' : 'chua', phan: { thu: i + 1, tong: khuc.length },
    };
  });
}

/**
 * Chỉ dùng cho LỘ TRÌNH: phần chặng toàn bước học (hoặc toàn thực hành) thì chia đôi hai bên, đọc hết cột trái rồi sang phải, để
 * không bỏ trống nửa màn hình. Khoá học KHÔNG dùng (KH-14: chương không có lab thì cột phải để trống).
 */
export function canHaiBen(c: ChangSoDo): ChangSoDo {
  const cum = gomNhom(c.o);
  if (cum.length < 4 || new Set(c.o.map((x) => x.ben)).size > 1) return c;
  const nua = Math.ceil(c.o.length / 2);
  let dem = 0;
  return { ...c, o: cum.flatMap((g) => { const phai = dem >= nua; dem += g.length; return g.map((x) => ({ ...x, ben: phai ? 'phai' as const : 'trai' as const, don: phai !== (x.ben === 'phai') })); }) };
}

/** Số nhiều tiếng Anh: soNhieu(1, 'step') ⇒ "step", soNhieu(2, 'step') ⇒ "steps". */
export const soNhieu = (n: number, mot: string, nhieu = `${mot}s`): string => (n === 1 ? mot : nhieu);

const THUC_THE: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', hellip: '…', rarr: '→', middot: '·', ge: '≥', le: '≤' };
/**
 * Chữ trong CSDL ⇒ chữ để IN: gỡ thực thể HTML, bỏ thẻ định dạng thật (`<b>`, `<br>`…) và dấu Markdown có cặp, chuẩn hoá NFC (dấu
 * tiếng Việt tổ hợp rời làm phông vẽ lệch). Giữ nguyên thứ là NỘI DUNG: `<none>`, `<local1>`, `***`, `**** `.
 */
export function chuSach(v: string | null | undefined): string {
  let s = String(v ?? '');
  for (let i = 0; i < 2 && s.includes('&'); i++) {
    s = s.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (g, m: string) => {
      if (m[0] !== '#') return THUC_THE[m.toLowerCase()] ?? g;
      const n = m[1].toLowerCase() === 'x' ? parseInt(m.slice(2), 16) : Number(m.slice(1));
      return n > 31 && n < 0x110000 ? String.fromCodePoint(n) : g;
    });
  }
  return s.replace(/<\/?(?:b|i|u|em|strong|code|br|p|span|div|ul|ol|li|a|h[1-6]|small|mark|sub|sup)(?:\s[^<>]*)?\/?>/gi, ' ')
    .replace(/(?<![*\w])\*\*(?![*\s])([^*]+?)\*\*(?!\*)/g, '$1').replace(/`/g, '')
    .replace(/[ \t\u00a0]{2,}/g, ' ').normalize('NFC').trim();
}
/** Cắt ở ranh giới TỪ, không để dấu nối hay dấu phẩy treo trước "…". */
export function catTu(s: string, n: number): string {
  if (s.length <= n) return s;
  const c = s.slice(0, n - 1); const k = c.lastIndexOf(' ');
  return `${(k > n * 0.6 ? c.slice(0, k) : c).replace(/[\s,;:.·—–-]+$/u, '')}…`;
}
/**
 * Cắt chữ cho vừa `dong` dòng rộng `rong` px, LUÔN ở ranh giới từ (CSS ellipsis cắt giữa từ: "Wi-F…", "shutdown th…").
 * `do_` = hàm đo bề rộng (canvas trong trình duyệt, giả lập trong test). Một từ dài hơn cả dòng thì để CSS lo.
 */
export function catVua(s: string, rong: number, dong: number, do_: (t: string) => number): string {
  const tu = s.split(/[^\S\u00a0]+/).filter(Boolean); const hang: string[] = [];
  let cuoi = '';
  for (let i = 0; i < tu.length; i++) {
    const thu = cuoi ? `${cuoi} ${tu[i]}` : tu[i];
    if (!cuoi || do_(thu) <= rong) { cuoi = thu; continue; }
    if (hang.length === dong - 1) {
      let w = cuoi.split(' ');
      while (w.length > 1 && do_(`${w.join(' ').replace(/[\s,;:.·—–&(-]+$/u, '')}…`) > rong) w = w.slice(0, -1);
      return [...hang, `${w.join(' ').replace(/[\s,;:.·—–&(-]+$/u, '')}…`].join(' ');
    }
    hang.push(cuoi); cuoi = tu[i];
  }
  return s;
}
export const coChuViet = (s: string): boolean => /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]|[áàãéèíìĩóòõúùũý]/i.test(s);

/** Chữ lùi về tiếng Việt vì chưa có bản Anh: gắn `lang="vi"` để trình đọc đọc đúng giọng và bộ quét nhận ra là lùi có chủ ý. */
export const nguCua = (s: string, lang: 'vi' | 'en'): 'vi' | undefined => (lang === 'en' && coChuViet(s) ? 'vi' : undefined);

// ── Tên bài ─────────────────────────────────────────────────────────────────
const boIcon = (s: string) => s.replace(/^(?:[\p{Extended_Pictographic}\u{FE0F}\u{200D}]+\s*)+/u, '').trim();

/**
 * "Đọc auth.log và secure: sshd Accepted/Failed…" ⇒ chữ lớn + chữ nhỏ. "Lab 7 — Vì sao…? (tìm bằng journal)" ⇒ chữ lớn là
 * câu hỏi, "Lab 7" xuống dòng nhỏ. Đầu quá ngắn hoặc chỉ là số thứ tự ("Bước 1 — …") thì tách ở dấu kế tiếp.
 */
export function tachTen(ten: string): { ten: string; phu: string } {
  let s = boIcon(ten.trim()); const phu: string[] = [];
  const lab = /^(Lab\s*\d+)\s*[—–:-]\s*(.+)$/iu.exec(s);
  if (lab) { phu.push(lab[1]); s = lab[2]; }
  const re = /:\s+|\s+[—–]\s+/gu;
  for (let m = re.exec(s); m; m = re.exec(s)) {
    const dau = s.slice(0, m.index).trim(); const duoi = s.slice(m.index + m[0].length).trim();
    if (!duoi || dau.length < 4 || /^(?:Bước|Step|Phần|Part|Bài|Buổi|Mục|Mốc(?: dự án)?|Project milestone|PE|FE|PT)\s*\d*$/iu.test(dau)) continue;
    return { ten: dau, phu: [...phu, duoi].join(' · ') };
  }
  const ngoac = /^(.{12,}?)\s+\(([^()]{6,})\)$/u.exec(s);
  if (ngoac) return { ten: ngoac[1], phu: [...phu, ngoac[2]].join(' · ') };
  return { ten: s, phu: phu.join(' · ') };
}

/**
 * KH-16: số bài đều nhau. Bài không ghi số lấy số theo vị trí, CHỈ khi các bài cùng chương có ghi số đều khớp vị trí
 * (chương 11 của khoá Log: chỉ quiz ghi "11.8" và đúng là bài thứ 8). Không khớp ⇒ null, không đoán.
 */
export function danhSoBai(tenChuong: string, soCoSan: ReadonlyArray<string | null>): Array<string | null> {
  const ch = /(?:Chương|Chapter)\s*(\d+)/iu.exec(tenChuong)?.[1];
  const chuan = (s: string | null) => (s && /^\d+\.\d+$/.test(s) ? s : null);
  const coSo = soCoSan.map(chuan);
  const khop = ch != null && coSo.some(Boolean) && coSo.every((s, i) => s == null || s === `${ch}.${i + 1}`);
  return soCoSan.map((s, i) => chuan(s) ?? (khop ? `${ch}.${i + 1}` : s));
}

// ── Tìm, liên quan ──────────────────────────────────────────────────────────
export const boDau = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();

/** Tìm trong số, tên, phần phụ, mô tả. Mọi từ phải có mặt; khớp ở tên xếp trước khớp ở mô tả. */
export function timTrongSoDo(q: string, ds: readonly OSoDo[], toiDa = 8): OSoDo[] {
  const tu = boDau(q).split(/\s+/).filter(Boolean);
  if (!tu.length || tu.join('').length < 2) return [];
  const diem = (o: OSoDo) => {
    const ten = boDau(`${o.so ?? ''} ${o.ten}`); const phu = boDau(`${o.phu} ${o.tenDu}`); const moTa = boDau(o.moTa);
    if (!tu.every((t) => ten.includes(t) || phu.includes(t) || moTa.includes(t))) return -1;
    if (o.so && boDau(o.so) === tu.join(' ')) return 3;
    return tu.every((t) => ten.includes(t)) ? 2 : tu.every((t) => ten.includes(t) || phu.includes(t)) ? 1 : 0;
  };
  return ds.map((o) => ({ o, d: diem(o) })).filter((x) => x.d >= 0).sort((a, b) => b.d - a.d || a.o.thuTu - b.o.thuTu).slice(0, toiDa).map((x) => x.o);
}

/** Từ bảng "bài ⇒ các bài nên học trước", tính hai chiều cho bài đang chọn. */
export function lienQuan(id: number | null, truoc: ReadonlyMap<number, readonly number[]>, thuTu: ReadonlyMap<number, number>, toiDa = 4): { truoc: number[]; sau: number[] } {
  if (id == null) return { truoc: [], sau: [] };
  const theoThuTu = (a: number, b: number) => (thuTu.get(a) ?? 0) - (thuTu.get(b) ?? 0);
  const co = (x: number) => x !== id && thuTu.has(x);
  const t = [...new Set(truoc.get(id) ?? [])].filter(co).sort(theoThuTu);
  const s: number[] = [];
  truoc.forEach((ds, k) => { if (co(k) && ds.includes(id)) s.push(k); });
  return { truoc: t.slice(-toiDa), sau: s.sort(theoThuTu).slice(0, toiDa) };
}

/** 650 ⇒ "10:50"; 3725 ⇒ "1:02:05". */
export function mmss(giay: number): string {
  const g = Math.max(0, Math.floor(giay)); const h = Math.floor(g / 3600); const p = Math.floor((g % 3600) / 60); const s = String(g % 60).padStart(2, '0');
  return h ? `${h}:${String(p).padStart(2, '0')}:${s}` : `${p}:${s}`;
}
export function gioChu(phut: number, lang: 'vi' | 'en'): string {
  const p = Math.round(phut); if (p <= 0) return '';
  const h = Math.floor(p / 60); const m = p % 60;
  if (lang === 'en') return h ? `${h}\u00a0h${m ? ` ${m}\u00a0min` : ''}` : `${m}\u00a0min`;
  return h ? `${h}\u00a0giờ${m ? ` ${m}\u00a0phút` : ''}` : `${m}\u00a0phút`;
}
