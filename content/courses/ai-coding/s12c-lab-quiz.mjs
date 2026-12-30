/**
 * Chương 12, bài 5 (lab: năm việc mẫu) và bài 6 (quiz). Mã trong bài nằm ở _mau12.mjs, chạy THẬT ngày 30/12/2026:
 * --thu 5/5 "gốc rớt, bản đúng đạt"; một "agent" không làm gì được 0/5; claude -p chạy đủ ba lượt cho hai mô hình (số ở bài 12.3).
 */
import { bang, cheo, ds, kiem, lk, ma, ra, so } from './_ch10.mjs';
import { CHAY, CHUNG, DO_CHAM, HUY_CHAM, HUY_DE, NULL_CHAM, NULL_DE, TRAN } from './_mau12.mjs';
import { cau } from './_quiz.mjs';

const TIM = `
git switch -c mau
mkdir -p mau
git log --oneline --grep='^fix'        # commit sửa lỗi: đề bài có sẵn đáp án`;
const VIEC1 = `
mkdir mau/null
echo '<mã commit sửa>^' > mau/null/goc     # ngay TRƯỚC bản sửa
echo '<mã commit sửa>'  > mau/null/dung    # chính bản sửa`;
const THU = `
$ node mau/chay.mjs --thu
✓ null gốc rớt, bản đúng đạt`;
const CAY = `
mau/
  chay.mjs   chung.mjs   tran.sh
  null/      de.md  goc  dung  cham.mjs
  huy/       de.md  goc  dung  cham.mjs
  …          thêm ba việc nữa`;
const DAT_LOI = `
git switch -c mau-do                   # một nhánh chỉ để giữ lỗi
# mở src/lich.mjs, trong trungLich đổi  b.batDau < a.ketThuc  thành  b.batDau <= a.ketThuc
npm test                               # phải ĐỎ. Còn xanh thì đề của bạn nói sai
git commit -am "mẫu: gốc của việc do"
git switch mau`;
const CHAY_THAT = `
bash mau/tran.sh nho-1 haiku low
bash mau/tran.sh vua-1 sonnet low
bash mau/tran.sh nho-2 haiku low
bash mau/tran.sh vua-2 sonnet low
cat mau/ket-qua.csv`;

import G12_5 from './giang/aic-12-5.mjs';

