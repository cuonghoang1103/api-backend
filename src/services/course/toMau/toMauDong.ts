/**
 * Tô từng dòng cho khối dán từ terminal (`.out`, `language-text`, khối mã có dấu nhắc của một vỏ lệnh): dòng có dấu nhắc là
 * lệnh và tô theo ngôn ngữ của vỏ đó (shell, JS của mongosh, SQL, Redis, Python, PowerShell); dòng log tô kiểu log; kết quả
 * dạng dữ liệu tô khoá/giá trị; còn lại chỉ tô thứ chắc chắn, văn xuôi và hình vẽ bằng ký tự để nguyên.
 */
import { laLenh, laLog, toMau, type Manh, type Mau } from './toMauLenh.js';
import { choNgat, gomLenh, nhacVo, VO, type DongLenh, type TenVo } from './voLenh.js';

export { dauNhac } from './voLenh.js';

/** Dòng dài hơn thế này là dữ liệu dán vào (base64, JSON một dòng): các luật tô dò lại từ mỗi từ nên chậm theo bình phương. */
const TRAN_DONG = 2000;
const HINH_VE = /[│├└┌┐┘─━┃▼▲◄►⇒→←↓↑═║╔╗╚╝█▓░]/;
const CHU_VIET = /[ăâđêôơưàáạảãầấậẩẫằắặẳẵèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]/i;
// "0 failed", "failed: 0", "errors=0" là tin tốt ⇒ không đỏ.
const TU_HONG = /(?<![\w-])(?<!\b0 )(?:Permission denied|Connection refused|Segmentation fault|[Oo]ut of memory|[Aa]uthentication failure|command not found|No such file or directory|FATAL|CRITICAL|I\/O error|ERROR|FAILED|FAIL|Error|Failed|failed|denied|refused|unhealthy|NotReady|CrashLoopBackOff|ImagePullBackOff|ErrImagePull|OOMKilled|Evicted|ECONNREFUSED|ECONNRESET|ETIMEDOUT|ENOENT|EACCES|EADDRINUSE|timed out|Exited \([1-9]\d*\)|not ok(?= \d)|(?:error|fatal)(?=:)|[A-Z]\w*(?:Error|Exception)(?=:|$))(?![\w-])(?!\s*[:=]?\s*0\b)|(?<!\b0 )[✗✖✘❌]/g;
const TU_DUOC = /(?<![\w-])(?<!\b[Nn]ot )(?:active \(running\)|Created|Started|Running|[Hh]ealthy|Succeeded|[Ss]uccessfully|SUCCESS|PASSED|PASS|Ready|Bound|Synced|Up(?= (?:\d|About|Less|$)))(?![\w-])|^OK\b|\bOK$|^ok(?= \d)|\bAccepted (?=password|publickey)|[✓✔✅]/g;
/** `khoá: giá trị`, `"khoá": 1,`, `- name: x` ở đầu dòng. */
const DONG_KHOA = /^\s*(?:- )?(["']?)[A-Za-z_$@][\w$.@/-]*\1:(?=\s|$)/;
const DONG_DU_LIEU = /^\s*(?:[[{}\]]|- \S|---$)/;
const GACH_BANG = /^\s*(?:\+)?-{2,}(?:[-+=|\s]*-)?[-+|\s]*$/;
const TIEU_DE_BANG = /^\s*[A-Z][A-Z0-9_()%/-]*(?: [A-Z0-9_()%/-]+)*(?: {2,}[A-Z][A-Z0-9_()%/-]*(?: [A-Z0-9_()%/-]+)*)+\s*$/;

/** Lệnh shell này còn kéo sang dòng sau không: gạch chéo ngược, nháy chưa đóng, heredoc. */
function noiDai(lenh: string): 'dong' | string | null {
  if (/\\\s*$/.test(lenh)) return 'dong';
  const hd = /<<-?\s*(['"]?)(\w+)\1/.exec(lenh.split('\n')[0]!);
  if (hd) return hd[2]!;
  let nhay = '';
  for (let i = 0; i < lenh.length; i += 1) {
    const c = lenh[i]!;
    if (c === '\\' && nhay !== "'") { i += 1; continue; }
    if (nhay) { if (c === nhay) nhay = ''; } else if (c === '"' || c === "'") nhay = c;
    else if (c === '#' && (i === 0 || /\s/.test(lenh[i - 1]!))) { const x = lenh.indexOf('\n', i); if (x < 0) break; i = x; }
  }
  return nhay ? 'dong' : null;
}

/** Dòng văn xuôi: từ bốn chữ trở lên, không có dấu hiệu của số liệu máy in ra. */
function vanXuoi(d: string): boolean {
  const chu = d.trim().split(/\s+/);
  if (CHU_VIET.test(d) && chu.length >= 3) return true;
  return chu.length >= 6 && chu.filter((w) => /^[A-Za-z][a-z']*[,.:;]?$/.test(w)).length / chu.length > 0.75;
}

/** Tô trạng thái (đỏ/xanh) đè lên chữ thường và con số ("Exited (1)"), không đè lên chuỗi trong nháy hay tên trường. */
function themTrangThai(ds: Manh[]): Manh[] {
  const chu = ds.map((x) => x.t).join('');
  const cho: { i: number; het: number; v: Mau }[] = [];
  for (const [v, re] of [['xa', TU_HONG], ['ok', TU_DUOC]] as const) for (const m of chu.matchAll(re)) if (!cho.some((c) => m.index < c.het && c.i < m.index + m[0].length)) cho.push({ i: m.index, het: m.index + m[0].length, v });
  if (!cho.length) return ds;
  const ra: Manh[] = [];
  let k = 0;
  for (const x of ds) {
    const de = !x.v || (x.v === 'gv' && !/^["'`]/.test(x.t));
    for (let a = 0; a < x.t.length;) {
      const o = k + a;
      const c = de ? cho.find((y) => o >= y.i && o < y.het) : undefined;
      const ke = c ? c.het : de ? Math.min(...cho.filter((y) => y.i > o).map((y) => y.i), Infinity) : Infinity;
      const b = Math.min(x.t.length, ke - k);
      const v = c?.v ?? x.v;
      const t = x.t.slice(a, b);
      const cuoi = ra[ra.length - 1];
      if (cuoi && cuoi.v === v) cuoi.t += t; else ra.push({ v, t });
      a = b;
    }
    k += x.t.length;
  }
  return ra;
}

/** Một dòng của kết quả dạng dữ liệu (đối tượng của mongosh/node, JSON, YAML): khoá, chuỗi, số, true/false/null. */
function toDuLieu(d: string): Manh[] {
  const ra: Manh[] = [];
  let i = 0;
  let choKhoa = true; // đang ở chỗ có thể là khoá: đầu dòng, sau { hoặc ,
  const yaml = /^\s*(?:- )?[\w.@/-]+:\s+[^\s[{"'|>&*!#]/.test(d) && !/,\s*(?:\/\/.*)?$/.test(d);
  const them = (v: Mau, t: string) => { ra.push({ v, t }); i += t.length; };
  while (i < d.length) {
    const s = d.slice(i);
    let m = /^\s+/.exec(s);
    if (m) { them('', m[0]); continue; }
    if ((m = /^(?:#|\/\/) .*$/.exec(s)) && (i === 0 || /\s/.test(d[i - 1]!))) { them('nh', m[0]); continue; }
    if (choKhoa && (m = /^(?:"[^"\n]{1,60}"|'[^'\n]{1,60}'|[A-Za-z_$@][\w$.@/-]*)(?=\s?:(?:\s|$|["'\d[{]))/.exec(s))) {
      them('ca', m[0]); choKhoa = false;
      if (yaml) { // giá trị YAML viết trần
        const g = /^(:\s+)(\S.*?)(\s+#\s.*)?$/.exec(d.slice(i));
        if (g) { them('', g[1]!); const t = themTrangThai([{ v: '', t: g[2]! }]); if (t.some((x) => x.v)) for (const x of t) them(x.v, x.t); else them('gv', g[2]!); if (g[3]) them('nh', g[3]); }
      }
      continue;
    }
    if ((m = /^"(?:[^"\\]|\\.)*"|^'(?:[^'\\]|\\.)*'|^`[^`]*`/.exec(s))) { them('gv', m[0]); choKhoa = false; continue; }
    if ((m = /^(?:true|false|null|undefined|NaN|Infinity)\b|^-?\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?n?(?![\w.-])/.exec(s))) { them('gv', m[0]); choKhoa = false; continue; }
    if ((m = /^[A-Z][A-Za-z0-9]*(?=\()/.exec(s))) { them('le', m[0]); choKhoa = false; continue; } // ISODate('…'), Decimal128('…')
    if ((m = /^\[(?:Function|Object|Array|Circular|Getter|class)[^\]\n]*\]/.exec(s))) { them('nh', m[0]); continue; }
    if ((m = /^\.{3} \d+ more .*$/.exec(s))) { them('nh', m[0]); continue; }
    if ((m = /^[\p{L}\p{N}_$.\/-]+/u.exec(s))) { them('', m[0]); choKhoa = choKhoa && m[0] === '-'; continue; }
    choKhoa = '{,(['.includes(d[i]!) || (choKhoa && d[i] === '-');
    them('', d[i]!);
  }
  return themTrangThai(ra);
}

function toKetQua(d: string, trongPhien: boolean, duLieu: boolean, bietLenh?: ReadonlySet<string>, sau = ''): Manh[] {
  if (!d.trim() || HINH_VE.test(d)) return [{ v: '', t: d }];
  if (laLog(d)) return toMau(d, 'log', bietLenh);
  if (duLieu) return toDuLieu(d);
  if (/^#{1,3} |^# ?[-=]{3}/.test(d)) return [{ v: 'nh', t: d }]; // chú thích của kịch bản, tiêu đề in ra
  if (GACH_BANG.test(d) || /^\s*={3,}\s*$/.test(d)) return [{ v: 'nh', t: d }]; // gạch chân bảng của psql, mysql
  // Tên cột: dòng ngay trên hàng gạch (psql, mysql, PowerShell) hoặc toàn chữ hoa cách nhau nhiều khoảng trắng (docker, kubectl).
  if ((GACH_BANG.test(sau) && !GACH_BANG.test(d) && /[|]| {2,}|^\s*[\w ]+\s*$/.test(d) && !CHU_VIET.test(d)) || TIEU_DE_BANG.test(d)) return [{ v: 'ca', t: d }];
  const qua = /^> /.exec(d); // npm in lại lệnh nó chạy, dòng trích
  if (qua) return [{ v: 'nh', t: '>' }, ...themTrangThai([{ v: '', t: d.slice(1) }])];
  if (vanXuoi(d)) {
    // Văn xuôi không tô, trừ câu báo lỗi hay trạng thái đứng ngay đầu dòng ("Error: …", "✓ …").
    const t = themTrangThai([{ v: '', t: d }]);
    return t[0]?.v || (t[1]?.v && /^\s+$/.test(t[0]?.t ?? '')) ? t : [{ v: '', t: d }];
  }
  if (!trongPhien && !/^[A-Za-z_][\w.-]*=\S/.test(d)) return themTrangThai([{ v: '', t: d }]);
  return themTrangThai(toMau(d, 'chung', bietLenh));
}

export type ToNgon = (chu: string, ma: string) => Manh[] | null;
export interface KetQuaDong {
  manh: Manh[]; soLog: number; coLenh: boolean;
  /** Vỏ của dòng nhắc đầu tiên (đặt nhãn cho khối). */
  vo: TenVo | null;
  /** Khoảng ký tự của từng lệnh, tính cả dấu xuống dòng cuối: nơi hiện đóng khung cho khác kết quả. */
  khoi: { tu: number; den: number }[];
  /** Chỗ xuống dòng chỉ khi hiển thị. */
  ngat: number[];
}

/** Lệnh của redis-cli: tên lệnh, rồi khoá, chuỗi, số. */
function toRedis(s: string): Manh[] {
  const m = /^(\S+)([\s\S]*)$/.exec(s)!;
  return [{ v: 'le', t: m[1]! }, ...toMau(m[2]!, 'chung')];
}
/** `use ctshop`, `show dbs`, `it`, `.exit` của mongosh không phải JavaScript. */
function toMongosh(s: string): Manh[] | null {
  const m = /^(use|show|it|exit|quit|help|\.\w+)\b([^\n]*?)(\s*\/\/.*)?$/.exec(s);
  return m && !/^\s*[=(.]/.test(m[2]!) ? [{ v: 'le' as Mau, t: m[1]! }, { v: 'tu' as Mau, t: m[2]! }, { v: 'nh' as Mau, t: m[3] ?? '' }].filter((x) => x.t) : null;
}

export function toMauDong(chu: string, bietLenh?: ReadonlySet<string>, toNgon?: ToNgon): KetQuaDong {
  const dong = chu.split('\n');
  const nhac = dong.map((d) => nhacVo(d));
  const phien = nhac.some(Boolean);
  /** Kết quả đứng riêng một khối nhưng rõ là bảng của psql/mysql ⇒ tô như trong phiên. */
  const laBang = dong.some((d) => /^\s*\+?-{2,}[-+|]*\+[-+|]*-\+?\s*$/.test(d)) || dong.some((d) => /^\(\d+ rows?\)$/.test(d));
  const manh: Manh[] = [];
  const kq: KetQuaDong = { manh, soLog: 0, coLenh: false, vo: nhac.find(Boolean)?.vo ?? null, khoi: [], ngat: [] };
  let dai = 0;
  const them = (ds: readonly Manh[]) => {
    for (const x of ds) {
      if (!x.t) continue;
      const c = manh[manh.length - 1];
      if (c && c.v === x.v && !!c.nhac === !!x.nhac) c.t += x.t; else manh.push({ ...x });
      dai += x.t.length;
    }
  };
  /** Đoạn kết quả từ dòng `i` tới trước dấu nhắc kế có phải dữ liệu (đối tượng, JSON, YAML) không. */
  let hetDoan = -1; let doanDuLieu = false;
  const laDuLieu = (i: number) => {
    if (i < hetDoan) return doanDuLieu;
    hetDoan = i;
    while (hetDoan < dong.length && !nhac[hetDoan]) hetDoan += 1;
    const ds = dong.slice(i, hetDoan).filter((d) => d.trim() && !/^\s*#/.test(d));
    const co = ds.filter((d) => DONG_KHOA.test(d) || DONG_DU_LIEU.test(d)).length;
    doanDuLieu = co > 0 && co / ds.length >= 0.6 && (co > 1 || /^\s*[[{]/.test(ds[0]!)) && !ds.some((d) => laLog(d));
    return doanDuLieu;
  };

  for (let i = 0; i < dong.length; i += 1) {
    const d = dong[i]!;
    const xuong = () => { if (i < dong.length - 1) them([{ v: '', t: '\n' }]); };
    if (d.length > TRAN_DONG) { them([{ v: '', t: d }]); xuong(); continue; }
    const n = nhac[i];
    if (n) {
      kq.coLenh = true;
      const tu = dai;
      let ds: DongLenh[];
      if (n.vo === 'terminal') {
        // Gom các dòng nối của cùng một lệnh; nháy không bao giờ đóng thì coi như một dòng.
        let than = d.slice(n.dau.length);
        const keo = noiDai(than);
        let j = i;
        if (keo) {
          let gom = than;
          while (j + 1 < dong.length && j - i < 60) {
            j += 1;
            gom += `\n${dong[j]}`;
            if (keo === 'dong' ? !noiDai(gom) : dong[j]!.trim() === keo) { than = gom; break; }
          }
        }
        ds = than.split('\n').map((t, k) => ({ nhac: k ? '' : n.dau, than: t }));
      } else ds = gomLenh(dong, i, n);
      i += ds.length - 1;
      const lenh = ds.map((x) => x.than).join('\n');
      const ma = VO[n.vo].ma;
      const to = (ma === null ? null : ma === 'redis' ? toRedis(lenh) : (n.vo === 'mongosh' ? toMongosh(lenh) : null) ?? toNgon?.(lenh, ma) ?? [{ v: '' as Mau, t: lenh }]) ?? toMau(lenh, 'lenh', bietLenh);
      if (n.vo === 'powershell') for (let y = 0; y < to.length; y += 1) { // tham số `-Path` — bộ tô của Shiki để thường
        const x = to[y]!;
        if (!x.v && /(?:^|\s)-[A-Za-z]/.test(x.t)) { const ds2 = x.t.split(/((?<=^|\s)-[A-Za-z]\w*)/).filter(Boolean).map((t): Manh => ({ v: /^-[A-Za-z]\w*$/.test(t) ? 'ca' : '', t })); to.splice(y, 1, ...ds2); y += ds2.length - 1; }
      }
      // Trả các dấu nhắc nối dòng về đúng đầu dòng của nó.
      them([{ v: 'nh', t: ds[0]!.nhac, nhac: true }]);
      const goc = dai;
      let k = 0;
      for (const x of to) x.t.split('\n').forEach((t, h) => { if (h) { them([{ v: '', t: '\n' }]); k += 1; them([{ v: 'nh', t: ds[k]?.nhac ?? '', nhac: true }]); } them([{ v: x.v, t }]); });
      kq.ngat.push(...choNgat(lenh, ma !== null).map((x) => goc + x));
      xuong();
      kq.khoi.push({ tu, den: dai });
      continue;
    }
    const lenhTran = !phien && laLenh(d) && !HINH_VE.test(d) && !vanXuoi(d);
    if (lenhTran) {
      kq.coLenh = true;
      kq.ngat.push(...choNgat(d).map((x) => dai + x));
      them(toMau(d, 'lenh', bietLenh));
    } else {
      if (laLog(d) && !HINH_VE.test(d)) kq.soLog += 1;
      them(toKetQua(d, phien || laBang, laDuLieu(i), bietLenh, dong[i + 1] ?? ''));
    }
    xuong();
  }
  return kq;
}
