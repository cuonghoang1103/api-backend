/** 11.2 — bộ nhớ đệm chỉ giữ câu trả lời đủ. */
import { ham, modun } from './_py.mjs';

const G = `def load(city, days, ask, cache):
    key = (city, min(days), max(days))
    if key in cache:
        return dict(cache[key])
    answer = ask(city, min(days), max(days))
    if not answer.keys() <= set(days):
        raise ValueError("other days than asked for")
    if answer.keys() == set(days) and None not in answer.values():
        cache[key] = dict(answer)
    return answer
`;
const T = `class Service:
    """Gives its prepared answers one after the other and counts the calls."""

    def __init__(self, *answers):
        self.answers, self.calls = list(answers), []

    def __call__(self, city, first, last):
        self.calls.append((city, first, last))
        return self.answers.pop(0)
`;
const V = 'from service import Service\n';
const D1 = ham({
  ten: ['Keep only complete answers', 'Chỉ giữ câu trả lời đủ'], kho: 'MEDIUM', phut: 20,
  mo: ['A weather service sometimes does not know the last days yet. A cache that keeps such an answer is wrong for ever; a cache with a poor key answers another question.', 'Dịch vụ thời tiết đôi khi chưa biết vài ngày cuối. Bộ nhớ đệm mà giữ câu trả lời như vậy thì sai mãi mãi; bộ nhớ đệm có khoá sơ sài thì trả lời nhầm câu hỏi khác.'],
  yeu: [['`load(city, days, ask, cache)`: `days` is a non-empty list of day numbers without gaps, for example `[1, 2, 3]`, in any order. `ask(city, first, last)` returns a dict day → millimetres or `None`. `cache` is a dict that lives longer than the call; you choose the keys.', '`load(city, days, ask, cache)`: `days` là danh sách số ngày liền nhau, không rỗng, ví dụ `[1, 2, 3]`, thứ tự nào cũng được. `ask(city, first, last)` trả về dict ngày → milimét hoặc `None`. `cache` là dict sống lâu hơn lời gọi; khoá do bạn chọn.'], ['The answer is returned as it is, also with `None` or with missing days.', 'Trả về đúng câu trả lời, kể cả khi có `None` hoặc thiếu ngày.'], ['Only an answer with a value for **every** day is kept; then the same question is not asked again. Another city or period is another question.', 'Chỉ giữ câu trả lời có số cho **mọi** ngày; khi đó cùng câu hỏi thì không hỏi lại. Thành phố khác hoặc khoảng ngày khác là câu hỏi khác.'], ['Days that nobody asked for: `ValueError`, and nothing is kept.', 'Có ngày không ai hỏi: `ValueError`, và không giữ gì.'], ['Whoever changes the returned dict must not change the cache.', 'Ai sửa dict nhận được thì không được làm đổi bộ nhớ đệm.']],
  dau: `def load(city, days, ask, cache):
    if city not in cache:
        cache[city] = ask(city, min(days), max(days))
    return cache[city]
`,
  giai: G, tepDe: { 'service.py': T },
  ca: [
    ['(load("HN", [1, 2], s, c), load("HN", [2, 1], s, c), s.calls)', ['complete: asked once', 'đủ: chỉ hỏi một lần'], { truoc: V + 's, c = Service({1: 0.0, 2: 7.5}), {}', mong: "({1: 0.0, 2: 7.5}, {1: 0.0, 2: 7.5}, [('HN', 1, 2)])" }],
    ['(load("HN", [1, 2], s, c), load("HN", [1, 2], s, c))', ['a value is still missing', 'còn thiếu một giá trị'], { truoc: V + 's, c = Service({1: 0.6, 2: None}, {1: 0.6, 2: 3.0}), {}', mong: '({1: 0.6, 2: None}, {1: 0.6, 2: 3.0})' }],
    ['(load("HN", [1, 2], s, c), load("HN", [1, 2], s, c))', ['a day is missing altogether', 'thiếu hẳn một ngày'], { truoc: V + 's, c = Service({1: 0.6}, {1: 0.6, 2: 3.0}), {}', mong: '({1: 0.6}, {1: 0.6, 2: 3.0})' }],
    ['[load(*q, s, c) for q in (("HN", [1]), ("DN", [1]), ("HN", [1, 2]), ("HN", [1]))]', ['other cities and periods', 'thành phố khác, khoảng ngày khác'], { truoc: V + 's, c = Service({1: 1.0}, {1: 2.0}, {1: 1.0, 2: 3.0}), {}', mong: '[{1: 1.0}, {1: 2.0}, {1: 1.0, 2: 3.0}, {1: 1.0}]' }],
    ['load("HN", [1, 2], Service({8: 1.0, 9: 1.0}), {})', ['the answer to another question', 'trả lời cho câu hỏi khác'], { truoc: V, nem: 'ValueError' }],
    ['(load("HN", [1], s, c).clear(), load("HN", [1], s, c).clear(), load("HN", [1], s, c))', ['the caller changes his dict', 'nơi gọi sửa dict của mình'], { truoc: V + 's, c = Service({1: 1.0}), {}', mong: '(None, None, {1: 1.0})' }],
  ],
  an: 3,
  goiY: [['The key is a tuple of everything that changes the answer.', 'Khoá là một tuple gồm mọi thứ làm câu trả lời khác đi.'], ['`answer.keys() == set(days)` compares the days, `None not in answer.values()` the values.', '`answer.keys() == set(days)` so các ngày, `None not in answer.values()` xét giá trị.'], ['0.0 is a value; only `None` is “not yet”.', '0.0 là có số liệu; chỉ `None` mới là “chưa có”.']],
  loi: [['`if all(answer.values())`: a dry day (0.0) counts as missing, and the cache never helps.', '`if all(answer.values())`: ngày khô (0.0) bị coi là thiếu, và bộ nhớ đệm chẳng bao giờ giúp được.'], ['Returning the dict from the cache itself: the first caller who edits it changes the weather for everybody.', 'Trả ra chính dict nằm trong bộ nhớ đệm: người đầu tiên sửa nó là đổi thời tiết của mọi người.']],
  gt: ['Use incomplete answers, but do not keep them: then the next start repairs the gap by itself. This is the smallest form of a retry.', 'Câu trả lời thiếu thì dùng nhưng đừng giữ: lần chạy sau tự lấp chỗ trống. Đây là dạng nhỏ nhất của việc thử lại.'],
  kn: ['cache', 'dict key', 'None'],
  sai: [['khoá thiếu ngày', G.replace('(city, min(days), max(days))\n', 'city\n')], ['khoá thiếu thành phố', G.replace('key = (city, ', 'key = (')], ['giữ cả None', G.replace(' and None not in answer.values()', '')], ['giữ cả khi thiếu ngày', G.replace('answer.keys() == set(days) and ', '')], ['0.0 là thiếu', G.replace('None not in answer.values()', 'all(answer.values())')], ['không kiểm ngày lạ', G.replace('    if not answer.keys() <= set(days):\n        raise ValueError("other days than asked for")\n', '')], ['đưa thẳng bộ nhớ ra', G.replace('return dict(cache[key])', 'return cache[key]')], ['cất chính dict trả ra', G.replace('cache[key] = dict(answer)', 'cache[key] = answer')]],
  dung: [['khoá là chuỗi', `def load(city, days, ask, cache):\n    wanted = sorted(days)\n    name = f"{city}_{wanted[0]}_{wanted[-1]}"\n    if name not in cache:\n        answer = ask(city, wanted[0], wanted[-1])\n        if any(d not in wanted for d in answer):\n            raise ValueError(name)\n        if any(answer.get(d) is None for d in wanted):\n            return answer\n        cache[name] = tuple(answer.items())\n    return dict(cache[name])\n`]],
});
export default modun('py-11-2-xay-dung-goi-api', '11.2 A cache that never lies', [D1]);
