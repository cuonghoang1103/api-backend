/**
 * Tô từng dòng cho khối dán từ terminal (`.out`, `language-text`): dòng có dấu nhắc là lệnh, dòng log tô kiểu log,
 * còn lại là kết quả — chỉ tô thứ chắc chắn, văn xuôi và hình vẽ bằng ký tự để nguyên.
 */
import { laLenh, laLog, toMau, type Manh, type Mau } from './toMauLenh.js';

/** Dấu nhắc shell ở đầu dòng: `$ `, `an@lab7:~$ `, `C5 (main)$ `, `root@w1:/# `. Nhóm 1 = cả dấu nhắc. */
const DAU_NHAC = /^((?:[\w.-]+@[\w.-]+(?::[^\s$#]*)?[$#]|(?:[\w./~-]+ ?)?(?:\([^)\n]{1,60}\))?\$) )(?=\S)/;
/** Dấu nhắc của chương trình khác (psql, mongosh, PowerShell, python): không tô vì không phải shell. */
const NHAC_KHAC = /^(?:PS[^>\n]{0,60}> |[\w-]{1,30}(?:=[#>]|>) |>>> |\.\.\. |mysql> )/;
/** Dòng dài hơn thế này là dữ liệu dán vào (base64, JSON một dòng): các luật tô dò lại từ mỗi từ nên chậm theo bình phương. */
const TRAN_DONG = 2000;
const HINH_VE = /[│├└┌┐┘─━┃▼▲◄►⇒→←↓↑═║╔╗╚╝█▓░]/;
const CHU_VIET = /[ăâđêôơưàáạảãầấậẩẫằắặẳẵèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]/i;
const TU_HONG = /\b(?:Permission denied|Connection refused|Segmentation fault|Out of memory|out of memory|authentication failure|Authentication failure|command not found|No such file or directory|FATAL|CRITICAL|I\/O error|ERROR|FAILED)\b|^(?:error|Error|fatal|ERROR)(?=:| )|^\w*(?:Error|Exception)(?=:)/;
const TU_DUOC = /\bactive \(running\)|^OK$|\bAccepted (?=password|publickey)/;

export function dauNhac(dong: string): string | null {
  return DAU_NHAC.exec(dong)?.[1] ?? null;
}

/** Lệnh này còn kéo sang dòng sau không: gạch chéo ngược, nháy chưa đóng, heredoc. */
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

function toKetQua(d: string, trongPhien: boolean, bietLenh?: ReadonlySet<string>): Manh[] {
  if (!d.trim() || HINH_VE.test(d)) return [{ v: '', t: d }];
  if (laLog(d)) return toMau(d, 'log', bietLenh);
  if (NHAC_KHAC.test(d)) return [{ v: '', t: d }];
  const hong = TU_HONG.exec(d) ?? null;
  const duoc = hong ? null : TU_DUOC.exec(d);
  const m = hong ?? duoc;
  if (m) {
    const v: Mau = hong ? 'xa' : 'ok';
    return [{ v: '', t: d.slice(0, m.index) }, { v, t: m[0] }, { v: '', t: d.slice(m.index + m[0].length) }].filter((x) => x.t) as Manh[];
  }
  if (!trongPhien && !/^[A-Za-z_][\w.-]*=\S/.test(d)) return [{ v: '', t: d }];
  return vanXuoi(d) ? [{ v: '', t: d }] : toMau(d, 'chung', bietLenh);
}

export interface KetQuaDong { manh: Manh[]; soLog: number; coLenh: boolean }

export function toMauDong(chu: string, bietLenh?: ReadonlySet<string>): KetQuaDong {
  const dong = chu.split('\n');
  const phien = dong.some((d) => DAU_NHAC.test(d));
  const manh: Manh[] = [];
  let soLog = 0;
  let coLenh = false;
  const them = (ds: Manh[]) => { for (const x of ds) { const c = manh[manh.length - 1]; if (c && c.v === x.v) c.t += x.t; else if (x.t) manh.push({ ...x }); } };
  for (let i = 0; i < dong.length; i += 1) {
    if (i) them([{ v: '', t: '\n' }]);
    const d = dong[i]!;
    if (d.length > TRAN_DONG) { them([{ v: '', t: d }]); continue; }
    const nhac = DAU_NHAC.exec(d);
    const lenhTran = !phien && !nhac && laLenh(d) && !HINH_VE.test(d) && !vanXuoi(d);
    if (nhac || lenhTran) {
      coLenh = true;
      const dau = nhac?.[1] ?? '';
      let than = d.slice(dau.length);
      // Gom các dòng nối của cùng một lệnh; nháy không bao giờ đóng thì coi như một dòng.
      const keo = noiDai(than);
      if (keo) {
        let gom = than;
        let j = i;
        let dong2 = false;
        while (j + 1 < dong.length && j - i < 60) {
          j += 1;
          if (dong[j]!.length > TRAN_DONG) break;
          gom += `\n${dong[j]}`;
          if (keo === 'dong' ? !noiDai(gom) : dong[j]!.trim() === keo) { dong2 = true; break; }
        }
        if (dong2) { than = gom; i = j; }
      }
      if (dau) them([{ v: 'nh', t: dau.trimEnd() }, { v: '', t: ' ' }]);
      them(toMau(than, 'lenh', bietLenh));
      continue;
    }
    if (laLog(d) && !HINH_VE.test(d)) soLog += 1;
    them(toKetQua(d, phien, bietLenh));
  }
  return { manh, soLog, coLenh };
}
