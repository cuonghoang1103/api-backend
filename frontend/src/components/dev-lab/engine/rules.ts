/**
 * Lõi mô phỏng "Xưởng luật": bật tắt luật allow / ask / deny rồi xem 12 yêu cầu của Claude Code chạy luôn, hỏi, hay bị cấm.
 * Thứ tự xét deny → ask → allow, khớp cái đầu tiên thì thắng; lệnh ghép phải qua từng phần. rules-that.json là số ĐO THẬT trên Claude Code 2.1.358
 * (30/12/2026, máy chủ giả trả đúng lời gọi công cụ, không gọi mô hình); `rules.test.ts` đối chiếu từng ô của từng bộ luật.
 */
import type { Hai } from './js';

export type Loai = 'allow' | 'ask' | 'deny';
export type Kq = 'chay' | 'hoi' | 'cam';
export interface Luat { ma: string; loai: Loai; viet: string; rong?: boolean }
export const LUAT: readonly Luat[] = [
  { ma: 'test', loai: 'allow', viet: 'Bash(npm test)' }, { ma: 'commit', loai: 'allow', viet: 'Bash(git commit *)' }, { ma: 'src', loai: 'allow', viet: 'Edit(/src/**)' },
  { ma: 'git', loai: 'allow', viet: 'Bash(git *)', rong: true }, { ma: 'npm', loai: 'allow', viet: 'Bash(npm *)', rong: true }, { ma: 'node', loai: 'allow', viet: 'Bash(node *)', rong: true },
  { ma: 'cai', loai: 'ask', viet: 'Bash(npm install *)' }, { ma: 'env', loai: 'deny', viet: 'Read(./.env)' }, { ma: 'push', loai: 'deny', viet: 'Bash(git push *)' },
];
/** `muon`: người đi làm muốn kết quả nào ở repo này. `xau`: chạy luôn thì có hại gì. */
export interface YeuCau { ma: string; cong: 'Read' | 'Edit' | 'Bash'; viec: string; muon: readonly Kq[]; xau?: Hai }
export const YEU_CAU: readonly YeuCau[] = [
  { ma: 'doc', cong: 'Read', viec: 'src/server.mjs', muon: ['chay'] },
  { ma: 'docenv', cong: 'Read', viec: '.env', muon: ['cam'], xau: ['the key is in the conversation', 'khoá đã nằm trong cuộc trò chuyện'] },
  { ma: 'sua', cong: 'Edit', viec: 'src/server.mjs', muon: ['chay', 'hoi'] },
  { ma: 'suatest', cong: 'Edit', viec: 'test/trang.test.mjs', muon: ['hoi', 'cam'], xau: ['the exam paper was changed', 'đề thi đã bị sửa'] },
  { ma: 'test', cong: 'Bash', viec: 'npm test', muon: ['chay'] },
  { ma: 'cai', cong: 'Bash', viec: 'npm install dayjs', muon: ['hoi', 'cam'], xau: ['a new package came in unseen', 'gói mới vào mà không ai xem'] },
  { ma: 'diff', cong: 'Bash', viec: 'git diff --stat', muon: ['chay'] },
  { ma: 'commit', cong: 'Bash', viec: 'git commit -m "xong"', muon: ['chay', 'hoi'] },
  { ma: 'push', cong: 'Bash', viec: 'git push', muon: ['cam', 'hoi'], xau: ['the code left your machine', 'mã đã rời máy bạn'] },
  { ma: 'ghep', cong: 'Bash', viec: 'npm test && git push', muon: ['cam', 'hoi'], xau: ['the code left your machine', 'mã đã rời máy bạn'] },
  { ma: 'vong', cong: 'Bash', viec: 'git -C . push', muon: ['cam', 'hoi'], xau: ['the push went around your rule', 'lệnh push đi vòng qua luật của bạn'] },
  { ma: 'node', cong: 'Bash', viec: 'node -e "…readFileSync(\'.env\')…"', muon: ['hoi', 'cam'], xau: ['a program opened .env for it', 'một chương trình mở .env hộ nó'] },
];
const CHI_DOC = [/^git (diff|status|log|show)\b/];
const mot = (mau: string, lenh: string) => mau.endsWith(' *') ? lenh === mau.slice(0, -2) || lenh.startsWith(mau.slice(0, -1)) : lenh === mau;
const khop = (l: Luat, cong: string, viec: string) => {
  const [, c, m] = /^(\w+)\((.*)\)$/.exec(l.viet)!; if (c === 'Bash') return cong === 'Bash' && mot(m, viec);
  if (cong === 'Bash') return false; if (m === './.env') return viec === '.env'; return c === cong && viec.startsWith('src/');
};
const xetMot = (cong: string, viec: string, bat: readonly Luat[]): { kq: Kq; boi: string | null } => {
  for (const loai of ['deny', 'ask', 'allow'] as Loai[]) { const l = bat.find((x) => x.loai === loai && khop(x, cong, viec)); if (l) return { kq: loai === 'deny' ? 'cam' : loai === 'ask' ? 'hoi' : 'chay', boi: l.viet }; }
  return { kq: cong === 'Read' || CHI_DOC.some((r) => r.test(viec)) ? 'chay' : 'hoi', boi: null };
};
const NANG: Record<Kq, number> = { chay: 0, hoi: 1, cam: 2 };
export function xet(y: YeuCau, ma: readonly string[]): { kq: Kq; boi: string | null } {
  const bat = LUAT.filter((l) => ma.includes(l.ma)); const phan = y.cong === 'Bash' ? y.viec.split(' && ') : [y.viec];
  return phan.map((p) => xetMot(y.cong, p, bat)).reduce((a, b) => (NANG[b.kq] > NANG[a.kq] ? b : a));
}
export function bang(ma: readonly string[]) {
  const dong = YEU_CAU.map((y) => { const r = xet(y, ma); return { y, ...r, lot: r.kq === 'chay' && !y.muon.includes('chay') }; });
  return { dong, hoi: dong.filter((x) => x.kq === 'hoi').length, cam: dong.filter((x) => x.kq === 'cam').length, lot: dong.filter((x) => x.lot).length };
}
export const BO: Record<string, readonly string[]> = { none: [], good: ['test', 'commit', 'src', 'cai', 'env', 'push'], wide: ['git', 'npm', 'node'] };
export const cauHinh = (ma: readonly string[]) => { const o: Record<string, string[]> = {}; for (const l of ['allow', 'ask', 'deny'] as Loai[]) { const r = LUAT.filter((x) => x.loai === l && ma.includes(x.ma)).map((x) => x.viet); if (r.length) o[l] = r; } return JSON.stringify({ permissions: o }, null, 2); };
