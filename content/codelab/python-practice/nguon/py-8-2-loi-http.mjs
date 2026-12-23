/** 8.2 — decorator, retry. */
import { ham, doan, modun } from './_py.mjs';

const D1 = doan({
  ten: ['What a decorator does, and when', 'Decorator làm gì, và làm lúc nào'], kho: 'EASY', phut: 8,
  mo: ['`plus(n)` is a decorator with a setting. Follow which function is around which.', '`plus(n)` là decorator có tham số. Hãy lần theo xem hàm nào bọc quanh hàm nào.'],
  chuanBi: 'import functools\n\nlog = []\n\n\ndef plus(n):\n    def decorate(call):\n        log.append(f"wrap {n}")\n\n        @functools.wraps(call)\n        def wrapper(*args):\n            return call(*args) + n\n        return wrapper\n    return decorate\n\n\n@plus(1)\n@plus(10)\ndef double(x):\n    return x * 2\n\n\ndef bare(call):\n    def wrapper(*args):\n        return call(*args)\n    return wrapper\n\n\n@bare\ndef triple(x):\n    return x * 3\n',
  cau: [
    ['log', ['Wrapping happens when the function is defined, from the bottom upwards, long before the first call.', 'Việc bọc xảy ra lúc định nghĩa hàm, từ dưới lên, rất lâu trước lời gọi đầu tiên.']],
    ['double(5)', ['5 * 2, then 10, then 1.', '5 * 2, cộng 10, rồi cộng 1.']],
    ['double.__name__', ['`functools.wraps` has kept the name.', '`functools.wraps` đã giữ lại tên.']],
    ['triple.__name__', ['Without `wraps` the function introduces itself as `wrapper`; your log will be full of it.', 'Không có `wraps` thì hàm tự xưng là `wrapper`; log của bạn sẽ toàn chữ đó.']],
    ['len(log)', ['The call of `double` did not wrap anything again.', 'Gọi `double` không bọc lại lần nào nữa.']],
    ['plus(1)(len)("abc")', ['Without the sign `@`: the same thing by hand.', 'Không dùng dấu `@`: vẫn chuyện đó, làm bằng tay.']],
  ],
  goiY: [['Read `@plus(1)` above `@plus(10)` as `double = plus(1)(plus(10)(double))`.', 'Đọc `@plus(1)` nằm trên `@plus(10)` là `double = plus(1)(plus(10)(double))`.'], ['Which lines run at the definition, which at the call?', 'Dòng nào chạy lúc định nghĩa, dòng nào chạy lúc gọi?']],
  loi: [['Applying the upper decorator first.', 'Áp decorator ở trên trước.'], ['Thinking that `decorate` runs at every call.', 'Tưởng `decorate` chạy ở mỗi lần gọi.']],
  kn: ['decorator', 'closure', 'functools.wraps'],
});

