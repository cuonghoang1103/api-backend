/**
 * Lõi mô phỏng Git: nhánh là cái tên, merge nối hai đường, rebase chép commit. Mã băm và dòng in ra lấy từ Git thật (tên, ngày, nội dung cố định nên
 * mã băm không đổi giữa các máy). `git.test.ts` chạy đúng những lệnh này trong một kho tạm và so từng nhánh, từng commit cha, từng mã băm sau mỗi lệnh.
 */
import type { Hai } from './js';

export interface CommitG { id: string; bam: string; chu: string; cha: string[]; lan: 0 | 1 | 2; hang: number }
/** hang: thứ tự từ dưới lên, giống git log --graph; lan: cột của đường. */
const K = (id: string, bam: string, chu: string, cha: string[], lan: 0 | 1 | 2, hang: number): CommitG => ({ id, bam, chu, cha, lan, hang });
const A = K('A', '49cbf4c', 'start the shop', [], 0, 0); const B = K('B', 'ec85843', 'product page', ['A'], 0, 1); const C = K('C', 'af8ac81', 'login form', ['B'], 1, 2); const D = K('D', '437ebdb', 'check password', ['C'], 1, 3); const E = K('E', '0212318', 'fix footer', ['B'], 0, 4);
const M = K('M', '8b7f449', "Merge branch 'feature'", ['E', 'D'], 0, 5); const C2 = K('C′', '4964749', 'login form', ['E'], 2, 5); const D2 = K('D′', 'c485fce', 'check password', ['C′'], 2, 6); const M2 = K('M', 'aeb131c', "Merge branch 'feature' of ../hub into feature", ['D′', 'D'], 2, 7);

export interface AnhG { lenh: number; xong: boolean; ra: string[]; commit: CommitG[]; ten: Record<string, string>; head: string; bat: string[]; mo: string[]; ev: Hai }
export interface BaiGit { ma: string; ten: Hai; lenh: string[]; hoi: Hai; dap: Hai[]; dung: number; hang: number; dau: { commit: CommitG[]; ten: Record<string, string>; head: string }; chay: (o: Op) => void }
interface Op { buoc: (en: string, vi: string, s?: Partial<{ bat: string[]; ra: string[]; xong: boolean }>) => void; them: (c: CommitG) => void; dat: (ten: string, id: string) => void; bo: (ten: string) => void; sang: (ten: string) => void; lenh: () => void; id: (ten: string) => string }

/** Commit nào không còn cái tên nào dẫn tới được. */
export function moCoi(commit: CommitG[], ten: Record<string, string>, head: string) {
  const thay = new Set<string>(); const di = (id?: string) => { if (!id || thay.has(id)) return; thay.add(id); commit.find((c) => c.id === id)?.cha.forEach(di); };
  Object.values(ten).forEach(di); if (!(head in ten)) di(head); return commit.filter((c) => !thay.has(c.id)).map((c) => c.id);
}
export function chayGit(b: BaiGit): AnhG[] {
  const anh: AnhG[] = []; let commit = [...b.dau.commit]; const ten = { ...b.dau.ten }; let head = b.dau.head; let lenh = -1;
  const buoc: Op['buoc'] = (en, vi, s = {}) => { anh.push({ lenh, xong: s.xong ?? true, ra: s.ra ?? [], commit: [...commit], ten: { ...ten }, head, bat: s.bat ?? [], mo: moCoi(commit, ten, head), ev: [en, vi] }); };
  b.chay({ buoc, them: (c) => { commit = [...commit, c]; if (head in ten) ten[head] = c.id; else head = c.id; }, dat: (t, id) => { ten[t] = id; }, bo: (t) => { delete ten[t]; }, sang: (t) => { head = t; }, lenh: () => { lenh++; }, id: (t) => ten[t] });
  return anh;
}

