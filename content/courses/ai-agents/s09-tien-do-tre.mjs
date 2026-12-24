/** Chương 9: tiền và độ trễ. MỌI số tiền ở đây là TÍNH: số ký tự của các lượt đã ghi, đổi ra token theo tài liệu, nhân với bảng giá đọc ngày 24/12/2026. Không số tiền nào, không số giây nào là đo. */
import { hinh, bai, h, p, ul, ol, bang, bay, kexau, ma, chay, phaiRa, quiz } from './_chung.mjs';
import MA from './_ma.mjs';

const TIEN = ['world.py', 'tools.py', 'turns.py', 'wire.py', 'claude.py', 'gpt.py', 'model.py', 'claim.py', 'loop.py', 'recorded.py', 'bill.py'];
const GHI = ['world.py', 'recorded.py'];
const DOC = 'https://platform.claude.com/docs/en';

const B1 = bai({
  so: '9.1', slug: 'agt-9-1-do-chi-phi-that', ten: ['Measuring real cost of a multi-step run', 'Đo chi phí thật của một lượt chạy nhiều bước'],
  h2: ['What does one finished job cost?', 'Một việc làm xong tốn bao nhiêu?'],
  moTa: 'Bốn loại token và bốn cái giá; đọc trường usage mà không bỏ sót phần nằm trong bộ đệm; tính hoá đơn của một lượt chạy từng lượt một; tiền cho mỗi việc xong đúng, trên các lượt chạy đã ghi của hai mô hình; ba thứ mà phép tính này không thấy; và cách đo thật khi bạn có khoá.',
  lead: ['The price list says: ten cents for a million tokens. Nobody buys a million tokens. One buys “the parcel is planned and the customer knows it”. Between the two lies the loop, and in the loop the same text is paid for several times.', 'Bảng giá ghi: mười xu cho một triệu token. Chẳng ai mua một triệu token. Người ta mua “đơn đã hẹn xong và khách đã biết”. Giữa hai thứ đó là vòng lặp, và trong vòng lặp thì cùng một đoạn chữ phải trả tiền nhiều lần.'],
  khoi: [
    h('1. Four kinds of tokens', '1. Bốn loại token'),
    p('Prices for a million tokens in dollars, from the [price list of the maker](https://platform.claude.com/docs/en/about-claude/pricing), read on 24 December 2026:', 'Giá cho một triệu token, tính bằng đô la, theo [bảng giá của hãng](https://platform.claude.com/docs/en/about-claude/pricing), đọc ngày 24/12/2026:'),
    bang([['', ''], ['new', 'mới'], ['written to the cache (5 minutes)', 'ghi vào bộ đệm (5 phút)'], ['read from the cache', 'đọc từ bộ đệm'], ['out', 'ra']],
      ['Haiku 5.5', '0.10', '0.125', '0.01', '0.50'], ['Sonnet 5.6', '2', '2.50', '0.10', '10'], ['Opus 5.6', '4', '5', '0.20', '20']),
    p('(Haiku 5.5 up to 100,000 tokens in one request; above that it costs five times as much.) An answer reports each kind in a field of its own, and here is a trap that has already falsified many a statistic: **`input_tokens` is only the new part.** What came from the cache stands in `cache_read_input_tokens`, what was put into it in `cache_creation_input_tokens`. Whoever logs only `input_tokens` sees the costs fall wonderfully as soon as the cache is switched on.', '(Haiku 5.5 là giá cho yêu cầu không quá 100.000 token; quá mức đó thì đắt gấp năm.) Câu trả lời báo mỗi loại ở một trường riêng, và ở đây có cái bẫy đã làm sai không ít bảng thống kê: **`input_tokens` chỉ là phần mới.** Phần lấy từ bộ đệm nằm ở `cache_read_input_tokens`, phần được cất vào đó nằm ở `cache_creation_input_tokens`. Ai chỉ ghi `input_tokens` sẽ thấy chi phí giảm một cách kỳ diệu ngay khi bật bộ đệm.'),
    ma('python', MA['bill.py'].ma, 'bill.py'),
    h('2. One run, round by round', '2. Một lượt chạy, từng lượt một'),
    p('We have no measured bill: our runs went through Claude Code, which adds instructions of its own. But of each run we have written down how many characters came in and went out in each round. From this `estimate` calculates tokens, with the rule of thumb of the maker. **So all the dollars in this chapter are calculated, not measured.**', 'Chúng tôi không có hoá đơn đo được: các lượt chạy đi qua Claude Code, mà nó tự thêm lời dặn của riêng nó. Nhưng với mỗi lượt, chúng tôi đã ghi lại từng vòng có bao nhiêu ký tự vào và ra. Từ đó `estimate` tính ra token, theo mức quy đổi của hãng. **Vậy mọi số tiền trong chương này là tính ra, không phải đo được.**'),
    chay({ id: '9-1-mot', co: TIEN, tep: { 'one_bill.py': `
from bill import FIXED, Usage, dollars, estimate
from recorded import runs

run = runs(jobs="long", task="L08", model="haiku 5.5", round=3,
           version="as in the course")[0]
print(f"prompt and tools: {FIXED:,} tokens in every round")
print("round     in   out")
for number, used in enumerate(estimate(run), 1):
    print(f"{number:>5}{used.new:>7,}{used.out:>6}")
total = sum(estimate(run), Usage())
print(f"  sum{total.new:>7,}{total.out:>6}")
for model in ("haiku 5.5", "sonnet 5.6", "opus 5.6"):
    print(f"{model:<11}{dollars(model, total):.5f} dollars")
` }, lenh: 'uv run one_bill.py' }),
    p('(Thinking is not in this table yet; part 4 comes to it.) More than half of everything that was paid for as input are the prompt and the tools, six times over. And the output is tiny next to the input, although a token of output costs five times as much. That is typical of agents: they read much and write little, as long as one does not count the thinking.', '(Bảng này chưa có phần suy nghĩ; mục 4 sẽ nói tới.) Hơn một nửa phần đầu vào phải trả tiền là lời dặn và các tool, trả tới sáu lần. Còn đầu ra thì tí xíu so với đầu vào, dù một token ra đắt gấp năm. Agent thường là vậy: đọc nhiều, viết ít, nếu không tính phần suy nghĩ.'),
    h('3. The price of a right job', '3. Giá của một việc làm đúng'),
    chay({ id: '9-1-viec', co: TIEN, tep: { 'per_job.py': `
from bill import Usage, dollars, estimate
from recorded import runs

print("dollars for 1,000 RIGHT jobs, calculated; tokens of thinking per round:")
print(f"{'':<39}{'0':>8}{'1,000':>8}{'3,000':>8}")
for jobs in ("tasks", "long"):
    for model in ("haiku 5.5", "sonnet 5.6"):
        rows = runs(jobs=jobs, model=model, version="as in the course")
        right = sum(row["database"] and row["report"] for row in rows)
        line = f"{jobs:<7}{model:<12}right {right:>3} of {len(rows):<7}"
        for think in (0, 1000, 3000):
            used = sum((u for r in rows for u in estimate(r, think=think)), Usage())
            line += f"{1000 * dollars(model, used) / right:>8.2f}"
        print(line)
` }, lenh: 'uv run per_job.py' }),
    p('**Divide by the right jobs, not by all of them.** A cheap model that fails half the time has to be paid twice, and on top of it somebody has to find the failures. Here this changes little, because both are nearly always right. So the comparison is a simple one: about twenty times the price if both think for equally long, for fewer failures: 0 instead of 4 of 108, 1 instead of 4 of 36. With so few jobs it is not certain that the difference is real (Lesson 7.5).', '**Hãy chia cho số việc đúng, đừng chia cho tất cả.** Mô hình rẻ mà hỏng một nửa thì phải trả tiền hai lần, lại còn phải có người đi tìm những chỗ hỏng. Ở đây điều đó không đổi mấy, vì cả hai gần như lúc nào cũng đúng. Vậy phép so khá đơn giản: đắt gấp chừng hai mươi lần nếu hai bên nghĩ dài như nhau, đổi lấy ít lượt trượt hơn: 0 thay vì 4 trên 108, 1 thay vì 4 trên 36. Với từng ấy việc thì chưa chắc chênh lệch là thật (Bài 7.5).'),
    p('What does a mistake cost? If a wrong refund costs the company ten dollars in work and annoyance, then one additional mistake in 1,000 jobs makes them ten dollars dearer, and that is of the same order as the whole price difference for the short jobs without thinking. This number, not the price list, decides about the model.', 'Một lỗi tốn bao nhiêu? Nếu một lần hoàn cước sai làm công ty mất mười đô tiền công và bực bội, thì cứ thêm một lỗi trong 1.000 việc là đắt thêm mười đô, tức là cùng cỡ với cả khoản chênh giá của các việc ngắn khi chưa tính suy nghĩ. Chính con số này quyết định chọn mô hình nào, không phải bảng giá.'),
    h('4. What the calculation does not see', '4. Những gì phép tính không thấy'),
    ul(['**Thinking.** Models of today think before they answer, and these tokens are paid for as output even if you never see them. We do not know how many there were. That is why the table shows three levels, 0, 1,000 and 3,000 tokens in each round; these are **assumptions**, not measurements. A thousand tokens of thinking cost as much as five thousand tokens of input, and they stay in the history.', '**Phần suy nghĩ.** Mô hình ngày nay nghĩ trước khi trả lời, và số token đó tính tiền như đầu ra dù bạn không nhìn thấy. Chúng tôi không biết có bao nhiêu. Vì vậy bảng cho ba mức, 0, 1.000 và 3.000 token mỗi vòng; đó là **giả định**, không phải số đo. Một nghìn token suy nghĩ đắt bằng năm nghìn token đầu vào, và chúng còn nằm lại trong lịch sử.'],
      ['**The language.** “2.5 characters for one token” is a mean value of the maker. Vietnamese text mostly needs more tokens for the same length than English text.', '**Ngôn ngữ.** “2,5 ký tự một token” là mức trung bình của hãng. Chữ Việt thường tốn nhiều token hơn chữ Anh cùng độ dài.'],
      ['**Repetitions.** A request that breaks off and is sent again is paid for twice.', '**Gửi lại.** Yêu cầu bị đứt rồi gửi lần nữa thì trả tiền hai lần.']),
    p('So the first column is the least that it can cost, and the truth lies somewhere to the right of it, perhaps at a different place for each of the two models. As soon as you have a key of your own, you no longer need the estimate: write `usage(answer["usage"])` into the trace (Lesson 8.3 has the fields for it) and add up. The first evening usually brings a surprise.', 'Vì vậy cột đầu là mức thấp nhất có thể, còn sự thật nằm đâu đó ở bên phải, và có thể mỗi mô hình một chỗ khác nhau. Khi có khoá của riêng mình, bạn không cần ước lượng nữa: ghi `usage(answer["usage"])` vào vết chạy (Bài 8.3 đã có sẵn trường cho nó) rồi cộng lại. Tối đầu tiên thường có bất ngờ.'),
    bay(['comparing price lists', 'so bảng giá'], 'A model at half the price that needs three rounds more is not cheaper. A model that thinks for longer costs more than its line in the table says. Compare finished jobs, with your tools, in your loop.', 'Mô hình rẻ bằng nửa mà cần thêm ba lượt thì không rẻ hơn. Mô hình nghĩ lâu hơn thì tốn hơn dòng ghi trong bảng. Hãy so những việc đã xong, với tool của bạn, trong vòng lặp của bạn.'),
    kexau('An attacker does not need your data, your money is enough. One job that calls ten long results and then asks for twenty rounds costs a hundred times as much as an ordinary one, and he can send a thousand of them.\nDefence: count dollars for each user and each day, not only for each run (Lessons 6.4 and 9.4), and look at the most expensive one percent of the runs once a week.', 'Kẻ tấn công không cần dữ liệu của bạn, tiền của bạn là đủ. Một việc gọi mười kết quả dài rồi đòi thêm hai mươi lượt tốn gấp trăm lần việc thường, và hắn gửi được cả nghìn việc như vậy.\nCách phòng: đếm đô la theo từng người dùng và từng ngày, không chỉ theo từng lượt chạy (Bài 6.4 và 9.4), và mỗi tuần xem lại một phần trăm lượt chạy đắt nhất.'),
  ],
  lab: { phut: 30, viec: [
    ['Write `bill(answers, prices)`. `answers` are the `usage` fields of a run as the maker sends them (the two cache fields may be missing); `prices` are four dollar amounts for a million tokens: new, written, read, out. Result: the dollars, rounded to 6 places.', 'Viết `bill(answers, prices)`. `answers` là các trường `usage` của một lượt chạy, đúng như hãng gửi (hai trường bộ đệm có thể thiếu); `prices` là bốn mức đô la cho một triệu token: mới, ghi, đọc, ra. Kết quả: số đô la, làm tròn 6 chữ số.'],
    ['Write `cheaper(a, b, harm)`: `a` and `b` are pairs (dollars per run, share of right runs), `harm` is what a wrong run costs. Return `"a"`, `"b"` or `"same"` by the expected costs of a run: price plus harm times share of failures. Differences below 0.000001 count as the same.', 'Viết `cheaper(a, b, harm)`: `a` và `b` là cặp (đô la mỗi lượt, tỉ lệ lượt đúng), `harm` là cái giá của một lượt sai. Trả về `"a"`, `"b"` hoặc `"same"` theo chi phí dự kiến của một lượt: giá cộng thiệt hại nhân tỉ lệ hỏng. Chênh dưới 0.000001 thì coi như bằng.'],
  ], dat: ['your functions give the output below.', 'các hàm của bạn ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '9-1-lab', tep: { 'my_bill.py': `
FIELDS = ("input_tokens", "cache_creation_input_tokens",
          "cache_read_input_tokens", "output_tokens")


def bill(answers: list[dict], prices: tuple[float, float, float, float]) -> float:
    total = sum(
        answer.get(field, 0) * price
        for answer in answers
        for field, price in zip(FIELDS, prices)
    )
    return round(total / 1_000_000, 6)


def cheaper(a: tuple[float, float], b: tuple[float, float], harm: float) -> str:
    cost_a, cost_b = (price + harm * (1 - right) for price, right in (a, b))
    if abs(cost_a - cost_b) < 0.000001:
        return "same"
    return "a" if cost_a < cost_b else "b"
`, 'try_my_bill.py': `
#---
from my_bill import bill, cheaper

SONNET = (2.00, 2.50, 0.10, 10.00)
first = {"input_tokens": 40, "cache_creation_input_tokens": 2000,
         "cache_read_input_tokens": 0, "output_tokens": 100}
second = {"input_tokens": 60, "cache_creation_input_tokens": 0,
          "cache_read_input_tokens": 2000, "output_tokens": 50}
print(bill([first], SONNET), bill([first, second], SONNET), bill([], SONNET))
print(bill([{"input_tokens": 1_000_000, "output_tokens": 0}], SONNET))
SMALL, LARGE = (0.001, 0.97), (0.014, 0.99)
print(cheaper(SMALL, LARGE, 0.10), cheaper(SMALL, LARGE, 10),
      cheaper(SMALL, SMALL, 5))
` }, lenh: 'uv run try_my_bill.py' })] },
  tu: [['usage', 'The field of an answer that says what is charged.', 'Trường trong câu trả lời cho biết tính tiền những gì.', 'mức dùng'], ['cost per right job', 'All the money, divided by what succeeded.', 'Toàn bộ số tiền, chia cho những việc thành công.', 'giá mỗi việc đúng']],
  chot: [['Not dollars per token, but dollars per right job.', 'Không phải đô la mỗi token, mà là đô la mỗi việc đúng.'], ['`input_tokens` is only the new part.', '`input_tokens` chỉ là phần mới.'], ['Prompt and tools are paid for in every round.', 'Lời dặn và tool phải trả tiền ở mọi lượt.']],
  nguon: [['Claude: Pricing', ['Prices, cache, batches, tokens for tools.', 'Giá, bộ đệm, gói xử lý, token cho tool.'], `${DOC}/about-claude/pricing`], ['Claude: Prompt caching', ['Which field counts what.', 'Trường nào đếm cái gì.'], `${DOC}/build-with-claude/prompt-caching`]],
  lien: [[['RAG 9.4', 'RAG 9.4'], ['The same calculation for search: embeddings, storage, rerank.', 'Cũng phép tính này cho tìm kiếm: embedding, lưu trữ, rerank.'], '/courses/rag-vector-search/learn?lessonSlug=rag-9-4-chi-phi-quy-mo']],
});

const B2 = bai({
  so: '9.2', slug: 'agt-9-2-giam-chi-phi', ten: ['Reducing cost: caching, cheaper sub-steps, early exit', 'Giảm chi phí: cache, bước phụ dùng model rẻ, thoát sớm'],
  h2: ['Pay a twentieth for what you have sent before', 'Trả một phần hai mươi cho thứ đã gửi rồi'],
  moTa: 'Bộ đệm lời hỏi trong vòng lặp agent: bật bằng một dòng, tiết kiệm bao nhiêu còn tuỳ mô hình suy nghĩ dài hay ngắn; ba điều kiện và những thứ phá hỏng nó; vì sao cắt lịch sử ở mỗi lượt có thể đắt hơn để nguyên; chọn mô hình rẻ cho đúng bước; làm sau nửa đêm với nửa giá; bớt một lượt; và thứ tự nên thử.',
  lead: ['The request of round 5 begins exactly like that of round 4. The maker can remember this beginning, and then it costs a tenth or a twentieth. For an agent that sends the same thing again and again, this is the greatest saving of all, and it changes not a word of what the model sees.', 'Yêu cầu của lượt 5 mở đầu giống hệt yêu cầu của lượt 4. Nhà cung cấp nhớ được phần mở đầu đó, và khi ấy nó chỉ tốn một phần mười hay một phần hai mươi. Với một agent cứ gửi đi gửi lại cùng một thứ, đây là khoản tiết kiệm lớn nhất, mà không đổi một chữ nào mô hình nhìn thấy.'],
  khoi: [
    h('1. The cache', '1. Bộ đệm'),
    p('With Claude one line in the request switches it on (automatic caching, as of 24 December 2026): `"cache_control": {"type": "ephemeral"}` at the top level, next to `model`. In our `claude.py` this would be one more entry in the dict. We have not called it with a key; what follows is calculated.', 'Với Claude, một dòng trong yêu cầu là bật được (automatic caching, tính tới 24/12/2026): `"cache_control": {"type": "ephemeral"}` ở tầng ngoài cùng, cạnh `model`. Trong `claude.py` của ta, đó là thêm một mục vào dict. Chúng tôi chưa gọi thử bằng khoá; những gì dưới đây là tính ra.'),
    chay({ id: '9-2-dem', co: TIEN, tep: { 'with_cache.py': `
from bill import Usage, dollars, estimate
from recorded import runs

print("what the cache saves, calculated; tokens of thinking per round:")
print(f"{'':<19}{'0':>7}{'1,000':>7}{'3,000':>7}")
for jobs in ("tasks", "long"):
    for model in ("haiku 5.5", "sonnet 5.6"):
        rows = runs(jobs=jobs, model=model, version="as in the course")
        line = f"{jobs:<7}{model:<12}"
        for think in (0, 1000, 3000):
            plain, cached = (
                dollars(model, sum((u for r in rows
                                    for u in estimate(r, cache, think)), Usage()))
                for cache in (False, True))
            line += f"{1 - cached / plain:>7.0%}"
        print(line)
` }, lenh: 'uv run with_cache.py' }),
    hinh(`
             read from the cache                    written to it
   round 1                                          [tools│prompt│job]
   round 2   [tools│prompt│job]                     [call│result]
   round 3   [tools│prompt│job│call│result]         [call│result]
             └── the longer this part, the greater the saving

   with a clock in the prompt:
   round 3   [tools]                                [PROMPT│job│call│...
                                                    everything once more
`, `
             đọc từ bộ đệm                          ghi vào bộ đệm
   lượt 1                                           [tool│lời dặn│đề bài]
   lượt 2    [tool│lời dặn│đề bài]                  [gọi│kết quả]
   lượt 3    [tool│lời dặn│đề bài│gọi│kết quả]      [gọi│kết quả]
             └── phần này càng dài thì càng tiết kiệm

   có đồng hồ trong lời dặn:
   lượt 3    [tool]                                 [LỜI DẶN│đề bài│gọi│...
                                                    ghi lại hết lần nữa
`),
    p('Between a twelfth and a half, for one line. It depends on how long the model thinks: thinking is paid for as output, and the cache does not touch it. (0, 1,000 and 3,000 are assumptions.) What holds at every level: it always saves something, more in long jobs than in short ones, and your own `usage` tells you how much. Writing costs a quarter more than ordinary input, so the cache is worth it from the first time that the text is read again within five minutes. A run of a single round would become dearer. (Another saving is not in the table: prompt and tools are the same for **all** jobs. If the next job comes within five minutes, it reads them from the cache too, provided a second mark stands behind them.)', 'Từ một phần mười hai tới một nửa, chỉ nhờ một dòng. Bao nhiêu còn tuỳ mô hình suy nghĩ dài hay ngắn: suy nghĩ tính tiền như đầu ra, và bộ đệm không giảm được phần đó. (0, 1.000 và 3.000 là giả định.) Điều đúng ở mọi mức: lúc nào cũng tiết kiệm được, việc dài được nhiều hơn việc ngắn, và `usage` của chính bạn cho biết là bao nhiêu. Ghi vào bộ đệm đắt hơn đầu vào thường một phần tư, nên bộ đệm có lời ngay từ lần đầu đoạn chữ được đọc lại trong vòng năm phút. Lượt chạy chỉ có một vòng thì lại đắt lên. (Còn một khoản tiết kiệm không có trong bảng: lời dặn và tool giống nhau ở **mọi** việc. Nếu việc tiếp theo tới trong vòng năm phút thì nó cũng đọc chúng từ bộ đệm, miễn là có một dấu thứ hai đặt ngay sau chúng.)'),
    p('Three conditions: the beginning must be **identical** character by character; it must have a minimum length (512 tokens with the three models of our table); and it must be used again soon (5 minutes, or 1 hour for double the input price). From its mark the cache looks back at most 20 places for something that has been stored; with the API of Claude itself a group of calls made at the same time counts as **one** place, on other platforms this may differ. So put a second mark behind the prompt: then at least that part is always found. The order in the request is: tools, prompt, conversation. Whoever changes something in front loses everything behind it:', 'Ba điều kiện: phần mở đầu phải **giống hệt** từng ký tự; phải dài tối thiểu (512 token với ba mô hình trong bảng của ta); và phải được dùng lại sớm (5 phút, hoặc 1 giờ với giá gấp đôi đầu vào). Từ chỗ đặt dấu, bộ đệm chỉ dò ngược tối đa 20 chỗ để tìm phần đã cất; với API của chính Claude thì một nhóm lời gọi cùng lúc tính là **một** chỗ, ở nền tảng khác có thể không như vậy. Vì vậy hãy đặt thêm một dấu ngay sau lời dặn: ít nhất phần đó luôn được tìm thấy. Thứ tự trong yêu cầu là: tool, lời dặn, hội thoại. Ai sửa thứ gì ở phía trước thì mất hết phần phía sau:'),
    ul(['a clock with seconds in the prompt, so that no two requests are alike;', 'một chiếc đồng hồ có cả giây trong lời dặn, thế là không có hai yêu cầu nào giống nhau;'],
      ['tools in a different order, for example from a `set`;', 'tool xếp theo thứ tự khác nhau, ví dụ lấy từ một `set`;'],
      ['the name of the customer in the first line of the prompt, instead of in the job;', 'tên khách ở dòng đầu của lời dặn, thay vì nằm trong đề bài;'],
      ['old results that are shortened in every round (Lesson 4.1).', 'các kết quả cũ bị rút gọn lại ở mỗi lượt (Bài 4.1).']),
    h('2. Shortening or caching?', '2. Rút gọn hay dùng bộ đệm?'),
    p('The last point is a real conflict: Chapter 4 wants a short desk, the cache wants an unchanged one. Let us calculate a job of 25 rounds, in which each round adds 800 tokens, of which 600 could be thrown away later:', 'Điểm cuối là một mâu thuẫn thật: Chương 4 muốn cái bàn gọn, bộ đệm muốn cái bàn không đổi. Ta tính thử một việc 25 lượt, mỗi lượt thêm 800 token, trong đó 600 về sau có thể bỏ:'),
    chay({ id: '9-2-cat', co: TIEN, tep: { 'tidy_or_cache.py': `
from bill import FIXED, Usage, dollars

ROUNDS, ADDS, WASTE = 25, 800, 600


def plan(tidy_every: int, cache: bool) -> float:
    """⟦dollars for one job; old results are shortened every so many rounds|||đô la cho một việc; cứ chừng ấy lượt thì rút gọn các kết quả cũ⟧"""
    total, desk, waste, known = Usage(), FIXED, 0, 0
    for number in range(1, ROUNDS + 1):
        if cache:
            total += Usage(written=desk - known, read=known)
            known = desk
        else:
            total += Usage(new=desk)
        desk, waste = desk + ADDS, waste + WASTE
        if tidy_every and number % tidy_every == 0:
            desk, waste = desk - waste, 0
            known = FIXED  # ⟦everything behind the prompt has to be written anew|||mọi thứ sau lời dặn phải ghi lại từ đầu⟧
    return dollars("sonnet 5.6", total)


print(f"{'tidy up old results':<22}no cache   cache")
for name, every in (("never", 0), ("every round", 1), ("every 5 rounds", 5),
                    ("once, after round 12", 12)):
    print(f"{name:<22}{plan(every, False):>8.3f}{plan(every, True):>8.3f}")
` }, lenh: 'uv run tidy_or_cache.py' }),
    p('Without a cache, tidying up in every round is best. With a cache it is the **worst** of the four: it saves tokens for a twentieth of the price and has to write everything behind the prompt again, for more than the full price. Never, now and then, or once are almost the same, and all cheaper than the best way without a cache. (Calculated for Sonnet 5.6, input only and without thinking, which adds the same to all four, with a mark behind the prompt so that at least this part survives. With other numbers the order can be different; change the first line and look.)', 'Không có bộ đệm thì dọn ở mỗi lượt là tốt nhất. Có bộ đệm thì đó lại là cách **tệ nhất** trong bốn cách: nó tiết kiệm những token chỉ tốn một phần hai mươi giá, để rồi phải ghi lại mọi thứ sau lời dặn với giá cao hơn giá thường. Không dọn, thỉnh thoảng dọn, hay dọn một lần thì gần như nhau, và đều rẻ hơn cách tốt nhất khi không có bộ đệm. (Tính cho Sonnet 5.6, chỉ phần đầu vào và chưa có suy nghĩ, thứ cộng thêm như nhau cho cả bốn cách, có một dấu sau lời dặn để ít nhất phần đó còn giữ được. Với số khác thì thứ tự có thể khác; đổi dòng đầu rồi xem.)'),
    p('So the reason to tidy up is no longer the money. It is the question of Lesson 4.1: does the model still find what it needs?', 'Vậy lý do để dọn bàn không còn là tiền nữa. Nó là câu hỏi ở Bài 4.1: mô hình có còn tìm được thứ nó cần không?'),
    h('3. The other levers', '3. Những cần gạt khác'),
    bang([['Lever', 'Cần gạt'], ['When', 'Khi nào'], ['Mind', 'Để ý']],
      [['**A round less.** Tools in one go, a tool that does two things that always belong together (Lesson 2.2)', '**Bớt một lượt.** Gọi nhiều tool một lần, một tool làm hai việc luôn đi cùng nhau (Bài 2.2)'], ['always first', 'luôn thử trước'], ['it also saves time', 'tiết kiệm cả thời gian']],
      [['**A cheaper model for a step.** Sorting, reading out, checking a form', '**Mô hình rẻ hơn cho một bước.** Phân loại, đọc ra dữ liệu, kiểm một tờ phiếu'], ['the step has a test of its own', 'bước đó có phép thử riêng'], ['the cache belongs to one model; changing it in the middle of a run starts from zero', 'bộ đệm thuộc về một mô hình; đổi giữa lượt chạy là bắt đầu lại từ số không']],
      [['**No model at all.** The recipe of Lesson 0.2', '**Không dùng mô hình.** Công thức ở Bài 0.2'], ['the order of the steps is known', 'biết trước thứ tự các bước'], ['two thirds of our jobs and more', 'hơn hai phần ba số việc của ta']],
      [['**In a batch**, at half the price', '**Gửi theo gói**, nửa giá'], ['nobody is waiting: reports, judges, sets of jobs', 'không ai đang chờ: báo cáo, chấm điểm, bộ việc'], ['one round per batch; unsuitable for a loop', 'mỗi gói một lượt; không hợp với vòng lặp']],
      [['**Stop early** when the answer is there', '**Dừng sớm** khi đã có câu trả lời'], ['questions with one fact', 'câu hỏi chỉ cần một dữ kiện'], ['“check everything twice” in the prompt does the opposite', 'câu “kiểm lại mọi thứ hai lần” trong lời dặn làm điều ngược lại']]),
    p('The order in which we would try: the recipe, the cache, a round less, the cheaper model. Only the cache cannot make the answers worse. After the other three you run your set of jobs (Chapter 7).', 'Thứ tự chúng tôi sẽ thử: công thức, bộ đệm, bớt một lượt, mô hình rẻ hơn. Riêng bộ đệm không thể làm câu trả lời kém đi. Sau ba cái còn lại thì phải chạy bộ việc (Chương 7).'),
    bay(['the cache for answers', 'cất cả câu trả lời'], '“The same question, so the same answer from yesterday” sounds like the same idea and is another one. Our prompt cache changes nothing about the result. A stored **answer** can be old: “SM-1006 is waiting” was right yesterday. Store results of tools only if you know until when they are true.', '“Cùng câu hỏi thì lấy câu trả lời hôm qua” nghe giống ý trên mà là chuyện khác. Bộ đệm lời hỏi không làm đổi kết quả. Còn một **câu trả lời** cất sẵn thì có thể đã cũ: “SM-1006 đang chờ” là đúng của hôm qua. Chỉ cất kết quả tool khi bạn biết nó còn đúng tới lúc nào.'),
    kexau('A cache of your own that is shared by all customers is a leak: whoever asks the same question gets the answer of somebody else, perhaps with a name in it.\nDefence: the owner belongs into the key of every stored result, exactly as in Lesson 4.4. If the key has no owner, only things may lie there that everybody may see.', 'Bộ đệm do bạn tự làm mà dùng chung cho mọi khách là một chỗ rò: ai hỏi cùng câu thì nhận câu trả lời của người khác, có khi kèm cả tên.\nCách phòng: chủ sở hữu phải nằm trong khoá của mọi kết quả được cất, đúng như Bài 4.4. Khoá không có chủ thì chỉ được cất những thứ ai cũng được xem.'),
  ],
  lab: { phut: 35, viec: [
    ['Write `same_start(a, b)`: how many blocks at the beginning of two requests are identical. A request is a list of texts (tools, prompt, then the conversation).', 'Viết `same_start(a, b)`: hai yêu cầu có bao nhiêu khối giống hệt nhau ở phần đầu. Một yêu cầu là một danh sách đoạn chữ (tool, lời dặn, rồi hội thoại).'],
    ['Write `cached(requests)`: for each request the number of **characters** that can be read from the cache, if the whole of the previous request has been stored. The first one reads 0.', 'Viết `cached(requests)`: với mỗi yêu cầu, số **ký tự** đọc được từ bộ đệm, nếu cả yêu cầu ngay trước đó đã được cất. Yêu cầu đầu tiên đọc 0.'],
    ['Write `culprit(requests)`: the position of the first block that has spoiled the cache of a later request, that is, which stood in the previous request and stands there differently now. `None` if there is none.', 'Viết `culprit(requests)`: vị trí của khối đầu tiên đã làm hỏng bộ đệm của một yêu cầu sau, tức là nó có trong yêu cầu trước mà giờ đã khác đi. `None` nếu không có.'],
  ], dat: ['your functions give the output below.', 'các hàm của bạn ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '9-2-lab', tep: { 'cache_doctor.py': `
from itertools import pairwise


def same_start(a: list[str], b: list[str]) -> int:
    count = 0
    for one, other in zip(a, b):
        if one != other:
            break
        count += 1
    return count


def cached(requests: list[list[str]]) -> list[int]:
    found = [
        sum(len(block) for block in now[:same_start(before, now)])
        for before, now in pairwise(requests)
    ]
    return [0, *found] if requests else []


def culprit(requests: list[list[str]]) -> int | None:
    for before, now in pairwise(requests):
        same = same_start(before, now)
        if same < len(before):
            return same
    return None
`, 'try_cache_doctor.py': `
#---
from cache_doctor import cached, culprit, same_start

good = [["tools", "prompt", "job"], ["tools", "prompt", "job", "call", "result"],
        ["tools", "prompt", "job", "call", "result", "call 2"]]
clock = [["tools", "22:00:01", "job"], ["tools", "22:00:09", "job", "call"]]
tidy = [["tools", "prompt", "job", "long result"],
        ["tools", "prompt", "job", "short", "call"]]
print(same_start(good[0], good[1]), same_start(clock[0], clock[1]))
for requests in (good, clock, tidy, [["a"]], []):
    print(cached(requests), culprit(requests))
` }, lenh: 'uv run try_cache_doctor.py' })] },
  tu: [['prompt caching', 'The maker keeps the beginning of a request that has already been processed.', 'Nhà cung cấp giữ lại phần đầu của yêu cầu đã xử lý rồi.', 'bộ đệm lời hỏi'], ['prefix', 'The part from the first character to the first difference.', 'Phần từ ký tự đầu tới chỗ khác nhau đầu tiên.', 'phần đầu chung'], ['batch', 'Many requests at once, answer later, half the price.', 'Nhiều yêu cầu một lúc, trả lời sau, nửa giá.', 'gói xử lý']],
  chot: [['The constant in front, the changing behind, and nothing touched in between.', 'Thứ cố định trước, thứ thay đổi sau, và đừng đụng vào ở giữa.'], ['Tidy up rarely and thoroughly, not a little in each round.', 'Dọn thưa mà dọn kỹ, đừng mỗi lượt dọn một ít.'], ['The cache cannot spoil anything. Everything else is measured first.', 'Bộ đệm không làm hỏng được gì. Mọi thứ khác thì phải đo trước.']],
  nguon: [['Claude: Prompt caching', ['Switching on, minimum lengths, what spoils it.', 'Cách bật, độ dài tối thiểu, điều gì phá hỏng nó.'], `${DOC}/build-with-claude/prompt-caching`], ['Claude: Batch processing', ['Half the price for what can wait.', 'Nửa giá cho việc đợi được.'], `${DOC}/build-with-claude/batch-processing`]],
});

const B3 = bai({
  so: '9.3', slug: 'agt-9-3-do-tre', ten: ['Latency: parallel tool calls and streaming progress', 'Độ trễ: gọi tool song song và stream tiến trình'],
  h2: ['Four lookups, one wait', 'Bốn lần tra, một lần chờ'],
  moTa: 'Thời gian của một lượt chạy đi đâu; hai mô hình thật gói trung bình năm lời gọi vào một lượt ở các việc dài; chạy những lời gọi chỉ đọc cùng lúc và những lời gọi thay đổi lần lượt; một tool treo không được kéo cả lượt chạy theo; và báo tiến trình bằng câu chữ của bạn, không phải của mô hình.',
  lead: ['Somebody stands at the counter and asks where the parcel is. Eight seconds of silence are long. There are three ways out: do less, do things at the same time, or at least say what you are doing. The first one was Chapter 2.', 'Có người đứng ở quầy hỏi đơn hàng đâu rồi. Tám giây im lặng là dài. Có ba lối ra: làm ít đi, làm nhiều thứ cùng lúc, hoặc ít ra cũng nói mình đang làm gì. Lối thứ nhất là Chương 2.'],
  khoi: [
    h('1. Where the time goes', '1. Thời gian đi đâu'),
    p('A run waits for the model once per round and for the tools in between. The calls of one round can overlap, the rounds cannot: round 3 needs what round 2 has found. So count rounds before you count calls. This is what the recorded runs look like:', 'Một lượt chạy chờ mô hình mỗi vòng một lần, và chờ các tool ở giữa. Các lời gọi trong cùng một vòng có thể chồng lên nhau, các vòng thì không: vòng 3 cần thứ vòng 2 tìm ra. Vậy hãy đếm số vòng trước khi đếm số lời gọi. Các lượt chạy đã ghi trông như sau:'),
    chay({ id: '9-3-luot', co: GHI, tep: { 'calls_and_rounds.py': `
from recorded import runs

print("mean per run         calls   rounds with tools   calls in one round")
for jobs in ("tasks", "long"):
    for model in ("haiku 5.5", "sonnet 5.6"):
        rows = runs(jobs=jobs, model=model, version="as in the course")
        calls = sum(row["calls"] for row in rows)
        rounds = sum(sum(size > 0 for size in row["got"]) for row in rows)
        print(f"{jobs:<7}{model:<12}{calls / len(rows):>7.1f}"
              f"{rounds / len(rows):>20.1f}{calls / rounds:>21.1f}")
` }, lenh: 'uv run calls_and_rounds.py' }),
    p('In the long jobs both models ask for **five things at once**, without having been told to. Nine parcels are looked up in one round, not in nine. This is why seventeen calls fit into three rounds. If your program runs such a round one call after the other, it gives away what the model has offered.', 'Ở các việc dài, cả hai mô hình đều xin **năm thứ một lúc**, dù không ai bảo. Chín đơn được tra trong một vòng, không phải chín vòng. Vì vậy mười bảy lời gọi nằm gọn trong ba vòng. Nếu chương trình của bạn chạy một vòng như thế theo kiểu xong cái này mới tới cái kia thì nó bỏ phí thứ mà mô hình đã dọn sẵn.'),
    p('(We give no seconds. Ours were measured through another program, on a busy machine, and would say nothing about yours. Your trace from Lesson 8.3 has a field `seconds` for every span: there you see whether the model or the tools let you wait.)', '(Chúng tôi không đưa ra số giây. Số của chúng tôi đo xuyên qua một chương trình khác, trên một máy đang bận, và không nói gì về máy của bạn. Vết chạy ở Bài 8.3 có trường `seconds` cho từng đoạn: nhìn vào đó là biết đang phải chờ mô hình hay chờ tool.)'),
    h('2. Reading together, changing one after the other', '2. Đọc thì cùng lúc, thay đổi thì lần lượt'),
    chay({ id: '9-3-cung', co: ['world.py', 'tools.py', 'turns.py', 'wire.py', 'claude.py', 'gpt.py', 'model.py', 'claim.py', 'loop.py'], tep: { 'together.py': `
from collections.abc import Callable
from concurrent.futures import ThreadPoolExecutor
from time import monotonic

from turns import Call, Result

READS = {"find_parcel", "search_parcels", "list_drivers", "read_rules"}


def use_all(
    calls: list[Call], use: Callable[[Call], Result], patience: float = 10
) -> list[Result]:
    """⟦reading tools side by side, all others alone; results in the old order|||tool chỉ đọc chạy cạnh nhau, còn lại chạy một mình; kết quả giữ thứ tự cũ⟧"""
    results: list[Result] = []
    pool = ThreadPoolExecutor(8)
    try:
        waiting = []
        for call in [*calls, None]:
            if call and call.name in READS:
                waiting.append((call, pool.submit(use, call)))
                continue
            end = monotonic() + patience  # ⟦one clock for the whole group|||một đồng hồ chung cho cả nhóm⟧
            for asked, future in waiting:
                try:
                    left = max(0, end - monotonic())
                    results.append(future.result(timeout=left))
                except TimeoutError:
                    text = f"Error: {asked.name} took too long; try once more"
                    results.append(Result(asked, text, error=True))
            waiting = []
            if call:
                results.append(use(call))
        return results
    finally:
        pool.shutdown(wait=False)  # ⟦do not wait for the one that hangs|||đừng đợi cái đang treo⟧
`, 'race_tools.py': `
import sqlite3
import time
from pathlib import Path

from loop import use
from together import use_all
from turns import Call, Result
from world import open_night

Path("race_tools.db").unlink(missing_ok=True)
open_night("race_tools.db").close()


def slow(call: Call) -> Result:
    """⟦like a real database far away; each thread has a connection of its own|||giống một kho thật ở xa; mỗi luồng có kết nối riêng⟧"""
    time.sleep(2 if call.arguments.get("code") == "SM-1404" else 0.3)
    db = sqlite3.connect("race_tools.db")
    db.row_factory = sqlite3.Row
    try:
        with db:
            return use(db, call)
    finally:
        db.close()


codes = ["SM-1001", "SM-1002", "SM-1003", "SM-1004", "SM-1005", "SM-1006"]
calls = [Call(str(i), "find_parcel", {"code": c}) for i, c in enumerate(codes)]
begin = time.monotonic()
one_by_one = [slow(call) for call in calls]
middle = time.monotonic()
together = use_all(calls, slow)
end = time.monotonic()
print("same results, same order:", one_by_one == together)
print("less than half the time:", end - middle < (middle - begin) / 2)

mixed = [
    Call("a", "find_parcel", {"code": "SM-1001"}),
    Call("b", "find_parcel", {"code": "SM-1404"}),  # ⟦this one hangs|||cái này bị treo⟧
    Call("c", "assign_driver", {"code": "SM-1001", "driver": "D01"}),
    Call("d", "find_parcel", {"code": "SM-1001"}),
]
for result in use_all(mixed, slow, patience=1):
    print(result.call.id, result.text[:62])
print("d sees the driver:", '"driver": "D01"' in use_all(mixed[-1:], slow)[0].text)
` }, lenh: 'uv run race_tools.py' }),
    hinh(`
   one after the other     a ███  b ███  c ██  d ███
                           ─────────────────────────▶ time

   as in use_all           a ███
                           b ███
                                │ c ██ │
                                       │ d ███
                           ───────────────────▶
                                wall: c changes something
`, `
   lần lượt                a ███  b ███  c ██  d ███
                           ─────────────────────────▶ thời gian

   như trong use_all       a ███
                           b ███
                                │ c ██ │
                                       │ d ███
                           ───────────────────▶
                                bức tường: c thay đổi dữ liệu
`),
    p('Look at the order. Calls `a` and `b` run together, then `c` alone, and only then `d`, which has to see what `c` has changed. A tool that changes something is a wall: nothing overtakes it. This is dull and right.', 'Hãy nhìn thứ tự. Lời gọi `a` và `b` chạy cùng nhau, rồi `c` chạy một mình, xong mới tới `d`, vì `d` phải thấy thứ `c` vừa đổi. Tool nào thay đổi dữ liệu là một bức tường: không gì được vượt qua nó. Cách này tẻ nhạt và đúng.'),
    p('Two duties towards the maker: **all results of a round go back in one single message**, each with the id of its call, and a missing one is an error. That is why `b` gets a sentence instead of nothing. The thread that hangs is not dead, by the way; Python cannot kill it. It is only not waited for any longer. (When the program ends, Python does wait for it after all.) For tools over the network, therefore, always set a timeout **in** the tool too.', 'Có hai điều phải giữ với nhà cung cấp: **mọi kết quả của một vòng gửi lại trong đúng một tin**, mỗi cái kèm mã lời gọi của nó, và thiếu một cái là lỗi. Vì vậy `b` nhận một câu thay vì không có gì. Nhân tiện, luồng bị treo chưa chết; Python không giết được nó. Ta chỉ thôi không đợi nó nữa. (Tới lúc chương trình kết thúc thì Python vẫn đợi nó xong.) Vì vậy với tool đi qua mạng, luôn đặt hạn giờ **ngay trong** tool.'),
    h('3. Say what you are doing', '3. Nói mình đang làm gì'),
    chay({ id: '9-3-bao', co: ['turns.py'], tep: { 'progress.py': `
from collections.abc import Iterator

from turns import Call

SAYS = {
    "find_parcel": "Đang xem đơn {code}",
    "read_rules": "Đang đọc quy định",
    "request_refund": "Đang gửi đề nghị hoàn cước cho đơn {code}",
}


def progress(rounds: list[list[Call]]) -> Iterator[str]:
    """⟦our own sentences; the model does not get to write on the screen|||câu chữ của ta; mô hình không được viết lên màn hình⟧"""
    last = ""
    for calls in rounds:
        for call in calls:
            says = SAYS.get(call.name, "Đang làm việc").format(**call.arguments)
            if says != last:
                yield says + "…"
            last = says
    yield "Đang viết câu trả lời…"


for text in progress([
    [Call("1", "find_parcel", {"code": "SM-1006"}),
     Call("2", "read_rules", {"topic": "hoan-tien"})],
    [Call("3", "read_rules", {"topic": "tin-nhan"})],
    [Call("4", "request_refund", {"code": "SM-1006", "amount": 9000,
                                  "reason": "customer threatens to sue"})],
]):
    print(text)
` }, lenh: 'uv run progress.py' }),
    p('Progress is no decoration. It lets a person stop the run at the moment when “SM-1007” appears although they meant SM-1006. And it does not shorten anything: if you may choose between progress and a round less, take the round less. (Text that appears word by word, streaming, helps with the last answer. It does not help while tools are running.)', 'Báo tiến trình không phải để trang trí. Nó cho phép người dùng dừng lại đúng lúc thấy hiện “SM-1007” trong khi họ định nói SM-1006. Và nó không làm gì ngắn đi: nếu được chọn giữa báo tiến trình và bớt một vòng, hãy bớt một vòng. (Chữ hiện dần từng từ, tức streaming, có ích ở câu trả lời cuối. Nó không giúp gì trong lúc tool đang chạy.)'),
    bay(['everything in parallel', 'cái gì cũng song song'], 'Two `assign_driver` at the same time both read “30 kg free” and both load. The database of Lesson 6.4 has shown how that ends. Only tools of which you **know** that they change nothing stand in `READS`; a new tool is not in it, until somebody puts it there.', 'Hai `assign_driver` cùng lúc đều đọc thấy “còn 30 kg” và đều xếp hàng lên. Cái kho ở Bài 6.4 đã cho thấy kết cục. Chỉ những tool mà bạn **biết chắc** không đổi gì mới nằm trong `READS`; tool mới thì chưa có trong đó, cho tới khi có người thêm vào.'),
    kexau('The arguments on the screen are text of the model, and the model has read text of strangers. In the last call above the reason says “customer threatens to sue”. In our version it does not appear, because the sentence uses only the code.\nDefence: templates of your own, with few fields, each of them checked. Never print `call.arguments`.', 'Tham số hiện lên màn hình là chữ của mô hình, mà mô hình thì đã đọc chữ của người lạ. Ở lời gọi cuối phía trên, lý do ghi “customer threatens to sue”. Trong bản của ta nó không hiện ra, vì câu mẫu chỉ dùng mã đơn.\nCách phòng: câu mẫu của riêng bạn, ít ô trống, ô nào cũng được kiểm. Đừng bao giờ in `call.arguments`.'),
  ],
  lab: { phut: 35, viec: [
    ['Write `duration(rounds)`: how long does a run take if in every round the model comes first and then the tools? Each round is a pair: seconds of the model, and a list of `(reads, seconds)`. Reading tools next to each other run at the same time, all others alone (as in `use_all`).', 'Viết `duration(rounds)`: một lượt chạy mất bao lâu nếu ở mỗi vòng mô hình chạy trước rồi tới các tool? Mỗi vòng là một cặp: số giây của mô hình, và một danh sách `(reads, seconds)`. Các tool chỉ đọc đứng cạnh nhau thì chạy cùng lúc, còn lại chạy một mình (như `use_all`).'],
    ['Write `saved(rounds)`: how many seconds this saves compared with all tools one after the other. Round to 2 places.', 'Viết `saved(rounds)`: cách này tiết kiệm bao nhiêu giây so với chạy mọi tool lần lượt. Làm tròn 2 chữ số.'],
  ], dat: ['your functions give the output below.', 'các hàm của bạn ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '9-3-lab', tep: { 'clock.py': `
from itertools import groupby

type Round = tuple[float, list[tuple[bool, float]]]


def tools_time(tools: list[tuple[bool, float]]) -> float:
    total = 0.0
    for reads, group in groupby(tools, key=lambda tool: tool[0]):
        times = [seconds for _, seconds in group]
        total += max(times) if reads else sum(times)
    return total


def duration(rounds: list[Round]) -> float:
    return round(sum(model + tools_time(tools) for model, tools in rounds), 2)


def saved(rounds: list[Round]) -> float:
    plain = sum(model + sum(s for _, s in tools) for model, tools in rounds)
    return round(plain - duration(rounds), 2)
`, 'try_clock.py': `
#---
from clock import duration, saved

R, W = True, False
run = [(1.5, [(R, 0.2), (R, 0.4), (R, 0.3)]), (1.0, [(W, 0.2), (W, 0.2)]),
       (2.0, [])]
print(duration(run), saved(run))
print(duration([(1, [(R, 1), (W, 1), (R, 1), (R, 2)])]), duration([]), saved([]))
` }, lenh: 'uv run try_clock.py' })] },
  tu: [['latency', 'How long somebody waits.', 'Người ta phải chờ bao lâu.', 'độ trễ'], ['parallel tool calls', 'Several wishes in one turn of the model.', 'Nhiều lời gọi trong một lượt của mô hình.', 'gọi tool song song'], ['timeout', 'The moment from which one no longer waits.', 'Thời điểm mà từ đó ta thôi không đợi nữa.', 'hạn giờ']],
  chot: [['Rounds make the waiting, calls in one round can overlap.', 'Số vòng tạo ra thời gian chờ, các lời gọi trong một vòng thì chồng lên nhau được.'], ['Reading together, changing alone, results in the old order.', 'Đọc cùng lúc, thay đổi một mình, kết quả theo thứ tự cũ.'], ['On the screen stand your sentences, not those of the model.', 'Trên màn hình là câu chữ của bạn, không phải của mô hình.']],
  nguon: [['Claude: Parallel tool use', ['Which calls may overlap, and how the results go back.', 'Lời gọi nào được chồng lên nhau, và gửi kết quả lại ra sao.'], `${DOC}/agents-and-tools/tool-use/parallel-tool-use`]],
  lien: [[['Python 9.2', 'Python 9.2'], ['The same with asyncio: gather and tasks.', 'Cũng việc này bằng asyncio: gather và task.'], '/courses/python/learn?lessonSlug=py-9-2-gather-task'], [['Python 9.5', 'Python 9.5'], ['Why threads suffice here.', 'Vì sao ở đây dùng luồng là đủ.'], '/courses/python/learn?lessonSlug=py-9-5-thread-process-gil']],
});

const B4 = bai({
  so: '9.4', slug: 'agt-9-4-tran-an-toan', ten: ['Setting hard limits before production', 'Đặt trần cứng trước khi lên production'],
  h2: ['A limit that nobody notices, until it is needed', 'Cái trần không ai để ý, cho tới lúc cần'],
  moTa: 'Lấy trần từ các lượt chạy thật thay vì đoán: trần năm lượt sẽ chặn oan bao nhiêu việc, trần mười hai thì sao; giữ chỗ trước khi tiêu, vì phanh kiểm sau lúc nào cũng trễ một lượt; trần theo người dùng và theo ngày; khi chạm trần thì nói gì; và tỉ lệ chạm trần là một phép đo sức khoẻ.',
  lead: ['You have already built brakes: for a run in Lesson 1.3, for a night in 6.4. What is still missing are the numbers. Too low, and good work is cut off. Too high, and you learn about the runaway from the bill.', 'Phanh thì bạn dựng rồi: cho một lượt chạy ở Bài 1.3, cho cả đêm ở 6.4. Còn thiếu là các con số. Thấp quá thì cắt ngang việc đang tốt. Cao quá thì bạn biết có lượt chạy điên qua tờ hoá đơn.'],
  khoi: [
    h('1. The number comes from the runs', '1. Con số lấy từ các lượt chạy'),
    chay({ id: '9-4-so', co: TIEN, tep: { 'which_limit.py': `
from bill import Usage, dollars, estimate
from recorded import runs

rows = [row for jobs in ("tasks", "long")
        for row in runs(jobs=jobs, version="as in the course")]
long = sum(row["jobs"] == "long" for row in rows)
print(f"{len(rows)} runs, {long} of them long jobs")
print("limit   stops good runs   of them long jobs")
for limit in (3, 4, 5, 6, 8, 10, 12):
    hit = [r for r in rows if r["turns"] > limit and r["database"]]
    print(f"{limit:>5}{len(hit):>18}{sum(r['jobs'] == 'long' for r in hit):>20}")
costs = sorted(dollars("sonnet 5.6", sum(estimate(r), Usage())) for r in rows
               if r["model"] == "sonnet 5.6")
middle, late = costs[len(costs) // 2], costs[int(len(costs) * 0.95)]
print(f"Sonnet, dollars for one run, calculated: middle {middle:.3f}, "
      f"95 of 100 below {late:.3f}, dearest {costs[-1]:.3f}")
` }, lenh: 'uv run which_limit.py' }),
    p('A limit of five rounds would have cut off 15 good runs, all of them long jobs. Ten or twelve would have disturbed nobody. And the last line shows a mistake of our own: in Lesson 1.3 we had written `dollars: 0.02` as a limit, without calculating. For the short jobs that is plenty. A long job with Sonnet costs 0.03 on average even without thinking, so our brake would have stopped most of them in the middle of the work.', 'Trần năm lượt sẽ cắt ngang 15 lượt chạy tốt, đều là việc dài. Mười hay mười hai thì không phiền ai. Và dòng cuối cho thấy một lỗi của chính chúng tôi: ở Bài 1.3 chúng tôi đặt trần `dollars: 0.02` mà không tính trước. Với việc ngắn thì quá đủ. Một việc dài với Sonnet tốn trung bình 0,03 dù chưa tính suy nghĩ, nên cái phanh đó sẽ dừng phần lớn chúng khi đang làm dở.'),
    p('A useful rule: take the dearest good run that you have seen, and double it. Below that you do not have to think. And look at the number again as soon as the jobs change: with only short jobs in the set, a limit of five would have looked generous.', 'Một quy tắc dùng được: lấy lượt tốt mà đắt nhất bạn từng thấy rồi nhân đôi. Dưới mức đó thì khỏi phải nghĩ. Và hễ loại việc thay đổi thì xem lại con số: nếu trong bộ chỉ có việc ngắn, trần năm lượt trông đã rất rộng rãi.'),
    h('2. Reserve before you spend', '2. Giữ chỗ trước khi tiêu'),
    p('Our brake from Lesson 1.3 looks before each round whether the money is used up. It therefore always comes **one round late**: a run at 0.019 of 0.02 dollars may start another round, however expensive. With one agent this is nothing. With a thousand customers at the same time it is a thousand rounds. Better: reserve the worst case, and give back what was not needed.', 'Phanh ở Bài 1.3 xem trước mỗi lượt rằng tiền đã hết chưa. Vì vậy nó luôn **trễ một lượt**: một lượt chạy đã tiêu 0,019 trên 0,02 đô vẫn được bắt đầu thêm một vòng, đắt mấy cũng được. Một agent thì chẳng đáng gì. Một nghìn khách cùng lúc là một nghìn vòng. Cách tốt hơn: giữ chỗ cho trường hợp xấu nhất, rồi trả lại phần không dùng.'),
    chay({ id: '9-4-giu', tep: { 'budget.py': `
import sqlite3


class Budget:
    """⟦millionths of a dollar for each user and day; whole numbers add up exactly|||phần triệu đô la cho mỗi người mỗi ngày; số nguyên thì cộng không lệch⟧"""

    def __init__(self, path: str, limit: int):
        self.db = sqlite3.connect(path, autocommit=True)
        self.limit = limit
        self.db.execute("CREATE TABLE IF NOT EXISTS spent (who TEXT, day TEXT, "
                        "amount INT NOT NULL, PRIMARY KEY (who, day))")

    def reserve(self, who: str, day: str, worst: int) -> bool:
        """⟦one statement: look and take at the same time (Lesson 6.4)|||một câu lệnh: vừa xem vừa lấy (Bài 6.4)⟧"""
        self.db.execute("INSERT OR IGNORE INTO spent VALUES (?, ?, 0)", [who, day])
        done = self.db.execute(
            "UPDATE spent SET amount = amount + ? "
            "WHERE who = ? AND day = ? AND amount + ? <= ?",
            [worst, who, day, worst, self.limit])
        return done.rowcount == 1

    def settle(self, who: str, day: str, worst: int, real: int) -> None:
        self.db.execute("UPDATE spent SET amount = amount - ? "
                        "WHERE who = ? AND day = ?", [worst - real, who, day])


def worst_case(tokens_in: int, max_tokens: int, price_in: float,
               price_out: float) -> int:
    """⟦dollars per million tokens are millionths of a dollar per token|||đô la mỗi triệu token chính là phần triệu đô la mỗi token⟧"""
    return round(tokens_in * price_in + max_tokens * price_out)


#---
budget = Budget(":memory:", limit=50_000)  # ⟦5 cents a day|||5 xu một ngày⟧
worst = worst_case(4000, 2000, 2.00, 10.00)
print("reserved for one round:", worst)
rounds = 0
while budget.reserve("K-17", "2026-12-23", worst):
    rounds += 1
    budget.settle("K-17", "2026-12-23", worst, real=8000 + 100 * 10)
print("K-17 got", rounds, "rounds")
print("K-20 is not affected:", budget.reserve("K-20", "2026-12-23", worst))
print("tomorrow:", budget.reserve("K-17", "2026-12-24", worst))
` }, lenh: 'uv run budget.py' }),
    p('The worst case is easy to state, because **you** set it: `max_tokens` is the most that an answer may cost. That is the real purpose of this number. (With the cache switched on, calculate with the price for **writing**: 2.50 instead of 2.00 with Sonnet. That is then the worst case for the input.) (And if the program dies between `reserve` and `settle`, the reservation remains. The user then has a little less today, and you never pay more than planned. That is the right side to fall on.)', 'Trường hợp xấu nhất rất dễ nói ra, vì **chính bạn** đặt nó: `max_tokens` là mức tối đa mà một câu trả lời được phép tốn. Đó mới là công dụng thật của con số này. (Đã bật bộ đệm thì hãy tính bằng giá **ghi**: với Sonnet là 2,50 thay vì 2,00. Đó mới là trường hợp xấu nhất của đầu vào.) (Còn nếu chương trình chết giữa `reserve` và `settle` thì chỗ đã giữ vẫn nằm đó. Người dùng hôm nay được ít đi một chút, còn bạn không bao giờ trả nhiều hơn dự định. Ngã về phía đó là đúng.)'),
    h('3. Four limits, and what people hear', '3. Bốn cái trần, và người dùng nghe gì'),
    bang([['Limit for', 'Trần cho'], ['Protects against', 'Chống lại'], ['What the user reads', 'Người dùng đọc thấy']],
      [['one run: rounds, seconds, dollars (1.3)', 'một lượt chạy: số vòng, giây, đô la (1.3)'], ['going round in circles', 'chạy vòng vòng'], ['what has been done, and that a colleague takes over', 'đã làm được gì, và sẽ có đồng nghiệp tiếp nhận']],
      [['one user and day', 'một người một ngày'], ['one person using up everything', 'một người dùng hết phần của mọi người'], ['until when, and what still works without the agent', 'tới khi nào, và không có agent thì vẫn làm được gì']],
      [['the whole service and day', 'cả dịch vụ một ngày'], ['an attack, a bug in a loop', 'bị tấn công, lỗi trong vòng lặp'], ['the same; and somebody of yours is woken up', 'như trên; và có người bên bạn được gọi dậy']],
      [['actions: money, messages (6.4)', 'hành động: tiền, tin nhắn (6.4)'], ['many small right things that are too many', 'nhiều việc nhỏ, việc nào cũng đúng, mà quá nhiều'], ['nothing; the job waits for a person', 'không gì cả; việc đó chờ người duyệt']]),
    p('Set an additional limit in the account with the maker. It is the last net, if your own code has the bug.', 'Đặt thêm một cái trần trong tài khoản ở nhà cung cấp. Đó là tấm lưới cuối cùng, phòng khi chính mã của bạn có lỗi.'),
    h('4. A limit is also a thermometer', '4. Trần cũng là cái nhiệt kế'),
    p('If one in a thousand runs hits the limit, the brakes are doing their work. If it is one in twenty, do not raise the number. Look into those runs: mostly there is one kind of job for which a tool is missing (Lesson 2.3), and the agent looks for it until it is out of breath. Count the reasons (`report.reason`) every day, and let yourself be told when the share doubles.', 'Một nghìn lượt mới có một lượt chạm trần thì phanh đang làm đúng việc. Hai mươi lượt đã có một thì đừng nâng con số. Hãy mở các lượt đó ra: thường là có một loại việc thiếu mất một tool (Bài 2.3), và agent cứ tìm cho tới khi hết hơi. Mỗi ngày đếm các lý do dừng (`report.reason`), và đặt báo động khi tỉ lệ tăng gấp đôi.'),
    bay(['the limit in the prompt', 'viết trần vào lời dặn'], '“Use at most ten calls” is a wish. The model cannot count reliably, and it does not know what it costs. A sentence in the prompt may help it to be brief; the limit is a line of code.', '“Dùng nhiều nhất mười lời gọi” là một điều ước. Mô hình đếm không chắc, và nó không biết mình tốn bao nhiêu. Câu dặn có thể giúp nó gọn hơn; còn cái trần là một dòng mã.'),
    kexau('If the limit is counted per user, one makes a hundred users. If it is counted per address, an entire school shares one.\nDefence: several counters at the same time (user, network, whole service), new accounts begin small, and what costs most is only there for people who are logged in.', 'Trần tính theo người dùng thì người ta tạo một trăm người dùng. Tính theo địa chỉ mạng thì cả một trường học chung nhau một phần.\nCách phòng: đếm nhiều bộ cùng lúc (người dùng, mạng, cả dịch vụ), tài khoản mới bắt đầu với phần nhỏ, và thứ tốn nhất chỉ dành cho người đã đăng nhập.'),
  ],
  lab: { phut: 30, viec: [
    ['Write `limit_from(values, spare)`: sort the values, take the one below or at which 99 of 100 lie (position `ceil(0.99 · n)`, counted from 1), multiply by `spare` and round up to a whole number.', 'Viết `limit_from(values, spare)`: xếp các giá trị, lấy giá trị mà 99 trên 100 cái nằm bằng hoặc dưới nó (vị trí `ceil(0.99 · n)`, đếm từ 1), nhân với `spare` rồi làm tròn lên số nguyên.'],
    ['Write `warnings(days, usual)`: `days` is a dict day → list of reasons (`"done"`, `"rounds"`, `"money"` …). Return the sorted days on which the share of runs that did not end with `"done"` is more than twice `usual`. Days with fewer than 20 runs do not count.', 'Viết `warnings(days, usual)`: `days` là một dict ngày → danh sách lý do (`"done"`, `"rounds"`, `"money"` …). Trả về các ngày đã sắp xếp mà tỉ lệ lượt không kết thúc bằng `"done"` hơn hai lần `usual`. Ngày có dưới 20 lượt thì không tính.'],
  ], dat: ['your functions give the output below.', 'các hàm của bạn ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '9-4-lab', co: GHI, tep: { 'thermometer.py': `
from math import ceil


def limit_from(values: list[float], spare: float) -> int:
    ordered = sorted(values)
    return ceil(ordered[ceil(0.99 * len(ordered)) - 1] * spare)


def warnings(days: dict[str, list[str]], usual: float) -> list[str]:
    return sorted(
        day for day, reasons in days.items()
        if len(reasons) >= 20
        and sum(reason != "done" for reason in reasons) / len(reasons) > 2 * usual
    )
`, 'try_thermometer.py': `
#---
from recorded import runs
from thermometer import limit_from, warnings

print(limit_from(range(1, 201), 1), limit_from([3], 1.5), limit_from([2, 9, 4], 2))
rounds = [row["turns"] for jobs in ("tasks", "long")
          for row in runs(jobs=jobs, version="as in the course")]
print(len(rounds), max(rounds), limit_from(rounds, 2))
print(warnings({
    "2026-12-23": ["done"] * 95 + ["rounds"] * 5,
    "2026-12-21": ["done"] * 90 + ["money"] * 10,
    "2026-12-22": ["done"] * 80 + ["rounds"] * 15 + ["stuck"] * 5,
    "2026-12-20": ["rounds"] * 19,
}, 0.04))
` }, lenh: 'uv run try_thermometer.py' })] },
  tu: [['hard limit', 'A number at which the program stops, whatever the model wants.', 'Con số mà tới đó chương trình dừng, dù mô hình muốn gì.', 'trần cứng'], ['reserve and settle', 'Book the worst case first, correct it afterwards.', 'Giữ chỗ cho trường hợp xấu nhất trước, sau đó chỉnh lại.', 'giữ chỗ rồi quyết toán']],
  chot: [['The number comes from runs that went well, doubled.', 'Con số lấy từ các lượt chạy tốt, nhân đôi.'], ['Reserve the worst case before the call.', 'Giữ chỗ cho trường hợp xấu nhất trước khi gọi.'], ['Many hits mean: something is missing. Do not raise the limit first.', 'Chạm trần nhiều nghĩa là đang thiếu gì đó. Đừng vội nâng trần.']],
});

const LAB5 = chay({ id: '9-5-lab', co: TIEN, tep: { 'half_price.py': `
from bill import Usage, dollars, estimate


def cost(rows: list[dict], cache: bool, think: int) -> float:
    """⟦dollars for one round through all these runs, each with its own model|||đô la cho tất cả các lượt này, mỗi lượt theo mô hình của nó⟧"""
    return sum(dollars(row["model"], sum(estimate(row, cache, think), Usage()))
               for row in rows)


def right(rows: list[dict]) -> int:
    return sum(row["database"] and row["report"] for row in rows)


def choose(small: list[dict], large: list[dict]) -> dict[str, str]:
    """⟦for each kind of job: the small model, unless it is right less often|||với mỗi loại việc: mô hình nhỏ, trừ khi nó đúng ít hơn⟧"""
    found = {}
    for kind in sorted({row["kind"] for row in large}):
        a, b = ([r for r in rows if r["kind"] == kind] for rows in (small, large))
        found[kind] = a[0]["model"] if right(a) >= right(b) else b[0]["model"]
    return found


def mix(small: list[dict], large: list[dict], plan: dict[str, str]) -> list[dict]:
    return [row for row in small + large if plan[row["kind"]] == row["model"]]
`, 'try_half_price.py': `
#---
from half_price import choose, cost, mix, right
from recorded import runs

small, large = (
    [row for jobs in ("tasks", "long")
     for row in runs(jobs=jobs, model=model, version="as in the course")]
    for model in ("haiku 5.5", "sonnet 5.6"))
plan = choose(small, large)
for kind, model in plan.items():
    print(f"{kind:<9}{model}")
print("dollars, calculated; tokens of thinking per round:       0   1,000   3,000")
for name, rows, cache in (
    ("all Sonnet", large, False), ("all Sonnet, cache", large, True),
    ("mixed, cache", mix(small, large, plan), True),
    ("all Haiku, cache", small, True),
):
    spent = "".join(f"{cost(rows, cache, t):>8.2f}" for t in (0, 1000, 3000))
    print(f"{name:<20}{right(rows):>8} right of {len(rows)}{spent:>39}")
` }, lenh: 'uv run try_half_price.py' });

const B5 = bai({
  so: '9.5', slug: 'agt-9-5-lab', ten: ['Lab: the same work for half the price', 'Lab: cùng việc đó, nửa giá'],
  h2: ['Half the money, and a sentence about the risk', 'Nửa số tiền, và một câu về rủi ro'],
  moTa: 'Từ 288 lượt chạy đã ghi: tính tiền của cách đang dùng, bật bộ đệm, rồi chọn mô hình theo từng loại việc và tính lại, ở ba mức suy nghĩ giả định; kết quả dưới nửa giá ở cả ba mức; và phần khó hơn: nhận ra vì sao một bảng chọn theo từng loại vừa khít với bộ việc này lại chưa chắc đúng cho đêm mai; 70 điểm do kết quả in ra, 30 điểm do người chấm.',
  lead: ['The night shift runs on Sonnet, without a cache, and the boss has seen the bill. You have the recorded runs of both models on 48 jobs, three times each. Bring the costs below one half without the number of right runs falling. Then say honestly how sure you are.', 'Ca đêm đang chạy bằng Sonnet, không bộ đệm, và sếp vừa xem hoá đơn. Bạn có các lượt chạy đã ghi của cả hai mô hình trên 48 việc, mỗi việc ba lần. Hãy đưa chi phí xuống dưới một nửa mà số lượt đúng không giảm. Rồi nói thật là bạn chắc tới đâu.'],
  khoi: [
    h('1. The program', '1. Chương trình'),
    ul(['`cost(rows, cache, think)`: the calculated dollars for all these runs together, each with the prices of its own model (`estimate` and `dollars` from `bill.py`); `think` is the assumed number of tokens of thinking in each round;', '`cost(rows, cache, think)`: số đô la tính ra cho tất cả các lượt này gộp lại, mỗi lượt theo giá của mô hình của nó (`estimate` và `dollars` trong `bill.py`); `think` là số token suy nghĩ giả định cho mỗi vòng;'],
      ['`right(rows)`: how many have both the database and the report right;', '`right(rows)`: bao nhiêu lượt đúng cả kho lẫn báo cáo;'],
      ['`choose(small, large)`: for each `kind` the name of the small model, unless it was right less often than the large one; a dict sorted by kind;', '`choose(small, large)`: với mỗi `kind`, tên mô hình nhỏ, trừ khi nó đúng ít lần hơn mô hình lớn; một dict xếp theo loại việc;'],
      ['`mix(small, large, plan)`: the runs that would have happened under this plan.', '`mix(small, large, plan)`: những lượt sẽ diễn ra nếu theo bảng chọn này.']),
    h('2. The sentence about the risk', '2. Câu về rủi ro'),
    p('Now the uncomfortable part. You have chosen the model for each kind **with the same runs** with which you then prove that the plan is good. A kind consists of two to six jobs. If Haiku had a bad moment in one of them, the kind goes to Sonnet; had it had luck, it would not. Write half a page: which of your decisions rest on a single failed run? What would you measure before you switch over? And how would you notice after a week that the plan is wrong?', 'Giờ tới phần khó chịu. Bạn đã chọn mô hình cho từng loại việc **bằng chính những lượt chạy** mà sau đó bạn dùng để chứng minh bảng chọn là tốt. Mỗi loại chỉ có hai tới sáu việc. Haiku xui ở một việc thì cả loại đó về tay Sonnet; nếu nó gặp may thì không. Viết nửa trang: quyết định nào của bạn dựa vào đúng một lượt hỏng? Trước khi chuyển sang, bạn sẽ đo thêm gì? Và sau một tuần, làm sao bạn nhận ra bảng chọn là sai?'),
    h('3. Points', '3. Điểm'),
    bang([['What', 'Phần'], ['Who marks', 'Ai chấm'], ['Points', 'Điểm']],
      [['`try_half_price.py` prints exactly what stands below', '`try_half_price.py` in ra đúng như dưới đây'], ['a comparison', 'so kết quả'], '70'],
      [['The half page names the kinds that hang on one run, and a measurement with new jobs', 'Nửa trang nêu được các loại việc phụ thuộc vào một lượt, và một phép đo bằng việc mới'], ['a person', 'một người khác'], '30']),
    phaiRa(LAB5),
    p('Less than half of the old costs at each of the three levels, with the same number of right runs. The cache alone does not manage that as soon as the model thinks. The last line is a temptation of its own: everything with Haiku costs less than a twentieth, for seven more failed runs of 144. Whether that is a good deal is not a question for the program. It depends on what a failure costs (Lesson 9.1).', 'Ở cả ba mức đều chưa tới một nửa chi phí cũ, với số lượt đúng như cũ. Riêng bộ đệm thì không làm được vậy, hễ mô hình có suy nghĩ. Dòng cuối là một cám dỗ khác: làm tất cả bằng Haiku tốn chưa tới một phần hai mươi, đổi lại hỏng thêm bảy lượt trên 144. Như vậy có đáng không thì chương trình không trả lời được. Nó phụ thuộc vào cái giá của một lần hỏng (Bài 9.1).'),
    bay(['the router as another point of failure', 'bộ chọn cũng là một chỗ hỏng'], 'In the lab `kind` is given. At night nobody writes it on the message. You need a rule or a small model that recognises it, and every mistake there sends a difficult job to the wrong place. In Lesson 0.2 sorting was wrong in 3 of 108 runs. Count these too.', 'Trong lab, `kind` có sẵn. Ban đêm chẳng ai ghi nó lên tin nhắn. Bạn cần một quy tắc hoặc một mô hình nhỏ để nhận ra, và mỗi lần nhận nhầm là một việc khó bị gửi sai chỗ. Ở Bài 0.2, khâu phân loại sai 3 trong 108 lượt. Nhớ tính cả những lỗi đó.'),
  ],
  lab: { phut: 70, viec: [
    ['Write `half_price.py` and the half page.', 'Viết `half_price.py` và nửa trang giấy.'],
  ], dat: ['the same output, and a page that names its own weak points.', 'đúng kết quả đó, và một trang giấy tự nêu được chỗ yếu của mình.'],
  giai: [{ ve: LAB5.ve }] },
  chot: [['The cache first: it costs nothing in quality.', 'Bộ đệm trước: nó không làm giảm chất lượng.'], ['Who chooses and proves with the same runs proves too much.', 'Ai vừa chọn vừa chứng minh bằng cùng những lượt chạy thì chứng minh quá lời.']],
});

const B6 = quiz({
  so: '9.6', slug: 'agt-9-6-quiz', ten: ['Chapter 9 quiz', 'Kiểm tra Chương 9'],
  moTa: '10 câu: phần đắt nhất của một lượt chạy, giá mỗi việc đúng, trường usage, điều kiện của bộ đệm, rút gọn hay giữ nguyên, tool song song, tool treo, giữ chỗ trước khi tiêu, chọn con số cho trần, chạm trần nhiều.',
  lead: ['Ten questions about money and waiting. All prices as of 24 December 2026.', 'Mười câu về tiền và sự chờ đợi. Mọi mức giá tính tới 24/12/2026.'],
  tuKiem: [['I can calculate what one right job costs.', 'Tôi tính được một việc làm đúng tốn bao nhiêu.'], ['I can name three things that spoil the prompt cache.', 'Tôi kể được ba thứ phá hỏng bộ đệm lời hỏi.'], ['My limits come from measured runs.', 'Các mức trần của tôi lấy từ lượt chạy thật.']],
  vt: [0, 3, 2, 1, 3, 0, 2, 1, 0, 3],
  cau: [
    [['In a run of six rounds, what usually makes up the largest part of the input?', 'Trong một lượt chạy sáu vòng, thứ gì thường chiếm phần lớn nhất của đầu vào?'], [['Prompt and tools, sent six times', 'Lời dặn và tool, gửi sáu lần'], ['The job of the colleague', 'Đề bài của đồng nghiệp'], ['The final answer', 'Câu trả lời cuối'], ['The arguments of all calls together', 'Tham số của tất cả các lời gọi cộng lại']], ['They come along in each round. Lesson 9.1.', 'Vòng nào chúng cũng đi kèm. Bài 9.1.']],
    [['Model A costs 1 per run and is right in half of the runs, model B costs 1.5 and is always right. Failed jobs are simply repeated. Which is cheaper per right job?', 'Mô hình A tốn 1 mỗi lượt và đúng một nửa số lượt, mô hình B tốn 1,5 và lúc nào cũng đúng. Việc hỏng thì cứ làm lại. Bên nào rẻ hơn cho mỗi việc đúng?'], [['B: 1.5 against 2', 'B: 1,5 so với 2'], ['A: 1 against 1.5', 'A: 1 so với 1,5'], ['Both cost the same', 'Hai bên bằng nhau'], ['A, if one repeats often enough', 'A, nếu làm lại đủ nhiều lần']], ['Divide by what succeeded. Lesson 9.1.', 'Chia cho số việc thành công. Bài 9.1.']],
    [['After switching on the cache, `input_tokens` drops from 3,000 to 40. What has happened?', 'Bật bộ đệm xong, `input_tokens` tụt từ 3.000 xuống 40. Chuyện gì đã xảy ra?'], [['The rest now stands in the two cache fields', 'Phần còn lại giờ nằm ở hai trường bộ đệm'], ['The model reads only 40 tokens', 'Mô hình chỉ đọc 40 token'], ['The costs for input have fallen to a seventy-fifth', 'Chi phí đầu vào giảm còn một phần bảy mươi lăm'], ['The history has been thrown away', 'Lịch sử đã bị bỏ đi']], ['Add up three fields. Lesson 9.1.', 'Phải cộng ba trường. Bài 9.1.']],
    [['Which change spoils the cache of the whole request?', 'Thay đổi nào phá hỏng bộ đệm của cả yêu cầu?'], [['A new word in the description of a tool', 'Thêm một chữ trong mô tả của một tool'], ['A new result of a tool at the very end', 'Thêm một kết quả của tool ở tận cuối cùng'], ['A second question of the user', 'Người dùng hỏi thêm một câu'], ['A longer answer of the model', 'Mô hình trả lời dài hơn']], ['Tools stand at the very front. Lesson 9.2.', 'Tool nằm ở đầu tiên. Bài 9.2.']],
    [['You use the cache and want to shorten old results. When?', 'Bạn đang dùng bộ đệm và muốn rút gọn kết quả cũ. Khi nào?'], [['Rarely, and then a lot at once', 'Thưa thôi, và mỗi lần làm nhiều'], ['A little in every round', 'Mỗi lượt một ít'], ['Always, as soon as a round has ended', 'Luôn luôn, cứ một lượt kết thúc là làm'], ['Whenever a result is long', 'Hễ có kết quả dài là làm']], ['Each time everything behind it has to be written again. Lesson 9.2.', 'Lần nào phần phía sau cũng phải ghi lại. Bài 9.2.']],
    [['The model wants in one turn: find A, find B, assign A, find A. What may overlap?', 'Trong một lượt, mô hình muốn: xem A, xem B, xếp A, xem A. Cái nào được chồng lên nhau?'], [['Only the first two', 'Chỉ hai cái đầu'], ['All four of them', 'Cả bốn cái'], ['The three lookups', 'Ba lần xem'], ['None of them', 'Không cái nào']], ['The last one has to see the change. Lesson 9.3.', 'Cái cuối phải thấy được thay đổi. Bài 9.3.']],
    [['One of four tools hangs. What goes back to the model?', 'Một trong bốn tool bị treo. Gửi gì lại cho mô hình?'], [['Four results, one of them says “took too long”', 'Bốn kết quả, một cái ghi “quá lâu”'], ['Three results; it will understand', 'Ba kết quả; nó sẽ tự hiểu'], ['Nothing, until all are there', 'Chưa gửi gì, đợi đủ đã'], ['A new request with the three tools that still work', 'Một yêu cầu mới, chỉ gồm ba tool còn chạy được']], ['Each call needs its result. Lesson 9.3.', 'Lời gọi nào cũng cần kết quả của nó. Bài 9.3.']],
    [['Why reserve the worst case before a call?', 'Vì sao giữ chỗ cho trường hợp xấu nhất trước khi gọi?'], [['A check afterwards comes one round late', 'Kiểm sau thì trễ mất một lượt'], ['The maker demands it before the answer begins', 'Nhà cung cấp đòi vậy trước khi bắt đầu trả lời'], ['The answer becomes shorter', 'Câu trả lời sẽ ngắn hơn'], ['The cache works only then', 'Có vậy bộ đệm mới chạy']], ['With many runs at the same time this one round counts. Lesson 9.4.', 'Khi nhiều lượt chạy cùng lúc, một lượt đó đáng kể. Bài 9.4.']],
    [['Where do you take the limit for rounds from?', 'Lấy con số trần cho số vòng từ đâu?'], [['From good runs, with room to spare', 'Từ các lượt chạy tốt, cộng phần dư'], ['From the examples of a well-known framework', 'Từ các ví dụ của một framework nổi tiếng'], ['From the mean of all runs', 'Từ mức trung bình của mọi lượt'], ['From the model, by asking it', 'Hỏi thẳng mô hình']], ['The mean would stop half of the longer jobs. Lesson 9.4.', 'Lấy trung bình sẽ chặn cả nửa số việc dài. Bài 9.4.']],
    [['Since Monday every twentieth run hits the limit. What first?', 'Từ thứ hai, cứ hai mươi lượt có một lượt chạm trần. Làm gì trước?'], [['Read those runs', 'Đọc chính những lượt đó'], ['Double the limit', 'Nâng trần gấp đôi'], ['Take a larger model', 'Đổi sang mô hình lớn hơn'], ['Switch the limit off for a while', 'Tạm tắt trần một thời gian']], ['Mostly a tool is missing for a new kind of job. Lesson 9.4.', 'Thường là có loại việc mới mà thiếu tool. Bài 9.4.']],
  ],
});

export default [B1, B2, B3, B4, B5, B6];
