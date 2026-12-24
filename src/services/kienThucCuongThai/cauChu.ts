/**
 * CÂU HỎI VỀ CHỦ WEB VIẾT TẮT (24/12/2026): "ad sn mấy v", "ck web hc trg nào", "a cg có ny ch". Mở thành câu đủ chữ rồi mới xét, để phần được kể thì kể đúng và
 * phần kín thì nhận ra mà từ chối. Chỉ đụng tới câu ngắn, có chỗ gọi chủ web, và có hỏi một điều về người đó. THUẦN.
 */
import { boDau } from './chatWeb.js';

const GOI = /(?<![a-z0-9])(ad|adm|admin|mod|ck (web|trang)|ch (web|trang)|chu w|dev web( nay)?|a (cg|cuong)|anh cg|(ong|ng|nguoi|ba|thang cha) (lam|tao|dung|chu) (ra )?(web|trang)( nay)?)(?![a-z0-9])/;
const VE_NGUOI = /(?<![a-z0-9])(sn|sinh|tuoi|tui|hc|hoc|nganh|trg|truong|nghe|ny|gau|bo|nguoi yeu|vo|kn|kinh nghiem|o dau|song|nha|luong|kiem|ten|nam hay nu|gpa|diem|que|nam (may|nhat|hai|ba|cuoi)|code|lap trinh|lam (web|nghe|gi|j)|lm|fb|facebook|zalo|sdt|la ai)(?![a-z0-9])/;
/** "chạy ad", "tài khoản admin", "admin dự án": không phải chủ web. */
const KHONG_PHAI = /(?<![a-z0-9])((google|facebook|fb|chay|lam|dat|tat|chan|bo) (ad|ads)|ads|ad ?block\w*|(tai khoan|quyen|trang|vai|role|mat khau|password|nut|nhom|du an|la|lam|them|khong gian) (admin|mod)|(admin|mod) (panel|dashboard|page|role|password|du an|nhom|khong gian|lop|site)|git)(?![a-z0-9])/;
const TAT: Record<string, string> = {
  sn: 'sinh năm', hc: 'học', trg: 'trường', kn: 'kinh nghiệm', ny: 'người yêu', 'gấu': 'người yêu', gau: 'người yêu', bn: 'bao nhiêu', bnh: 'bao nhiêu', j: 'gì', lm: 'làm', r: 'rồi', v: 'vậy', z: 'vậy', ch: 'chưa', dc: 'được', 'đc': 'được', ko: 'không', k: 'không',
  hok: 'không', 'tủi': 'tuổi', tui: 'tuổi', t: 'tuổi', ntn: 'thế nào', q: 'quê', cty: 'công ty', ng: 'người', fb: 'facebook',
};
export function moCauChu(cau: string): string {
  if (cau.length > 140) return cau; const t = boDau(cau).toLowerCase(); if (cau.split(/\s+/).length > 18 || !GOI.test(t) || !VE_NGUOI.test(t) || KHONG_PHAI.test(t)) return cau;
  const dai = cau.normalize('NFC').toLowerCase().replace(/[\p{L}\p{N}]+/gu, (w) => TAT[w] ?? w);
  return dai.replace(/(?<![\p{L}\p{N}])(ad|adm|admin|mod|chủ w|chu w|(?:ck|ch|chưa|chủ) (?:web|trang)(?: này)?|dev web(?: này)?|(?:a|anh) (?:cg|cường|cuong)|(?:ông|người|bà|nguoi|ong) (?:làm|tạo|dựng|chủ|lam|tao) (?:ra )?(?:web|trang)(?: này| nay)?)(?![\p{L}\p{N}])/giu, 'chủ web');
}
