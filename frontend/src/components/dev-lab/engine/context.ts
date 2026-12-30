/**
 * Hành lý của agent: mỗi lượt gửi lại TOÀN BỘ cuộc trò chuyện. Cỡ (nghìn ký tự) đo trên gói tin thật của Claude Code 2.1.358 với repo datlich, 30/12/2026.
 */
import type { Hai } from './js';

/** Phần luôn có: chỉ dẫn hệ thống + mô tả công cụ (39,3) và phần mở đầu cuộc trò chuyện (12,7). */
export const NEN = 52;
export interface Cach { chu: Hai; to: number; sau: Hai; luat?: 'chat' | 'tep'; don?: 'compact' | 'clear'; khongGiu?: boolean }
export interface Viec { ma: string; ten: Hai; cach: readonly Cach[] }
export const VIEC: readonly Viec[] = [
  { ma: 'luat', ten: ['You want to say: “do not touch the test folder.”', 'Bạn muốn dặn: “đừng đụng tới thư mục test.”'], cach: [
    { chu: ['Say it in the chat', 'Nói trong chat'], to: 0.1, luat: 'chat', sau: ['Quick. The sentence now lives only in this conversation.', 'Nhanh gọn. Câu dặn giờ chỉ sống trong cuộc trò chuyện này.'] },
    { chu: ['Write it in CLAUDE.md', 'Ghi vào CLAUDE.md'], to: 0.1, luat: 'tep', sau: ['The file is loaded again after every clear or compact.', 'Tệp được nạp lại sau mỗi lần dọn hoặc nén.'] }] },
  { ma: 'doc', ten: ['It needs the code that saves a booking.', 'Nó cần xem đoạn mã lưu một lịch đặt.'], cach: [
    { chu: ['Read the whole server.mjs', 'Đọc cả tệp server.mjs'], to: 5.5, sau: ['Fine when you need most of it. Read it twice and it is packed twice.', 'Cần gần hết tệp thì ổn. Đọc hai lần thì nhét vào hai lần.'] },
    { chu: ['Search, then read that part', 'Tìm rồi đọc đúng đoạn đó'], to: 1, sau: ['Five times smaller, and the agent looks at the right place.', 'Nhỏ hơn năm lần, mà agent nhìn đúng chỗ.'] }] },
  { ma: 'test', ten: ['Run the 22 tests.', 'Chạy 22 bài test.'], cach: [
    { chu: ['npm test, everything', 'npm test, lấy hết'], to: 4.3, sau: ['Twenty-two “ok” blocks that nobody will read again.', 'Hai mươi hai khối “ok” chẳng ai đọc lại.'] },
    { chu: ['npm test, only red tests and the count', 'npm test, chỉ lấy bài đỏ và con số'], to: 0.4, sau: ['It keeps what decides the next step: how many red, and which.', 'Giữ đúng thứ quyết định bước sau: đỏ mấy bài, bài nào.'] }] },
  { ma: 'log', ten: ['What changed recently?', 'Gần đây đổi những gì?'], cach: [
    { chu: ['git log -p', 'git log -p'], to: 26.2, sau: ['One harmless command, and it is bigger than everything you did before it.', 'Một lệnh hiền khô, mà to hơn tất cả những gì bạn làm trước đó.'] },
    { chu: ['git log --stat -3', 'git log --stat -3'], to: 1.3, sau: ['Three commits, which files, how many lines. Ask for one diff if you need it.', 'Ba commit, tệp nào, bao nhiêu dòng. Cần thì xin thêm một bản sửa.'] }] },
  { ma: 'phu', ten: ['A small side question: which port is the default?', 'Hỏi lạc đề một câu: cổng mặc định là mấy?'], cach: [
    { chu: ['Ask in the chat', 'Hỏi luôn trong chat'], to: 0.5, sau: ['Small, but ten of these and the real task is hard to find.', 'Nhỏ thôi, nhưng mười câu như vậy là việc chính chìm mất.'] },
    { chu: ['/btw', '/btw'], to: 0.5, khongGiu: true, sau: ['You get the answer and the conversation does not keep it.', 'Có câu trả lời, còn cuộc trò chuyện không giữ lại nó.'] }] },
  { ma: 'moi', ten: ['Done. Next is an unrelated task: the colours of the page.', 'Xong. Việc tiếp theo chẳng liên quan: đổi màu trang.'], cach: [
    { chu: ['Just go on', 'Làm tiếp luôn'], to: 1, sau: ['It carries every old file and test run into a job about colours.', 'Nó cõng mọi tệp cũ, mọi lần chạy test sang một việc về màu sắc.'] },
    { chu: ['/compact, then go on', '/compact rồi làm tiếp'], to: 1, don: 'compact', sau: ['Good in the middle of ONE long task. The summary keeps what it thinks matters.', 'Hợp khi đang giữa MỘT việc dài. Bản tóm tắt giữ thứ nó cho là quan trọng.'] },
    { chu: ['/clear, then go on', '/clear rồi làm tiếp'], to: 1, don: 'clear', sau: ['New task, clean bag. The old session is still there with /resume.', 'Việc mới, túi sạch. Phiên cũ vẫn mở lại được bằng /resume.'] }] },
];
const TOM_TAT = 2.8;
const tron = (x: number) => Math.round(x * 10) / 10;

export interface Mon { ma: string; to: number }
export interface Kq { mon: Mon[]; tui: number; gui: number; dinh: number; luat: 'chat' | 'tep' | 'mat' | null }
export function tinh(chon: readonly number[]): Kq {
  let mon: Mon[] = [], gui = 0, dinh = NEN, luat: Kq['luat'] = null;
  const tui = () => NEN + mon.reduce((a, x) => a + x.to, 0);
  chon.forEach((c, i) => {
    const v = VIEC[i], k = v?.cach[c]; if (!k) return;
    if (k.don === 'compact') { gui += tui(); mon = [{ ma: 'tomtat', to: TOM_TAT }]; }
    if (k.don === 'clear') mon = [];
    if (k.don && luat === 'chat') luat = 'mat';
    if (k.luat) luat = k.luat;
    gui += tui() + k.to; dinh = Math.max(dinh, tui() + k.to); if (!k.khongGiu) mon = [...mon, { ma: v.ma, to: k.to }];
  });
  return { mon, tui: tron(tui()), gui: tron(gui), dinh: tron(dinh), luat };
}
export const LUOI = [0, 0, 0, 0, 0, 0] as const;
export const GON = [1, 1, 1, 1, 1, 2] as const;