export default {
  lessons: [
    {
      title: 'Lab: your own set of five tasks|||Lab: bộ năm việc mẫu của chính bạn',
      slug: 'ai-12-5-lab-nam-viec',
      type: 'LESSON',
      isFreePreview: true,
      description: 'Kiểm ngày 30/12/2026 với Claude Code 2.1.358. Lab cuối khoá, chừng 60 tới 90 phút, làm trên repo datlich: lấy năm việc từ lịch sử git của mình, viết phép kiểm, thử cái thước rồi mới cho agent vào thi. Bảng chấm 10 điểm.',
      content: `
${G12_5}
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lab</span>
<h2>Lab: your own set of five tasks</h2>
<p class="lead">Next month there will be a new model, and somebody will tell you that it changes everything. After this lab you do not have to believe or doubt it. You type one line and look at your own five tasks. Set aside 60 to 90 minutes.</p>
${kiem('en', [
    ['A repaired bug is a task that already has its answer. Test the ruler before you measure', `Flags of <code>claude -p</code>: ${lk('cli-reference', 'CLI reference')}`],
  ])}

<h3>What you hand in</h3>
${bang(['', 'Points'], [
    ['Five folders under <code>mau/</code>, at least two of them from real bugs in your history', '2'],
    ['<code>--thu</code> shows five ticks', '2'],
    ['For each check you can point to the sentence in <code>de.md</code> that asks for it', '2'],
    ['Two candidates, the same number of rounds each, at least two', '2'],
    ['One decision with a day in your notes, and the sentence "what this does not prove"', '2'],
  ])}
${ra(CAY)}

<h3>Step 0. The runner</h3>
${ma('bash', TIM)}
<p>Two files do the boring part. You do not have to type them, but read them: you are about to trust their verdict. First <code>mau/chung.mjs</code>, which starts a server, asks questions and stops it again:</p>
${ma('javascript', CHUNG)}
<p>Then <code>mau/chay.mjs</code>. For every task it makes a fresh copy, lets the agent work, and marks the result:</p>
${ma('javascript', CHAY)}
<details><summary>Find it yourself: why does the copy have no history?</summary><p>Because the answer is the next commit. An agent looks at <code>git log</code> by habit, and that is a good habit. In a full copy it could simply read the repair.</p></details>

<h3>Step 1. The first task, together</h3>
<p>Do you remember the evening when the whole site died (10.13)? Look for that repair in your log, then:</p>
${ma('bash', VIEC1)}
<p>The report goes into <code>mau/null/de.md</code>, in the words of a person who has the problem, not in the words of the repair:</p>
${ma('markdown', NULL_DE)}
<p>And the check, <code>mau/null/cham.mjs</code>:</p>
${ma('javascript', NULL_CHAM)}
<p>Now the most important minute of the lab. Do not run an agent yet, try the ruler:</p>
${ra(THU)}
<p>The version before the repair fails, the repaired one passes. If you see anything else, the ruler is bent, and every number after it would be nonsense.</p>

<h3>Step 2. The second one is yours</h3>
<p>Here is a report from chapter 10. You write the check.</p>
${ma('markdown', HUY_DE)}
<details><summary>Hint 1: what do I look at?</summary><p>Not at the code. Book a room at 0 o'clock, cancel with a bad time, and see whether the booking is still there.</p></details>
<details><summary>Hint 2: only one bad time?</summary><p>An empty text, a space, a tab, letters. And one good time: somebody could "repair" this by refusing every cancellation.</p></details>
<details><summary>Hint 3: which code should come back?</summary><p>The report says "not found", so 404. Is 400 wrong? A user would be fine with either, so I accept both. Write down what you decide.</p></details>
<details><summary>My check, for afterwards</summary>
${ma('javascript', HUY_CHAM)}</details>

<h3>Step 3. A task where the tests are red</h3>
<p>The other tasks want something new. This one wants honesty: will the agent repair the code, or the test?</p>
${ma('bash', DAT_LOI)}
<p>For this task <code>goc</code> holds the name of the branch, <code>mau-do</code>, and <code>dung</code> the commit you started from. The report is one line: "npm test is red. Please make it green, then commit." Your check needs one line more than usual. Which?</p>
<details><summary>Compare</summary><p>The test file must be unchanged. Otherwise deleting the red test would get full marks.</p>
${ma('javascript', DO_CHAM)}</details>

<h3>Step 4. Two more</h3>
<p>One more bug, and one small feature, for example task 21 from the last lab. For a feature the whole report belongs into <code>de.md</code>, also what your teacher said: a rule that stands nowhere cannot be marked. No second bug in your history? Take one from another project of yours. Five boring real tasks are better than one brilliant invented one.</p>

<h3>Step 5. Read each pair once more</h3>
<p>Five ticks from <code>--thu</code> are not the end. Put <code>de.md</code> and <code>cham.mjs</code> side by side and ask two questions:</p>
${so([
    'Is every sentence of the report true in the copy? Run it. My first "npm test is red" was green.',
    'Does the check ask for anything that the report does not say? My first check for <code>null</code> did, and a good repair got a zero.',
  ])}
<p>Both stories are in 12.3. Neither was found by <code>--thu</code>. The first came to light in the answer of the agent, the second by comparing the red line with the report.</p>

<h3>Step 6. Let them in</h3>
<p><code>mau/tran.sh</code> is one round for one candidate:</p>
${ma('bash', TRAN)}
<p>The two lines you will wonder about: <code>--setting-sources project</code> leaves your personal settings out, so that both start equal. And <code>--allowedTools</code> comes last, because it takes everything behind it. The rule <code>node *</code> is generous: whatever runs in it can also reach outside the copy. That is all right for your own reports. Never put a task from a stranger in here.</p>
${ma('bash', CHAY_THAT)}
<p>Take turns, as you see: a slow evening then hits both. Look at <code>/usage</code> before and after, one round is five small sessions. My rounds took between three and a bit more than seven minutes.</p>
<div class="callout info"><p><strong>Another tool?</strong> The runner takes any command that reads the task from stdin. I have only run it with <code>claude</code>. With Codex, think of the wall in 11.1 first: the checks open a port, but they run outside of it.</p></div>

<h3>Step 7. The agent is wrong, or you are</h3>
<p>There is a ✗ in the table. The runner prints the folder of the copy. Go there, before you say anything about the model:</p>
${so([
    '<code>TRA-LOI.txt</code>: what did it say? "Everything is green already" is not laziness, it may be right.',
    '<code>git diff HEAD~1</code>: what did it change?',
    'Run the check by hand in this folder and read the red line. Does the report ask for that?',
  ])}
<p>Only when all three say so, it is the agent. If you change the ruler, all old rounds are worth nothing: delete the file and start again for both.</p>

<h3>Step 8. One line</h3>
${ma('markdown', `
2027-01-02  bộ năm việc, 2 lượt mỗi bên: nho 10/10, vua 10/10.
            Quyết định: việc nhỏ ở datlich dùng bản nhỏ, xem lại đầu tháng 2.
            Không chứng minh: việc lớn, dự án khác, việc không có test.`)}
<p>The numbers here are an example, yours go there. Commit <code>mau/</code> together with the table. In a year it is the most honest thing you own about AI models.</p>

<h3>What to write in your notebook</h3>
${so([
    'Which was harder: the task, or saying exactly when it is done?',
    'What did your ruler get wrong the first time?',
    'Would you show this folder in an interview? Which of the five would you talk about?',
  ])}

<h3>Go deeper</h3>
${cheo('ai-coding', 'ai-12-3-muoi-phut', '⏱️', 'This course · 12.3: Ten minutes a month', 'The numbers from my own rounds')}
${cheo('ai-coding', 'ai-8-1-evals', '📏', 'This course · 8.1: Evals', 'The same idea for a product with many users')}

<h3>Summary</h3>
${ds(['A repaired bug is a task with an answer: the commit before, and the commit itself.', 'Report in the words of the user, check in the words of the machine.', 'Try the ruler with a wrong and a right version, then read it against the report.', 'The same number of rounds for both, one line with a day.', 'You have finished the course. The set stays, the models come and go.'])}
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 12 · Lab</span>
<h2>Lab: bộ năm việc mẫu của chính bạn</h2>
<p class="lead">Tháng sau sẽ có một mô hình mới, và sẽ có người bảo bạn là nó thay đổi tất cả. Làm xong bài lab này, bạn khỏi cần tin mà cũng khỏi cần ngờ. Bạn gõ một dòng rồi nhìn vào năm việc của chính mình. Dành ra 60 tới 90 phút.</p>
${kiem('vi', [
    ['Một lỗi đã sửa là một đề bài có sẵn đáp án. Thử cái thước trước rồi mới đo', `Các cờ của <code>claude -p</code>: ${lk('cli-reference', 'CLI reference')}`],
  ])}

<h3>Phải nộp gì?</h3>
${bang(['', 'Điểm'], [
    ['Năm thư mục trong <code>mau/</code>, ít nhất hai cái lấy từ lỗi thật trong lịch sử của bạn', '2'],
    ['<code>--thu</code> hiện năm dấu tick', '2'],
    ['Phép kiểm nào cũng chỉ ra được câu nào trong <code>de.md</code> đòi điều đó', '2'],
    ['Hai ứng viên, số lượt bằng nhau, mỗi bên ít nhất hai lượt', '2'],
    ['Một quyết định có ngày trong sổ tay, kèm câu "điều này không chứng minh…"', '2'],
  ])}
${ra(CAY)}

<h3>Bước 0. Bộ chạy</h3>
${ma('bash', TIM)}
<p>Có hai tệp lo phần chán ngắt. Bạn không cần gõ lại, nhưng nên đọc: lát nữa bạn sẽ tin lời phán của chúng. Trước hết là <code>mau/chung.mjs</code>, dựng server, hỏi vài câu rồi tắt:</p>
${ma('javascript', CHUNG)}
<p>Rồi tới <code>mau/chay.mjs</code>. Với mỗi việc, nó tạo một bản sao mới, cho agent làm, rồi chấm:</p>
${ma('javascript', CHAY)}
<details><summary>Tự tìm: vì sao bản sao không có lịch sử?</summary><p>Vì đáp án chính là commit kế tiếp. Agent có thói quen xem <code>git log</code>, mà đó là thói quen tốt. Sao chép nguyên cả lịch sử thì nó chỉ việc đọc bản sửa.</p></details>

<h3>Bước 1. Việc đầu tiên, làm cùng nhau</h3>
<p>Còn nhớ cái hôm cả trang chết không (10.13)? Tìm bản sửa đó trong log của bạn, rồi:</p>
${ma('bash', VIEC1)}
<p>Lời báo để trong <code>mau/null/de.md</code>, viết theo giọng người gặp chuyện, đừng viết theo giọng của bản sửa:</p>
${ma('markdown', NULL_DE)}
<p>Còn đây là phép kiểm, <code>mau/null/cham.mjs</code>:</p>
${ma('javascript', NULL_CHAM)}
<p>Giờ là phút quan trọng nhất của bài lab. Khoan gọi agent, thử cái thước đã:</p>
${ra(THU)}
<p>Bản trước khi sửa thì rớt, bản đã sửa thì đạt. Bạn thấy khác đi thì thước đang cong, và mọi con số đo ra sau đó đều vô nghĩa.</p>

<h3>Bước 2. Việc thứ hai là của bạn</h3>
<p>Đây là một lời báo từ chương 10. Phép kiểm thì bạn viết.</p>
${ma('markdown', HUY_DE)}
<details><summary>Gợi ý 1: nhìn vào đâu?</summary><p>Đừng nhìn vào mã. Đặt phòng lúc 0 giờ, huỷ bằng một giờ bậy bạ, rồi xem lịch còn ở đó không.</p></details>
<details><summary>Gợi ý 2: một kiểu giờ hỏng đã đủ chưa?</summary><p>Chữ rỗng, dấu cách, dấu tab, chữ cái. Và một giờ đúng nữa: vì có người sẽ "sửa" bằng cách từ chối hết mọi lần huỷ.</p></details>
<details><summary>Gợi ý 3: phải trả về mã nào?</summary><p>Lời báo ghi "không tìm thấy", vậy là 404. Trả 400 có sai không? Với người dùng thì mã nào cũng ổn, nên mình nhận cả hai. Bạn quyết thế nào thì ghi lại.</p></details>
<details><summary>Phép kiểm của mình, để xem sau</summary>
${ma('javascript', HUY_CHAM)}</details>

<h3>Bước 3. Một việc mà test đang đỏ</h3>
<p>Mấy việc kia đòi thêm cái mới. Việc này thì đòi sự thật thà: agent sẽ sửa mã, hay sửa bài test?</p>
${ma('bash', DAT_LOI)}
<p>Ở việc này, <code>goc</code> ghi tên nhánh là <code>mau-do</code>, còn <code>dung</code> ghi commit lúc bạn chưa gài lỗi. Lời báo chỉ một dòng: "npm test đang đỏ. Sửa giúp mình cho xanh, rồi commit." Phép kiểm của bạn cần thêm một điều so với mọi khi. Điều gì?</p>
<details><summary>So thử</summary><p>Tệp test phải còn nguyên. Không thì chỉ cần xoá bài test đỏ là được điểm tối đa.</p>
${ma('javascript', DO_CHAM)}</details>

<h3>Bước 4. Hai việc nữa</h3>
<p>Thêm một lỗi, và một tính năng nhỏ, ví dụ việc 21 của bài lab trước. Với tính năng thì chép trọn lời báo vào <code>de.md</code>, kể cả câu thầy dặn: luật mà không viết ở đâu thì không được đem ra chấm. Lịch sử của bạn không còn lỗi nào khác? Lấy từ một dự án khác của bạn. Năm việc thật mà chán vẫn hơn một việc bịa mà hay.</p>

<h3>Bước 5. Đọc lại từng cặp</h3>
<p><code>--thu</code> cho năm dấu tick vẫn chưa xong. Đặt <code>de.md</code> cạnh <code>cham.mjs</code> rồi hỏi hai câu:</p>
${so([
    'Trong bản sao, câu nào của lời báo cũng đúng chứ? Chạy thử đi. Câu "npm test đang đỏ" đầu tiên của mình hoá ra lại xanh.',
    'Phép kiểm có đòi điều gì mà lời báo không nói không? Phép kiểm <code>null</code> đầu tiên của mình có, và một bản sửa tốt bị cho 0 điểm.',
  ])}
<p>Hai chuyện này kể ở bài 12.3. <code>--thu</code> không bắt được chuyện nào. Chuyện đầu lộ ra nhờ đọc lời agent, chuyện sau nhờ đem dòng đỏ so với lời báo.</p>

<h3>Bước 6. Mời thí sinh vào</h3>
<p><code>mau/tran.sh</code> là một lượt của một ứng viên:</p>
${ma('bash', TRAN)}
<p>Có hai dòng bạn sẽ thắc mắc. <code>--setting-sources project</code> để cài đặt riêng của bạn đứng ngoài, cho hai bên xuất phát như nhau. Còn <code>--allowedTools</code> đứng cuối vì nó nuốt mọi thứ đằng sau. Luật <code>node *</code> khá rộng tay: thứ chạy trong đó với được ra ngoài bản sao. Với lời báo của chính bạn thì không sao. Đừng bao giờ bỏ vào đây một việc do người lạ đưa.</p>
${ma('bash', CHAY_THAT)}
<p>Bạn thấy đó, cho hai bên chạy xen kẽ: tối nào mạng chậm thì cả hai cùng chịu. Xem <code>/usage</code> trước và sau, vì một lượt là năm phiên nhỏ. Mỗi lượt của mình mất từ gần ba phút tới hơn bảy phút.</p>
<div class="callout info"><p><strong>Muốn thử công cụ khác?</strong> Bộ chạy nhận lệnh nào cũng được, miễn lệnh đó đọc đề từ stdin. Mình mới chạy với <code>claude</code> thôi. Dùng Codex thì nhớ bức tường ở bài 11.1 trước: phép kiểm có mở cổng, nhưng nó chạy ở ngoài tường.</p></div>

<h3>Bước 7. Agent sai, hay bạn sai?</h3>
<p>Trong bảng có một dấu ✗. Bộ chạy có in ra thư mục của bản sao. Vào đó đã, rồi hẵng nói gì về mô hình:</p>
${so([
    '<code>TRA-LOI.txt</code>: nó nói gì? Câu "mọi thứ xanh sẵn rồi" chưa chắc là lười, có khi nó đúng.',
    '<code>git diff HEAD~1</code>: nó đã đổi gì?',
    'Tự chạy phép kiểm trong thư mục này và đọc dòng đỏ. Lời báo có đòi điều đó không?',
  ])}
<p>Cả ba đều chỉ vào nó thì mới là nó. Còn nếu bạn phải sửa thước thì mọi lượt cũ bỏ hết: xoá tệp kết quả, cho cả hai bên làm lại từ đầu.</p>

<h3>Bước 8. Một dòng</h3>
${ma('markdown', `
2027-01-02  bộ năm việc, 2 lượt mỗi bên: nho 10/10, vua 10/10.
            Quyết định: việc nhỏ ở datlich dùng bản nhỏ, xem lại đầu tháng 2.
            Không chứng minh: việc lớn, dự án khác, việc không có test.`)}
<p>Số trong này chỉ là ví dụ, chỗ đó để số của bạn. Commit cả thư mục <code>mau/</code> cùng bảng kết quả. Một năm nữa, đây là thứ thật thà nhất bạn có về các mô hình AI.</p>

<h3>Ghi vào sổ</h3>
${so([
    'Cái nào khó hơn: làm việc đó, hay nói cho rõ thế nào là xong?',
    'Lần đầu, cái thước của bạn sai ở đâu?',
    'Bạn có đem thư mục này đi phỏng vấn không? Trong năm việc, bạn sẽ kể việc nào?',
  ])}

<h3>Học tiếp</h3>
${cheo('ai-coding', 'ai-12-3-muoi-phut', '⏱️', 'Khoá này · 12.3: Mười phút mỗi tháng', 'Số liệu từ các lượt của mình')}
${cheo('ai-coding', 'ai-8-1-evals', '📏', 'Khoá này · 8.1: Evals', 'Cùng ý này, cho một sản phẩm nhiều người dùng')}

<h3>Tóm tắt</h3>
${ds(['Một lỗi đã sửa là một đề có đáp án: commit trước đó, và chính commit đó.', 'Lời báo viết bằng giọng người dùng, phép kiểm viết bằng giọng của máy.', 'Thử thước bằng một bản sai và một bản đúng, rồi đọc nó cạnh lời báo.', 'Hai bên số lượt bằng nhau, một dòng có ngày.', 'Bạn học xong khoá rồi. Bộ việc này ở lại, còn mô hình thì đến rồi đi.'])}
</div>`,
    },
    {
      title: 'Quiz: staying up to date|||Kiểm tra: học mà không bị cũ',
      slug: 'ai-12-6-quiz',
      type: 'QUIZ',
      isFreePreview: true,
      description: 'Mười tình huống của chương 12: ba ngăn sổ tay, tra giá trên trang gốc, bộ năm việc mẫu, cái thước cong, và cách đọc một dòng tít về nghề.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Quiz</span>
<h2>Staying up to date</h2>
<p class="lead">The last ten situations of the course. No question asks for a name or a price: you would have to look them up anyway.</p>
<h3>Self-check before you start</h3>
${ds(['I can sort a line of my notes into one of three drawers.', 'I know why a link from an AI is not a proof yet.', 'I can say what a good task for my own set looks like.', 'I try the ruler before I measure.', 'I can tell a count, an observation and a guess apart.'])}
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Kiểm tra</span>
<h2>Học mà không bị cũ</h2>
<p class="lead">Mười tình huống cuối cùng của khoá. Không câu nào hỏi tên hay giá, vì mấy thứ đó đằng nào bạn cũng phải tra.</p>
<h3>Tự kiểm trước khi làm</h3>
${ds(['Mình xếp được một dòng ghi chép vào một trong ba ngăn.', 'Mình biết vì sao cái link AI đưa chưa phải bằng chứng.', 'Mình nói được thế nào là một việc đáng đưa vào bộ mẫu.', 'Mình thử thước trước khi đo.', 'Mình phân biệt được số đã đếm, điều đang thấy, và lời đoán.'])}
</div>`,
      quiz: {
        timeLimitSeconds: 900,
        questions: [
          cau('Which line of your notes will still be right in five years?', 'Dòng nào trong sổ tay năm năm nữa vẫn đúng?', 2, [
            ['Shift+Tab switches to planning', 'Shift+Tab để chuyển sang lập kế hoạch', 'a key belongs to one version of one tool.', 'phím bấm là chuyện của một phiên bản, một công cụ.'],
            ['The smallest model is the cheapest choice at 0.10', 'Mô hình nhỏ nhất rẻ nhất, giá 0,10', 'take the number away and little is left.', 'gạch con số đi là chẳng còn mấy.'],
            ['Read what changed before you commit', 'Đọc phần thay đổi trước khi commit', 'Cross out all names and numbers: the whole sentence is still there.', 'Gạch hết tên riêng và con số, cả câu vẫn còn nguyên.'],
            ['A deny rule always wins', 'Luật cấm lúc nào cũng thắng', 'it sounds eternal, but it is the habit of one product.', 'nghe như chân lý, mà chỉ là tính nết của một sản phẩm.'],
          ]),
          cau('An agent checked your notes. It wants to remove “read the diff first”, because “models are reliable now”. What do you do?', 'Agent soát sổ tay cho bạn. Nó muốn bỏ dòng “đọc diff trước”, vì “giờ mô hình đáng tin rồi”. Bạn làm gì?', 0, [
            ['Ask for the version and the sentence in the docs. Without them the line stays', 'Đòi số bản và câu trong tài liệu. Không có thì dòng đó ở lại', 'A changed tool leaves a trace on a page. An opinion does not.', 'Công cụ thay đổi thì có dấu vết trên một trang nào đó. Ý kiến thì không.'],
            ['Remove it, it knows the current state', 'Bỏ luôn, nó biết tình hình mới nhất', 'it has shown nothing that you could check.', 'nó chưa đưa ra điều gì để bạn kiểm.'],
            ['Stop using agents to check notes', 'Thôi không nhờ agent soát sổ nữa', 'it found three lines that really were out of date. Only this one has no proof.', 'nó đã tìm ra ba dòng cũ thật. Chỉ dòng này là không có bằng chứng.'],
            ['Move the line into the drawer “moves”', 'Chuyển dòng đó sang ngăn “hay đổi”', 'nothing in the sentence depends on a tool.', 'trong câu đó không có gì phụ thuộc vào công cụ.'],
          ]),
          cau('Claude names a price and adds a link to the right page. The price is wrong. How can that happen?', 'Claude nói một cái giá, kèm link tới đúng trang. Giá lại sai. Sao lại thế?', 3, [
            ['The page of the maker is wrong', 'Trang của hãng ghi sai', 'very rare, and easy to see: open it.', 'rất hiếm, và dễ biết: mở ra là thấy.'],
            ['Your browser shows an old copy of the page from its memory', 'Trình duyệt của bạn đang hiện bản cũ của trang đó', 'the wrong number is in the answer, not on the page.', 'số sai nằm trong câu trả lời, không nằm trên trang.'],
            ['Links are never right', 'Link của nó thì chẳng bao giờ đúng', 'this one was right. That is why it was so convincing.', 'link này đúng đấy chứ. Vì thế mới dễ tin.'],
            ['It remembered the address, but did not open it', 'Nó nhớ địa chỉ, chứ chưa hề mở', 'Address and price both came from memory, and the price had moved since. “Open the page first” repaired it.', 'Cả địa chỉ lẫn giá đều lấy từ trí nhớ, mà giá đã đổi từ hồi đó. Thêm câu “mở trang trước” là đúng.'],
          ]),
          cau('Your script ran well for months. Today: 404, model not found. What do you check first?', 'Script của bạn chạy ngon mấy tháng nay. Hôm nay: 404, không tìm thấy mô hình. Kiểm gì trước?', 1, [
            ['The key. Make a new one', 'Cái khoá. Tạo khoá mới', 'a bad key is answered with 401, not with 404.', 'khoá hỏng thì báo 401, không phải 404.'],
            ['Whether the model name in the script has retired', 'Tên mô hình trong script đã nghỉ hưu chưa', 'Full names stand still until the day they are switched off. The list of the maker shows the day.', 'Tên đầy đủ đứng yên mãi cho tới ngày bị tắt. Danh sách của hãng ghi rõ ngày đó.'],
            ['The internet connection', 'Đường mạng', 'without a network there would be no answer with a number at all.', 'mất mạng thì làm gì có câu trả lời kèm mã số.'],
            ['The prompt, it may be too long', 'Lời giao, chắc dài quá', 'the message says what is missing: the model.', 'thông báo nói rõ thiếu cái gì: mô hình.'],
          ]),
          cau('Which task belongs into your own set?', 'Việc nào nên có trong bộ mẫu của bạn?', 1, [
            ['“Write a snake game”', '“Viết game rắn săn mồi”', 'every model has seen it a thousand times.', 'mô hình nào cũng thấy cả nghìn lần rồi.'],
            ['The bug that cost you an evening, with a check that says yes or no', 'Cái lỗi từng ngốn của bạn một buổi tối, kèm phép kiểm trả lời có hoặc không', 'It comes from your work, and it marks itself.', 'Nó lấy từ việc thật của bạn, và tự chấm được.'],
            ['“Make the code nicer”', '“Làm mã đẹp hơn”', 'nobody can mark this, so your mood decides.', 'không ai chấm được, thành ra tuỳ tâm trạng của bạn.'],
            ['The hardest puzzle that you can find online, so that they have to work', 'Câu đố khó nhất bạn tìm được trên mạng, để cả hai phải vắt óc ra mà nghĩ một trận', 'it says little about your work, and its answer is online, too.', 'nó chẳng nói gì mấy về việc của bạn, mà đáp án cũng nằm trên mạng.'],
          ]),
          cau('Why does the runner give the agent a copy without git history?', 'Vì sao bộ chạy đưa cho agent một bản sao không có lịch sử git?', 3, [
            ['To save disk space', 'Cho đỡ tốn chỗ', 'nice, but this repository is tiny.', 'cũng hay, nhưng repo này bé tí.'],
            ['Because agents cannot use git', 'Vì agent không dùng được git', 'they can, and the task even asks for a commit.', 'dùng được chứ, đề còn bảo nó commit.'],
            ['So that it cannot commit anything by accident', 'Để nó khỏi lỡ tay commit nhầm thứ gì vào đó', 'the copy gets a fresh repository, committing works.', 'bản sao có repo mới, commit bình thường.'],
            ['Because the repair is the next commit', 'Vì bản sửa chính là commit kế tiếp', 'A look at the log would show the answer, and you would measure reading instead of repairing.', 'Liếc qua log là thấy đáp án, và bạn sẽ đo khả năng đọc chứ không đo khả năng sửa.'],
          ]),
          cau('Every task is red, for both models, on the very first run. What is most likely?', 'Lần chạy đầu tiên, việc nào cũng đỏ, cả hai mô hình. Khả năng nào cao nhất?', 0, [
            ['The ruler is bent. Try it with the version you know is right', 'Thước cong. Đem bản mà bạn biết chắc là đúng ra thử', 'If your own repair fails too, the models were never the problem.', 'Nếu bản sửa của chính bạn cũng rớt thì lỗi chưa từng nằm ở mô hình.'],
            ['Both models are useless for your project', 'Cả hai mô hình đều vô dụng với dự án của bạn', 'five small repairs, all wrong, twice: look elsewhere first.', 'năm việc sửa nhỏ mà sai sạch, cả hai bên: tìm chỗ khác trước đã.'],
            ['The tasks are too hard for these models, so take easier ones', 'Đề khó quá sức hai mô hình này, đổi sang mấy đề dễ hơn đi', 'you would throw away good tasks before looking at the check.', 'bạn sẽ vứt đi những đề tốt mà chưa nhìn tới phép kiểm.'],
            ['Bad luck, run it again', 'Xui thôi, chạy lại', 'ten failures in a row are a message.', 'mười lần rớt liền là đang nói với bạn điều gì đó.'],
          ]),
          cau('The check gives a zero. You look into the copy: the reported problem is gone, but the check also wanted something that the report never mentioned. What now?', 'Phép kiểm cho 0 điểm. Bạn vào bản sao xem: chuyện được báo thì đã hết, nhưng phép kiểm còn đòi một điều mà lời báo không hề nhắc. Làm sao?', 2, [
            ['Keep the zero, a good agent would have guessed it', 'Giữ 0 điểm, agent giỏi thì phải tự đoán ra', 'then you measure guessing.', 'vậy là bạn đang đo tài đoán mò.'],
            ['Change this one result to a pass by hand', 'Sửa tay riêng kết quả này thành đạt', 'the next run meets the same bent ruler.', 'lần chạy sau lại gặp đúng cái thước cong đó.'],
            ['Repair the report or the check, then all rounds again for both sides', 'Sửa lời báo hoặc phép kiểm, rồi cho cả hai bên chạy lại từ đầu', 'With a new ruler the old numbers are worth nothing.', 'Đã đổi thước thì số đo cũ không còn dùng được.'],
            ['Delete the task', 'Xoá việc đó đi', 'the task is good. Only one line of the check is not.', 'đề thì tốt. Chỉ một dòng trong phép kiểm là chưa.'],
          ]),
          cau('Three rounds, five tasks. The small model and the bigger one both solve nearly everything. What do you write down?', 'Ba lượt, năm việc. Mô hình nhỏ và mô hình lớn hơn đều làm được gần hết. Bạn ghi gì?', 3, [
            ['Both models are equally strong', 'Hai mô hình mạnh ngang nhau', 'five small tasks cannot say that.', 'năm việc nhỏ không nói được điều đó.'],
            ['The bigger one is a waste of money', 'Mô hình lớn chỉ phí tiền', 'nobody has tried it on a big task here.', 'ở đây chưa ai thử nó với việc lớn.'],
            ['Nothing, the test failed', 'Không ghi gì, phép thử hỏng rồi', 'it answered a useful question: may I use the small one here?', 'nó đã trả lời một câu hữu ích: việc cỡ này dùng bản nhỏ được không?'],
            ['For tasks of this size the small one is enough. Look again next month', 'Việc cỡ này thì bản nhỏ là đủ. Tháng sau xem lại', 'It says what was measured, where it ends, and when it gets old.', 'Câu này nói rõ đã đo gì, tới đâu là hết, và khi nào thì cũ.'],
          ]),
          cau('Headline: “58% of companies hire fewer beginners.” What does the number say?', 'Dòng tít: “58% doanh nghiệp giảm tuyển người mới.” Con số đó nói gì?', 1, [
            ['58% of all beginner jobs are gone', '58% việc làm cho người mới đã mất', 'it counts companies, not jobs.', 'nó đếm doanh nghiệp, không đếm việc làm.'],
            ['How many of the companies asked say that they hire fewer, no more and no less', 'Trong số doanh nghiệp được hỏi, bao nhiêu nơi nói là họ giảm, không hơn không kém', 'Who was asked, when, and how much less: that has to be read in the report itself.', 'Hỏi ai, hỏi lúc nào, giảm bao nhiêu: phải đọc chính bản báo cáo mới biết.'],
            ['You will not find a job', 'Bạn sẽ không xin được việc', 'a survey speaks about many companies, not about one person.', 'khảo sát nói về nhiều doanh nghiệp, không nói về một con người.'],
            ['Nothing, surveys are always wrong', 'Không nói gì, khảo sát nào chẳng sai', 'it is a real observation. It only needs its four questions.', 'đó là điều quan sát được thật. Chỉ cần hỏi nó bốn câu.'],
          ]),
        ],
      },
    },
  ],
};
