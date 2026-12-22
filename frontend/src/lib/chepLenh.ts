/**
 * Chữ được chép từ một khối lệnh: dán vào terminal là chạy (mục 4b, 22/12/2026).
 *
 * Khối có dòng `$ …` là phiên terminal: chỉ lấy phần lệnh, bỏ dấu nhắc và mọi dòng kết quả. Lệnh kéo nhiều dòng (gạch
 * chéo ngược, nháy chưa đóng, heredoc) lấy đủ. Khối không có dấu nhắc nào thì chép nguyên văn.
 */
export const DAU_NHAC = /^((?:[\w.-]+@[\w.-]+(?::[^\s$#]*)?[$#]|(?:[\w./~-]+ ?)?(?:\([^)\n]{1,60}\))?\$) )(?=\S)/;

function conNoi(lenh: string): string | null {
  if (/\\\s*$/.test(lenh)) return 'dong';
  const hd = /<<-?\s*(['"]?)(\w+)\1/.exec(lenh.split('\n')[0]);
  if (hd) return hd[2];
  let nhay = '';
  for (let i = 0; i < lenh.length; i += 1) {
    const c = lenh[i];
    if (c === '\\' && nhay !== "'") { i += 1; continue; }
    if (nhay) { if (c === nhay) nhay = ''; } else if (c === '"' || c === "'") nhay = c;
    else if (c === '#' && (i === 0 || /\s/.test(lenh[i - 1]))) { const x = lenh.indexOf('\n', i); if (x < 0) break; i = x; }
  }
  return nhay ? 'dong' : null;
}

/** Lời ghi chú của bài ở cuối lệnh (`# ← trên máy keodo`) không phải một phần của lệnh. */
const boGhiChu = (s: string) => s.replace(/\s+#\s*←.*$/, '');

export function coLenhTrongPhien(chu: string): boolean {
  return chu.split('\n').some((d) => DAU_NHAC.test(d));
}

export function chuDeChep(chu: string): string {
  const dong = chu.replace(/\u00a0/g, ' ').split('\n');
  if (!dong.some((d) => DAU_NHAC.test(d))) return chu;
  const ra: string[] = [];
  for (let i = 0; i < dong.length; i += 1) {
    const m = DAU_NHAC.exec(dong[i]);
    if (!m) continue;
    let lenh = dong[i].slice(m[1].length);
    const keo = conNoi(lenh);
    if (keo) {
      let gom = lenh;
      for (let j = i + 1; j < dong.length && j - i <= 60; j += 1) {
        gom += `\n${dong[j]}`;
        if (keo === 'dong' ? !conNoi(gom) : dong[j].trim() === keo) { lenh = gom; i = j; break; }
      }
    }
    ra.push(boGhiChu(lenh));
  }
  return ra.join('\n');
}
