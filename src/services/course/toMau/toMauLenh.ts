/**
 * Tô màu một đoạn lệnh, dòng log hoặc cấu hình ngắn — bản TypeScript của `Mau-khoa-hoc/to-mau.mjs` (mục 4b, 22/12/2026).
 * Trả về [{ v, t }]; ghép các `t` lại LUÔN đúng bằng chữ gốc (test soi trên cả kho bài).
 *   le lệnh · ca cờ, tên trường, cách làm · gv chuỗi và con số · tu đường dẫn, địa chỉ, dịch vụ · ai người, tiến trình
 *   xa hỏng, bị từ chối · ok được · nh phần phụ (giờ, cổng, chú thích) · '' chữ thường
 * Khối nhiều dòng có ngôn ngữ thật (python, ts, sql, yaml…) đi Shiki (`toMauKhoi.ts`), không dùng tệp này.
 * Luật chung: đoán không chắc thì để chữ thường. Thà không màu còn hơn màu sai nghĩa.
 */
import { LENH, LENH_MO_HO } from './tuDien.js';

export type Mau = '' | 'le' | 'ca' | 'gv' | 'tu' | 'ai' | 'xa' | 'ok' | 'nh';
export interface Manh { v: Mau; t: string; /** Dấu nhắc của vỏ lệnh: mờ, không chép theo. */ nhac?: boolean }
export type KieuDoan = 'lenh' | 'log' | 'chung';

export const LOP: Record<Exclude<Mau, ''>, string> = {
  le: 'mau-lenh', ca: 'mau-co', gv: 'mau-giatri', tu: 'mau-noi', ai: 'mau-ai', xa: 'mau-loi', ok: 'mau-duoc', nh: 'mau-phu',
};