const HAI = { commit: [A, B, C, D, E] };
const SO: Hai[] = [['0', '0'], ['1', '1'], ['2', '2']];
export const BAI_GIT: readonly BaiGit[] = [
  {
    ma: 'branch', ten: ['A branch is a name', 'Nhánh là cái tên'], hang: 4, dau: { commit: [A, B], ten: { main: 'B' }, head: 'main' },
    lenh: ['git switch -c feature', 'git commit -m "login form"', 'git commit -m "check password"', 'git switch main'],
    hoi: ['You make a branch and commit twice on it. Where does main point then?', 'Bạn tạo một nhánh rồi commit hai lần trên đó. Lúc ấy main trỏ vào đâu?'], dap: [['B', 'B'], ['D', 'D']], dung: 0,
    chay: (o) => {
      o.buoc('Two commits. Every commit remembers its parent. main is only a name that points to B, and HEAD says: you are on main.', 'Có hai commit. Commit nào cũng nhớ commit cha của mình. main chỉ là cái tên trỏ vào B, còn HEAD nói: bạn đang ở main.', { bat: ['B'] });
      o.lenh(); o.dat('feature', 'B'); o.sang('feature'); o.buoc('A second name for the same commit. No file was copied. That is why a branch costs nothing.', 'Thêm một cái tên cho cùng một commit. Không chép file nào cả. Vì vậy tạo nhánh gần như không tốn gì.', { bat: ['B'], ra: ["Switched to a new branch 'feature'"] });
      o.lenh(); o.them(C); o.buoc('A new commit C, its parent is B. The name you are standing on moves along. main stays where it is.', 'Commit mới C, cha của nó là B. Cái tên bạn đang đứng thì đi theo. main vẫn ở chỗ cũ.', { bat: ['C'], ra: [`[feature ${C.bam}] login form`] });
      o.lenh(); o.them(D); o.buoc('Once more: D is added, feature moves, main does not.', 'Thêm lần nữa: có D, feature đi theo, main thì không.', { bat: ['D'], ra: [`[feature ${D.bam}] check password`] });
      o.lenh(); o.sang('main'); o.buoc('Only HEAD changed. The files in your folder now look like B again. C and D are not lost: the name feature holds on to them.', 'Chỉ HEAD đổi. File trong thư mục lại giống lúc ở B. C và D không mất: cái tên feature đang giữ chúng.', { bat: ['B'], ra: ["Switched to branch 'main'"] });
    },
  },
  {
    ma: 'ff', ten: ['Merge: just slide', 'Merge: chỉ trượt tới'], hang: 4, dau: { commit: [A, B, C, D], ten: { main: 'B', feature: 'D' }, head: 'main' },
    lenh: ['git merge feature', 'git branch -d feature'], hoi: ['Nobody has touched main since you branched off. How many new commits does this merge make?', 'Từ lúc bạn tách nhánh, chưa ai đụng vào main. Lần merge này tạo ra mấy commit mới?'], dap: SO, dung: 0,
    chay: (o) => {
      o.buoc('You stand on main and want the two commits from feature.', 'Bạn đang ở main và muốn lấy hai commit của feature.', { bat: ['C', 'D'] });
      o.lenh(); o.buoc('Git looks for the last commit that both have in common. It is B, and main itself is at B. So main has nothing of its own.', 'Git tìm commit chung gần nhất của hai bên. Đó là B, mà main cũng đang ở ngay B. Vậy main không có gì riêng.', { bat: ['B'], xong: false });
      o.dat('main', 'D'); o.buoc('Nothing to combine. The name main slides forward to D. This is a fast-forward: no new commit.', 'Không có gì phải ghép. Cái tên main trượt tới D. Đây là fast-forward: không có commit mới nào.', { bat: ['D'], ra: [`Updating ${B.bam}..${D.bam}`, 'Fast-forward'] });
      o.lenh(); o.bo('feature'); o.buoc('Deleting the branch deletes only the name. The commits stay, because main leads to them.', 'Xoá nhánh chỉ là xoá cái tên. Commit vẫn còn, vì từ main đi ngược về là tới.', { ra: [`Deleted branch feature (was ${D.bam}).`] });
    },
  },
  {
    ma: 'merge', ten: ['Merge: tie a knot', 'Merge: thắt nút'], hang: 6, dau: { ...HAI, ten: { main: 'E', feature: 'D' }, head: 'main' },
    lenh: ['git merge feature'], hoi: ['Meanwhile somebody put E on main. How many new commits does this merge make?', 'Trong lúc đó có người đưa E vào main. Lần merge này tạo ra mấy commit mới?'], dap: SO, dung: 1,
    chay: (o) => {
      o.buoc('Both sides went on after B. main has E, feature has C and D.', 'Sau B, cả hai bên đều đi tiếp. main có E, feature có C và D.', { bat: ['E', 'C', 'D'] });
      o.lenh(); o.buoc('Again Git looks for the common commit: B. But main has moved on, so sliding would lose E.', 'Git lại tìm commit chung: B. Nhưng main đã đi tiếp, trượt tới là mất E.', { bat: ['B'], xong: false });
      o.buoc('It asks two questions: what changed from B to E, and what changed from B to D? Then it puts both changes together. If both touched the same line, it stops and asks you.', 'Nó hỏi hai câu: từ B tới E đổi gì, và từ B tới D đổi gì? Rồi ghép cả hai phần thay đổi. Nếu hai bên cùng sửa một dòng thì nó dừng lại hỏi bạn.', { bat: ['E', 'D'], xong: false });
      o.them(M); o.buoc('One new commit M with two parents, E and D. main moves to M. C and D are untouched, and the history shows what really happened.', 'Một commit mới M có hai cha, E và D. main dời tới M. C và D không bị đụng vào, và lịch sử cho thấy đúng chuyện đã xảy ra.', { bat: ['M'], ra: ["Merge made by the 'ort' strategy."] });
    },
  },
  {
    ma: 'rebase', ten: ['Rebase: copy', 'Rebase: chép lại'], hang: 7, dau: { ...HAI, ten: { main: 'E', feature: 'D' }, head: 'feature' },
    lenh: ['git rebase main', 'git switch main', 'git merge feature'], hoi: ['Same starting point, but you stand on feature. How many new commits does the rebase make?', 'Cùng điểm xuất phát, nhưng bạn đứng ở feature. Rebase tạo ra mấy commit mới?'], dap: SO, dung: 2,
    chay: (o) => {
      o.buoc('The same history as in the tab before. This time feature should look as if it had started after E.', 'Lịch sử giống hệt thẻ trước. Lần này muốn feature trông như thể bắt đầu sau E.', { bat: ['E'] });
      o.lenh(); o.buoc('Git collects what only feature has: C and D.', 'Git gom những gì chỉ feature mới có: C và D.', { bat: ['C', 'D'], xong: false });
      o.dat('feature', 'D'); o.sang('E'); o.buoc('Then it goes to E, the tip of main. For a moment you stand on no branch at all.', 'Rồi nó tới E, đầu của main. Trong chốc lát, bạn không đứng trên nhánh nào cả.', { bat: ['E'], xong: false });
      o.them(C2); o.buoc(`The change of C is applied again, on top of E. Same message, same change, but another parent, so another hash: ${C.bam} became ${C2.bam}.`, `Thay đổi của C được làm lại, trên nền E. Cùng lời ghi, cùng nội dung sửa, nhưng cha khác nên mã băm khác: ${C.bam} thành ${C2.bam}.`, { bat: ['C', 'C′'], xong: false });
      o.them(D2); o.buoc('The same for D.', 'Với D cũng vậy.', { bat: ['D', 'D′'], xong: false });
      o.dat('feature', 'D′'); o.sang('feature'); o.buoc('The name feature moves to the copy. No name leads to the old C and D any more. They still lie there for some weeks: git reflog finds them.', 'Cái tên feature dời sang bản chép. Không còn cái tên nào dẫn tới C và D cũ. Chúng vẫn nằm đó thêm vài tuần: git reflog tìm lại được.', { bat: ['D′'], ra: ['Successfully rebased and updated refs/heads/feature.'] });
      o.lenh(); o.sang('main'); o.buoc('Back to main.', 'Về lại main.', { bat: ['E'], ra: ["Switched to branch 'main'"] });
      o.lenh(); o.dat('main', 'D′'); o.buoc('Now the merge only has to slide. The history is one straight line. The price: C and D were rewritten.', 'Giờ merge chỉ việc trượt tới. Lịch sử là một đường thẳng. Cái giá: C và D đã bị viết lại.', { bat: ['D′'], ra: [`Updating ${E.bam}..${D2.bam}`, 'Fast-forward'] });
    },
  },
  {
    ma: 'shared', ten: ['Rebase what others have', 'Rebase thứ người khác đã có'], hang: 8, dau: { ...HAI, ten: { main: 'E', feature: 'D', 'origin/feature': 'D' }, head: 'feature' },
    lenh: ['git rebase main', 'git push', 'git pull --no-rebase'], hoi: ['feature was already on GitHub. You rebase, the push is refused, and you follow the hint to pull. How often is “login form” in the log then?', 'feature đã nằm trên GitHub. Bạn rebase, push bị từ chối, rồi làm theo gợi ý là pull. Lúc đó “login form” có mặt mấy lần trong log?'], dap: [['once', 'một lần'], ['twice', 'hai lần']], dung: 1,
    chay: (o) => {
      o.buoc('origin/feature is the copy on GitHub. A teammate has it too. It points to D.', 'origin/feature là bản trên GitHub. Một bạn trong nhóm cũng có. Nó trỏ vào D.', { bat: ['D'] });
      o.lenh(); o.sang('E'); o.them(C2); o.them(D2); o.dat('feature', 'D′'); o.sang('feature'); o.buoc('Your feature now points to the copies. GitHub still has the originals. From here on there are two versions of the same work.', 'feature của bạn giờ trỏ vào bản chép. GitHub thì vẫn giữ bản gốc. Từ đây có hai phiên bản của cùng một việc.', { bat: ['D', 'D′'], ra: ['Successfully rebased and updated refs/heads/feature.'] });
      o.lenh(); o.buoc('Refused: D is not among the ancestors of D′, so a push would throw D away. Git suggests a pull. Here that is bad advice.', 'Bị từ chối: D không nằm trên đường đi ngược từ D′, nên push là vứt mất D. Git gợi ý pull. Ở đây đó là lời khuyên không tốt.', { bat: ['D', 'D′'], ra: ['! [rejected]        feature -> feature (non-fast-forward)'] });
      o.lenh(); o.them(M2); o.buoc('The pull merges the originals into the copies. “login form” and “check password” are in the log twice, and the next push gives this to everybody.', 'Lệnh pull trộn bản gốc vào bản chép. “login form” và “check password” có mặt hai lần trong log, và lần push sau thì cả nhóm đều nhận.', { bat: ['C', 'C′', 'M'], ra: ["Merge made by the 'ort' strategy."] });
      o.buoc('The rule: do not rebase commits that others already have, merge instead. If the branch is only yours, answer the refusal with git push --force-with-lease, not with a pull.', 'Quy tắc: commit người khác đã có thì đừng rebase, hãy merge. Nhánh chỉ mình bạn dùng thì khi bị từ chối, trả lời bằng git push --force-with-lease, đừng pull.', { bat: ['M'] });
    },
  },
];
