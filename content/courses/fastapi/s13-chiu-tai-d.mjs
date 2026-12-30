/** Chương 13, Lab 13. Bộ chấm thử từ hai phía bằng _du-lieu/thu-lab.py 13: hai lời giải, và các bản sửa nửa vời. Đo trên một máy đang bận, 30/12/2026. */
import fs from 'node:fs';
import { bai, h, p, ul, ol, bang, bay, kexau, chay, o, ma, phaiRa } from './_chung.mjs';

const LG = fs.readFileSync(new URL('./_du-lieu/lab13/a/main.py', import.meta.url), 'utf8');
const SO_LOI = (fs.readFileSync(new URL('./_du-lieu/lab13/loi.py', import.meta.url), 'utf8').match(/^ {2}\("[ab]"/gm) ?? []).length;
const KHO = ['pg.py', 'serve.py', 'load.py', 'slow.py', 'partner.py', 'check_lab13.py'];
const XONG = chay({ id: '13-4-sau', o: '13-4-slow', motLan: true, co: KHO, tep: { 'main.py': LG }, lenh: 'uv run check_lab13.py' });

const B4 = bai({
  so: '13.4', slug: 'fa-13-4-lab', ten: ['Lab 13: before and after', 'Lab 13: trước và sau'],
  h2: ['One page that somebody believes', 'Một trang giấy khiến người ta tin'],
  moTa: 'Một API trả lời đúng mà chậm, với ba nút thắt khác loại. Đo, gọi tên, sửa từng cái, đo lại; bộ chấm so hai bản trên cùng máy theo tỉ lệ. Cuối cùng là báo cáo một trang: trước, sau, cái gì, vì sao.',
  lead: ['Monday, nine o’clock. “The page is slow, you know about such things, don’t you?” You get a file that somebody has written who no longer works here. Every answer in it is right. The tests are green. And at ten people it creeps. This is the most ordinary order in the profession, and the first one with which a beginner can really impress: not by a trick, but by a page of numbers.', 'Thứ Hai, chín giờ sáng. “Trang chậm quá, em rành mấy chuyện này phải không?” Bạn nhận một tệp do người đã nghỉ việc viết. Câu trả lời nào trong đó cũng đúng. Test xanh hết. Mà mới mười người dùng đã bò. Đây là việc bình thường nhất trong nghề, và là việc đầu tiên mà người mới có thể gây ấn tượng thật: không nhờ mẹo, mà nhờ một trang số liệu.'],
  khoi: [
    h('1. The first number', '1. Con số đầu tiên'),
    p('`uv run fresh.py 13-4-slow`. In it lie `slow.py` (150 lines, 5,000 parcels and 60,000 events in PostgreSQL) and `partner.py`, the price service of another company. **Do not read `slow.py` yet.** The marker puts load on it and on your version in turns, on the same computer, and counts only the ratio. At the beginning there is no version of yours, so `slow.py` runs against itself:', '`uv run fresh.py 13-4-slow`. Trong đó có `slow.py` (150 dòng, 5.000 đơn và 60.000 sự kiện trong PostgreSQL) và `partner.py`, dịch vụ tính giá của một công ty khác. **Khoan đọc `slow.py`.** Bộ chấm dồn tải lên nó và lên bản của bạn, lần lượt từng bên, trên cùng một máy, và chỉ tính tỉ lệ. Lúc đầu chưa có bản của bạn, nên `slow.py` đấu với chính nó:'),
    chay({ id: '13-4-truoc', o: '13-4-slow', motLan: true, co: KHO, lenh: 'uv run check_lab13.py slow' }),
    p('Now look for yourself, as in 13.1 and 13.2: `uv run fastapi run slow.py` in the first terminal, `load.py` in the second. To install the gauges, copy first: `cp slow.py main.py`, then `import gauges` and `gauges.install(app, engine)` in the copy. While you are at it, solve this riddle. The report, with two people and with three:', 'Giờ hãy tự nhìn, như ở 13.1 và 13.2: `uv run fastapi run slow.py` ở cửa sổ thứ nhất, `load.py` ở cửa sổ thứ hai. Muốn gắn đồng hồ thì chép ra trước: `cp slow.py main.py`, rồi thêm `import gauges` và `gauges.install(app, engine)` vào bản chép. Tiện thể, hãy giải câu đố này. Vẫn là báo cáo ấy, với hai người và với ba người:'),
    chay({ id: '13-4-do', o: '13-4-slow', motLan: true, co: KHO, tep: { 'riddle.py': `
import asyncio

from load import measure
from serve import serving

for people in (2, 3):
    with serving("slow:app", "--log-level", "critical") as house:
        url = house.url + "/v1/report"
        result = asyncio.run(measure(url, users=people, warm=0, patience=6))
        print(f"{people} people: {len(result.good)} good answers, {result.bad} bad")
` }, lenh: 'uv run riddle.py' }),
    p('With three it does not become slower. It **stops**, completely, `/health` included, for half a minute. Two hints: how many connections does the pool have, and who has to run so that one of them is handed back (Lessons 1.6 and 4.4)? Whoever can explain this in an interview has earned the job.', 'Có người thứ ba thì nó không chậm đi. Nó **đứng hẳn**, kể cả `/health`, suốt nửa phút. Hai gợi ý: pool có mấy đường dây, và ai phải được chạy thì một đường dây mới được trả lại (Bài 1.6 và 4.4)? Giải thích được chuyện này trong buổi phỏng vấn thì bạn xứng đáng được nhận.'),
    h('2. What has to stay, what has to change', '2. Cái gì phải giữ, cái gì phải đổi'),
    p('You repair `main.py`. The insides are yours: other queries, `async`, a different library, as you like. This is agreed:', 'Bạn sửa `main.py`. Bên trong là của bạn: câu SQL khác, `async`, thư viện khác, tuỳ ý. Còn đây là điều đã thống nhất:'),
    bang([['Agreed', 'Đã thống nhất'], ['Points', 'Điểm']],
      [['**The same answers** as `slow.py`, for lists, prices, the report, unknown codes and wrong weights.', '**Câu trả lời y như** `slow.py`: danh sách, giá, báo cáo, mã không có, cân nặng sai.'], '15'],
      [['`GET /v1/parcels` with 8 people: at least 5 times as many answers.', '`GET /v1/parcels` với 8 người: số câu trả lời ít nhất gấp 5.'], '10'],
      [['`GET …/price` with 20 people: at least 3 times as many.', '`GET …/price` với 20 người: ít nhất gấp 3.'], '10'],
      [['`GET /v1/report` with 2 people: at least 3 times as many.', '`GET /v1/report` với 2 người: ít nhất gấp 3.'], '5'],
      [['While they fetch the report, the p95 of `/health` falls to a quarter or less.', 'Trong lúc họ lấy báo cáo, p95 của `/health` giảm còn một phần tư hoặc ít hơn.'], '10'],
      [['**150 people want a price in the same moment.** Each gets 200 or a 503 with `Retry-After` (whole seconds), the last answer after 1.2 s at most, at least 20 get their price, and `/health` answers 200 throughout. The partner allows 10 calls at once; one more, and he hangs up (`partner.TooMany`).', '**150 người cùng hỏi giá trong một khoảnh khắc.** Ai cũng nhận 200 hoặc 503 kèm `Retry-After` (số giây nguyên), câu cuối cùng tới chậm nhất sau 1,2 s, ít nhất 20 người có giá, và `/health` vẫn trả 200. Đối tác cho gọi cùng lúc 10 cuộc; thêm một cuộc là họ cúp máy (`partner.TooMany`).'], '10'],
      [['PostgreSQL gives this service 5 connections and not one more.', 'PostgreSQL cho dịch vụ này 5 đường dây, không hơn một đường nào.'], '5'],
      [['After a `PATCH` list and price are right at once. The report may be old, by 5 seconds at most.', 'Sau `PATCH`, danh sách và giá phải đúng ngay. Báo cáo được phép cũ, nhiều nhất 5 giây.'], '5'],
      [['The report (one page, section 3), marked by a person.', 'Bản báo cáo (một trang, mục 3), do người chấm.'], '30']),
    p('`partner.py` stays as it is; his service is not yours. Your index is made by `main.py` itself when it starts, `CREATE INDEX IF NOT EXISTS …`, because the marker removes it each time before it measures `slow.py`. (In a real project it belongs in a migration, Lesson 4.4.) The marker calls `main:app` on port 8000.', '`partner.py` giữ nguyên; dịch vụ ấy đâu phải của bạn. Index thì `main.py` tự tạo lúc bật, `CREATE INDEX IF NOT EXISTS …`, vì bộ chấm gỡ nó đi mỗi lần trước khi đo `slow.py`. (Trong dự án thật nó nằm trong một migration, Bài 4.4.) Bộ chấm gọi `main:app` ở cổng 8000.'),
    ol(['Put load on one route. Read the gauges. Write down: “I believe it is …, because …”', 'Dồn tải lên một đường. Đọc đồng hồ. Ghi ra: “Tôi tin là do …, vì …”'],
      ['Only now read the code of this route. Were you right?', 'Giờ mới đọc mã của đường đó. Bạn đoán đúng không?'],
      ['Change **one** thing. Three times before, three times after, `verdict`.', 'Đổi **một** thứ. Đo ba lần trước, ba lần sau, rồi `verdict`.'],
      ['No difference? Then take it out again. A change without effect is only more code.', 'Không khác gì? Vậy gỡ nó ra. Thay đổi không có tác dụng chỉ là thêm mã.'],
      ['Next route.', 'Sang đường tiếp theo.']),
    phaiRa(XONG),
    p(`(The ratios on your computer will be different; the limits have been chosen with a wide margin.) The marker was tried out from two sides: two solutions, one with threads and one entirely \`async\`, reach 70, and ${SO_LOI} half repairs lose points, among them the larger pool without giving the connection back early, a door that lets too many through to the partner, and a report that is kept for ever. No stranger has tried it yet.`, `(Tỉ lệ trên máy bạn sẽ khác; các mức đã được chọn rất rộng tay.) Bộ chấm đã được thử từ hai phía: hai lời giải, một bản dùng luồng và một bản hoàn toàn \`async\`, đều đạt 70, còn ${SO_LOI} bản sửa nửa vời thì đều mất điểm, trong đó có pool to hơn mà không trả đường dây sớm, cánh cửa để quá nhiều người sang gọi đối tác, và bản báo cáo giữ mãi không làm mới. Chưa có người lạ nào thử nó.`),
    h('3. The report', '3. Bản báo cáo'),
    p('Your boss will not read your code. He reads one page, and he has two questions: is it better, and can I rely on it?', 'Sếp sẽ không đọc mã của bạn. Sếp đọc một trang giấy, với hai câu hỏi: có khá hơn không, và tin được không?'),
    ma('text', `
⟦The parcel service is fast again                       your name, date|||Dịch vụ gửi hàng đã nhanh trở lại                     tên bạn, ngày⟧

⟦RESULT    One sentence. The most important ratio, for a person and not for a machine.|||KẾT QUẢ   Một câu. Tỉ lệ quan trọng nhất, nói cho người nghe chứ không cho máy.⟧
⟦MEASURED  Computer, versions, data, kind of load, how often. What else was running.|||ĐO THẾ NÀO  Máy, phiên bản, dữ liệu, kiểu tải, mấy lần. Lúc đó còn gì đang chạy.⟧

⟦Route       before (3 runs)    after (3 runs)    ratio    bottleneck and proof|||Đường      trước (3 lần)      sau (3 lần)       tỉ lệ    nút thắt và bằng chứng⟧
/v1/parcels
…/price
/v1/report

⟦FULL HOUSE  What happens when too many come: before, after.|||LÚC QUÁ ĐÔNG  Chuyện gì xảy ra khi quá nhiều người tới: trước, sau.⟧
⟦TRIED, NO USE  At least one change that you took out again, with its number.|||ĐÃ THỬ, VÔ ÍCH  Ít nhất một thay đổi bạn đã gỡ ra, kèm con số của nó.⟧
⟦PRICE  What became more complicated. What may now be old, and by how much.|||CÁI GIÁ  Cái gì phức tạp hơn. Cái gì giờ có thể cũ, và cũ bao lâu.⟧
⟦OPEN  What this measurement does not show. The next bottleneck.|||CÒN NGỎ  Phép đo này không cho thấy điều gì. Nút thắt kế tiếp là gì.⟧
`, 'report.md'),
    bang([['Thirty points from a person', 'Ba mươi điểm do người chấm'], ['Points', 'Điểm']],
      [['Three bottlenecks named correctly, each with the reading that proves it', 'Gọi đúng tên ba nút thắt, mỗi cái kèm số đọc trên đồng hồ làm bằng chứng'], '12'],
      [['Before and after with all runs, not only the best one; how it was measured', 'Trước và sau kèm mọi lần đo, không chỉ lần đẹp nhất; đo thế nào'], '6'],
      [['A change that had no effect is in it, and something that is still open', 'Có kể một thay đổi không tác dụng, và một điều còn bỏ ngỏ'], '6'],
      [['The riddle of the three people is explained', 'Giải thích được câu đố ba người'], '6']),
    p('The part “tried, no use” looks like weakness. It is the part that makes a professional believe the rest.', 'Phần “đã thử, vô ích” trông như điểm yếu. Chính phần đó khiến người trong nghề tin những phần còn lại.'),
    bay(['three repairs in one commit', 'ba chỗ sửa trong một commit'], 'It is 12 times faster, everybody is happy, and nobody knows because of what. Two weeks later one of the three causes an error and all three are taken out. One bottleneck, one commit, one number in the message.', 'Nhanh gấp 12, ai cũng vui, và chẳng ai biết nhờ cái nào. Hai tuần sau một trong ba gây lỗi, thế là gỡ cả ba. Một nút thắt, một commit, một con số trong lời nhắn.'),
    kexau('Speed has a favourite friend, the cache, and the cache has a favourite mistake: it answers the second person with the answer of the first. The report here is the same for everybody. As soon as somebody copies this pattern to `/v1/my-parcels`, customer An sees the addresses of Binh, and only when many come at once.\nDefence: whatever depends on the person has the person in its key (Lesson 8.6), or is not kept. After each work on speed run the tests of Chapter 5 with two people once more; a faster hole is still a hole.', 'Tốc độ có một người bạn thân là cache, và cache có một lỗi ruột: nó đem câu trả lời của người thứ nhất đưa cho người thứ hai. Báo cáo ở đây thì ai xem cũng như nhau. Nhưng chỉ cần có người chép khuôn này sang `/v1/my-parcels` là khách An thấy địa chỉ của Bình, mà chỉ xảy ra khi đông người.\nCách phòng: cái gì tuỳ theo người thì phải có người đó trong khoá (Bài 8.6), không thì đừng giữ lại. Sau mỗi lần làm cho nhanh, chạy lại các bài test hai người của Chương 5; lỗ hổng chạy nhanh hơn thì vẫn là lỗ hổng.'),
  ],
  lab: { phut: 240, viec: [
    ['The first number, the riddle, and three guesses in your notebook, before you read the code.', 'Con số đầu tiên, câu đố, và ba lời đoán ghi vào sổ, trước khi đọc mã.'],
    ['Repair one bottleneck after the other until `uv run check_lab13.py` says 70. Close other programs while it runs. If a ratio is just below the limit, run it again before you change anything.', 'Sửa từng nút thắt một tới khi `uv run check_lab13.py` ghi 70. Trong lúc nó chạy hãy đóng bớt chương trình khác. Tỉ lệ nào chỉ thiếu chút xíu thì chạy lại lần nữa rồi hãy sửa.'],
    ['The report, one page. Give it to somebody who does not program, and ask what he has understood.', 'Bản báo cáo, một trang. Đưa cho một người không biết lập trình, rồi hỏi họ hiểu được gì.'],
    ['The same for the slowest route of your project from Chapter 11. This number goes into your interview (Lesson 14.1).', 'Làm y như thế với đường chậm nhất trong dự án Chương 11 của bạn. Con số này sẽ theo bạn vào buổi phỏng vấn (Bài 14.1).'],
  ], dat: ['70 of 70 from the machine, and a page that you would dare to hand in at work.', 'máy chấm 70 trên 70, và một trang giấy bạn dám nộp ở chỗ làm.'] },
  tu: [['baseline', 'The number before anything was changed.', 'Con số trước khi đổi bất cứ thứ gì.', 'mốc ban đầu'], ['deadlock', 'Two wait for each other, and none can go on.', 'Hai bên chờ nhau, không bên nào đi tiếp được.', 'khoá chết'], ['stale', 'Correct once, but no longer.', 'Từng đúng, giờ thì không còn.', 'cũ, hết hạn']],
  chot: [['First the number, then the guess, then the code.', 'Con số trước, lời đoán sau, rồi mới tới mã.'], ['One bottleneck, one commit, one ratio.', 'Một nút thắt, một commit, một tỉ lệ.'], ['Tell what did not help, too.', 'Kể cả điều không giúp được gì.']],
  nguon: [['PostgreSQL: Using EXPLAIN', ['Where the database spends its time.', 'Cơ sở dữ liệu tốn thời gian ở đâu.'], 'https://www.postgresql.org/docs/18/using-explain.html']],
  lien: [[['Performance 14.4', 'Performance 14.4'], ['A larger report, and a gate in CI.', 'Một báo cáo lớn hơn, và chốt chặn trong CI.'], '/courses/performance-load-testing/learn?lessonSlug=perf-14-4-bao-cao'], [['Performance 13.1', 'Performance 13.1'], ['What is asked about this in interviews.', 'Phỏng vấn hay hỏi gì về chuyện này.'], '/courses/performance-load-testing/learn?lessonSlug=perf-13-1-phong-van']],
});

export default [B4];