const HAU = '(?:service|socket|target|timer|mount|slice|scope|path)';
type Luat = [Mau, RegExp];
const CHUNG: Luat[] = [
  ['gv', /"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/y],
  ['tu', /(?:\d{1,3}\.){3}\d{1,3}(?:\.\d{2,5}|\/\d+)?(?::\d+)?(?![\w.]*\w)|https?:\/\/[^\s"'<>]+/y],
  ['tu', /(?:~|\.{1,2})?\/(?:[\w.*%@+[\]-]|:(?=[A-Za-z])|\{\w+\})+(?:\/(?:[\w.*%@+[\]-]|:(?=[A-Za-z])|\{\w+\})*)*/y],
  ['tu', new RegExp(`[\\w@.-]+\\.${HAU}\\b(?![.(])`, 'y')],
  ['tu', /[\w-]+(?:\.[\w-]+)*\.(?:log(?:\.\d+)?|conf|gz|py|sh|json|ya?ml)\b(?![.(\w])|\b(?:dm-\d+(?:-\d+)?|sd[a-z]\d+|nvme\d\w*)\b/y],
];
/** Lệnh nhiều dòng: chuỗi trong nháy được phép xuống dòng (awk, sed, JSON gửi bằng curl). */
const CHUOI_NHIEU_DONG: Luat = ['gv', /"(?:[^"\\]|\\[\s\S])*"|'[^']*'/y];

const LOG: Luat[] = [
  ['nh', /\d{4}\/\d\d\/\d\d \d\d:\d\d:\d\d|\d\d\/[A-Z][a-z]{2}\/\d{4}:\d\d:\d\d:\d\d(?: [+-]\d{4})?|[A-Z][a-z]{2} [A-Z][a-z]{2} [ \d]\d \d\d:\d\d:\d\d \d{4}|\d{4}-\d\d-\d\d[T ]\d\d:\d\d(?::\d\d(?:[.,]\d+)?)?(?:Z|[+-]\d\d:?\d\d)?|[A-Z][a-z]{2} [ \d]\d \d\d:\d\d:\d\d|\d\d:\d\d:\d\d(?:\.\d+)?/y],
  ['xa', /\b(?:user NOT in sudoers|NOT in sudoers|Failed with result|Failed to start|Failed|FAILED|Invalid user|invalid user|authentication failure|incorrect password attempts?|Permission denied|Connection refused|out of memory|Out of memory|Killed process|killed|segfault|Segmentation fault|I\/O error|error|ERROR|FATAL|CRITICAL|panic|denied|refused|timed out|timeout|oom-kill|read-only|lost sync page write|Aborting journal)(?![\w-])/y],
  ['ok', /\b(?:Accepted|Started|Finished|Reached|session opened|succeeded|active \(running\))(?!\w)/y],
  ['ca', /\b(?:password|publickey|keyboard-interactive\/pam)(?= for\b)/y],
  ['ca', /\b(?:[A-Za-z_][\w.-]*)(?==(?![=>]))|\b[a-z][\w-]*-(?:vm|rss)(?=:)/y],
  ['nh', /\bport \d+(?: ssh2)?|\bssh2\b|\[preauth\]/y],
];
const SAU_AI = /(?:\b(?:for user|for|user|by|of user|process \d+|group) |(?:^|\s)sudo:\s+)\(?$/;
const AI_DAU = /^[A-Za-z_][\w.-]*(?= : )/;

/** Lệnh mơ hồ (`find`, `sort`, `export`…) có dấu hiệu rõ là đang gõ ở dòng lệnh không? */
const DAU_HIEU_LENH = /\s-{1,2}[A-Za-z]|\s[.~]?\.?\/[\w.]|\s[\w./-]+\.(?:js|mjs|cjs|ts|py|sh|jar|java|log|txt|conf|json|ya?ml|csv|go|rs|sql|env)(?:\s|$)|\s\||\s\d?>{1,2}|^export [A-Z_][A-Z0-9_]*=|^(?:echo|cat) [$"'<]/;
const TU_KHOA_SHELL = /^(?:for|while|until|do|done|if|then|else|elif|fi|case|esac|function)$/;
const KHONG_PHAI_LENH = /^(?:export (?:default|const|let|function|class|type|interface|async|abstract|enum|\{|\*)|type \w+ ?=|set \w+\(|find\(|test\()/;

/** Từ đầu của một dòng lệnh, bỏ dấu nhắc. */
export function tuDau(s: string): string {
  return s.trim().match(/^(?:\$ |# )?(?:[A-Z_][A-Z0-9_]*=\S* +)*(?:sudo )?([\w.-]+)(?=\s|$)/)?.[1] ?? '';
}

export function laLenh(s: string, bietLenh?: ReadonlySet<string>): boolean {
  const t = s.trim();
  if (/^\S+\[\d+\]:/.test(t)) return false;
  if (/^\$ \S/.test(t)) return true;
  if (/^-{1,2}[A-Za-z][\w-]*(?:$|[\s=])/.test(t)) return true;
  if (/^sudo \S/.test(t)) return true;
  const w = tuDau(t);
  if (!w || KHONG_PHAI_LENH.test(t)) return false;
  if (LENH.has(w)) return true;
  if (!LENH_MO_HO.has(w)) return false;
  return DAU_HIEU_LENH.test(t) || !!bietLenh?.has(w);
}

export function laLog(s: string): boolean {
  return /^[\w.-]+\[\d+\]$|^\S+ : .*; |\bsystemd-logind:|\b(?:\w[\w.-]*)\[\d+\]:|\bkernel:|\bfrom (?:\d|…)|\b(?:Accepted (?:password|publickey)|Failed (?:password|with|to start)|Invalid user|Killed process|sudoers|session opened)\b|^(?:Accepted|Failed)$|; (?:TTY|PWD|USER|COMMAND)=|I\/O error|EXT4-fs|segfault|^\[?\d{4}[-/]\d\d[-/]\d\d[T ]\d\d:\d\d|^\[?[A-Z][a-z]{2} [A-Z][a-z]{2} [ \d]\d \d\d:\d\d|\[\d\d\/[A-Z][a-z]{2}\/\d{4}:|^[A-Z][a-z]{2} [ \d]\d \d\d:\d\d:\d\d /.test(s);
}

export function loai(s: string, bietLenh?: ReadonlySet<string>): KieuDoan {
  return laLenh(s, bietLenh) ? 'lenh' : laLog(s) ? 'log' : 'chung';
}

export function toMau(s: string, kieu: KieuDoan = loai(s), bietLenh?: ReadonlySet<string>): Manh[] {
  const ra: Manh[] = [];
  let i = 0;
  let dauLenh = kieu === 'lenh' && !/^\s*-/.test(s);
  let truoc = '';
  const them = (v: Mau, t: string) => {
    const c = ra[ra.length - 1];
    if (c && c.v === v) c.t += t; else ra.push({ v, t });
    truoc = (truoc + t).slice(-80);
    i += t.length;
  };
  const thu = (ds: Luat[]) => {
    for (const [v, re] of ds) {
      re.lastIndex = i;
      const m = re.exec(s);
      if (m && m[0]) { them(v, m[0]); return true; }
    }
    return false;
  };
  const laTenLenh = (w: string) => LENH.has(w) || w.startsWith('./') || LENH_MO_HO.has(w) || !!bietLenh?.has(w);
  while (i < s.length) {
    const kt = s[i]!;
    const tr = i ? s[i - 1]! : '';
    const dauTu = i === 0 || !/[\p{L}\p{N}_]/u.test(tr);
    if (/\s/.test(kt)) {
      if (kt === '\n') dauLenh = kieu === 'lenh' && !/\\\s*$/.test(truoc);
      them('', kt);
      continue;
    }
    if (kieu === 'lenh') {
      if (kt === '$' && s[i + 1] === '(' && s[i + 2] !== '(') { them('', '$('); dauLenh = true; continue; } // $(docker inspect …): bên trong lại là một lệnh
      if (kt === '#' && /^#(?:\s|!)/.test(s.slice(i, i + 2)) && (i === 0 || /\s/.test(tr))) { them('nh', s.slice(i).match(/^[^\n]*/)![0]); continue; }
      if (dauTu && dauLenh) {
        const w = s.slice(i).match(/^\$(?= )|^[A-Za-z_]\w*(?==)|^[\w./-]+/);
        if (w) {
          if (w[0] === '$') { them('nh', '$'); continue; }
          if (s[i + w[0].length] === '=' && /^[A-Za-z_]\w*$/.test(w[0])) { them('ca', w[0]); continue; } // BIEN=giá-trị lệnh
          // Gán xong giá trị (`FOO=bar node a.js`) thì từ sau vẫn là đầu lệnh.
          if (tr === '=') { const g = s.slice(i).match(/^[^\s;|&]+/)![0]; them('gv', g); continue; }
          if (TU_KHOA_SHELL.test(w[0])) { them('ca', w[0]); dauLenh = !/^(?:for|case|in|function|fi|done|esac)$/.test(w[0]); continue; }
          them(laTenLenh(w[0]) ? 'le' : '', w[0]);
          dauLenh = w[0] === 'sudo' || w[0] === 'xargs' || w[0] === 'env' || w[0] === 'time';
          continue;
        }
      }
      const chuyen = s.slice(i).match(/^\d?>{1,2}(?:&\d)?|^&>|^<<<?-?/); // chuyển hướng: 2>&1, >>, &>
      if (chuyen && (i === 0 || /[\s)\d]/.test(tr))) { them('nh', chuyen[0]); continue; }
      if (kt === '|' || kt === ';' || kt === '&') { them('nh', kt); dauLenh = true; continue; }
      if (i === 0 || /\s/.test(tr)) { const w = s.slice(i).match(/^--?[A-Za-z][\w-]*|^-\d+(?=\s|$)/); if (w) { them('ca', w[0]); continue; } }
    }
    if (kieu === 'chung' && i === 0) {
      const w = s.match(/^--?[A-Za-z][\w-]*(?=$|[\s=])|^[A-Za-z_][\w.-]*(?==(?![=>]))/);
      if (w) { them('ca', w[0]); continue; }
      if (LENH.has(s) || (LENH_MO_HO.has(s) && bietLenh?.has(s))) { them('le', s); continue; }
    }
    if (dauTu) {
      if (kieu === 'lenh') { CHUOI_NHIEU_DONG[1].lastIndex = i; const m = CHUOI_NHIEU_DONG[1].exec(s); if (m) { them('gv', m[0]); continue; } }
      if (kieu === 'log') {
        // Giờ đứng trước đường dẫn/địa chỉ; tên chương trình trước mọi thứ còn lại.
        LOG[0]![1].lastIndex = i;
        const g = LOG[0]![1].exec(s);
        if (g) { them('nh', g[0]); continue; }
      }
      // `</div>`, `//chú thích`, `(a − b)/c`: dấu "/" ở đó không mở đầu một đường dẫn.
      if (!(kt === '/' && '</)]}'.includes(tr) && tr) && thu(CHUNG)) continue;
      if (kieu === 'log') {
        const ct = s.slice(i).match(/^([A-Za-z][\w.-]*)(?=\[\d+\]:?)|^(?:kernel|sudo|su|systemd-logind|systemd)(?=:)/);
        if (ct) { them('le', ct[0]); continue; }
        if (i === 0) { const w = s.match(AI_DAU); if (w) { them('ai', w[0]); continue; } }
        if (SAU_AI.test(truoc) && !/^(?:invalid user|user|from|by|the|a|an)\b/.test(s.slice(i))) {
          const w = s.slice(i).match(/^[A-Za-z_][\w.-]*\$?/);
          if (w) { them('ai', w[0]); continue; }
        }
        if (thu(LOG)) continue;
      } else {
        const w = s.slice(i).match(/^[A-Za-z_][\w.-]*(?==(?![=>])\S)/);
        if (w && tr !== '=') { them('ca', w[0]); continue; }
      }
      if (tr !== '.' && tr !== '-' && tr !== '#' && tr !== '&') {
        const so = s.slice(i).match(/^-?\d+(?:\.\d+|,\d{3}(?!\d)|(?<=^-?0),\d+)*(?:[kKMGT]?i?B|[KMGTkm]|ms|s|h|d|%)?(?![\p{L}\p{N}_.-]*[\p{L}\p{N}_])/u);
        if (so) { them('gv', so[0]); continue; }
      }
    }
    if (tr === '=' && s[i - 2] !== '=' && !/[=>\s]/.test(kt) && /[\w"'\])-]/.test(s[i - 2] ?? '')) {
      const w = s.slice(i).match(/^[^\s;,)]+/);
      if (w) { them('gv', w[0]); continue; }
    }
    them('', s.slice(i).match(/^[\p{L}\p{N}_-]+|^[\s\S]/u)![0]);
  }
  return ra;
}

const an = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** Đoạn chữ thuần ⇒ HTML đã tô (chữ được thoát an toàn). */
export function toHtml(s: string, k?: KieuDoan, bietLenh?: ReadonlySet<string>): string {
  return toMau(s, k ?? loai(s, bietLenh), bietLenh).map(({ v, t }) => (v ? `<span class="${LOP[v]}">${an(t)}</span>` : an(t))).join('');
}
