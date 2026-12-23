/**
 * Chữ UTF-8 bị đọc nhầm thành Latin-1 rồi lưu lại ("Chương" ⇒ "ChuÌ\u009boÌ\u009bng"). Hay gặp ở TÊN TỆP slide trường nén trên máy Mac:
 * tên ghi dấu rời, công cụ giải nén đọc từng byte thành một ký tự.
 */
const CUM = /[\u00c2-\u00df][\u0080-\u00bf]|[\u00e0-\u00ef][\u0080-\u00bf]{2}|[\u00f0-\u00f4][\u0080-\u00bf]{3}/g;

/** Trả lại chữ đúng, ghép dấu rời thành chữ liền. Chữ không vỡ thì giữ y nguyên. */
export function suaVoMa(s) {
  const goc = String(s ?? '');
  const t = goc.normalize('NFC'); // "Ì" của chữ vỡ có khi đã bị tách thành I + dấu
  const u = t.replace(CUM, (m) => Buffer.from(m, 'latin1').toString('utf8'));
  return u === t ? goc : u.normalize('NFC');
}
