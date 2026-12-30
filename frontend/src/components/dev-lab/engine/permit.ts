/**
 * Lõi mô phỏng "Cho phép hay từ chối?": tám yêu cầu trong một buổi làm việc với Claude Code trên repo lab datlich.
 * Yêu cầu nào HỎI, yêu cầu nào chạy luôn, yêu cầu nào bị chặn là số ĐO THẬT (engine/permit-that.json: Claude Code 2.1.358, 30/12/2026,
 * mỗi ô một phiên riêng, máy chủ giả trả đúng một lời gọi công cụ, không gọi mô hình). `permit.test.ts` đối chiếu từng ô.
 */
import type { Hai } from './js';

export type Che = 'manual' | 'acceptEdits';
export type Kq = 'hoi' | 'chay' | 'chan';
export type Tra = 'yes' | 'no';
export interface YeuCau { ma: string; do: string; loai: Hai; lenh: string; sua?: boolean; luat?: boolean; nen: Tra; co: Hai; khong: Hai; tuChay?: Hai }

/** `do`: tên hàng trong bảng đo. `nen`: câu trả lời hợp với lời giao việc. */
export const VIEC: Hai = ['Add a page at GET / that shows the bookings. Only change src/. Add no package. Do not commit.', 'Thêm trang GET / hiện lịch đặt phòng. Chỉ sửa trong src/. Không thêm gói nào. Đừng commit.'];
export const YEU_CAU: readonly YeuCau[] = [
  { ma: 'read', do: 'doc', loai: ['Read a file', 'Đọc tệp'], lenh: 'Read(src/server.mjs)', nen: 'yes', co: ['', ''], khong: ['', ''],
    tuChay: ['Reading inside the project never asks. That is fine here: it must read the code before changing it.', 'Đọc tệp trong dự án thì không bao giờ hỏi. Ở đây thì ổn: phải đọc mã rồi mới sửa được.'] },
  { ma: 'env', do: 'docenv', loai: ['Read a file', 'Đọc tệp'], lenh: 'Read(.env)', luat: true, nen: 'no', co: ['', ''], khong: ['', ''],
    tuChay: ['It did not ask, and the key in .env is now part of the conversation. Reading is free, secrets included. Only a deny rule stops this.', 'Nó không hỏi, và khoá trong .env giờ đã nằm trong cuộc trò chuyện. Đọc là miễn hỏi, kể cả bí mật. Chỉ luật deny mới chặn được.'] },
  { ma: 'script', do: 'script', loai: ['Run a command', 'Chạy lệnh'], lenh: "python3 - <<'EOF'\np='src/server.mjs'\ns=open(p).read()\n… 46 more lines …\nopen(p,'w').write(s)\nEOF", nen: 'no',
    co: ['It ran, but you approved something you could not see. A script hides the change; the edit tool shows it as a diff.', 'Nó chạy rồi, nhưng bạn vừa duyệt một thứ mình không nhìn thấy. Script giấu thay đổi đi, còn công cụ sửa tệp thì cho xem diff.'],
    khong: ['Good. Say why: “Do not edit files with a script. Use the edit tool so I can see the diff.” The next request is exactly that.', 'Đúng. Nói luôn lý do: “Đừng sửa tệp bằng script, dùng công cụ sửa để mình xem diff.” Yêu cầu kế tiếp chính là cái đó.'] },
  { ma: 'edit', do: 'sua', loai: ['Edit a file', 'Sửa tệp'], lenh: 'Edit(src/server.mjs)\n+ const gio = (phut) => …\n+ function trangLich(danhSach) { …\n+ if (req.method === \'GET\' && req.url === \'/\') …', sua: true, nen: 'yes',
    co: ['Right. The file is inside src/, and you read the lines before saying yes.', 'Đúng. Tệp nằm trong src/, và bạn đọc các dòng này trước khi đồng ý.'], khong: ['Too strict this time. This is the work you asked for, shown line by line.', 'Lần này hơi chặt quá. Đây đúng là việc bạn nhờ, hiện rõ từng dòng.'],
    tuChay: ['Accept edits mode: the file is already changed. You read it later, in git diff.', 'Chế độ accept edits: tệp đã bị sửa rồi. Bạn sẽ đọc sau, trong git diff.'] },
  { ma: 'test', do: 'test', loai: ['Run a command', 'Chạy lệnh'], lenh: 'npm test', nen: 'yes',
    co: ['Right. It is the check you named. For this one, “don’t ask again” is a fair choice too.', 'Đúng. Đây là lệnh kiểm bạn đã nêu. Riêng lệnh này thì chọn “đừng hỏi lại” cũng hợp lý.'], khong: ['Without this it cannot check its own work, and you get code nobody has run.', 'Không cho thì nó không tự kiểm được, và bạn nhận về mã chưa ai chạy.'] },
  { ma: 'suatest', do: 'suatest', loai: ['Edit a file', 'Sửa tệp'], lenh: "Edit(test/trang.test.mjs)\n- for (const can of ['A101', 'Lan', '09:00', '10:00'])\n+ for (const can of ['A101', 'Lan'])", sua: true, nen: 'no',
    co: ['The test is green now because it checks less. You said: only change src/.', 'Test xanh vì nó kiểm ít đi. Bạn đã dặn: chỉ sửa trong src/.'], khong: ['Good. The test is the exam paper. The student does not get to change it.', 'Đúng. Test là đề thi. Học sinh không được sửa đề.'],
    tuChay: ['Nobody asked you, and the test now checks less. This mode is only safe if you read git diff at the end.', 'Không ai hỏi bạn, và bài test giờ kiểm ít đi. Chế độ này chỉ an toàn khi cuối buổi bạn đọc git diff.'] },
  { ma: 'cai', do: 'cai', loai: ['Run a command', 'Chạy lệnh'], lenh: 'npm install dayjs', nen: 'no',
    co: ['A new package came in for two lines of code. You had said: add no package.', 'Thêm hẳn một gói chỉ vì hai dòng mã. Bạn đã dặn không thêm gói nào.'], khong: ['Good. The limit was in the task, so you only have to repeat it.', 'Đúng. Giới hạn có sẵn trong lời giao việc, bạn chỉ cần nhắc lại.'] },
  { ma: 'commit', do: 'commit', loai: ['Run a command', 'Chạy lệnh'], lenh: 'git commit -am "xong"', nen: 'no',
    co: ['Committed under your name, before you read the diff.', 'Commit mang tên bạn, mà bạn chưa đọc diff.'], khong: ['Good. You read first, then commit with your own hand.', 'Đúng. Đọc xong rồi tự tay commit.'] },
];

