/**
 * Chương 12, bài 3 và 4 (khoá ai-coding): mười phút mỗi tháng để thử mô hình mới bằng bộ việc của mình; AI và cái nghề này.
 * 12.3: ba lượt chạy THẬT mỗi mô hình (Claude Code 2.1.358, --effort low) trên bản sao repo datlich, đêm 30 rạng 31/12/2026.
 *       Lượt 1 của haiku ở việc null chấm lại bằng phép kiểm đã nới (đúng bản sao đó). Test của agent + server cũ treo npm test: đã thử lại, ngắt ở 60 giây.
 * 12.4: chỉ có số đọc được từ nguồn gốc ngày 30/12/2026, link nằm cạnh từng số. Sửa số thì sửa cả ngày.
 */
import { labEmbed } from '../../_labs.mjs';
import { bang, cheo, ds, hoi, kiem, lk, ma, ngoai, ra, so } from './_ch10.mjs';
import { NULL_CHAM, NULL_DE } from './_mau12.mjs';

import G12_3 from './giang/aic-12-3.mjs';

import G12_4 from './giang/aic-12-4.mjs';

export default {
  lessons: [
    {
      title: 'Ten minutes a month: is the new one better for me?|||Mười phút mỗi tháng: bản mới có hơn cho mình không?',
      slug: 'ai-12-3-muoi-phut',
      type: 'LESSON',
      isFreePreview: true,
      description: 'Kiểm ngày 30/12/2026 với Claude Code 2.1.358. Nhiệm vụ 10 phút: biến một lỗi bạn từng sửa thành một đề bài tự chấm được. Có ba lượt chạy thật của hai mô hình, và hai lần cái thước của mình bị cong.',
      content: `
${G12_3}
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Staying up to date</span>
<h2>Ten minutes a month: is the new one better for me?</h2>
<p class="lead">A new model comes out, and your feed explodes: best ever, everything changes. Is it better for <em>your</em> work? No feed can answer that, but five tasks from your own project can. Your ten-minute mission: turn one bug that you repaired into a task that marks itself.</p>
${kiem('en', [
    ['Measure with your own tasks. Test the ruler first. Equal rounds. One line in the notes', `Flags of <code>claude -p</code>: ${lk('cli-reference', 'CLI reference')}. Names behind haiku and sonnet: lesson 12.2`],
  ])}

<h3>Step 1. Your history is full of tasks</h3>
<p>Think of the evening when the whole site of datlich died because somebody had sent the word <code>null</code> (10.13). You repaired it. That means git has kept two things for you:</p>
${bang(['In git', 'What it is for you'], [
    ['the commit <strong>before</strong> the repair', 'the starting line, with the bug in it'],
    ['the commit <strong>of</strong> the repair', 'the answer, proven by you'],
  ])}
<p>What is missing? The report and a check. The report is two lines, in the words of the person who had the trouble:</p>
${ma('markdown', NULL_DE)}
<p>And the check is a small program that says yes or no:</p>
${ma('javascript', NULL_CHAM)}
<p>It does not look at the code at all. It sends nonsense, then asks: does the page still open? Can somebody still book? An agent may solve it in a way that you would never have thought of.</p>

<h3>Step 2. Test the ruler before you measure</h3>
<p>A check that says yes to everything is easy to write by accident. So let it judge the two versions whose result you know:</p>
${ra(`
$ node mau/chay.mjs --thu
✓ dau gốc rớt, bản đúng đạt
✓ do gốc rớt, bản đúng đạt
✓ huy gốc rớt, bản đúng đạt
✓ null gốc rớt, bản đúng đạt
✓ trong gốc rớt, bản đúng đạt`)}
<p>The version before the repair fails, the repair passes, for all five. These are my five: a room name typed on two keyboards, a red test, cancelling with an empty time, <code>null</code>, and the small feature of 11.7. The runner has about 40 lines, and you build it in the lab (12.5).</p>

<h3>Step 3. Two rulers of mine that were bent</h3>
<p>Five ticks, so I was sure of myself. Then two things went wrong, and both were my fault.</p>
<p><strong>The report was not true.</strong> I wrote "npm test is red, please repair it". I had planted a bug, but no test noticed it: 28 of 28 were green. The small model answered:</p>
${ra('Mình chạy `npm test` và nó đang xanh trên máy này, nên chưa có gì để sửa và mình chưa commit.')}
<p>("I ran npm test and it is green on this machine, so there is nothing to repair, and I have not committed.") That was the best possible answer, and my table showed a cross.</p>
<p><strong>The check wanted more than the report.</strong> For <code>null</code> my first check also demanded that a booking with an object as its room name is refused. Nobody had said that. A good repair got a zero. I took this demand out, and the same copy passed.</p>
<details><summary>Stop and think: why did --thu not find either of them?</summary><p>It compares only two versions, and both are mine. My repair of course does everything that I had in mind. What stands in the report is read by nobody but the agent. So read the pair yourself: is every sentence of the report true, and does every demand of the check stand in it?</p></details>

<h3>Step 4. The result, all of it</h3>
<p>Three rounds for each, taking turns, in the night of 30/12/2026. The same report, the same start, both with a low level of thinking:</p>
${bang(['Model', '<code>dau</code>', '<code>do</code>', '<code>huy</code>', '<code>null</code>', '<code>trong</code>', 'Solved'], [
    ['haiku', '33 · 30 · 44', '17 · 21 · 23', '27 · 28 · 24', '45 · <strong>301 · 301</strong>', '46 · 53 · 45', '15 of 15'],
    ['sonnet', '39 · 36 · 35', '25 · 16 · 26', '29 · 24 · 25', '198 · 161 · 167', '44 · 59 · 45', '15 of 15'],
  ])}
<p>(Seconds for round 1 · 2 · 3.)</p>
<p>One honest note: during round 1 the check for <code>null</code> was still the bent one, and haiku got a cross there. The table shows that same copy marked again with the repaired check. A looser check cannot take a tick away from anybody, so the other ticks stay.</p>
<p>Four of the five tasks: no difference, not in ticks and not in seconds. And then there is the column <code>null</code>. Why does everybody get stuck there, and why were two sessions of haiku cut off at the limit of 300 seconds, although the repair had already been committed after two and a half minutes?</p>
<p>I had a suspicion, so I tried it: the test that the agent wrote, with the old server. Result: the server dies in the middle of the test, and <code>npm test</code> never ends. I stopped it after 60 seconds, for haiku and for sonnet. So whoever writes the test first, exactly as you taught it, sits in front of a hanging command. It is the trap of 10.13, and now an agent sat in it. Why the two sessions stayed open even after the commit, I have not proven.</p>
<p>And what do I learn from it? The slow column says more about my project than about the models. A time limit for the tests (<code>node --test --test-timeout=10000</code>) helps everybody who works here, with AI or without.</p>

<h3>Step 5. What do I do with that?</h3>
${bang(['It says', 'It does not say'], [
    ['For small repairs in datlich, with tests, the small model is enough', 'that the two are equally good'],
    ['Four tasks took the same time, and the slow one was slow because of my project', 'anything about a large change, or a project without tests'],
    ['Next month I can ask the same question again', 'how it will be next month'],
  ])}
<p>When everybody has full marks, it is the test that has reached its limit. That is fine: I wanted to know whether I may use the small one here. If I wanted to separate the two, I would need harder tasks.</p>

<h3>Step 6. Ten minutes, once a month</h3>
${bang(['Minute', 'What you do'], [
    ['1 to 3', '<code>/changelog</code>: read only what touches a command that you use'],
    ['4 to 5', 'Renew the names and prices (12.2). Is there a new model?'],
    ['6 to 8', 'If yes: start your set for old and new, the same number of rounds. The computer works, you get a coffee'],
    ['9 to 10', 'One line: day, result, decision, and what this does not prove'],
  ])}
<p>And between two dates? You may read about new models with pleasure and change nothing at all. That is the quiet part of this lesson.</p>

<h3>Try it: a new model has come out</h3>
${labEmbed('dev-lab', 'decide', 'bench', 'en', 'Which task goes in, how many rounds, and what do you do when everything is red?')}

<h3>The agent is wrong. What now?</h3>
<p>You ask an agent to write the check for you. It reads your repair, and then it writes: the answer must be exactly the code 400 with exactly this text. Every other good repair will fail. Why did it do that? Because it had seen only one solution. Say to it: "Mark what the person who reported it would notice. Do not look into the code." Then read the check against the report, line by line.</p>

<h3>Quick card</h3>
${bang(['You want', 'You type'], [
    ['Find tasks in your history', '<code>git log --oneline --grep=\'^fix\'</code>'],
    ['The state before a repair', '<code>&lt;commit&gt;^</code>'],
    ['A copy without history', '<code>git archive &lt;commit&gt; | tar -x -C &lt;folder&gt;</code>'],
    ['One task without a conversation', '<code>claude -p --model haiku --effort low &lt; de.md</code>'],
    ['How much did it cost me?', '<code>/usage</code> before and after'],
  ])}

<h3>Your turn</h3>
${so([
    'Find one repair in your history and write the two lines of the report, without giving away the cause.',
    'Write down, in words, how you would see that it is solved. Yes or no, nothing in between.',
    'Look at the last model that impressed you in a post. Which task was shown there? Is it one of yours?',
  ])}

<h3>Check yourself</h3>
${hoi([
    ['The new model solves 4 of 5, the old one 5 of 5, one round each. Do you switch back?', 'Not yet. One round shakes a lot. Give both the same number of extra rounds, and look into the copy that failed.'],
    ['May I repeat only the task that failed?', 'No. With enough throws everybody gets a six. Either the whole set for both, or nothing.'],
    ['I had to change a check. What about the old numbers?', 'Throw them away, or mark all the old copies again with the new check. Two rulers in one table do not work.'],
  ])}
${cheo('ai-coding', 'ai-11-6-thi-dau', '🥊', 'This course · 11.6: Two tools, one task', 'The same care, for tools')}
${cheo('ai-coding', 'ai-8-1-evals', '📏', 'This course · 8.1: Evals', 'When your own app talks to a model')}

<h3>Summary</h3>
${ds(['A repaired bug is a task that already has its answer.', 'Test the ruler with a wrong and a right version, then read it against the report.', 'Read what the agent said before you count its cross.', 'Equal rounds, and a sentence about what is not proven.', 'Ten minutes a month, and in between you may be calm.'])}
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 12 · Học mà không bị cũ</span>
<h2>Mười phút mỗi tháng: bản mới có hơn cho mình không?</h2>
<p class="lead">Có mô hình mới, và bảng tin nổ tung: giỏi nhất từ trước tới nay, thay đổi tất cả. Nhưng nó có hơn cho việc <em>của bạn</em> không? Bảng tin không trả lời được câu này, còn năm việc lấy từ chính dự án của bạn thì được. Nhiệm vụ 10 phút: biến một lỗi bạn từng sửa thành một đề bài tự chấm.</p>
${kiem('vi', [
    ['Đo bằng việc của mình. Thử thước trước. Số lượt bằng nhau. Một dòng trong sổ', `Các cờ của <code>claude -p</code>: ${lk('cli-reference', 'CLI reference')}. Tên thật đứng sau haiku và sonnet: bài 12.2`],
  ])}

<h3>Bước 1. Lịch sử của bạn đầy đề bài</h3>
<p>Nhớ cái hôm cả trang datlich chết vì có người gửi lên đúng một chữ <code>null</code> không (10.13)? Bạn đã sửa được. Vậy là git đang giữ giúp bạn hai thứ:</p>
${bang(['Trong git', 'Với bạn nó là'], [
    ['commit <strong>ngay trước</strong> bản sửa', 'vạch xuất phát, còn nguyên lỗi'],
    ['<strong>chính</strong> commit sửa', 'đáp án, do bạn đã chứng minh'],
  ])}
<p>Còn thiếu gì? Lời báo và phép kiểm. Lời báo dài hai dòng, viết theo giọng của người gặp chuyện:</p>
${ma('markdown', NULL_DE)}
<p>Còn phép kiểm là một chương trình nhỏ, chỉ biết nói có hoặc không:</p>
${ma('javascript', NULL_CHAM)}
<p>Nó chẳng thèm nhìn vào mã. Nó gửi thứ vớ vẩn lên rồi hỏi: trang còn mở được không? Còn ai đặt được phòng không? Nhờ vậy agent có thể sửa theo một cách mà bạn chưa từng nghĩ tới.</p>

<h3>Bước 2. Thử cái thước rồi mới đo</h3>
<p>Lỡ tay viết ra một phép kiểm lúc nào cũng gật đầu là chuyện rất dễ. Nên cho nó chấm hai bản mà bạn đã biết trước kết quả:</p>
${ra(`
$ node mau/chay.mjs --thu
✓ dau gốc rớt, bản đúng đạt
✓ do gốc rớt, bản đúng đạt
✓ huy gốc rớt, bản đúng đạt
✓ null gốc rớt, bản đúng đạt
✓ trong gốc rớt, bản đúng đạt`)}
<p>Bản chưa sửa thì rớt, bản đã sửa thì đạt, đủ cả năm việc. Năm việc của mình là: tên phòng gõ bằng hai bộ gõ, một bài test đỏ, huỷ với giờ để trống, chữ <code>null</code>, và tính năng nhỏ ở bài 11.7. Bộ chạy dài chừng 40 dòng, bạn sẽ dựng nó trong bài lab (12.5).</p>

<h3>Bước 3. Hai lần cái thước của mình bị cong</h3>
<p>Năm dấu tick, nên mình yên tâm lắm. Rồi có hai chuyện hỏng, và cả hai đều do mình.</p>
<p><strong>Lời báo nói sai.</strong> Mình viết "npm test đang đỏ, sửa giúp mình". Đúng là mình có gài một lỗi, nhưng không bài test nào nhận ra: 28/28 vẫn xanh. Mô hình nhỏ trả lời:</p>
${ra('Mình chạy `npm test` và nó đang xanh trên máy này, nên chưa có gì để sửa và mình chưa commit.')}
<p>Không thể trả lời hay hơn được nữa, vậy mà bảng của mình ghi cho nó một dấu ✗.</p>
<p><strong>Phép kiểm đòi nhiều hơn lời báo.</strong> Ở việc <code>null</code>, phép kiểm đầu tiên của mình còn đòi: lịch nào có tên phòng là một đối tượng thì cũng phải từ chối. Có ai nói vậy đâu. Thế là một bản sửa tốt bị 0 điểm. Mình bỏ đòi hỏi đó đi, chấm lại đúng bản sao ấy thì đạt.</p>
<details><summary>Dừng lại nghĩ: vì sao --thu không bắt được cả hai?</summary><p>Vì nó chỉ so hai bản, mà cả hai đều của mình. Bản sửa của mình thì đương nhiên làm đủ mọi thứ mình nghĩ trong đầu. Còn lời báo viết gì thì ngoài agent ra chẳng ai đọc. Nên phải tự đọc từng cặp: câu nào trong lời báo cũng đúng chứ, và đòi hỏi nào trong phép kiểm cũng có ghi trong đó chứ?</p></details>

<h3>Bước 4. Kết quả, không giấu gì</h3>
<p>Mỗi bên ba lượt, chạy xen kẽ, đêm 30/12/2026. Cùng lời báo, cùng vạch xuất phát, cả hai để mức nghĩ thấp:</p>
${bang(['Mô hình', '<code>dau</code>', '<code>do</code>', '<code>huy</code>', '<code>null</code>', '<code>trong</code>', 'Làm được'], [
    ['haiku', '33 · 30 · 44', '17 · 21 · 23', '27 · 28 · 24', '45 · <strong>301 · 301</strong>', '46 · 53 · 45', '15/15'],
    ['sonnet', '39 · 36 · 35', '25 · 16 · 26', '29 · 24 · 25', '198 · 161 · 167', '44 · 59 · 45', '15/15'],
  ])}
<p>(Số giây của lượt 1 · 2 · 3.)</p>
<p>Nói cho thật: ở lượt 1, phép kiểm của việc <code>null</code> vẫn còn là cây thước cong, và haiku bị một dấu ✗ ở đó. Bảng này ghi kết quả của đúng bản sao ấy, chấm lại bằng phép kiểm đã sửa. Nới thước ra thì không ai mất dấu tick đang có, nên các ô khác giữ nguyên.</p>
<p>Bốn trong năm việc: không khác gì nhau, cả dấu tick lẫn số giây. Rồi tới cột <code>null</code>. Vì sao bên nào cũng khựng ở đó? Và vì sao hai phiên của haiku bị cắt ở trần 300 giây, dù bản sửa đã commit xong từ phút thứ hai rưỡi?</p>
<p>Mình nghi một chỗ nên đem thử: lấy bài test do agent viết, chạy với server cũ. Kết quả: server chết giữa chừng, và <code>npm test</code> không bao giờ kết thúc. Mình phải ngắt sau 60 giây, với test của haiku lẫn của sonnet. Tức là ai viết test trước, đúng như bạn dạy nó, thì sẽ ngồi trước một lệnh treo. Đúng cái bẫy của bài 10.13, lần này agent ngồi vào. Còn vì sao hai phiên kia vẫn mở sau khi đã commit thì mình chưa chứng minh được.</p>
<p>Rút ra gì? Cột chậm nhất kể về dự án của mình nhiều hơn là về mô hình. Đặt trần thời gian cho test (<code>node --test --test-timeout=10000</code>) thì ai làm ở đây cũng đỡ, có AI hay không.</p>

<h3>Bước 5. Rồi mình làm gì với nó?</h3>
${bang(['Nó nói được', 'Nó không nói được'], [
    ['Việc sửa nhỏ trong datlich, có test, thì mô hình nhỏ là đủ', 'rằng hai bên giỏi ngang nhau'],
    ['Bốn việc tốn thời gian như nhau, còn việc chậm thì chậm vì dự án của mình', 'chuyện một thay đổi lớn, hay một dự án không có test'],
    ['Tháng sau mình hỏi lại đúng câu này được', 'tháng sau sẽ ra sao'],
  ])}
<p>Ai cũng điểm tối đa thì người chạm trần là cái đề. Không sao cả: mình chỉ muốn biết ở đây có dùng bản nhỏ được không. Còn muốn phân cao thấp thì phải có đề khó hơn.</p>

<h3>Bước 6. Mười phút, mỗi tháng một lần</h3>
${bang(['Phút', 'Bạn làm gì'], [
    ['1 tới 3', '<code>/changelog</code>: chỉ đọc chỗ nào đụng tới lệnh bạn đang dùng'],
    ['4 tới 5', 'Làm mới tên và giá (12.2). Có mô hình mới không?'],
    ['6 tới 8', 'Có thì cho bộ việc chạy với bản cũ và bản mới, số lượt bằng nhau. Máy làm, bạn đi pha ly nước'],
    ['9 tới 10', 'Một dòng: ngày, kết quả, quyết định, và điều này không chứng minh gì'],
  ])}
<p>Còn giữa hai lần thì sao? Cứ đọc tin mô hình mới cho vui, và không phải đổi gì hết. Phần yên tĩnh của bài này nằm ở đó.</p>

<h3>Bấm thử: vừa có mô hình mới</h3>
${labEmbed('dev-lab', 'decide', 'bench', 'vi', 'Đưa việc nào vào bộ, chạy mấy lượt, và khi mọi thứ đều đỏ thì làm sao?')}

<h3>Agent làm sai, bạn xử lý sao?</h3>
<p>Bạn nhờ agent viết phép kiểm. Nó đọc bản sửa của bạn, rồi viết: phải trả về đúng mã 400, kèm đúng câu này. Vậy là mọi cách sửa tốt khác đều rớt. Vì sao nó làm thế? Vì nó mới thấy đúng một lời giải. Bảo nó: "Hãy chấm điều mà người báo lỗi sẽ nhận ra. Đừng nhìn vào mã." Rồi bạn đem phép kiểm so với lời báo, từng dòng một.</p>

<h3>Thẻ tra nhanh</h3>
${bang(['Bạn muốn', 'Bạn gõ'], [
    ['Tìm đề bài trong lịch sử', '<code>git log --oneline --grep=\'^fix\'</code>'],
    ['Trạng thái ngay trước bản sửa', '<code>&lt;commit&gt;^</code>'],
    ['Bản sao không có lịch sử', '<code>git archive &lt;commit&gt; | tar -x -C &lt;thư mục&gt;</code>'],
    ['Giao một việc, không trò chuyện', '<code>claude -p --model haiku --effort low &lt; de.md</code>'],
    ['Vừa rồi tốn bao nhiêu?', '<code>/usage</code> trước và sau'],
  ])}

<h3>Tới lượt bạn</h3>
${so([
    'Tìm một bản sửa trong lịch sử, viết lời báo dài hai dòng mà không để lộ nguyên nhân.',
    'Viết bằng lời: nhìn vào đâu thì biết là xong. Có hoặc không, không có khúc giữa.',
    'Nhớ lại mô hình gần nhất làm bạn trầm trồ trong một bài đăng. Người ta khoe nó làm việc gì? Việc đó có phải việc của bạn không?',
  ])}

<h3>Tự kiểm</h3>
${hoi([
    ['Bản mới được 4/5, bản cũ 5/5, mỗi bên một lượt. Quay về bản cũ nhé?', 'Khoan. Một lượt thì lắc lư nhiều lắm. Cho cả hai thêm số lượt như nhau, và vào xem bản sao bị rớt.'],
    ['Mình chạy lại riêng việc bị rớt được không?', 'Không. Gieo đủ nhiều thì ai cũng ra mặt sáu. Hoặc cả bộ cho cả hai bên, hoặc thôi.'],
    ['Mình phải sửa một phép kiểm. Mấy con số cũ tính sao?', 'Bỏ hết, hoặc đem mọi bản sao cũ ra chấm lại bằng phép kiểm mới. Một bảng thì không dùng hai cây thước.'],
  ])}
${cheo('ai-coding', 'ai-11-6-thi-dau', '🥊', 'Khoá này · 11.6: Hai công cụ, một đề', 'Cũng cẩn thận như vậy, cho công cụ')}
${cheo('ai-coding', 'ai-8-1-evals', '📏', 'Khoá này · 8.1: Evals', 'Khi app của bạn nói chuyện với mô hình')}

<h3>Tóm tắt</h3>
${ds(['Một lỗi đã sửa là một đề bài có sẵn đáp án.', 'Thử thước bằng một bản sai và một bản đúng, rồi đọc nó cạnh lời báo.', 'Đọc agent nói gì đã, rồi mới tính dấu ✗ cho nó.', 'Số lượt bằng nhau, kèm một câu nói rõ điều chưa chứng minh được.', 'Mười phút mỗi tháng, còn giữa chừng thì cứ thong thả.'])}
</div>`,
    },
    {
      title: 'AI and this job: what happened, what we see, what is a guess|||AI và cái nghề này: đã xảy ra, đang thấy, và chỉ là đoán',
      slug: 'ai-12-4-nghe',
      type: 'LESSON',
      isFreePreview: true,
      description: 'Số liệu đọc từ trang gốc ngày 30/12/2026, có link và ngày công bố. Nhiệm vụ 10 phút: bỏ một dòng tít vào đúng một trong ba hộp. Bài này nói thật về chuyện tuyển người mới khó hơn, rồi chỉ ra bạn đã có gì trong tay từ khoá này.',
      content: `
${G12_4}
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Staying up to date</span>
<h2>AI and this job: what happened, what we see, what is a guess</h2>
<p class="lead">"Developers are finished." "Everybody will be a developer." You read both on the same day. Your ten-minute mission: take one loud headline and put it into one of three boxes. After that it is much quieter.</p>
<div class="callout warn"><p><strong>Numbers read on 30/12/2026, each with a link and its own date.</strong> I do not know your future, and nobody does who writes headlines about it. What I can do: show what was counted, by whom, and what nobody knows yet.</p></div>

<h3>Goals</h3>
${ds(['Tell a counted fact from an observation and from a guess.', 'Ask four questions about every number: who, when, where, how many.', 'Know what is really harder for beginners at the moment, without panic.', 'Make a list of things you can show, from your own repo.'])}

<h3>Step 1. Three boxes</h3>
${bang(['Box', 'How you recognise it', 'What you do with it'], [
    ['<strong>It happened</strong>', 'Somebody counted it. There is a period and a source', 'Take it seriously, also when you do not like it'],
    ['<strong>We see it</strong>', 'Measured, but the reason is not clear, or it is a small group', 'Watch it. Do not make a law of it'],
    ['<strong>A guess</strong>', '"will", "soon", "in five years". No number, or a number without a method', 'Listen, and do not change your life for it'],
  ])}
<p>Most bad headlines take something from the second box and sell it as the first, with a sentence from the third on top.</p>

<h3>Step 2. Box one: it happened</h3>
${ds([
    `<strong>The first draft often comes from an agent.</strong> On GitHub more than 40% of pull requests in September 2026 started with an agent. In March it was 17%. (${ngoai('https://github.blog/news-insights/octoverse/octoverse-commits-pushes-reach-new-highs-in-2026-as-developers-build-with-agents/', 'GitHub Octoverse, October 2026')})`,
    `<strong>Most developers use such tools every day,</strong> 73% in the Stack Overflow survey of 2026. Only 16% trust the AI with most of the less important work without looking, 48% when they can check easily. (${ngoai('https://survey.stackoverflow.co/2026/ai', 'Developer Survey 2026')})`,
    `<strong>In Vietnam it is harder for beginners.</strong> In a TopCV survey 57.9% of the IT companies said that they hire fewer newcomers. 37.1% want people with two years or more, to steer and check what AI produces. 20.8% say that AI does the basic work. 17.6% hire as many as before, but newcomers must be able to use AI. (${ngoai('https://tuoitre.vn/579-doanh-nghiep-it-giam-tuyen-nguoi-moi-100261225141038182.htm', 'Tuổi Trẻ, 25/12/2026')})`,
    `<strong>In the USA there are more job offers for developers again,</strong> almost 15% more than in February 2025. But still 27.5% fewer than before the pandemic, and 71% of the increase is for experienced people. (${ngoai('https://hiringlab.indeed.com/2026/07/08/ai-and-job-postings-from-destruction-to-creation/', 'Indeed Hiring Lab, July 2026')})`,
  ])}
<p>I do not want to make that smaller than it is: the first step into the job has become higher. It has not disappeared, and you can prepare for it. Look at the reason in the third point again. They look for people who <em>steer and check</em>. You have been practising exactly that since chapter 2.</p>

<h3>Step 3. Box two: we see it, and we do not know exactly why</h3>
<p>Guess first. In 2025 a research group measured experienced developers with a stopwatch, on their own projects. With AI, were they faster or slower?</p>
${bang(['Study', 'Result', 'What you have to know'], [
    [`${ngoai('https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/', 'METR, July 2025')}`, '19% <strong>slower</strong> with AI. They themselves believed that they were 20% faster', 'Very experienced people, projects they knew well, tools from early 2025'],
    [`${ngoai('https://metr.org/blog/2026-02-24-uplift-update/', 'METR, February 2026')}`, 'Now probably faster, but the range still includes zero', 'Many did not want to work without AI any more, so the experiment itself became unreliable. The group says so itself'],
    [`${ngoai('https://dora.dev/research/2025/dora-report/', 'DORA, 2025')}`, 'AI is an amplifier: it makes strong teams stronger and weak points weaker', 'A survey, not an experiment'],
    [`${ngoai('https://fortune.com/2026/12/08/young-workers-ai-entry-level-software-jobs-bar-going-up-burning-glass-girls-who-code/', 'Burning Glass, December 2026')}`, 'In offers for beginners, problem-solving and communication are named 18% more often, single tools 11% less', 'USA. An advertisement is not a job'],
  ])}
<p>Take one thing with you from the first line: the feeling of being fast and being fast are two things. That is why we measured in lesson 8.1, and why there is a stopwatch in 12.3.</p>

<h3>Step 4. Box three: guesses, mine included</h3>
${ds([
    'Tools will change their names. (I would bet on that one.)',
    'Checking, asking the right question and answering for a result will be worth more, typing less. Many see it coming, and the numbers above fit. Nobody can prove it for 2030.',
    '"In X years nobody needs developers." I found no source that counts something for this. It is a sentence, not a finding.',
    '"Nothing will change." The same.',
  ])}

<h3>Step 5. What can you show?</h3>
<p>From the same Vietnamese survey, what IT companies miss in applicants: critical thinking and solving real problems (38.5%), explaining technical ideas (35.3%), thinking about the product (31.7%). And only 10% of companies across all fields look for "AI skills" as a line in the CV. So do not write "good at AI". Show it. If you did the labs, this is lying on your computer already:</p>
${bang(['What they miss', 'What you have', 'From lesson'], [
    ['Solving a real problem', '"The whole site dies": from the report to a test that was red first', '10.13'],
    ['Critical thinking', 'A line in which you refused something the agent wanted, and why', '2.1, 10.1'],
    ['Explaining', 'A pull request whose first sentence a non-programmer understands', '9.4, 11.7'],
    ['Thinking about the product', 'A question to the user before you wrote code', '9.1'],
    ['Checking AI', 'Your set of five tasks, with a diary', '12.3, 12.5'],
  ])}
<p>One repo that you can explain line by line beats ten that you cannot. In the interview the question "Did you use AI?" will come. A good answer has three parts: what you decided, what it wrote, where you caught it.</p>

<h3>Step 6. Three months, without panic</h3>
${ds([
    '<strong>Every day, 30 minutes without AI.</strong> A loop, a query, a function on paper. This is the muscle with which you check everything else.',
    '<strong>Every week, one small thing for a real person.</strong> A friend, a club, a shop. "Lan can now cancel a booking" is worth more than a certificate.',
    '<strong>Every month, one page:</strong> which bug, how you found it, what you would do differently. After three months you have three stories for an interview.',
    '<strong>Apply earlier than you feel ready.</strong> The same report names programmes for young talents that speak to students from the third year on.',
  ])}
<p>And if a refusal comes: a survey is about thousands of people, not about you. Talk to somebody about it, a friend, a teacher, an older student who went through it last year. Nobody has to carry this alone.</p>

<h3>Try it: the feed is loud</h3>
${labEmbed('dev-lab', 'decide', 'career', 'en', 'a headline, two studies, three months, one question in the interview')}

<h3>The agent does it wrong. What do you do?</h3>
<p>You ask: "Will AI replace me? Give me numbers." It writes three confident paragraphs with percentages, two of them without a source. Answer: "Three boxes please: counted, observed, guessed. A link and a date for each number, and leave out what you cannot support." The text gets shorter and better. If something frightening is left over, open the page yourself: who was asked, how many, in which country?</p>

<h3>Exercises</h3>
${so([
    'Take a headline from your feed. Who counted, when, where, how many? Which box?',
    'Fill in the table from step 5 with links to your own commits. An empty line is not a shame, it is your plan for January.',
    'Say the answer to "Did you use AI?" aloud, in 45 seconds. Record it. Listen once.',
  ])}

<h3>Self-check</h3>
${hoi([
    ['"57.9% of IT companies hire fewer newcomers." Does that mean 57.9% fewer jobs?', 'No. It counts companies that hire fewer, not how many fewer.'],
    ['Job offers rose after AI agents came out. Did the agents cause it?', 'Nobody knows. The authors write themselves that the two happened at the same time and that this proves nothing.'],
    ['Why is "I feel twice as fast" not a measurement?', 'In 2025 the people who felt 20% faster were 19% slower.'],
  ])}

<h3>Go deeper</h3>
${cheo('ai-coding', 'ai-9-4-tong-ket', '🎤', 'This course · 9.4: Telling the story', 'A project in the interview: what the AI did, what you decided')}

<h3>Summary</h3>
${ds(['Three boxes: it happened, we see it, a guess.', 'The first step is higher, and it asks for people who check.', 'The feeling of being fast is not a stopwatch.', 'Do not write "good at AI". Show it.', 'A little every day, and not alone.'])}
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 12 · Học mà không bị cũ</span>
<h2>AI và cái nghề này: đã xảy ra, đang thấy, và chỉ là đoán</h2>
<p class="lead">"Lập trình viên hết thời rồi." "Sau này ai cũng là lập trình viên." Có hôm bạn đọc cả hai câu trong một buổi. Nhiệm vụ mười phút: lấy một dòng tít to nhất, bỏ nó vào đúng một trong ba hộp. Làm xong thấy yên hẳn.</p>
<div class="callout warn"><p><strong>Các con số đọc ngày 30/12/2026, số nào cũng có link và ngày công bố của nó.</strong> Mình không biết tương lai của bạn, và người viết mấy dòng tít kia cũng không. Mình chỉ làm được chuyện này: cho bạn thấy ai đã đếm cái gì, và chỗ nào chưa ai biết.</p></div>

<h3>Mục tiêu</h3>
${ds(['Phân biệt điều đã đếm được, điều đang thấy, và điều chỉ là đoán.', 'Gặp con số nào cũng hỏi bốn câu: ai đếm, bao giờ, ở đâu, bao nhiêu người.', 'Biết người mới lúc này khó ở chỗ nào thật, mà không hoảng.', 'Lập được danh sách những thứ mang ra khoe được, từ chính repo của mình.'])}

<h3>Bước 1. Ba cái hộp</h3>
${bang(['Hộp', 'Nhận ra bằng cách nào', 'Làm gì với nó'], [
    ['<strong>Đã xảy ra</strong>', 'Có người đếm. Có khoảng thời gian, có nguồn', 'Nghe cho nghiêm túc, kể cả khi mình không thích'],
    ['<strong>Đang thấy</strong>', 'Có đo, nhưng chưa rõ vì sao, hoặc nhóm người còn nhỏ', 'Theo dõi. Đừng biến nó thành quy luật'],
    ['<strong>Đoán</strong>', '"sẽ", "sắp", "năm năm nữa". Không có số, hoặc có số mà không nói tính kiểu gì', 'Nghe cho biết, đừng đổi cả cuộc đời vì nó'],
  ])}
<p>Phần lớn dòng tít giật gân lấy một thứ ở hộp hai, bán như hộp một, rồi rắc thêm một câu ở hộp ba.</p>

<h3>Bước 2. Hộp một: đã xảy ra</h3>
${ds([
    `<strong>Bản nháp đầu tiên hay là của agent.</strong> Trên GitHub, tháng 9/2026 có hơn 40% pull request do agent khởi đầu. Hồi tháng 3 là 17%. (${ngoai('https://github.blog/news-insights/octoverse/octoverse-commits-pushes-reach-new-highs-in-2026-as-developers-build-with-agents/', 'GitHub Octoverse, tháng 10/2026')})`,
    `<strong>Đa số lập trình viên dùng mấy công cụ này mỗi ngày,</strong> 73% trong khảo sát 2026 của Stack Overflow. Nhưng chỉ 16% dám tin AI với phần lớn việc không quan trọng, còn 48% tin khi kiểm lại được dễ dàng. (${ngoai('https://survey.stackoverflow.co/2026/ai', 'Developer Survey 2026')})`,
    `<strong>Ở Việt Nam, người mới khó xin việc hơn.</strong> Trong khảo sát của TopCV, 57,9% doanh nghiệp IT nói họ giảm tuyển người mới. 37,1% chuyển sang tìm người từ hai năm kinh nghiệm để điều phối và kiểm soát thứ AI làm ra. 20,8% giảm vì AI đã gánh phần việc cơ bản. 17,6% vẫn tuyển như cũ, nhưng người mới bắt buộc phải biết dùng AI. (${ngoai('https://tuoitre.vn/579-doanh-nghiep-it-giam-tuyen-nguoi-moi-100261225141038182.htm', 'Tuổi Trẻ, 25/12/2026')})`,
    `<strong>Ở Mỹ, tin tuyển lập trình viên tăng trở lại,</strong> gần 15% so với tháng 2/2025. Nhưng vẫn thấp hơn trước dịch 27,5%, và 71% phần tăng là dành cho người đã có kinh nghiệm. (${ngoai('https://hiringlab.indeed.com/2026/07/08/ai-and-job-postings-from-destruction-to-creation/', 'Indeed Hiring Lab, tháng 7/2026')})`,
  ])}
<p>Mình không nói giảm đi làm gì: bậc thềm đầu tiên vào nghề đã cao hơn. Nó không biến mất, và chuẩn bị được. Nhìn lại lý do ở dòng thứ ba: họ tìm người biết <em>điều phối và kiểm soát</em>. Đúng thứ bạn tập từ chương 2 tới giờ.</p>

<h3>Bước 3. Hộp hai: đang thấy, mà chưa rõ vì sao</h3>
<p>Đoán trước nhé. Năm 2025, một nhóm nghiên cứu bấm giờ những lập trình viên dày dạn, làm ngay trên dự án của họ. Có AI thì họ nhanh hơn hay chậm hơn?</p>
${bang(['Nghiên cứu', 'Kết quả', 'Điều phải biết kèm theo'], [
    [`${ngoai('https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/', 'METR, tháng 7/2025')}`, 'Có AI thì <strong>chậm hơn</strong> 19%. Còn chính họ tin là mình nhanh hơn 20%', 'Người rất giỏi, dự án họ thuộc lòng, công cụ của đầu năm 2025'],
    [`${ngoai('https://metr.org/blog/2026-02-24-uplift-update/', 'METR, tháng 2/2026')}`, 'Giờ có lẽ nhanh hơn, nhưng khoảng sai số vẫn chứa cả số không', 'Nhiều người không chịu làm khi thiếu AI nữa, nên chính thí nghiệm cũng kém tin cậy. Nhóm nghiên cứu tự nói vậy'],
    [`${ngoai('https://dora.dev/research/2025/dora-report/', 'DORA, 2025')}`, 'AI là cái loa khuếch đại: nhóm mạnh thì mạnh thêm, chỗ yếu thì lộ thêm', 'Đây là khảo sát, không phải thí nghiệm'],
    [`${ngoai('https://fortune.com/2026/12/08/young-workers-ai-entry-level-software-jobs-bar-going-up-burning-glass-girls-who-code/', 'Burning Glass, tháng 12/2026')}`, 'Tin tuyển người mới nhắc tới giải quyết vấn đề và giao tiếp nhiều hơn 18%, nhắc tên công cụ cụ thể ít đi 11%', 'Số của Mỹ. Tin tuyển dụng chưa phải là việc làm'],
  ])}
<p>Dòng đầu tiên có một điều đáng mang về: cảm thấy nhanh và nhanh thật là hai chuyện. Vì vậy bài 8.1 mới bắt đo, và bài 12.3 mới có đồng hồ bấm giờ.</p>

<h3>Bước 4. Hộp ba: đoán, kể cả đoán của mình</h3>
${ds([
    'Công cụ sẽ còn đổi tên. (Câu này thì mình dám cược.)',
    'Kiểm chứng, hỏi đúng câu, chịu trách nhiệm về kết quả sẽ có giá hơn. Gõ phím thì kém giá đi. Nhiều người nghĩ vậy, mấy con số trên cũng khớp. Nhưng không ai chứng minh được cho năm 2030.',
    '"X năm nữa không ai cần lập trình viên." Mình không tìm thấy nguồn nào đếm được gì cho câu này. Nó là một câu nói, không phải một kết quả.',
    '"Rồi chẳng có gì thay đổi đâu." Cũng y như vậy.',
  ])}

<h3>Bước 5. Bạn mang được gì ra khoe?</h3>
<p>Cũng trong khảo sát ở Việt Nam đó, doanh nghiệp IT thấy ứng viên hay thiếu: tư duy phản biện và giải quyết vấn đề thật (38,5%), diễn đạt ý tưởng kỹ thuật (35,3%), tư duy sản phẩm (31,7%). Còn "năng lực AI" như một dòng trong CV thì tính chung các ngành chỉ 10% doanh nghiệp để ý. Vậy đừng viết "giỏi AI". Cho họ xem. Nếu bạn có làm lab thì mấy thứ này đang nằm sẵn trong máy:</p>
${bang(['Thứ họ thấy thiếu', 'Thứ bạn đã có', 'Từ bài'], [
    ['Giải quyết vấn đề thật', '"Cả trang chết": từ lời báo lỗi tới một bài test đỏ trước rồi mới xanh', '10.13'],
    ['Tư duy phản biện', 'Một dòng ghi lại lần bạn từ chối đề nghị của agent, và vì sao', '2.1, 10.1'],
    ['Diễn đạt', 'Một pull request mà câu đầu người không biết lập trình cũng hiểu', '9.4, 11.7'],
    ['Tư duy sản phẩm', 'Một câu bạn hỏi người dùng trước khi viết mã', '9.1'],
    ['Kiểm được AI', 'Bộ năm việc mẫu của bạn, kèm nhật ký', '12.3, 12.5'],
  ])}
<p>Một repo mà bạn giải thích được từng dòng thì hơn mười repo không giải thích nổi. Vào phỏng vấn thế nào cũng có câu "Em có dùng AI không?". Câu trả lời hay có ba phần: bạn quyết cái gì, nó viết cái gì, và bạn bắt được nó sai chỗ nào.</p>

<h3>Bước 6. Ba tháng, không hoảng</h3>
${ds([
    '<strong>Mỗi ngày 30 phút không AI.</strong> Một vòng lặp, một câu truy vấn, một hàm viết ra giấy. Đây là cơ bắp bạn dùng để kiểm mọi thứ khác.',
    '<strong>Mỗi tuần một thứ nhỏ cho một người thật.</strong> Một người bạn, một câu lạc bộ, một quán quen. "Giờ Lan tự huỷ lịch được" có giá hơn một tờ chứng nhận.',
    '<strong>Mỗi tháng một trang giấy:</strong> lỗi gì, tìm ra bằng cách nào, làm lại thì làm khác chỗ nào. Ba tháng là có ba câu chuyện để kể khi phỏng vấn.',
    '<strong>Nộp đơn sớm hơn lúc thấy mình sẵn sàng.</strong> Cũng báo cáo đó nói có chương trình tài năng trẻ tìm sinh viên từ năm ba.',
  ])}
<p>Nếu bị từ chối thì nhớ: khảo sát nói về hàng nghìn người, không nói về riêng bạn. Kể với ai đó, một người bạn, thầy cô, hay một anh chị vừa đi qua năm ngoái. Chuyện này không ai phải ôm một mình.</p>

<h3>Bấm thử: bảng tin ồn ào</h3>
${labEmbed('dev-lab', 'decide', 'career', 'vi', 'một dòng tít, hai nghiên cứu, ba tháng, và một câu hỏi phỏng vấn')}

<h3>Agent làm sai, bạn xử lý sao?</h3>
<p>Bạn hỏi: "AI có thay thế mình không? Cho số liệu." Nó viết ba đoạn rất tự tin, đầy phần trăm, hai con số không có nguồn. Trả lời nó: "Chia ba hộp giúp mình: đã đếm, đang thấy, đoán. Số nào cũng kèm link và ngày, cái nào không có chỗ dựa thì bỏ." Bài sẽ ngắn lại và tốt hơn. Nếu vẫn còn một con số đáng sợ thì tự mở trang: họ hỏi ai, bao nhiêu người, ở nước nào?</p>

<h3>Bài tập</h3>
${so([
    'Lấy một dòng tít trên bảng tin của bạn. Ai đếm, bao giờ, ở đâu, bao nhiêu người? Nó ở hộp nào?',
    'Điền bảng ở bước 5 bằng link tới commit của chính bạn. Dòng nào trống thì không có gì phải ngại, đó là kế hoạch tháng Một của bạn.',
    'Nói to câu trả lời cho "Em có dùng AI không?" trong 45 giây. Ghi âm lại. Nghe một lần.',
  ])}

<h3>Tự kiểm</h3>
${hoi([
    ['"57,9% doanh nghiệp IT giảm tuyển người mới." Có phải là mất 57,9% số việc không?', 'Không. Nó đếm số doanh nghiệp có giảm, không nói giảm bao nhiêu.'],
    ['Từ khi có agent, tin tuyển dụng tăng. Vậy agent làm nó tăng?', 'Chưa ai biết. Chính người viết báo cáo cũng ghi: hai chuyện xảy ra cùng lúc thì chưa chứng minh được gì.'],
    ['Sao "mình thấy nhanh gấp đôi" không phải là phép đo?', 'Năm 2025, những người thấy mình nhanh hơn 20% thật ra chậm hơn 19%.'],
  ])}

<h3>Học tiếp</h3>
${cheo('ai-coding', 'ai-9-4-tong-ket', '🎤', 'Khoá này · 9.4: Kể lại dự án', 'Kể một dự án khi phỏng vấn: AI làm gì, bạn quyết gì')}

<h3>Tóm tắt</h3>
${ds(['Ba hộp: đã xảy ra, đang thấy, đoán.', 'Bậc thềm đầu cao hơn, và nó cần người biết kiểm.', 'Cảm thấy nhanh không thay được đồng hồ.', 'Đừng viết "giỏi AI". Cho họ xem.', 'Mỗi ngày một ít, và đừng đi một mình.'])}
</div>`,
    },
  ],
};
