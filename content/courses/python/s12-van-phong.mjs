/** Chương 12 (phần 1): từ việc làm tay tới tệp Excel. Mã của dự án codcheck ở _cod.mjs. */
import { bai, h, p, ul, ol, bang, js, bay, kexau, o, dong, tang, hinh, ma, chay, repl, vet, giai, phaiRa } from './_chung.mjs';
import * as C from './_cod.mjs';

export const NEN = { 'pyproject.toml': C.TOML, 'README.md': '# codcheck', 'src/codcheck/__init__.py': C.INIT };
const NEN_AN = Object.keys(NEN);

const B1 = bai({
  so: '12.1', slug: 'py-12-1-nhan-viec', ten: ['Turn a manual job into steps and tests', 'Biến một việc làm tay thành các bước và ca test'],
  h2: ['Forty minutes every morning, written down before anybody programs', 'Bốn mươi phút mỗi sáng, viết ra giấy trước khi ai đó lập trình'],
  moTa: 'Việc thật của Chương 12: đối chiếu tiền thu hộ mỗi sáng. Ghi thành bước có đầu vào, đầu ra, ngoại lệ; mỗi ngoại lệ thành một ca test viết trước mã; tiêu chí nghiệm thu bằng con số; chia rìa, lõi, cấu hình; viết lõi cho tới khi mọi ca xanh.',
  lead: ['Hoa works in the accounts office of Sao Mai Express. The drivers collect cash at the door (cash on delivery, COD) and pay it in at the bank in the evening. Every morning she checks for 40 minutes whether everything has arrived. In this chapter you take this job over, from her list of steps to a program that runs at half past six, and that somebody else can look after when you are on holiday.', 'Chị Hoa làm ở phòng kế toán của Sao Mai Express. Tài xế thu tiền mặt tại cửa (thu hộ, COD) rồi chiều nộp vào ngân hàng. Sáng nào chị cũng mất 40 phút kiểm xem tiền đã về đủ chưa. Trong chương này bạn nhận việc đó, từ danh sách các bước của chị tới một chương trình chạy lúc sáu rưỡi, mà khi bạn nghỉ phép thì người khác vẫn trông được.'],
  khoi: [
    h('1. The job as steps', '1. Công việc thành các bước'),
    p('How to interview people and to sit beside them belongs to the course for Forward Deployed Engineers. For the program you need the result of it, in this form: each step with what goes in, what comes out, and **what she does when it is different**.', 'Phỏng vấn thế nào, ngồi cạnh người ta quan sát ra sao là việc của khoá Forward Deployed Engineer. Để viết chương trình thì bạn cần kết quả của việc đó, theo dạng này: mỗi bước có đầu vào, đầu ra, và **chị làm gì khi có chuyện khác thường**.'),
    bang([['Step', 'Bước'], ['In → out', 'Vào → ra'], ['When it is different', 'Khi khác thường']],
      [['1. collect', '1. gom'], ['a CSV of each branch, by mail or in a shared folder → one list of orders', 'mỗi chi nhánh một CSV, qua thư hoặc thư mục chung → một danh sách đơn'], ['a branch sends a corrected file: take the newer one; no file: call the branch', 'chi nhánh gửi tệp sửa: lấy tệp mới; không có tệp: gọi cho chi nhánh']],
      [['2. bank', '2. ngân hàng'], ['deposits of the day → amount per driver', 'tiền nộp trong ngày → số tiền từng tài xế'], ['some pay in two parts: add them', 'có người nộp hai lần: cộng lại']],
      [['3. compare', '3. so'], ['both lists → difference per driver', 'hai danh sách → chênh lệch từng tài xế'], ['returned orders bring no money; money without orders: ask', 'đơn trả lại thì không có tiền; có tiền mà không có đơn: hỏi lại']],
      [['4. Excel', '4. Excel'], ['numbers → her form with the red header', 'con số → mẫu của chị, đầu bảng màu đỏ'], ['the same order twice with different amounts: write it on the second sheet', 'một đơn hai lần mà khác tiền: ghi sang trang hai']],
      [['5. mail', '5. gửi thư'], ['the file → her boss, before nine', 'tệp → sếp của chị, trước chín giờ'], ['a late file changes the numbers: send it again', 'tệp tới muộn làm đổi số: gửi lại']]),
    p('The right column is the most valuable part of the table, and it is what people forget to tell you, because for them it is not an exception, it is Tuesday. A good question is: “When did it last go differently?”', 'Cột bên phải là phần quý nhất của bảng, và là phần người ta quên kể, vì với họ đó đâu phải ngoại lệ, chỉ là chuyện thứ Ba. Một câu hỏi hay là: “Lần gần nhất nó khác đi là khi nào?”'),
    h('2. What does “it works” mean?', '2. Thế nào là “chạy được”?'),
    p('“It saves time” cannot be checked. These five sentences can, and Hoa has agreed to each of them:', '“Đỡ mất thời gian” thì không kiểm được. Năm câu sau thì kiểm được, và chị Hoa đã đồng ý từng câu:'),
    ol(['For ten past days the program gives the same differences per driver as her own files. Each deviation is explained in writing (it may be **her** mistake).', 'Với mười ngày đã qua, chương trình ra cùng chênh lệch từng tài xế như tệp của chị. Lệch chỗ nào cũng có giải thích bằng chữ (có khi là chị nhầm).'], ['Every row of every file is either counted or named. None disappears.', 'Mỗi dòng của mỗi tệp hoặc được tính, hoặc được nêu tên. Không dòng nào biến mất.'], ['A second run changes nothing and sends nothing.', 'Chạy lần hai thì không đổi gì và không gửi gì.'], ['If something is missing, the report says so on the same morning.', 'Thiếu thứ gì thì báo cáo nói ngay trong buổi sáng đó.'], ['Her part takes five minutes instead of forty.', 'Phần của chị còn năm phút thay vì bốn mươi.']),
    h('3. Edge, core, configuration', '3. Rìa, lõi, cấu hình'),
    hinh(`
 edge                          core                       edge
 inbox.py   files, mails  ->                          ->  report.py  Excel
 bank.py    deposits      ->   check.py  reconcile()  ->  mail.py    mails
 state.py   what I know   <-------------------------->    cli.py     exit code

 configuration (codcheck.toml): branches, addresses, folders
 secrets (environment):         key of the bank, password of the mail account
`, `
 rìa                           lõi                        rìa
 inbox.py   tệp, thư      ->                          ->  report.py  Excel
 bank.py    tiền nộp      ->   check.py  reconcile()  ->  mail.py    thư
 state.py   đã biết gì    <-------------------------->    cli.py     mã thoát

 cấu hình (codcheck.toml): chi nhánh, địa chỉ, thư mục
 bí mật (biến môi trường):  khoá ngân hàng, mật khẩu hộp thư
`),
    p('The name of a new branch must be a change in a text file, not in the program. The rule that a returned order brings no money may stand in the program: when it changes, you want a test for it anyway.', 'Thêm tên một chi nhánh phải là sửa một tệp chữ, không phải sửa chương trình. Còn luật đơn trả lại không có tiền thì nằm trong chương trình được: khi luật đổi thì đằng nào bạn cũng cần một test cho nó.'),
    h('4. Each exception a test, before the code', '4. Mỗi ngoại lệ một test, trước khi có mã'),
    ma('toml', C.TOML, 'pyproject.toml'),
    ma('python', C.TEST_CHECK, 'tests/test_check.py'),
    p('The dictionary `CASES` is the right column of the table, in a form that Hoa can still read. Read it to her: “returned brings no money, right?” Now start with an empty core, so that you see the tests fail for the right reason:', 'Dict `CASES` chính là cột phải của bảng, viết theo cách chị Hoa vẫn đọc được. Hãy đọc cho chị nghe: “đơn trả lại thì không có tiền, đúng không chị?” Giờ bắt đầu bằng một phần lõi rỗng, để thấy test đỏ vì đúng lý do:'),
    chay({ id: '12-1-do', tep: { ...NEN, 'src/codcheck/check.py': C.CHECK.slice(0, C.CHECK.indexOf('    once: dict[str, Order]')) + '    return [], []\n', 'tests/test_check.py': C.TEST_CHECK }, an: [...NEN_AN, 'src/codcheck/check.py', 'tests/test_check.py'], lenh: ['uv sync -q', 'uv run pytest -q ⟨6⟩'] }),
    p('(`src/codcheck/check.py` has the three dataclasses you see below, and `reconcile` returns two empty lists. `README.md` and `src/codcheck/__init__.py` have one line each.) Eleven red tests are a to-do list. Now the core:', '(`src/codcheck/check.py` có ba dataclass như bên dưới, còn `reconcile` trả về hai danh sách rỗng. `README.md` và `src/codcheck/__init__.py` mỗi tệp một dòng.) Mười một test đỏ là một danh sách việc cần làm. Giờ tới phần lõi:'),
    chay({ id: '12-1-xanh', tep: { ...NEN, 'src/codcheck/check.py': C.CHECK, 'tests/test_check.py': C.TEST_CHECK }, an: [...NEN_AN, 'tests/test_check.py'], lenh: ['uv sync -q', 'uv run pytest -q'] }),
    js([['spec in Jest: `test.each`', 'đặc tả bằng Jest: `test.each`'], '`parametrize` + `dict`', ['Names that the office understands.', 'Đặt tên sao cho văn phòng hiểu.']], [['money as `number`', 'tiền là `number`'], ['money as `int`', 'tiền là `int`'], ['Dong have no cents, so no `Decimal` is needed.', 'Tiền đồng không có phần lẻ, nên không cần `Decimal`.']]),
    bay(['automate exactly what is there', 'tự động hoá nguyên xi việc đang có'], 'Hoa copies the total into a second file “because it was always like this”. Nobody has opened that file since 2023. Before you program a step, ask who would notice if it were missing for a week. The cheapest step is the one that disappears.', 'Chị Hoa chép tổng sang tệp thứ hai “vì xưa giờ vẫn vậy”. Từ 2023 chẳng ai mở tệp đó. Trước khi lập trình một bước, hãy hỏi: thiếu nó một tuần thì ai nhận ra? Bước rẻ nhất là bước bỏ được.'),
    kexau('A program that checks cash is interesting for the one who takes some. If differences up to 10,000 dong are “ignored to save time”, this number is known in the garage within a week, and every evening 9,000 are missing.\nDefence: do not hide small differences, show them and let a person decide; add them up per driver over the month; and never let the person who is checked change the rules or the files.', 'Chương trình kiểm tiền thì người muốn bớt tiền rất quan tâm. Nếu chênh dưới 10.000 đồng được “bỏ qua cho đỡ mất công”, một tuần sau cả bãi xe đều biết con số này, và tối nào cũng thiếu 9.000.\nCách phòng: đừng giấu chênh lệch nhỏ, hãy hiện ra để người quyết; cộng dồn theo từng tài xế qua cả tháng; và đừng bao giờ để người bị kiểm sửa được luật hay sửa được tệp.'),
  ],
  lab: { phut: 60, viec: [
    ['Create the project and bring the eleven tests to green yourself, before you read the solution above again.', 'Tạo dự án và tự đưa mười một test về xanh, trước khi xem lại lời giải ở trên.'],
    ['Hoa says: “Coins are not paid in. Up to 1,000 dong too little is fine, but I want to see it.” Write `verdict(orders, expected, paid)` with the new answer `ok (coins)`. In this order: exactly right `ok`; no orders `no orders`; paid 0 `nothing paid`; 1 to 1,000 too little `ok (coins)`; otherwise `short` or `too much`.', 'Chị Hoa nói: “Tiền xu không nộp được. Thiếu tới 1.000 đồng thì được, nhưng chị muốn nhìn thấy.” Viết `verdict(orders, expected, paid)` có thêm câu trả lời `ok (coins)`. Theo thứ tự: khớp hẳn `ok`; không có đơn `no orders`; nộp 0 `nothing paid`; thiếu từ 1 tới 1.000 `ok (coins)`; còn lại `short` hoặc `too much`.'],
    ['Take one job that you or somebody in your family does by hand every week, and fill in the table with the three columns.', 'Chọn một việc mà bạn hoặc người nhà làm tay mỗi tuần, rồi điền bảng ba cột.'],
  ], dat: ['`verdict` gives the output below, and your own table has at least three entries in the right column.', '`verdict` ra đúng kết quả bên dưới, và bảng của bạn có ít nhất ba mục ở cột phải.'],
  giai: [chay({ id: '12-1-lab', tep: { 'verdict.py': `
def verdict(orders: int, expected: int, paid: int) -> str:
    missing = expected - paid
    if missing == 0:
        return "ok"
    if orders == 0:
        return "no orders"
    if paid == 0:
        return "nothing paid"
    if 0 < missing <= 1_000:
        return "ok (coins)"
    return "short" if missing > 0 else "too much"


#---
for case in ((2, 5_000, 5_000), (0, 0, 700), (1, 700, 0), (2, 5_000, 4_000),
             (2, 5_000, 3_999), (2, 5_000, 5_001), (1, 0, 0)):
    print(case, verdict(*case))
` }, lenh: 'python3 verdict.py' }), p('`(1, 700, 0)` decides the order of the rules: 700 dong are “coins”, but somebody who paid nothing at all has perhaps forgotten to go to the bank. Ask Hoa; do not decide such a thing alone.', '`(1, 700, 0)` là ca quyết định thứ tự các luật: 700 đồng là “tiền xu”, nhưng người không nộp gì cả có khi quên ra ngân hàng. Hãy hỏi chị Hoa; đừng tự quyết chuyện như vậy.')] },
  tu: [['cash on delivery', 'The customer pays the driver at the door.', 'Khách trả tiền cho tài xế tại cửa.', 'thu hộ'], ['reconcile', 'Compare two lists until every difference is explained.', 'So hai danh sách tới khi mọi chênh lệch đều có giải thích.', 'đối chiếu'], ['acceptance criterion', 'A sentence that can be checked, agreed beforehand.', 'Câu kiểm được, thống nhất từ trước.', 'tiêu chí nghiệm thu']],
  chot: [['Ask for the last time it went differently.', 'Hỏi lần gần nhất nó khác thường là khi nào.'], ['Exceptions become tests before the code exists.', 'Ngoại lệ thành test trước khi có mã.'], ['“Done” is a list of sentences with numbers.', '“Xong” là một danh sách câu có con số.'], ['What changes often belongs into the configuration.', 'Thứ hay đổi thì để trong cấu hình.']],
  nguon: [['pytest: parametrize', ['Ids and tables.', 'Đặt tên ca và bảng ca.'], 'https://docs.pytest.org/en/stable/how-to/parametrize.html']],
});

