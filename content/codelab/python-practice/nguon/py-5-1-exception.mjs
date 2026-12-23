/** 5.1 — try/except/else/finally, raise from. */
import { ham, doan, modun } from './_py.mjs';

const D1 = doan({
  ten: ['Which blocks run?', 'Khối nào được chạy?'], kho: 'EASY', phut: 8,
  mo: ['`path` returns the order in which the blocks were visited. The argument decides what happens in the `try` block.', '`path` trả về thứ tự các khối đã đi qua. Đối số quyết định chuyện gì xảy ra trong khối `try`.'],
  chuanBi: 'def path(x):\n    seen = ["try"]\n    try:\n        10 / int(x)\n    except ValueError:\n        seen.append("except")\n    else:\n        seen.append("else")\n    finally:\n        seen.append("finally")\n    return seen\n\n\ndef early():\n    try:\n        return "first"\n    finally:\n        log.append("tidy")\n\n\nlog = []\n',
  cau: [
    ['path("5")', ['No error: `else` runs, then `finally`.', 'Không lỗi: chạy `else`, rồi `finally`.']],
    ['path("abc")', ['`int("abc")` is a ValueError.', '`int("abc")` là ValueError.']],
    ['path("0")', ['Nobody catches the ZeroDivisionError; `finally` runs, then the error goes on.', 'Không ai bắt ZeroDivisionError; `finally` chạy, rồi lỗi đi tiếp.']],
    ['early(), log', ['`finally` runs even after a `return`.', '`finally` chạy cả khi đã `return`.']],
    ['path(None)', ['`int(None)` is a TypeError, and only ValueError is caught.', '`int(None)` là TypeError, mà chỉ bắt ValueError.']],
    ['issubclass(KeyError, Exception), issubclass(KeyboardInterrupt, Exception)', ['Ctrl+C is not an `Exception`, so that `except Exception` cannot swallow it.', 'Ctrl+C không phải `Exception`, để `except Exception` không nuốt mất nó.']],
  ],
  goiY: [['First ask: which error does the line in the `try` block raise?', 'Trước hết hãy hỏi: dòng trong khối `try` ném lỗi gì?'], ['An error that is not named in `except` leaves the function.', 'Lỗi không được nêu tên ở `except` thì rời khỏi hàm.']],
  loi: [['Thinking that `else` runs after `except`.', 'Tưởng `else` chạy sau `except`.'], ['Forgetting that `finally` always runs.', 'Quên rằng `finally` luôn chạy.']],
  kn: ['try', 'else', 'finally'],
});

