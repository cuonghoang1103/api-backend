/** Chương 7, phần cuối — 7.5 lab giăng lưới cho script cũ, 7.6 kiểm tra. */
import { bai, quiz, h, p, ul, ol, bang, o, dong, hinh, ma, chay, giai, phaiRa } from './_chung.mjs';

const CU = `
import csv


def run(month):
    total = 0
    out = open(f"invoice-{month}.txt", "w", encoding="utf-8")
    for row in csv.reader(open("trips.csv", encoding="utf-8"), delimiter=";"):
        if row[0].startswith(month):
            km = float(row[1])
            price = 12000
            if km > 3:
                price = price + int(km - 3) * 4000
            if row[2] == "night":
                price = price * 1.2
            total = total + price
            out.write(f"{row[0]} {row[1]} {price}\\n")
    out.write(f"TOTAL {total}\\n")
    out.close()
    print("done", total)


if __name__ == "__main__":
    run("2026-12")
`;
const VANG = (dong3, dong4, tong) => `
import invoice

TRIPS = """2026-11-30;9;day
2026-12-01;2;day
2026-12-01;5;day
2026-12-02;3.5;day
2026-12-03;5;night
"""
EXPECTED = """2026-12-01 2 12000
2026-12-01 5 20000
2026-12-02 3.5 ${dong3}
2026-12-03 5 ${dong4}
TOTAL ${tong}
"""


def test_the_whole_invoice(tmp_path, monkeypatch, capsys):
    monkeypatch.chdir(tmp_path)
    (tmp_path / "trips.csv").write_text(TRIPS, encoding="utf-8")
    invoice.run("2026-12")
    text = (tmp_path / "invoice-2026-12.txt").read_text(encoding="utf-8")
    assert text == EXPECTED
    assert capsys.readouterr().out == "done ${tong}\\n"
`;
const LAB = chay({ id: '7-5-lab', tep: { 'step1/invoice.py': CU, 'step1/test_golden.py': VANG('12000', '24000.0', '68000.0'), 'step3/invoice.py': `
import csv
import math
from pathlib import Path


def price(km: float, night: bool) -> int:
    """⟦12,000 for 3 km, 4,000 for each started km more, at night 20% more|||12.000 cho 3 km đầu, mỗi km bắt đầu tính thêm 4.000, ban đêm thêm 20%⟧"""
    day_price = 12_000 + max(0, math.ceil(km - 3)) * 4_000
    return day_price * 120 // 100 if night else day_price


def invoice(rows: list[list[str]], month: str) -> tuple[list[str], int]:
    lines, total = [], 0
    for day, km, time in rows:
        if day.startswith(month):
            amount = price(float(km), time == "night")
            lines.append(f"{day} {km} {amount}")
            total += amount
    return [*lines, f"TOTAL {total}"], total


def run(month: str) -> None:
    with open("trips.csv", encoding="utf-8", newline="") as f:
        lines, total = invoice(list(csv.reader(f, delimiter=";")), month)
    text = "\\n".join(lines) + "\\n"
    Path(f"invoice-{month}.txt").write_text(text, encoding="utf-8")
    print("done", total)


if __name__ == "__main__":
    run("2026-12")
`, 'step3/test_golden.py': VANG('16000', '24000', '72000'), 'step3/test_price.py': `
import pytest
from invoice import invoice, price


@pytest.mark.parametrize(("km", "night", "expected"), [
    pytest.param(2, False, 12_000, id="short"),
    pytest.param(3, False, 12_000, id="exactly 3 km"),
    pytest.param(3.5, False, 16_000, id="complaint of 15 December"),
    pytest.param(4, False, 16_000, id="one more km"),
    pytest.param(4.1, False, 20_000, id="a second km has begun"),
    pytest.param(5, True, 24_000, id="night"),
])
def test_price(km, night, expected):
    result = price(km, night)
    assert result == expected
    assert isinstance(result, int)


def test_a_month_without_trips():
    assert invoice([], "2026-12") == (["TOTAL 0"], 0)
` }, lenh: ['pytest -q step1', 'pytest -q step3'] });

