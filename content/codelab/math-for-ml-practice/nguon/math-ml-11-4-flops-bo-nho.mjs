import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-11-4-flops-bo-nho',
  doc({
    ten: 'Two kinds of gigabyte¦Hai loại gigabyte',
    mo: 'A model has 2 billion weights, and each weight takes 4 bytes. How large is the file? It depends on who is counting. A shop says GB: 1 GB is 1,000,000,000 bytes. The computer often counts in GiB: 1 GiB is 2³⁰ = 1,073,741,824 bytes, a little more. The same file therefore looks smaller in GiB.\nWork is counted too. Multiplying a table of m rows and n columns by a list needs n multiplications and about n additions per row, so roughly 2 × m × n steps. Such a step is called a FLOP.¦Một mô hình có 2 tỷ trọng số, mỗi trọng số tốn 4 byte. Tệp lớn bao nhiêu? Còn tuỳ ai đếm. Cửa hàng nói GB: 1 GB là 1.000.000.000 byte. Máy tính hay đếm bằng GiB: 1 GiB là 2³⁰ = 1.073.741.824 byte, nhiều hơn một chút. Vì vậy cùng một tệp mà tính bằng GiB thì trông nhỏ hơn.\nCông việc cũng đếm được. Nhân một bảng m hàng, n cột với một danh sách cần n phép nhân và khoảng n phép cộng cho mỗi hàng, tức chừng 2 × m × n bước. Mỗi bước như vậy gọi là một FLOP.',
    setup: 'weights = 2 * 10**9\nsize = weights * 4\n\nrows, columns = 100, 50\nwork = 2 * rows * columns',
    hoi: ['size / 10**9', 'size / 2**30 < 8', 'work'], dap: ['8.0', 'True', '10000'],
    sai: [['2 billion weights × 4 bytes.¦2 tỷ trọng số × 4 byte.', 0, '2.0'], ['One GiB is larger than one GB, so fewer of them are needed.¦Một GiB lớn hơn một GB nên cần ít hơn.', 1, 'False'], ['One multiplication and one addition per cell.¦Mỗi ô một phép nhân và một phép cộng.', 2, '5000']],
    goiY: 'No calculator needed: 8 billion bytes, once divided by a billion, once by a bit more than a billion.¦Không cần máy tính: 8 tỷ byte, một lần chia cho một tỷ, một lần chia cho hơn một tỷ một chút.',
    gt: '8 GB are only about 7.45 GiB. If somebody tells you that a model "needs 8", always ask 8 of what. Almost 7 % depends on that.¦8 GB chỉ khoảng 7,45 GiB. Nếu có ai nói mô hình "cần 8", bạn hãy hỏi 8 cái gì. Gần 7 % phụ thuộc vào câu trả lời.',
    mau: 'rule of thumb: billions of weights × bytes per weight = GB. Seven billion weights in a 2-byte format need 14 GB for the weights alone.¦quy tắc nhẩm: số tỷ trọng số × số byte mỗi trọng số = số GB. Bảy tỷ trọng số ở định dạng 2 byte cần 14 GB chỉ riêng cho trọng số.',
  }),
  viet({
    ten: 'Wiring plan for a puppet theatre¦Sơ đồ dây cho rạp múa rối',
    mo: 'A puppet theatre has several floors. Every handle on one floor is connected with every handle on the next floor by a string, and every handle except those on the first floor also has a small spring. A fully connected network is built in the same way: a weight for each string, a bias for each spring.\nBefore building it, you want to know how much there is to store and how much work one show takes.¦Rạp múa rối có nhiều tầng. Mỗi tay cầm ở một tầng nối dây với mọi tay cầm ở tầng kế tiếp, và mỗi tay cầm, trừ tầng đầu, còn có một lò xo nhỏ. Mạng kết nối đầy đủ cũng dựng y như vậy: mỗi sợi dây là một trọng số, mỗi lò xo là một bias.\nTrước khi dựng, bạn muốn biết phải cất giữ bao nhiêu thứ và mỗi buổi diễn tốn bao nhiêu công.',
    spec: ['`sizes` lists the number of handles per floor, at least two floors. [3, 2] means: 3 inputs, 2 outputs. `cards` is the number of examples that are processed.¦`sizes` ghi số tay cầm của mỗi tầng, có ít nhất hai tầng. [3, 2] nghĩa là 3 đầu vào, 2 đầu ra. `cards` là số ví dụ được xử lý.',
      '`numbers`: all strings plus all springs. Between floors of a and b handles there are a × b strings and b springs.¦`numbers`: tổng số dây cộng tổng số lò xo. Giữa hai tầng có a và b tay cầm là a × b sợi dây và b lò xo.',
      '`work`: 2 × cards × (a × b), added over all neighbouring floors. The springs are ignored here. `mib`: numbers × 4 bytes, divided by 2^20 = 1048576, as a float.¦`work`: 2 × cards × (a × b), cộng qua mọi cặp tầng kề nhau. Ở đây bỏ qua lò xo. `mib`: numbers × 4 byte, chia cho 2^20 = 1048576, kiểu số thực.',
      'Return `(numbers, work, mib)`; the first two are ints. By hand: [3, 2] with 1 card: 6 strings + 2 springs = 8 numbers, work 2 × 1 × 6 = 12.¦Bạn trả `(numbers, work, mib)`; hai giá trị đầu là số nguyên. Tính tay: [3, 2] với 1 ví dụ: 6 dây + 2 lò xo = 8 con số, công 2 × 1 × 6 = 12.'],
    ham: 'wiring_plan(sizes, cards)', de: true,
    giai: `
pairs = list(zip(sizes, sizes[1:]))
numbers = sum(a * b + b for a, b in pairs)
work = sum(2 * cards * a * b for a, b in pairs)
return numbers, work, numbers * 4 / 2 ** 20`,
    ca: [['[3, 2], 1', '~(8, 12, 0.0000305176)'], ['[784, 128, 10], 32', '~(101770, 6504448, 0.3882217407)'], ['[1024, 1024], 1', '(1049600, 2097152, 4.00390625)', 'One layer of 1024 × 1024 already holds more than a million numbers.¦Một tầng 1024 × 1024 đã chứa hơn một triệu con số.'], ['[5, 5, 5, 1], 10', '~(66, 1100, 0.0002517700)']],
    sai: [['Each handle on the next floor has a spring.¦Mỗi tay cầm ở tầng kế tiếp có một lò xo.', 'a * b + b', 'a * b'],
      ['The springs belong to the later floor.¦Lò xo thuộc về tầng phía sau.', 'a * b + b', 'a * b + a'],
      ['More cards mean more work, but not more numbers.¦Nhiều ví dụ hơn thì tốn công hơn, nhưng không thêm con số nào.', '2 * cards * a * b', '2 * a * b'],
      ['Only neighbouring floors are connected.¦Chỉ các tầng kề nhau mới nối với nhau.', 'zip(sizes, sizes[1:])', '[(sizes[0], sizes[-1])]']],
    khac: `
strings = springs = 0
for i in range(1, len(sizes)):
    strings += sizes[i - 1] * sizes[i]
    springs += sizes[i]
total = strings + springs
return total, 2 * cards * strings, total / 262144`,
    goiY: 'Walk through the pairs of neighbouring floors: (784, 128), then (128, 10).¦Bạn đi qua các cặp tầng kề nhau: (784, 128), rồi (128, 10).',
    gt: 'Doubling the width of all floors makes four times as many strings, doubling the number of cards leaves the memory for the weights as it is. Memory and work are two different bills.¦Tăng gấp đôi bề rộng mọi tầng thì số dây tăng gấp bốn, còn tăng gấp đôi số ví dụ thì bộ nhớ cho trọng số vẫn như cũ. Bộ nhớ và công việc là hai hoá đơn khác nhau.',
    mau: 'during training you also store a slope for every weight and usually two more numbers for Adam, so training needs about four times this memory.¦khi huấn luyện, bạn còn lưu mỗi trọng số một độ dốc và thường thêm hai con số cho Adam, nên huấn luyện cần khoảng gấp bốn chỗ này.',
  }),
  viet({
    ten: 'Many guests, one long table¦Nhiều khách, một chiếc bàn dài',
    mo: 'A chat model remembers a conversation by keeping notes on every word piece (token). In every layer, every note-taking head writes two lists per token, a key and a value, with `width` numbers each. This collection is called the KV cache.\nSeveral guests chat at once, some briefly, some at length. A simple program gives everybody a table as long as the longest conversation needs. A clever one gives everybody just his own length. How much space does the simple one waste?¦Mô hình trò chuyện nhớ cuộc nói chuyện bằng cách ghi chú cho từng mẩu từ (token). Ở mỗi tầng, mỗi head ghi hai danh sách cho một token, một key và một value, mỗi danh sách gồm `width` con số. Toàn bộ số ghi chú này gọi là KV cache.\nNhiều khách cùng trò chuyện, người nói ngắn, người nói dài. Chương trình đơn giản cấp cho mọi người chiếc bàn dài bằng cuộc trò chuyện dài nhất. Chương trình khéo thì cấp đúng độ dài của từng người. Bản đơn giản phí bao nhiêu chỗ?',
    spec: ['`lengths` is a non-empty list with the number of tokens per guest, each at least 1. `layers`, `heads`, `width` and `size` (bytes per number) are whole numbers of 1 or more.¦`lengths` là danh sách không rỗng ghi số token của mỗi khách, mỗi số ít nhất là 1. `layers`, `heads`, `width` và `size` (số byte mỗi con số) là số nguyên từ 1 trở lên.',
      'One token needs 2 × layers × heads × width × size bytes.¦Một token cần 2 × layers × heads × width × size byte.',
      '`clever`: the bytes for the sum of all lengths. `simple`: the bytes for (number of guests) × (longest length). Both divided by 2^30 = 1073741824, so in GiB.¦`clever`: số byte cho tổng mọi độ dài. `simple`: số byte cho (số khách) × (độ dài lớn nhất). Cả hai chia cho 2^30 = 1073741824, tức tính bằng GiB.',
      'Return `(clever, simple, waste)` as floats, with waste = 1 - clever / simple. By hand: the lengths [1, 3] need 4 tokens, but the simple program reserves 2 × 3 = 6. The waste is 1/3.¦Bạn trả `(clever, simple, waste)` dạng số thực, với waste = 1 - clever / simple. Tính tay: lengths [1, 3] cần 4 token, nhưng bản đơn giản giữ chỗ 2 × 3 = 6. Phần phí là 1/3.'],
    ham: 'chat_memory(lengths, layers, heads, width, size)',
    giai: `
per_token = 2 * layers * heads * width * size
clever = sum(lengths) * per_token / 2 ** 30
simple = len(lengths) * max(lengths) * per_token / 2 ** 30
return clever, simple, 1 - clever / simple`,
    ca: [['[8192], 32, 8, 128, 2', '(1.0, 1.0, 0.0)', 'One long chat fills a whole GiB, in addition to the weights.¦Một cuộc trò chuyện dài chiếm trọn một GiB, chưa kể trọng số.'], ['[4096, 1024, 3072], 32, 8, 128, 2', '~(1.0, 1.5, 0.3333333333)'], ['[100, 100], 12, 12, 64, 2', '~(0.0068664551, 0.0068664551, 0.0)'], ['[10, 1000], 24, 16, 64, 1', '~(0.0462341309, 0.0915527344, 0.495)', 'One talkative guest makes all tables long.¦Một vị khách nói nhiều làm bàn nào cũng dài.']],
    sai: [['There are two lists: key and value.¦Có hai danh sách: key và value.', '2 * layers * heads', 'layers * heads'],
      ['The simple program gives everybody the longest table.¦Bản đơn giản cấp cho mọi người chiếc bàn dài nhất.', 'len(lengths) * max(lengths)', 'max(lengths)'],
      ['Divide by 2^30 for GiB.¦Bạn chia cho 2^30 để ra GiB.', 'clever = sum(lengths) * per_token / 2 ** 30', 'clever = sum(lengths) * per_token / 10 ** 9'],
      ['The waste is the unused share of the reserved space.¦Phần phí là tỷ lệ chỗ không dùng trong số chỗ đã giữ.', '1 - clever / simple', 'simple / clever - 1']],
    khac: `
from fractions import Fraction
from math import prod
unit = Fraction(prod((2, layers, heads, width, size)), 1 << 30)
longest = max(lengths)
empty = sum(longest - n for n in lengths)
total = longest * len(lengths)
return float(unit * (total - empty)), float(unit * total), float(Fraction(empty, total))`,
    goiY: 'Compute the bytes for a single token first. For the first test it is 2 × 32 × 8 × 128 × 2 = 131072.¦Bạn tính số byte cho một token trước. Ở ca đầu là 2 × 32 × 8 × 128 × 2 = 131072.',
    gt: 'The cache grows with every word and with every guest, while the weights are shared by all. In a busy service the notes can take more space than the model itself.¦Bộ nhớ này tăng theo từng từ và từng vị khách, còn trọng số thì dùng chung. Ở một dịch vụ đông người, phần ghi chú có thể chiếm nhiều chỗ hơn chính mô hình.',
    mau: 'servers such as vLLM store the cache in small pages to avoid this waste. Fewer key-value heads (grouped-query attention) are another way to shrink it.¦máy chủ như vLLM lưu cache theo từng trang nhỏ để tránh lãng phí này. Giảm số head key-value (grouped-query attention) là một cách khác để thu nhỏ nó.',
  }),
  viet({
    ten: 'A translator for the mountain rescue¦Trình dịch cho đội cứu hộ núi', dai: true,
    mo: 'A mountain rescue team wants a translation model on an old laptop without internet. The weights can be stored with 16, 8 or 4 bits. More bits mean finer weights, but more memory. Choose the finest version that fits, and tell the team what to expect. This exercise puts the chapter together: bytes, GiB, FLOPs and quantisation.¦Đội cứu hộ núi muốn có mô hình dịch trên chiếc máy tính xách tay cũ không nối mạng. Trọng số có thể lưu bằng 16, 8 hoặc 4 bit. Nhiều bit hơn thì trọng số mịn hơn, nhưng tốn bộ nhớ hơn. Bạn chọn bản mịn nhất còn vừa máy và cho đội biết nên mong đợi gì. Đề này ghép cả chương lại: byte, GiB, FLOP và lượng tử hoá.',
    spec: ["`weights` is the number of weights, `cache` the bytes for the notes of the chat, `memory` the memory of the laptop in GiB (1 GiB = 2^30 bytes). `versions` is a list of pairs `(name, bits)` in any order, all bits different.¦`weights` là số trọng số, `cache` là số byte cho phần ghi chú, `memory` là bộ nhớ của máy tính bằng GiB (1 GiB = 2^30 byte). `versions` là danh sách cặp `(name, bits)` theo thứ tự bất kỳ, số bit khác nhau hết.",
      'A version needs weights × bits / 8 + cache bytes. It fits when this is at most the memory. Among those that fit, take the one with the most bits. If none fits, return `None`.¦Một bản cần weights × bits / 8 + cache byte. Nó vừa khi số này không vượt quá bộ nhớ. Trong các bản vừa, bạn lấy bản nhiều bit nhất. Nếu không bản nào vừa thì trả `None`.',
      '`speed` is the number of FLOPs per second. One new word costs 2 × weights FLOPs. All weights lie between `low` and `high`; with b bits the step between two storable values is `(high - low) / (2 ** b - 1)`.¦`speed` là số FLOP mỗi giây. Mỗi từ mới tốn 2 × weights FLOP. Mọi trọng số nằm giữa `low` và `high`; với b bit, bước giữa hai giá trị lưu được là `(high - low) / (2 ** b - 1)`.',
      'Return `(name, gib, words_per_second, step)`: the name and three floats, `gib` with the cache included. By hand: 2^30 weights with 8 bits and no cache need exactly 1 GiB, so they still fit into memory = 1.¦Bạn trả `(name, gib, words_per_second, step)`: tên và ba số thực, `gib` tính cả cache. Tính tay: 2^30 trọng số với 8 bit và không có cache cần đúng 1 GiB, nên vẫn vừa khi memory = 1.'],
    ham: 'choose_version(weights, cache, memory, versions, speed, low, high)',
    giai: `
fitting = [(bits, name) for name, bits in versions if weights * bits / 8 + cache <= memory * 2 ** 30]
if not fitting:
    return None
bits, name = max(fitting)
gib = (weights * bits / 8 + cache) / 2 ** 30
return name, gib, speed / (2 * weights), (high - low) / (2 ** bits - 1)`,
    ca: [["7000000000, 1073741824, 8, [('float16', 16), ('int8', 8), ('int4', 4)], 1400000000000, -1, 1", "~('int8', 7.5192580223, 100.0, 0.0078431373)"], ["7000000000, 1073741824, 4, [('float16', 16), ('int8', 8), ('int4', 4)], 1400000000000, -1, 1", 'None', 'Even with 4 bits the model needs 3.26 GiB plus 1 GiB for the notes.¦Ngay cả với 4 bit, mô hình cần 3,26 GiB cộng 1 GiB cho phần ghi chú.'],
      ["3000000000, 0, 3, [('int4', 4), ('int8', 8), ('float16', 16)], 60000000000, -0.5, 1", "~('int8', 2.7939677238, 10.0, 0.0058823529)", 'The versions may come in any order.¦Các bản có thể đến theo thứ tự bất kỳ.'], ["1073741824, 0, 1, [('float16', 16), ('int8', 8), ('int4', 4)], 21474836480, 0, 2.55", "~('int8', 1.0, 10.0, 0.01)", 'Exactly full still fits.¦Đầy khít vẫn là vừa.'], ["7000000000, 2147483648, 8, [('int8', 8), ('int4', 4)], 1400000000000, 0, 1.5", "~('int4', 5.2596290112, 100.0, 0.1)", 'The notes push the 8-bit version out.¦Phần ghi chú đẩy bản 8 bit ra ngoài.']],
    sai: [['Do not forget the cache when you check the space.¦Bạn đừng quên cache khi xét chỗ trống.', 'weights * bits / 8 + cache <= memory', 'weights * bits / 8 <= memory'],
      ['Take the most bits that fit, not the fewest.¦Bạn lấy bản nhiều bit nhất còn vừa, đừng lấy ít nhất.', 'max(fitting)', 'min(fitting)'],
      ['The memory is given in GiB, so multiply by 2^30.¦Bộ nhớ tính bằng GiB nên phải nhân với 2^30.', 'memory * 2 ** 30]', 'memory * 10 ** 9]'],
      ['b bits give 2^b values, not b values.¦b bit cho 2^b giá trị, không phải b giá trị.', '(2 ** bits - 1)', '(bits - 1)']],
    khac: `
room = memory * 1024 ** 3
for name, bits in sorted(versions, key=lambda v: v[1], reverse=True):
    need = cache + weights * bits / 8
    if need > room:
        continue
    seconds = 2 * weights / speed
    return name, need / 1024 ** 3, 1 / seconds, (high - low) / ((1 << bits) - 1)
return None`,
    goiY: 'Write one line that computes the bytes of a version, and use it for the check and for gib.¦Bạn viết một dòng tính số byte của một bản, rồi dùng nó cho cả phép kiểm lẫn gib.',
    tip: 'The number of bits changes the memory and the step, but not the count of FLOPs.¦Số bit làm đổi bộ nhớ và bước, nhưng không làm đổi số FLOP.',
    gt: 'You now know three facts before downloading a single file: does it fit, how fast can it be at best, how coarse are the weights. The real speed is usually lower, because the memory cannot deliver the weights quickly enough.¦Giờ bạn biết ba điều trước khi tải bất cứ tệp nào: có vừa máy không, nhanh nhất được cỡ nào, trọng số thô tới đâu. Tốc độ thật thường thấp hơn, vì bộ nhớ không đưa trọng số ra kịp.',
    mau: 'this is the calculation behind every table "which model runs on which graphics card". Do it yourself, and the advertising loses much of its magic.¦đây là phép tính đằng sau mọi bảng "mô hình nào chạy được trên card nào". Tự tính một lần, lời quảng cáo sẽ bớt huyền bí hẳn.',
  }));