const TRY = `class RetryError(Exception):
    pass


def retry(action, times, errors=(ConnectionError,)):
    for attempt in range(1, times + 1):
        try:
            return action()
        except errors as e:              # only what may pass by itself
            last = e
    raise RetryError(f"gave up after {times} attempts: {last}") from last
`;
const D2 = ham({
  ten: ['Try again, but only when it makes sense', 'Thử lại, nhưng chỉ khi có lý'], kho: 'MEDIUM', phut: 18,
  mo: ['A network error may be gone in a second, a wrong password will not. Write the function that every program with a network needs. (Waiting between the attempts comes in Lesson 8.2.)', 'Lỗi mạng có thể hết sau một giây, còn sai mật khẩu thì không. Hãy viết hàm mà chương trình nào có dùng mạng cũng cần. (Việc chờ giữa các lần thử nằm ở Bài 8.2.)'],
  yeu: [['`retry(action, times, errors=(ConnectionError,))` calls `action()` at most `times` times and returns the first result. `None` and 0 are results.', '`retry(action, times, errors=(ConnectionError,))` gọi `action()` nhiều nhất `times` lần và trả về kết quả đầu tiên. `None` và 0 cũng là kết quả.'], ['Only the named errors lead to another attempt; every other error goes through at once.', 'Chỉ những lỗi được nêu tên mới được thử lại; lỗi khác đi qua ngay lập tức.'], ['When all attempts failed, it raises `RetryError` with a text such as `gave up after 3 attempts: line busy`, and the last error is its cause (`__cause__`).', 'Khi mọi lần đều hỏng thì ném `RetryError` với câu kiểu `gave up after 3 attempts: line busy`, và lỗi cuối cùng là nguyên nhân (`__cause__`).']],
  dau: `class RetryError(Exception):
    pass


def retry(action, times, errors=(ConnectionError,)):
    for attempt in range(times):
        try:
            return action()
        except Exception:
            pass
`,
  giai: TRY,
  tepDe: { 'flaky.py': `class Flaky:
    """raises the given errors one after the other, then returns the value"""

    def __init__(self, *errors, value="ok"):
        self.errors, self.value, self.calls = list(errors), value, 0

    def __call__(self):
        self.calls += 1
        if self.calls <= len(self.errors):
            raise self.errors[self.calls - 1]
        return self.value
` },
  ca: [['(retry(a, 3), a.calls)', null, { truoc: 'from flaky import Flaky\na = Flaky(ConnectionError("busy"), ConnectionError("busy"))', mong: "('ok', 3)" }], ['retry(Flaky(ConnectionError("a"), ConnectionError("line busy")), 2)', ['all attempts used up', 'hết lượt thử'], { truoc: 'from flaky import Flaky', nem: 'RetryError', chua: 'gave up after 2 attempts: line busy' }], ['(retry(a, 5), a.calls)', ['None is a result', 'None cũng là kết quả'], { truoc: 'from flaky import Flaky\na = Flaky(value=None)', mong: '(None, 1)' }], ['a.calls', ['another error goes through at once', 'lỗi khác đi qua ngay'], { truoc: 'from flaky import Flaky\na = Flaky(PermissionError("no"))\ntry:\n    retry(a, 5)\nexcept PermissionError:\n    pass' }], ['cause', ['the last error is the cause', 'lỗi cuối là nguyên nhân'], { truoc: 'from flaky import Flaky\ntry:\n    retry(Flaky(ConnectionError("one"), ConnectionError("two")), 2)\nexcept RetryError as e:\n    cause = repr(e.__cause__)' }], ['(retry(a, 4, errors=(TimeoutError, ValueError)), a.calls)', ['other errors named', 'nêu tên lỗi khác'], { truoc: 'from flaky import Flaky\na = Flaky(ValueError("x"), TimeoutError("y"))' }], ['a.calls', ['not one call too many', 'không gọi thừa lần nào'], { truoc: 'from flaky import Flaky\na = Flaky(*[ConnectionError("x")] * 9)\ntry:\n    retry(a, 4)\nexcept RetryError:\n    pass' }]],
  an: 4,
  goiY: [['`return action()` inside `try` ends everything as soon as a call works.', '`return action()` trong `try` kết thúc mọi thứ ngay khi có một lần gọi thành công.'], ['`except errors as e:` accepts a tuple of classes. `e` disappears after the block, so keep it under another name.', '`except errors as e:` nhận một tuple các lớp. Hết khối thì `e` biến mất, nên hãy giữ nó dưới tên khác.'], ['`raise … from last` sets the cause.', '`raise … from last` đặt nguyên nhân.']],
  loi: [['`except Exception`: a wrong password is tried five times, and the account is locked.', '`except Exception`: sai mật khẩu mà thử năm lần là khoá tài khoản.'], ['Testing `if result:`: an empty answer is then asked for again.', 'Viết `if result:`: câu trả lời rỗng sẽ bị hỏi lại.'], ['Returning None after the last attempt: the caller believes that None is the answer.', 'Trả None sau lần cuối: nơi gọi tưởng None là câu trả lời.']],
  gt: ['The caller decides which errors may pass by themselves. The new error speaks the language of the program and still carries the first one with it, so the log shows both.', 'Nơi gọi quyết định lỗi nào có thể tự hết. Lỗi mới nói bằng ngôn ngữ của chương trình mà vẫn mang theo lỗi đầu tiên, nên log thấy được cả hai.'],
  kn: ['except tuple', 'raise from', 'retry'],
  sai: [['bắt mọi lỗi', TRY.replace('except errors as e:', 'except Exception as e:')], ['kiểm truthy', TRY.replace('            return action()', '            result = action()\n            if result:\n                return result')], ['không from', TRY.replace(' from last', ' from None')], ['thừa một lần', TRY.replace('range(1, times + 1)', 'range(times + 1)')], ['luôn ConnectionError', TRY.replace('except errors as e', 'except ConnectionError as e')], ['trả None khi hết lượt', TRY.replace(/    raise RetryError.*\n/, '')]],
  dung: [['while', `class RetryError(Exception):\n    pass\n\n\ndef retry(action, times, errors=(ConnectionError,)):\n    left = times\n    while True:\n        left -= 1\n        try:\n            result = action()\n        except errors as problem:\n            if left <= 0:\n                raise RetryError(f"gave up after {times} attempts: {problem}") from problem\n        else:\n            return result\n`]],
});
export default modun('py-5-1-exception', '5.1 Errors: catch, raise, chain', [D1, D2]);