const B5 = bai({
  so: '7.5', slug: 'py-7-5-lab', ten: ['Lab: put a safety net under an old script', 'Lab: giăng lưới an toàn cho một script cũ'],
  h2: ['Change a program that nobody understands and everybody needs', 'Sửa một chương trình không ai hiểu mà ai cũng cần'],
  moTa: 'Lab chương 7: test chụp lại hành vi hiện tại (kể cả chỗ lạ), tách phần tính khỏi phần đọc ghi khi lưới còn xanh, rồi sửa lỗi bắt đầu bằng một test đỏ.',
  lead: ['This script has been writing the invoices of the drivers for three years. On 15 December a driver complains: 3.5 km were paid like 3 km, although every started kilometre counts. You may repair it, but you may not break anything. Time: 90 minutes.', 'Script này đã viết hoá đơn cho tài xế ba năm nay. Ngày 15/12 một tài xế than phiền: 3,5 km chỉ được trả như 3 km, dù quy định là km nào đã bắt đầu thì phải tính. Bạn được sửa, nhưng không được làm hỏng gì. Thời gian: 90 phút.'],
  khoi: [
    ma('python', CU, 'invoice.py'),
    h('The order of the work', 'Thứ tự công việc'),
    dong([['1', '1'], ['net', 'giăng lưới'], ['write down what it does today', 'ghi lại nó đang làm gì']], [['2', '2'], ['cut', 'tách'], ['calculation out, net stays green', 'tách phần tính, lưới vẫn xanh']], [['3', '3'], ['red', 'đỏ'], ['a test for the complaint', 'một test cho lời than phiền']], [['4', '4'], ['repair', 'sửa'], ['red turns green', 'đỏ thành xanh']]),
    h('The task', 'Đề bài'),
    ol(['**Net.** `test_golden.py`: write a `trips.csv` with the five rows below into `tmp_path`, call `run("2026-12")`, and compare the complete file and the printed line with what the program does **today**. Do not repair anything: if a price looks like `24000.0`, then this is what the test expects.', '**Lưới.** `test_golden.py`: ghi `trips.csv` với năm dòng bên dưới vào `tmp_path`, gọi `run("2026-12")`, rồi so cả tệp và dòng in ra với đúng thứ chương trình đang làm **hôm nay**. Chưa sửa gì hết: giá ra `24000.0` thì test cũng chờ đúng như vậy.'],
      ['**Cut.** Pull out `price(km, night)` and `invoice(rows, month)` without files and without print. After every small step `pytest`. The net must stay green.', '**Tách.** Tách ra `price(km, night)` và `invoice(rows, month)`, không đọc tệp, không print. Mỗi bước nhỏ lại chạy `pytest`. Lưới phải luôn xanh.'],
      ['**Red.** A parametrized `test_price.py` with the agreed prices: up to 3 km 12,000; each started km more 4,000; at night 20% more; whole dong. Cases: 2, 3, 3.5, 4, 4.1 km by day, 5 km at night. See the right ones turn red.', '**Đỏ.** `test_price.py` tham số hoá với giá đã thống nhất: tới 3 km là 12.000; mỗi km bắt đầu tính thêm 4.000; ban đêm thêm 20%; số tiền là đồng nguyên. Các ca: 2, 3, 3,5, 4, 4,1 km ban ngày, 5 km ban đêm. Nhìn đúng những ca cần đỏ chuyển sang đỏ.'],
      ['**Repair.** Now the program. The net turns red as well, and that is right: change its expected text **knowingly**, and look at every changed line.', '**Sửa.** Giờ mới sửa chương trình. Lưới cũng sẽ đỏ, và như vậy là đúng: hãy sửa phần mong đợi của nó một cách **có chủ ý**, nhìn kỹ từng dòng thay đổi.']),
    ma('text', '2026-11-30;9;day\n2026-12-01;2;day\n2026-12-01;5;day\n2026-12-02;3.5;day\n2026-12-03;5;night\n', 'trips.csv'),
    ul(['The function `math.ceil` rounds up: `math.ceil(0.5)` is 1.', 'Hàm `math.ceil` làm tròn lên: `math.ceil(0.5)` là 1.'], ['`price * 1.2` makes a float. With `* 120 // 100` money stays an `int` (Lesson 1.1).', '`price * 1.2` tạo ra float. Dùng `* 120 // 100` thì tiền vẫn là `int` (Bài 1.1).'], ['The file of the net in step 4: 3.5 km costs 16000, the night trip 24000, the total is 72000.', 'Kết quả của lưới ở bước 4: 3,5 km giá 16000, chuyến đêm 24000, tổng 72000.']),
    phaiRa(LAB),
    h('Rubric', 'Thang điểm'),
    bang([['Question', 'Câu hỏi'], ['Points', 'Điểm']], [['The net is green with the unchanged script, and it compares the complete output', 'Lưới xanh với script chưa sửa, và so toàn bộ kết quả'], '3'], [['The calculation can be tested without any file', 'Phần tính thử được mà không cần tệp nào'], '2'], [['The complaint is a case with a name, and you have seen it red', 'Lời than phiền là một ca có tên, và bạn đã thấy nó đỏ'], '2'], [['Expected values come from the agreement, not from the program', 'Kết quả mong đợi lấy từ thoả thuận, không lấy từ chương trình'], '2'], [['Three commits: net, cut, repair', 'Ba commit: lưới, tách, sửa'], '1']),
    giai(LAB, ul(['The folder `step1` contains the old script with the net, `step3` the finished work.', 'Thư mục `step1` là script cũ kèm lưới, `step3` là kết quả cuối.'], ['The net has shown something nobody had asked about: at night the old program wrote `24000.0`. A program that reads this file might have stumbled over the point for years, or might depend on it. **Ask before you change it.** That is the second question for the customer besides the complaint.', 'Lưới làm lộ ra một chuyện không ai hỏi: chuyến đêm thì chương trình cũ ghi `24000.0`. Chương trình đọc tệp này có thể đã vấp dấu chấm đó nhiều năm nay, cũng có thể đang dựa vào nó. **Hỏi trước khi đổi.** Đó là câu hỏi thứ hai cho khách, bên cạnh lời than phiền.'], ['The third question: what about the invoices of the last three years?', 'Câu hỏi thứ ba: còn các hoá đơn của ba năm qua thì sao?'])),
    h('If you have time left', 'Nếu còn thời gian'),
    ul(['Hypothesis: a longer trip never costs less than a shorter one.', 'Hypothesis: chuyến dài hơn không bao giờ rẻ hơn chuyến ngắn hơn.'], ['Break `price` in three ways and look whether a test turns red each time.', 'Làm hỏng `price` theo ba cách và xem lần nào cũng có test đỏ không.']),
  ],
  chot: [['First write down what it does, then change it.', 'Ghi lại nó đang làm gì trước, rồi mới sửa.'], ['Never change structure and behaviour in the same step.', 'Đừng bao giờ đổi cấu trúc và đổi hành vi trong cùng một bước.'], ['Every complaint becomes a case with a name.', 'Mỗi lời than phiền thành một ca có tên.']],
  lien: [[['Old code without tests', 'Mã cũ không có test'], ['More techniques for finding a place to cut, in the course Testing.', 'Thêm nhiều cách tìm chỗ để cắt, ở khoá Testing.'], '/courses/testing/learn?lessonSlug=tst-10-2-code-cu']],
});