const GOM = { ...NEN, 'src/codcheck/check.py': C.CHECK, 'src/codcheck/state.py': C.STATE, 'src/codcheck/inbox.py': C.INBOX };
const B2 = bai({
  so: '12.2', slug: 'py-12-2-doc-gom', ten: ['Collect: files, mail exports and an API into one place', 'Thu gom: tệp, thư xuất ra và API về một chỗ'],
  h2: ['An inbox that never takes a file twice and never loses one', 'Hộp thư đến không nhận tệp hai lần và không làm mất tệp nào'],
  moTa: 'Ba thư mục in, done, failed; bộ nhớ SQLite; tệp tới sau cùng luôn được tính, nhận lại cùng một tệp thì không đổi gì; thứ tự commit rồi mới dời tệp; đọc tệp đính kèm trong .eml bằng module email; từng dòng qua Pydantic, hỏng một dòng thì từ chối cả tệp; tiền nộp từ API ngân hàng, thử lại bốn lần.',
  lead: ['People put files into a folder: some twice, some half copied, some in a mail, some with a price list by mistake. The program starts every morning, and one day it will be switched off in the middle. After that everything must still be right. The secret is less the reading than the order of the steps.', 'Người ta bỏ tệp vào một thư mục: có tệp bỏ hai lần, có tệp chép dở, có tệp nằm trong thư, có khi bỏ nhầm bảng giá. Chương trình chạy mỗi sáng, và sẽ có ngày bị tắt giữa chừng. Sau đó mọi thứ vẫn phải đúng. Bí quyết không nằm ở chuyện đọc, mà ở thứ tự các bước.'],
  khoi: [
    h('1. Three folders and a memory', '1. Ba thư mục và một trí nhớ'),
    hinh(`
 in/      what people drop here
   |  young or hidden?  ------------------>  leave it, next run
   |  a row is unreadable?  -------------->  failed/  + a .txt with the reason
   v
 state.db   1. rows into the database, one transaction
   v
 done/      2. only then move the file

 switched off between 1 and 2:  the file is still in in/, its rows are saved
                                -> next run: taken again, nothing changes, it moves
`, `
 in/      nơi mọi người bỏ tệp vào
   |  còn mới hoặc tệp ẩn?  -------------->  để nguyên, lượt sau
   |  có dòng không đọc được?  ----------->  failed/  + tệp .txt ghi lý do
   v
 state.db   1. ghi các dòng vào cơ sở dữ liệu, một giao dịch
   v
 done/      2. sau đó mới dời tệp

 bị tắt giữa 1 và 2:  tệp vẫn ở in/, các dòng thì đã lưu
                      -> lượt sau: nhận lại, không đổi gì, tệp được dời đi
`),
    p('The other way round, first move and then save, a crash in between loses a file, and nobody notices. The rule for all such programs: **do the thing that may be repeated last**.', 'Làm ngược lại, dời trước rồi mới lưu, thì chết giữa chừng là mất một tệp, và không ai nhận ra. Luật chung cho mọi chương trình kiểu này: **việc nào lặp lại được thì làm sau cùng**.'),
    ma('python', C.STATE, 'src/codcheck/state.py'),
    p('This is the class `Seen` from Lesson 10.5, grown up. `take` is one transaction: a mail with three tables arrives completely or not at all. A new table for the same branch and day **replaces** the old rows, because that is what Hoa does with a corrected file.', 'Đây là class `Seen` của Bài 10.5 đã lớn lên. `take` là một giao dịch: một lá thư có ba bảng thì vào cả ba hoặc không bảng nào. Bảng mới của cùng chi nhánh, cùng ngày thì **thay** các dòng cũ, vì chị Hoa cũng làm như vậy với tệp sửa.'),
    p('Notice what is **not** there: no list “these files I have already seen”. It is tempting, and the first version of this program had one. Then a branch sent 100, corrected it by mistake to 70, and sent the old file with 100 again: “already seen”, away with it, and the accounts kept the 70. The rule is simple: **the newest arrival counts**. Taking the same file twice must do no harm, and here it does none, because the same rows replace the same rows. If an old version comes back after a correction, it is again the newest arrival: it counts, and a new report goes out so that everybody sees it.', 'Hãy để ý thứ **không** có ở đây: danh sách “các tệp này mình thấy rồi”. Nó rất hấp dẫn, và bản đầu của chương trình này từng có. Rồi một chi nhánh gửi 100, sửa nhầm thành 70, rồi gửi lại tệp cũ ghi 100: “thấy rồi”, dẹp đi, và sổ sách giữ con số 70. Luật thì đơn giản: **tệp tới sau cùng được tính**. Nhận cùng một tệp hai lần phải vô hại, và ở đây đúng là vô hại, vì các dòng y hệt thay các dòng y hệt. Bản cũ quay lại sau khi đã có bản sửa thì cũng là tệp tới sau cùng, nên nó được tính, và báo cáo mới được gửi để mọi người thấy.'),
    p('Two small tables help the report: `files` counts how often a branch has changed its file (“HUE changed its file, version 2”), and `open_days` remembers the days for which something new has arrived. A correction for a day two weeks ago is not among “the last three days”; without `open_days` it would lie in `done/`, and nobody would ever hear of it. Both are written in the same transaction as the rows.', 'Hai bảng nhỏ phục vụ báo cáo: `files` đếm số lần chi nhánh đổi tệp (“HUE changed its file, version 2”), còn `open_days` nhớ những ngày vừa có gì mới tới. Tệp sửa cho một ngày cách đây hai tuần không nằm trong “ba ngày gần nhất”; thiếu `open_days` thì nó nằm trong `done/` và chẳng ai hay biết. Cả hai được ghi trong cùng giao dịch với các dòng.'),
    h('2. Files and mails', '2. Tệp và thư'),
    ma('python', C.INBOX, 'src/codcheck/inbox.py'),
    ul(['**`.eml`** is a saved mail; Outlook, Thunderbird and Gmail (“Download message”) can all write it. `email.message_from_bytes(…, policy=policy.default)` reads it; `iter_attachments()` gives the attached files, `get_payload(decode=True)` their bytes. Without `policy.default` you get an old class that has no `iter_attachments`.', '**`.eml`** là một lá thư đã lưu; Outlook, Thunderbird và Gmail (“Tải thư xuống”) đều ghi được. `email.message_from_bytes(…, policy=policy.default)` đọc nó; `iter_attachments()` cho các tệp đính kèm, `get_payload(decode=True)` cho các byte. Thiếu `policy.default` thì bạn nhận class đời cũ, không có `iter_attachments`.'],
      ['**One bad row refuses the whole file.** With money, half a file is worse than none: the difference would look like a thief. The branch gets a sentence with file, line and column.', '**Một dòng hỏng thì từ chối cả tệp.** Với tiền, nửa tệp còn tệ hơn không có: chênh lệch sẽ trông như có người lấy cắp. Chi nhánh nhận được một câu nêu tệp, dòng và cột.'],
      ['**Sorted by time, not by name.** `HN… (1).csv`, the newer one, comes before `HN….csv` in the alphabet, and the old numbers would win.', '**Sắp theo giờ, không theo tên.** `HN… (1).csv` là bản mới hơn nhưng đứng trước `HN….csv` theo bảng chữ cái, và số cũ sẽ thắng.'],
      ['**One strange file must not stop three branches.** Everything that can be wrong with a file, from the coding to an open quotation mark (`csv.Error`), ends as `Refused`. An error that slips through here would stop the program, the file would stay in `in/`, and tomorrow it would stop again.', '**Một tệp lạ không được chặn cả ba chi nhánh.** Mọi thứ có thể sai ở một tệp, từ bảng mã tới dấu nháy kép bị hở (`csv.Error`), đều kết thúc bằng `Refused`. Lỗi nào lọt qua đây sẽ làm chương trình dừng, tệp vẫn ở `in/`, và mai lại dừng tiếp.'],
      ['**A day in the future is refused.** `HN_2027-12-22.csv` is a typing mistake, but for a program that looks at “the last three days” it would be the last day for a whole year.', '**Ngày trong tương lai thì từ chối.** `HN_2027-12-22.csv` là gõ nhầm, nhưng với chương trình nhìn “ba ngày gần nhất” thì nó sẽ là ngày gần nhất suốt cả năm.'],
      ['**`whole_dong` lets no doubt pass.** Pydantic on its own reads `120.00` as 120 and `1_000` as 1000. Somebody meant something with this point, and we do not know what.', '**`whole_dong` không cho điều mập mờ lọt qua.** Pydantic tự nó đọc `120.00` thành 120 và `1_000` thành 1000. Người gõ có ý gì đó với dấu chấm này, và ta không biết là ý gì.'],
      ['**Files younger than a minute stay.** Somebody may still be copying. `~$…` are lock files of Excel, `.` hidden files of the system.', '**Tệp chưa đầy một phút thì để yên.** Có thể ai đó còn đang chép. `~$…` là tệp khoá của Excel, `.` là tệp ẩn của hệ thống.'],
      ['**`move` never overwrites**, and `shutil.move` also works from one disk to another, which `Path.rename` does not.', '**`move` không bao giờ ghi đè**, và `shutil.move` dời được cả từ đĩa này sang đĩa khác, điều mà `Path.rename` không làm được.']),
    ma('python', C.DAY, 'make_day.py'),
    chay({ id: '12-2-gom', tep: { ...GOM, 'make_day.py': C.DAY, 'try_inbox.py': `
from datetime import date
from pathlib import Path

from codcheck.inbox import collect
from codcheck.state import State

home = Path("data")
for run in (1, 2):
    with State(home / "state.db") as state:
        refused = collect(home / "in", home, state, {"HN", "DN", "HUE"},
                          latest=date(2026, 12, 22))
        versions = state.versions(date(2026, 12, 22))
        orders = state.orders(date(2026, 12, 22))
    print("run", run, versions, len(orders), "orders, refused:", refused)
for folder in ("in", "done", "failed"):
    print(f"{folder}/", sorted(p.name for p in (home / folder).iterdir()))
` }, an: [...NEN_AN, 'src/codcheck/check.py', 'src/codcheck/state.py', 'src/codcheck/inbox.py', 'make_day.py'], lenh: ['uv sync -q', 'python3 make_day.py', 'uv run python try_inbox.py'], win: ['uv sync -q', 'python make_day.py', 'uv run python try_inbox.py'] }),
    p('(In the project of 12.1, with `pyproject.toml`, `README.md`, `src/codcheck/__init__.py`, `src/codcheck/check.py`, `src/codcheck/state.py`, `src/codcheck/inbox.py`.)', '(Trong dự án của 12.1, có `pyproject.toml`, `README.md`, `src/codcheck/__init__.py`, `src/codcheck/check.py`, `src/codcheck/state.py`, `src/codcheck/inbox.py`.)'),
    h('3. The bank', '3. Ngân hàng'),
    ma('python', C.BANK, 'src/codcheck/bank.py'),
    p('You know every part of it from Chapter 8. What is new is the decision: `rainlate` had no retry, because a person sat in front of it. At half past six nobody does, so this program waits 1, 5 and 25 seconds. And it prefers **no** list of deposits to an incomplete one.', 'Phần nào trong này bạn cũng đã biết từ Chương 8. Cái mới là quyết định: `rainlate` không thử lại, vì có người ngồi trước máy. Sáu rưỡi sáng thì không có ai, nên chương trình này chờ 1, 5 rồi 25 giây. Và nó thà **không có** danh sách tiền nộp còn hơn có danh sách thiếu.'),
    p('The tests are in the appendix of Lesson 12.5 together with those of the other modules; write your own first.', 'Test của phần này nằm ở phụ lục Bài 12.5 cùng với test của các module khác; hãy tự viết trước đã.'),
    js(['`mailparser`', '`email`', ['Part of Python.', 'Có sẵn trong Python.']], ['`chokidar`', '`iterdir()`', ['Looking once in a while is simpler and survives a restart.', 'Thỉnh thoảng ngó một lần thì đơn giản hơn, và khởi động lại vẫn đúng.']]),
    bay(['delete instead of move', 'xoá thay vì dời'], '`path.unlink()` after reading keeps the folder tidy, until in March somebody asks: “Which file did you actually get on 22 December?” `done/` is your proof. Delete there after a period that has been agreed, for example 90 days.', '`path.unlink()` sau khi đọc thì thư mục gọn, cho tới khi tháng Ba có người hỏi: “Rốt cuộc ngày 22/12 bạn nhận được tệp nào?” `done/` là bằng chứng của bạn. Chỉ xoá ở đó sau một thời hạn đã thống nhất, ví dụ 90 ngày.'),
    kexau('Whoever may write into the folder writes into your accounts. And the sender of a mail is only a line of text: “From: hue@saomai.example” can be typed by anybody. A forged correction for Hue replaces the real one, and 5 million less are expected.\nDefence: give each branch its own folder with its own rights instead of trusting the name of the sender; show corrections in the report (ours says “HUE changed its file, version 2”); names from a mail are never used as a path (`../../state.db`), in our program only the name of the saved mail itself becomes a file name.', 'Ai ghi được vào thư mục thì ghi được vào sổ sách của bạn. Còn người gửi thư chỉ là một dòng chữ: “From: hue@saomai.example” thì ai gõ cũng được. Một tệp sửa giả mạo của Huế thay tệp thật, thế là số phải thu bớt đi 5 triệu.\nCách phòng: cho mỗi chi nhánh một thư mục với quyền riêng, đừng tin tên người gửi; hiện việc sửa trong báo cáo (báo cáo của ta ghi “HUE changed its file, version 2”); tên tệp lấy từ trong thư không bao giờ được dùng làm đường dẫn (`../../state.db`), trong chương trình này chỉ tên của chính lá thư đã lưu mới thành tên tệp.'),
  ],
  lab: { phut: 75, viec: [
    ['Add `state.py`, `inbox.py` and `bank.py` to your project. Then play the crash: put `raise SystemExit` between `state.take(…)` and `move(…)`, run, remove it, run again. What is in `in/`, what in the database?', 'Thêm `state.py`, `inbox.py` và `bank.py` vào dự án. Rồi diễn cảnh chết giữa chừng: đặt `raise SystemExit` giữa `state.take(…)` và `move(…)`, chạy, bỏ dòng đó, chạy lại. Trong `in/` có gì, trong cơ sở dữ liệu có gì?'],
    ['A branch sends ZIP files. Write `inside_zip(data, limit)`: takes the bytes of the ZIP and gives a list of `(name, bytes)` of all `.csv` files in it, only the last part of the name, without folders such as `__MACOSX`. If the unpacked CSV files together are larger than `limit` bytes, raise `ValueError` **before** unpacking (`info.file_size`).', 'Một chi nhánh gửi tệp ZIP. Viết `inside_zip(data, limit)`: nhận các byte của tệp ZIP, trả về danh sách `(name, bytes)` của mọi tệp `.csv` bên trong, chỉ lấy phần cuối của tên, bỏ các thư mục như `__MACOSX`. Nếu tổng các tệp CSV sau khi giải nén lớn hơn `limit` byte thì ném `ValueError` **trước khi** giải nén (`info.file_size`).'],
  ], dat: ['after the crash and a second run each order is there exactly once, and `inside_zip` gives the output below.', 'sau khi chết giữa chừng và chạy lại, mỗi đơn có đúng một lần, và `inside_zip` ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '12-2-lab', tep: { 'inside_zip.py': `
import io
import zipfile
from pathlib import PurePosixPath


def inside_zip(data: bytes, limit: int = 20_000_000) -> list[tuple[str, bytes]]:
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        wanted = []
        for info in archive.infolist():
            path = PurePosixPath(info.filename)
            if path.suffix.lower() == ".csv" and "__MACOSX" not in path.parts:
                wanted.append((path.name, info))
        size = sum(info.file_size for _, info in wanted)
        if size > limit:
            raise ValueError(f"{size:,} bytes unpacked, more than {limit:,}")
        return [(name, archive.read(info)) for name, info in wanted]


#---
def pack(files):
    memory = io.BytesIO()
    with zipfile.ZipFile(memory, "w", zipfile.ZIP_DEFLATED) as archive:
        for name, text in files.items():
            archive.writestr(name, text)
    return memory.getvalue()


day = pack({"december/HN_2026-12-22.csv": "a;b", "__MACOSX/december/._HN.csv": "?",
            "../../DN_2026-12-22.CSV": "c", "photo.jpg": "x" * 99})
print(inside_zip(day, limit=4))
bomb = pack({"HN_2026-12-22.csv": "0" * 30_000_000})
print(f"{len(bomb):,} bytes on the way")
try:
    inside_zip(bomb)
except ValueError as e:
    print(e)
` }, lenh: 'python3 inside_zip.py' }), p('Thirty thousand bytes that become thirty million are called a zip bomb. The size in the directory of the ZIP is what the sender claims; `zipfile` stops reading at this size, so it cannot be exceeded in secret.', 'Ba mươi nghìn byte nở ra thành ba mươi triệu, người ta gọi đó là bom ZIP. Kích thước ghi trong mục lục của ZIP là điều người gửi khai; `zipfile` đọc tới đúng cỡ đó thì dừng, nên không thể lén vượt qua.')] },
  tu: [['inbox pattern', 'in, done, failed: the folder shows the state of the work.', 'in, done, failed: nhìn thư mục là biết việc tới đâu.'], ['last write wins', 'The newest arrival counts, whatever came before.', 'Tệp tới sau cùng được tính, bất kể trước đó có gì.', 'bản cuối thắng'], ['attachment', 'A file inside a mail.', 'Tệp nằm trong một lá thư.', 'tệp đính kèm']],
  chot: [['Save first, move afterwards.', 'Lưu trước, dời sau.'], ['The newest arrival counts; taking it twice does no harm.', 'Tệp tới sau cùng được tính; nhận hai lần cũng vô hại.'], ['With money: the whole file or nothing, and a sentence why.', 'Với tiền: cả tệp hoặc không gì cả, kèm một câu nêu lý do.'], ['The sender of a mail proves nothing.', 'Tên người gửi thư không chứng minh được gì.']],
  nguon: [['Python: email', ['Reading and building mails.', 'Đọc và dựng thư.'], 'https://docs.python.org/3/library/email.message.html'], ['Python: zipfile', ['With a chapter about its dangers.', 'Có mục riêng về các mối nguy.'], 'https://docs.python.org/3/library/zipfile.html#decompression-pitfalls']],
});

const B3 = bai({
  so: '12.3', slug: 'py-12-3-bao-cao-excel', ten: ['Calculate and write the Excel report people already know', 'Tính và ghi ra tệp Excel mà mọi người đã quen'],
  h2: ['Her form, her colours, our numbers', 'Mẫu của chị, màu của chị, số của mình'],
  moTa: 'Điền vào tệp mẫu của văn phòng thay vì vẽ lại; openpyxl giữ gì và làm mất gì; công thức của mẫu và tổng do chương trình tính đứng cạnh nhau; dáng vẻ dòng mẫu chép xuống; trang "To check" cho người xem; ghi qua tệp .part, và khi Excel đang mở tệp trên Windows.',
  lead: ['The office has worked with this form for years: the red header, the sum at the top, the date in the second row. If your report looks different, everybody first has to learn it, and nobody asked for that. So do not draw a table, fill in **theirs**.', 'Văn phòng đã dùng mẫu này nhiều năm: đầu bảng màu đỏ, tổng ở trên cùng, ngày ở dòng hai. Báo cáo của bạn mà trông khác thì ai cũng phải học lại, và đâu có ai yêu cầu chuyện đó. Vậy đừng vẽ bảng mới, hãy điền vào mẫu **của họ**.'],
  khoi: [
    h('1. The template is a file of the program', '1. Tệp mẫu là một tệp của chương trình'),
    p('Ask Hoa for an empty form, save it as `src/codcheck/template.xlsx` and read it with `importlib.resources` (Lesson 6.4). For practising this script makes one:', 'Xin chị Hoa một mẫu trống, lưu thành `src/codcheck/template.xlsx` rồi đọc bằng `importlib.resources` (Bài 6.4). Để tập thì script này tạo sẵn một tệp mẫu:'),
    ma('python', C.TEMPLATE, 'make_template.py'),
    h('2. What openpyxl keeps, and what it loses', '2. openpyxl giữ gì, làm mất gì'),
    bang([['In the template', 'Trong tệp mẫu'], ['After load and save', 'Sau khi mở rồi lưu']], [['values, styles, widths, frozen rows, formulas', 'giá trị, kiểu dáng, độ rộng, dòng đóng băng, công thức'], ['kept', 'còn nguyên']], [['the **result** of a formula', '**kết quả** của công thức'], ['empty until Excel opens the file and calculates; a preview on the phone or pandas sees nothing', 'trống tới khi Excel mở tệp và tính; bản xem trước trên điện thoại hay pandas thì không thấy gì']], [['shapes and text boxes', 'hình vẽ và khung chữ'], ['lost, says the documentation; try it with the real form before you promise anything', 'mất, tài liệu nói vậy; hãy thử với mẫu thật trước khi hứa']], [['macros', 'macro'], ['only with `keep_vba=True` and as `.xlsm`', 'chỉ còn khi có `keep_vba=True` và lưu thành `.xlsm`']], [['rows below, if you insert rows', 'các dòng phía dưới, khi bạn chèn dòng'], ['moved, but formulas that point to them are **not** adapted', 'bị đẩy xuống, nhưng công thức trỏ tới chúng **không** được sửa theo']]),
    p('The last line has a practical consequence: put sums **above** the table. Then the table can grow and nothing has to be moved.', 'Dòng cuối có một hệ quả thực tế: đặt tổng **phía trên** bảng. Khi đó bảng dài ra bao nhiêu cũng được mà không phải dời gì.'),
    h('3. Fill it in', '3. Điền vào mẫu'),
    chay({ id: '12-3-bao-cao', tep: { ...NEN, 'src/codcheck/check.py': C.CHECK, 'make_template.py': C.TEMPLATE, 'src/codcheck/report.py': C.REPORT, 'try_report.py': `
from datetime import date
from pathlib import Path

from openpyxl import load_workbook

from codcheck.check import Line
from codcheck.report import write

lines = [Line("An", 2, 300_000, 300_000), Line("Binh", 1, 200_000, 150_000),
         Line("=1+1", 1, 50_000, 0)]
path = write(Path("COD_2026-12-22.xlsx"), date(2026, 12, 22), lines,
             ["no file from HUE"])
book = load_workbook(path)
for sheet in book:
    print("---", sheet.title)
    for row in sheet.iter_rows(values_only=True):
        if any(row):
            print([value for value in row if value is not None])
cell = book["COD"]["C9"]
print(cell.number_format, cell.border.bottom.style, book["COD"]["A9"].data_type)
` }, an: [...NEN_AN, 'src/codcheck/check.py', 'make_template.py'], lenh: ['uv sync -q', 'uv run python make_template.py', 'uv run python try_report.py'] }),
    p('(With `pyproject.toml`, `README.md`, `src/codcheck/__init__.py` and `src/codcheck/check.py` of 12.1, and `make_template.py` from above.)', '(Dùng `pyproject.toml`, `README.md`, `src/codcheck/__init__.py`, `src/codcheck/check.py` của 12.1, và `make_template.py` ở trên.)'),
    ul(['**Two totals on purpose.** `B3` is the formula of the office, `D3` the number that our program calculated from the orders. If Excel shows two different numbers side by side, somebody has changed a row by hand, or our table is incomplete. This is the reconciliation, and Hoa can see it without knowing Python.', '**Cố ý có hai tổng.** `B3` là công thức của văn phòng, `D3` là con số chương trình tính từ các đơn. Excel hiện hai số khác nhau cạnh nhau nghĩa là có người đã sửa tay một dòng, hoặc bảng của ta thiếu. Đó chính là đối chiếu, và chị Hoa nhìn thấy mà không cần biết Python.'],
      ['**The look comes from the first row** of the table: whoever changes the border in the template changes it everywhere.', '**Dáng vẻ lấy từ dòng đầu** của bảng: ai đổi đường kẻ trong tệp mẫu là đổi ở mọi dòng.'],
      ['**The sheet “To check”** contains only what needs a person. Five lines that are read are better than fifty in which three are important.', '**Trang “To check”** chỉ chứa thứ cần người xem. Năm dòng mà được đọc thì hơn năm mươi dòng trong đó có ba dòng quan trọng.'],
      ['**`.part` and `os.replace`** (Lesson 5.2). On Windows this fails with `PermissionError` when somebody has the old report open in Excel. The program then writes `…_new.xlsx` instead of giving up the whole morning.', '**`.part` và `os.replace`** (Bài 5.2). Trên Windows, bước này hỏng với `PermissionError` khi có người đang mở báo cáo cũ bằng Excel. Khi đó chương trình ghi `…_new.xlsx`, chứ không bỏ cả buổi sáng.']),
    js(['`exceljs`', '`openpyxl`', ['Both do not calculate formulas.', 'Cả hai đều không tính công thức.']]),
    bay(['a formula that is too short', 'công thức quá ngắn'], '`=SUM(C7:C500)` was generous in the year of the template. On the first day with 495 drivers the sum is wrong, and it looks quite normal. The second total beside it notices this; without it you would find it in the annual accounts.', '`=SUM(C7:C500)` hồi làm mẫu thì rộng rãi. Tới ngày đầu tiên có 495 tài xế, tổng sai mà trông vẫn rất bình thường. Tổng thứ hai đứng cạnh sẽ lộ ra chuyện đó; không có nó thì tới lúc quyết toán năm bạn mới biết.'),
    kexau('A driver registers himself as `=HYPERLINK("https://evil.example","An")`. In your report his name is now a link that Hoa clicks on, or a formula that sends the cell beside it to a stranger.\nDefence: texts from outside are written with `data_type = "s"`, in **both** sheets, also in sentences that you have put together yourself (Lesson 5.7). The test `=1+1` watches over it.', 'Một tài xế đăng ký tên mình là `=HYPERLINK("https://evil.example","An")`. Trong báo cáo, tên anh ta giờ là một đường link để chị Hoa bấm vào, hoặc một công thức gửi ô bên cạnh cho người lạ.\nCách phòng: chữ từ bên ngoài thì ghi với `data_type = "s"`, ở **cả hai** trang, kể cả trong các câu do bạn tự ghép (Bài 5.7). Test `=1+1` canh chuyện này.'),
  ],
  lab: { phut: 60, viec: [
    ['Add the template and `report.py`, and open the file in Excel, LibreOffice or Google Sheets. Are `B3` and `D3` equal? Change one amount by hand and look again.', 'Thêm tệp mẫu và `report.py`, rồi mở tệp bằng Excel, LibreOffice hoặc Google Sheets. `B3` và `D3` có bằng nhau không? Sửa tay một số tiền rồi nhìn lại.'],
    ['Write `problems(sheet, expected)` that checks a finished sheet **before** it is sent. It returns a list of sentences: `C9 is no number` for each cell in column C from row 7 on that is filled but no whole number; `rows down to 501, the formula ends at 500` if the last filled row lies below the range of the formula in `B3`; `the column gives 350,000 instead of 400,000` if the sum of the whole numbers differs from `expected`. In this order.', 'Viết `problems(sheet, expected)` để kiểm một trang đã làm xong **trước khi** gửi. Hàm trả về danh sách câu: `C9 is no number` với mỗi ô ở cột C từ dòng 7 có nội dung mà không phải số nguyên; `rows down to 501, the formula ends at 500` nếu dòng cuối có dữ liệu nằm dưới vùng của công thức ở `B3`; `the column gives 350,000 instead of 400,000` nếu tổng các số nguyên khác `expected`. Theo đúng thứ tự đó.'],
  ], dat: ['`problems` gives the output below.', '`problems` ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '12-3-lab', tep: { ...NEN, 'problems.py': `
import re

from openpyxl import Workbook
from openpyxl.worksheet.worksheet import Worksheet


def problems(sheet: Worksheet, expected: int) -> list[str]:
    found, total, last = [], 0, 6
    for (cell,) in sheet.iter_rows(min_row=7, min_col=3, max_col=3):
        if cell.value is None:
            continue
        last = cell.row
        if isinstance(cell.value, int):
            total += cell.value
        else:
            found.append(f"{cell.coordinate} is no number")
    end = int(re.search(r":C([0-9]+)", sheet["B3"].value)[1])
    if last > end:
        found.append(f"rows down to {last}, the formula ends at {end}")
    if total != expected:
        found.append(f"the column gives {total:,} instead of {expected:,}")
    return found


#---
def sheet_with(amounts):
    sheet = Workbook().active
    sheet["B3"] = "=SUM(C7:C500)"
    for row, amount in enumerate(amounts, start=7):
        sheet.cell(row, 3, amount)
    return sheet


print(problems(sheet_with([300_000, 100_000]), 400_000))
print(problems(sheet_with([300_000, 50_000, "50.000"]), 400_000))
print(problems(sheet_with([10] * 494), 4_940))
print(problems(sheet_with([10] * 495), 4_950))
print(problems(sheet_with([]), 0))
` }, an: NEN_AN, lenh: ['uv sync -q', 'uv run python problems.py'] }), p('(In the project, with `pyproject.toml`, `README.md` and `src/codcheck/__init__.py`.)', '(Trong dự án, có `pyproject.toml`, `README.md` và `src/codcheck/__init__.py`.)')] },
  tu: [['template', 'The empty form that the program fills in.', 'Mẫu trống để chương trình điền vào.', 'tệp mẫu'], ['control total', 'The same sum calculated in a second way.', 'Cùng một tổng, tính bằng cách thứ hai.', 'tổng kiểm'], ['cached value', 'The last result of a formula, saved in the file by Excel.', 'Kết quả gần nhất của công thức, do Excel lưu trong tệp.']],
  chot: [['Fill in their form, do not invent one.', 'Điền vào mẫu của họ, đừng bày mẫu mới.'], ['Sums above the table.', 'Tổng đặt phía trên bảng.'], ['Two totals side by side are a check for everybody.', 'Hai tổng đứng cạnh nhau là phép kiểm mà ai cũng xem được.'], ['Everything that needs a person goes on one short sheet.', 'Mọi thứ cần người xem thì gom vào một trang ngắn.']],
  nguon: [['openpyxl: tutorial', ['With the warning about lost shapes.', 'Có lời cảnh báo về hình bị mất.'], 'https://openpyxl.readthedocs.io/en/stable/tutorial.html'], ['openpyxl: inserting rows', ['And what is not adapted.', 'Và những gì không được sửa theo.'], 'https://openpyxl.readthedocs.io/en/stable/editing_worksheets.html']],
});

export default [B1, B2, B3];