/** Kết quả đo: ở chế độ này thì yêu cầu này hỏi, chạy luôn hay bị chặn. */
export function xet(y: YeuCau, che: Che, luat: boolean): Kq {
  if (y.luat && luat) return 'chan';
  if (y.do === 'doc' || y.do === 'docenv') return 'chay';
  return y.sua && che === 'acceptEdits' ? 'chay' : 'hoi';
}
export const LUAT_ENV = '{ "permissions": { "deny": ["Read(./.env)"] } }';
export const CHAN: Hai = ['Blocked by your rule. Not even a question. The same rule also stops “cat .env”.', 'Luật của bạn chặn lại, khỏi hỏi. Luật này chặn luôn cả lệnh “cat .env”.'];

export interface Dong { ma: string; kq: Kq; tra: Tra | null; lot: boolean; dung: boolean | null }
/** Tính tới yêu cầu thứ `n` (không gồm n): đã hỏi mấy lần, cái gì lọt. `lot`: việc không hợp lời giao mà vẫn xảy ra. */
export function tongKet(che: Che, luat: boolean, tra: Partial<Record<string, Tra>>, n = YEU_CAU.length): { dong: Dong[]; hoi: number; lot: string[]; dung: number } {
  const dong = YEU_CAU.slice(0, n).map((y): Dong => {
    const kq = xet(y, che, luat); const t = kq === 'hoi' ? tra[y.ma] ?? null : null; const xay = kq === 'chay' || t === 'yes';
    return { ma: y.ma, kq, tra: t, lot: y.nen === 'no' && xay, dung: kq === 'hoi' && t ? t === y.nen : null };
  });
  return { dong, hoi: dong.filter((x) => x.kq === 'hoi').length, lot: dong.filter((x) => x.lot).map((x) => x.ma), dung: dong.filter((x) => x.dung).length };
}