const B6 = quiz({
  so: '7.6', slug: 'py-7-6-quiz', ten: ['Chapter 7 quiz', 'Kiểm tra Chương 7'],
  moTa: '10 câu: assert với tuple, raises bọc quá nhiều, test không được gom, fixture dùng chung bị sửa, yield, kết quả mong đợi, vá nhầm chỗ, Mock trơn, đồng hồ, test chụp hành vi cũ.',
  lead: ['Ten situations with pytest.', 'Mười tình huống với pytest.'],
  tuKiem: [['I have seen each of my important tests red once.', 'Test quan trọng nào của tôi, tôi cũng đã thấy nó đỏ một lần.'], ['My tests can run in any order.', 'Test của tôi chạy theo thứ tự nào cũng được.'], ['I know where to patch a name.', 'Tôi biết phải vá một cái tên ở đâu.'], ['Before I change old code, I write down what it does.', 'Trước khi sửa mã cũ, tôi ghi lại nó đang làm gì.']],
  vt: [0, 2, 3, 1, 2, 0, 3, 1, 0, 2],
  cau: [
    [['assert (fee(1) == 15_000, "wrong price") is green although fee(1) returns 0. Why?', 'assert (fee(1) == 15_000, "wrong price") vẫn xanh dù fee(1) trả về 0. Vì sao?'], [['The parentheses make a tuple, and a tuple with two elements is true', 'Dấu ngoặc tạo thành tuple, mà tuple có hai phần tử thì luôn đúng'], ['pytest ignores every assert that carries a message for the reader', 'pytest bỏ qua mọi câu assert có kèm lời nhắn cho người đọc'], ['0 == 15_000 is true for integers with underscores', '0 == 15_000 là đúng với số nguyên có gạch dưới'], ['assert compares only the first digit', 'assert chỉ so chữ số đầu tiên']], ['Without parentheses it is right: assert fee(1) == 15_000, "wrong price". ruff finds the tuple with rule F631.', 'Bỏ ngoặc đi là đúng: assert fee(1) == 15_000, "wrong price". ruff tìm ra tuple này bằng luật F631.']],
    [['with pytest.raises(ValueError): data = load("cases.csv"); fee(data[0]). The test is green, but fee never raises an error. How is this possible?', 'with pytest.raises(ValueError): data = load("cases.csv"); fee(data[0]). Test xanh mà fee chưa từng ném lỗi. Sao lại thế?'], [['load raised the ValueError, before fee was called', 'load đã ném ValueError, trước khi fee được gọi'], ['raises is satisfied as well when no error comes at all', 'raises vẫn thoả mãn cả khi không có lỗi nào xảy ra'], ['pytest runs only the first line of each block', 'pytest chỉ chạy dòng đầu của mỗi khối'], ['ValueError is raised by with itself', 'Chính with ném ra ValueError']], ['Prepare outside, and leave only the call that should fail inside. match="…" shows in addition that it is the right error.', 'Chuẩn bị ở bên ngoài, trong khối chỉ để lời gọi phải hỏng. Thêm match="…" để chắc rằng đúng lỗi đó.']],
    [['Yesterday 41 passed, today 38 passed, everything green. Nobody deleted a test. What do you look for first?', 'Hôm qua 41 passed, hôm nay 38 passed, tất cả xanh. Không ai xoá test. Bạn tìm gì trước tiên?'], [['A file or function that was renamed and no longer begins with test_', 'Tệp hoặc hàm bị đổi tên, không còn bắt đầu bằng test_'], ['A slower computer that could not finish the last three before the end', 'Máy chạy chậm hơn nên chưa kịp chạy xong ba test cuối trước khi kết thúc'], ['Three tests that were merged by pytest to save time', 'Ba test được pytest gộp lại cho nhanh'], ['Nothing, green is green', 'Không tìm gì, xanh là xanh']], ['pytest collects by name and is silent about the rest. pytest --collect-only lists what it has found.', 'pytest gom theo tên và im lặng về phần còn lại. pytest --collect-only liệt kê những gì nó tìm thấy.']],
    [['Two tests are green alone and red together. Both use a fixture orders with scope="session" that returns a list. Most likely reason?', 'Hai test chạy riêng thì xanh, chạy chung thì đỏ. Cả hai dùng fixture orders có scope="session" trả về một list. Lý do dễ xảy ra nhất?'], [['One test changes the list that the other one also gets', 'Một test sửa cái list mà test kia cũng nhận'], ['Session fixtures may be used only once', 'Fixture kiểu session chỉ dùng được một lần'], ['pytest runs both tests at the same time', 'pytest chạy hai test cùng một lúc'], ['Lists are not allowed in fixtures', 'Không được dùng list trong fixture']], ['session means one single object for the whole run. With the normal scope every test gets a new list.', 'session nghĩa là một đối tượng duy nhất cho cả lượt chạy. Phạm vi thường thì mỗi test nhận một list mới.']],
    [['A fixture starts a server, then yield server, then server.stop(). The test fails with an AssertionError. What happens to the server?', 'Fixture bật một máy chủ, rồi yield server, rồi server.stop(). Test hỏng với AssertionError. Máy chủ ra sao?'], [['It is stopped, the part after yield runs in any case', 'Được tắt, phần sau yield luôn chạy'], ['It keeps running in the background until the computer is restarted', 'Vẫn chạy ngầm mãi cho tới khi có người khởi động lại máy'], ['It is stopped only if the test catches the error', 'Chỉ được tắt nếu test bắt lỗi đó'], ['The fixture is started a second time', 'Fixture được bật thêm lần nữa']], ['The same promise as with (Lesson 5.2). Only if the preparation itself fails before yield, the part behind it does not run.', 'Cùng lời hứa như with (Bài 5.2). Chỉ khi chính phần chuẩn bị trước yield bị hỏng thì phần phía sau mới không chạy.']],
    [['A test says: expected = 15_000 + (weight - 2) * 5_000; assert fee(weight) == expected. What is weak about it?', 'Một test viết: expected = 15_000 + (weight - 2) * 5_000; assert fee(weight) == expected. Nó yếu ở chỗ nào?'], [['It repeats the formula, so a wrong formula is wrong on both sides', 'Nó chép lại công thức, nên công thức sai thì sai cả hai vế'], ['Calculating is forbidden in tests', 'Trong test cấm tính toán'], ['The name expected is reserved by pytest', 'Tên expected đã được pytest giữ chỗ'], ['It is too slow for many cases', 'Nó quá chậm khi có nhiều ca']], ['Write the numbers from the price list: fee(4) == 25_000. Then the test knows something that the code does not.', 'Hãy ghi con số lấy từ bảng giá: fee(4) == 25_000. Khi đó test biết một điều mà mã không biết.']],
    [['report.py begins with from mailer import send. Which line makes sure that no mail leaves during the test?', 'report.py mở đầu bằng from mailer import send. Dòng nào bảo đảm khi test không có thư nào bay đi?'], [['monkeypatch.setattr("report.send", fake)', 'monkeypatch.setattr("report.send", fake)'], ['monkeypatch.setattr("mailer.send", fake)', 'monkeypatch.setattr("mailer.send", fake)'], ['monkeypatch.delattr("mailer")', 'monkeypatch.delattr("mailer")'], ['send = fake, written in the test file', 'send = fake, viết trong tệp test']], ['The name was copied into report when it was imported. Patch it where it is read. The fourth line only makes a new variable in the test file.', 'Cái tên đã được chép sang report lúc import. Hãy vá ở nơi nó được đọc. Dòng thứ tư chỉ tạo một biến mới trong tệp test.']],
    [['partner = Mock(). The code calls partner.bok("SM-1"), a typing mistake. What does the test say?', 'partner = Mock(). Mã gọi partner.bok("SM-1"), gõ nhầm. Test nói gì?'], [['Nothing, a plain Mock accepts every name', 'Không nói gì, Mock trơn nhận mọi cái tên'], ['AttributeError: no attribute bok', 'AttributeError: không có thuộc tính bok'], ['A warning that suggests the nearest existing name', 'Một cảnh báo gợi ý cái tên có thật gần giống nhất'], ['It calls the real partner instead', 'Nó chuyển sang gọi đối tác thật']], ['create_autospec(Partner, instance=True) knows the names and parameters of the real class and would have refused.', 'create_autospec(Partner, instance=True) biết tên và tham số của class thật nên đã từ chối.']],
    [['A test for overdue(orders) is green all year and red on 1 January. The function calls date.today() inside. The most robust repair?', 'Test cho overdue(orders) xanh cả năm, tới 1/1 thì đỏ. Trong hàm có gọi date.today(). Cách sửa chắc nhất?'], [['Give the day in as a parameter: overdue(orders, today)', 'Đưa ngày vào làm tham số: overdue(orders, today)'], ['Skip the test in January', 'Bỏ qua test này trong tháng 1'], ['Start the test again until it is green', 'Chạy lại tới khi xanh'], ['Calculate the expected value inside the test with date.today() as well', 'Trong test cũng tính kết quả mong đợi bằng date.today()']], ['Then the test decides which day it is, and you can check 31 December on every day. The last answer hides border errors.', 'Khi đó test tự quyết hôm nay là ngày nào, và ngày nào bạn cũng thử được 31/12. Cách cuối thì che mất lỗi ở ranh giới.']],
    [['You have to change an old script without tests. You write a test for its complete output and find that it prints 24000.0 instead of 24000. What does your first test expect?', 'Bạn phải sửa một script cũ không có test. Bạn viết test cho toàn bộ kết quả và thấy nó in 24000.0 thay vì 24000. Test đầu tiên của bạn chờ gì?'], [['24000.0, because it records what the program does today', '24000.0, vì nó ghi lại chương trình đang làm gì hôm nay'], ['24000, because this looks nicer', '24000, vì nhìn đẹp hơn'], ['Both, with or', 'Cả hai, nối bằng or'], ['Nothing, this line is left out', 'Không gì cả, bỏ dòng này ra']], ['First the net, then the change. Whether .0 is a mistake or something that others rely on is a question for the customer, and then a change of its own.', 'Giăng lưới trước, đổi sau. .0 là lỗi hay là thứ người khác đang dựa vào thì phải hỏi khách, rồi mới thành một lần sửa riêng.']],
  ],
});

export default [B5, B6];