const RE = `import functools

import httpx

PASSING = {429, 502, 503, 504}


def retry(times, sleep, base=1, longest=30):
    def decorate(call):
        @functools.wraps(call)
        def wrapper(*args, **kwargs):
            for attempt in range(1, times + 1):
                try:
                    return call(*args, **kwargs)
                except httpx.HTTPError as e:
                    if attempt == times or not may_pass(e):
                        raise
                    sleep(min(longest, wish(e) or base * 2 ** (attempt - 1)))
        return wrapper
    return decorate


def may_pass(error):
    if isinstance(error, httpx.HTTPStatusError):
        return error.response.status_code in PASSING
    return isinstance(error, httpx.TransportError)


def wish(error):
    """the seconds of Retry-After, or None"""
    if isinstance(error, httpx.HTTPStatusError):
        text = error.response.headers.get("Retry-After", "")
        return int(text) if text.isdecimal() else None
    return None
`;
const GIA = `import httpx


def play(*answers):
    """a function that plays the answers one after the other:
    a number is a status, (number, "7") a status with Retry-After, an exception is raised"""
    left, calls = list(answers), []

    def fetch(name="x"):
        """loads something"""
        calls.append(name)
        answer = left.pop(0)
        if isinstance(answer, Exception):
            raise answer
        status, after = answer if isinstance(answer, tuple) else (answer, None)
        headers = {"Retry-After": after} if after else {}
        request = httpx.Request("GET", "https://partner.example/" + name)
        response = httpx.Response(status, headers=headers, text=name, request=request)
        return response.raise_for_status().text

    return fetch, calls
`;
const T = 'import httpx\nfrom fake import play\nwaits = []\n';
const D2 = ham({
  ten: ['The decorator retry', 'Decorator retry'], kho: 'HARD', phut: 30, can: ['httpx'],
  mo: ['Thirty lines that you will take along from project to project. Nobody really sleeps here: the pauses go to a function that you are given.', 'Ba mươi dòng mà bạn sẽ mang theo từ dự án này sang dự án khác. Ở đây không ai ngủ thật: thời gian chờ được đưa vào một hàm cho sẵn.'],
  yeu: [['`retry(times, sleep, base=1, longest=30)` is a decorator with settings. The function is called at most `times` times; the first result is returned.', '`retry(times, sleep, base=1, longest=30)` là decorator có tham số. Hàm được gọi nhiều nhất `times` lần; trả về kết quả đầu tiên.'], ['Again only for `httpx.TransportError` and for status 429, 502, 503, 504. Every other error goes through at once. After the last attempt the last error is raised, without another pause.', 'Chỉ thử lại với `httpx.TransportError` và với mã 429, 502, 503, 504. Lỗi khác đi qua ngay. Hết lượt thì ném lỗi cuối cùng, không chờ thêm lần nào nữa.'], ['Before each repetition `sleep(seconds)`: the number in `Retry-After` if there is one, otherwise `base`, `2 * base`, `4 * base` …; never more than `longest`. (No jitter here, so that the machine can compare.)', 'Trước mỗi lần gọi lại thì `sleep(số_giây)`: con số trong `Retry-After` nếu có, không thì `base`, `2 * base`, `4 * base` …; không bao giờ quá `longest`. (Ở đây không thêm nhiễu, để máy so được.)'], ['Arguments go through, and the function keeps its name and docstring.', 'Đối số đi qua nguyên vẹn, và hàm giữ tên cùng docstring của nó.']],
  dau: `import time


def retry(times, sleep, base=1, longest=30):
    def decorate(call):
        def wrapper():
            for attempt in range(times):
                try:
                    return call()
                except Exception:
                    time.sleep(1)
        return wrapper
    return decorate
`,
  giai: RE, tepDe: { 'fake.py': GIA },
  ca: [['(retry(4, waits.append)(fetch)("SM-1"), calls, waits)', null, { truoc: T + 'fetch, calls = play(503, httpx.ReadTimeout("late"), 200)', mong: "('SM-1', ['SM-1', 'SM-1', 'SM-1'], [1, 2])" }], ['(failure, len(calls), waits)', ['gives up, without a last pause', 'bỏ cuộc, không chờ thêm lần cuối'], { truoc: T + 'fetch, calls = play(503, 503, 502)\ntry:\n    retry(3, waits.append)(fetch)()\nexcept httpx.HTTPStatusError as e:\n    failure = e.response.status_code', mong: '(502, 3, [1, 2])' }], ['(failure, len(calls), waits)', ['a 404 goes through at once', 'mã 404 đi qua ngay'], { truoc: T + 'fetch, calls = play(404, 200)\ntry:\n    retry(3, waits.append)(fetch)()\nexcept httpx.HTTPStatusError as e:\n    failure = e.response.status_code', mong: '(404, 1, [])' }], ['(retry(5, waits.append, base=10)(fetch)(), waits)', ['Retry-After, and the upper limit', 'Retry-After, và chặn trên'], { truoc: T + 'fetch, calls = play((429, "7"), (503, "86400"), 503, httpx.ConnectError("no"), 200)', mong: "('x', [7, 30, 30, 30])" }], ['(retry(2, waits.append)(fetch).__name__, retry(2, waits.append)(fetch).__doc__)', ['name and docstring', 'tên và docstring'], { truoc: T + 'fetch, calls = play(200)', mong: "('fetch', 'loads something')" }], ['len(calls)', ['your own mistakes are not repeated', 'lỗi của chính mình thì không lặp lại'], { truoc: T + 'fetch, calls = play(TypeError("bug"), 200)\ntry:\n    retry(3, waits.append)(fetch)()\nexcept TypeError:\n    pass', mong: '1' }], ['(retry(3, waits.append)(fetch)(name="SM-7"), waits)', ['a date in Retry-After, a named argument', 'Retry-After là ngày giờ, đối số theo tên'], { truoc: T + 'fetch, calls = play((503, "Wed, 23 Dec 2026 10:00:00 GMT"), 200)' }]],
  an: 4,
  goiY: [['Three functions, one inside the other: settings, function, call.', 'Ba hàm lồng nhau: tham số, hàm, lời gọi.'], ['`raise` without anything in an `except` block sends the same error on.', '`raise` trơn trong khối `except` ném tiếp đúng lỗi đó.'], ['`error.response.headers.get("Retry-After", "")` and `isdecimal()`.', '`error.response.headers.get("Retry-After", "")` và `isdecimal()`.']],
  loi: [['Sleeping also after the last attempt: the caller waits 30 seconds for the bad news.', 'Ngủ cả sau lần thử cuối: nơi gọi phải chờ thêm 30 giây mới nhận tin xấu.'], ['Falling out of the loop and returning `None`.', 'Rơi ra khỏi vòng lặp rồi trả về `None`.'], ['`except Exception`: a typing mistake is repeated four times.', '`except Exception`: gõ sai tên biến mà cũng thử lại bốn lần.']],
  gt: ['What may be repeated, how long to wait and how often are three separate decisions, each in one place. In real programs multiply the pause by `random.uniform(0.5, 1)`, so that many clients do not come back together.', 'Được lặp lại cái gì, chờ bao lâu, mấy lần: ba quyết định riêng, mỗi cái ở một chỗ. Trong chương trình thật thì nhân thời gian chờ với `random.uniform(0.5, 1)`, để nhiều client không quay lại cùng một lúc.'],
  kn: ['decorator', 'backoff', 'Retry-After'],
  sai: [['ngủ sau lần cuối', RE.replace('                    if attempt == times or not may_pass(e):\n                        raise\n                    sleep(min(longest, wish(e) or base * 2 ** (attempt - 1)))', '                    if not may_pass(e):\n                        raise\n                    sleep(min(longest, wish(e) or base * 2 ** (attempt - 1)))\n                    if attempt == times:\n                        raise')], ['không wraps', RE.replace('        @functools.wraps(call)\n', '')], ['bắt mọi lỗi', RE.replace('except httpx.HTTPError as e', 'except Exception as e').replace('return isinstance(error, httpx.TransportError)', 'return True')], ['bỏ qua Retry-After', RE.replace('wish(e) or ', '')], ['không chặn trên', RE.replace('min(longest, wish(e) or base * 2 ** (attempt - 1))', 'wish(e) or base * 2 ** (attempt - 1)')], ['chờ đều', RE.replace('base * 2 ** (attempt - 1)', 'base')], ['lặp 404', RE.replace('in PASSING', '>= 400')], ['int cho ngày', RE.replace('int(text) if text.isdecimal() else None', 'int(text) if text else None')], ['thừa một lần', RE.replace('range(1, times + 1)', 'range(1, times + 2)').replace('attempt == times', 'attempt > times')], ['trả None', RE.replace('attempt == times or not may_pass(e)', 'not may_pass(e)')]],
  dung: [['while và biến delay', `import httpx\nfrom functools import wraps\n\n\ndef retry(times, sleep, base=1, longest=30):\n    def outer(f):\n        @wraps(f)\n        def inner(*a, **k):\n            left, delay = times, base\n            while True:\n                left -= 1\n                pause = delay\n                try:\n                    return f(*a, **k)\n                except httpx.HTTPStatusError as e:\n                    if left == 0 or e.response.status_code not in (429, 502, 503, 504):\n                        raise\n                    try:\n                        pause = int(e.response.headers["Retry-After"])\n                    except (KeyError, ValueError):\n                        pass\n                except httpx.TransportError:\n                    if left == 0:\n                        raise\n                sleep(pause if pause < longest else longest)\n                delay *= 2\n        return inner\n    return outer\n`]],
});
export default modun('py-8-2-loi-http', '8.2 Decorators and retries', [D1, D2]);
