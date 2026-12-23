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

READING = {"GET", "HEAD"}


def retry(times, sleep, base=1, at_most=60):
    def decorate(call):
        @functools.wraps(call)
        def wrapper(*args, **kwargs):
            waited = 0
            for attempt in range(1, times + 1):
                try:
                    return call(*args, **kwargs)
                except httpx.HTTPError as e:
                    pause = wish(e) or base * 2 ** (attempt - 1)
                    waited += pause
                    if attempt == times or not may_pass(e) or waited > at_most:
                        raise
                    sleep(pause)
        return wrapper
    return decorate


def may_pass(error):
    reading = error.request.method in READING
    if isinstance(error, httpx.HTTPStatusError):
        passing = {429, 502, 503, 504} if reading else {429, 503}
        return error.response.status_code in passing
    if isinstance(error, httpx.ConnectError | httpx.ConnectTimeout):
        return True                                # nothing was sent yet
    lost = httpx.TimeoutException | httpx.NetworkError
    return reading and isinstance(error, lost)


def wish(error):
    """the seconds of Retry-After, or None"""
    if isinstance(error, httpx.HTTPStatusError):
        text = error.response.headers.get("Retry-After", "")
        return int(text) if text.isdecimal() else None
    return None
`;
const GIA = `import httpx


def play(*answers, method="GET"):
    """a function that plays the answers one after the other: a number is a status,
    (number, "7") a status with Retry-After, an exception is raised. Like the real
    ones, all errors of httpx know their request: error.request.method"""
    left, calls = list(answers), []

    def fetch(name="x"):
        """loads something"""
        calls.append(name)
        request = httpx.Request(method, "https://partner.example/" + name)
        answer = left.pop(0)
        if isinstance(answer, httpx.RequestError):
            answer.request = request
        if isinstance(answer, Exception):
            raise answer
        status, after = answer if isinstance(answer, tuple) else (answer, None)
        headers = {"Retry-After": after} if after else {}
        response = httpx.Response(status, headers=headers, text=name, request=request)
        return response.raise_for_status().text

    return fetch, calls


def attempts(decorate, *answers, method="GET"):
    """how often it was called until the end, and how that ended"""
    fetch, calls = play(*answers, method=method)
    try:
        end = decorate(fetch)()
    except Exception as e:
        end = type(e).__name__
    return len(calls), end
`;
const T = 'import httpx\nfrom fake import play, attempts\nwaits = []\n';
const D2 = ham({
  ten: ['The decorator retry', 'Decorator retry'], kho: 'HARD', phut: 30, can: ['httpx'],
  mo: ['Thirty lines that you will take along from project to project. Nobody really sleeps here: the pauses go to a function that you are given.', 'Ba mươi dòng mà bạn sẽ mang theo từ dự án này sang dự án khác. Ở đây không ai ngủ thật: thời gian chờ được đưa vào một hàm cho sẵn.'],
  yeu: [['`retry(times, sleep, base=1, at_most=60)` is a decorator with settings. The function is called at most `times` times; the first result is returned.', '`retry(times, sleep, base=1, at_most=60)` là decorator có tham số. Hàm được gọi nhiều nhất `times` lần; trả về kết quả đầu tiên.'],
    ['A reading call (`error.request.method` is `GET` or `HEAD`) is repeated for 429, 502, 503, 504 and when the connection fails or the time runs out.', 'Lời gọi chỉ đọc (`error.request.method` là `GET` hoặc `HEAD`) được thử lại với 429, 502, 503, 504 và khi mất kết nối hoặc hết giờ.'],
    ['Any other call, such as `POST`, is repeated only if certainly nothing was written: 429, 503, `httpx.ConnectError`, `httpx.ConnectTimeout`. After a `ReadTimeout` the order may be booked already.', 'Lời gọi khác, như `POST`, chỉ được thử lại khi chắc chắn chưa có gì được ghi: 429, 503, `httpx.ConnectError`, `httpx.ConnectTimeout`. Sau một `ReadTimeout` thì đơn có thể đã ghi rồi.'],
    ['Every other error goes through at once. After the last attempt the last error is raised, without another pause.', 'Lỗi khác đi qua ngay. Hết lượt thì ném lỗi cuối cùng, không chờ thêm lần nào nữa.'],
    ['Before each repetition `sleep(seconds)`: exactly the number in `Retry-After` if there is one, otherwise `base`, `2 * base`, `4 * base` …. If all pauses together would exceed `at_most`, the error is raised at once: never come back earlier than the server allows. (No jitter here, so that the machine can compare.)', 'Trước mỗi lần gọi lại thì `sleep(số_giây)`: đúng con số trong `Retry-After` nếu có, không thì `base`, `2 * base`, `4 * base` …. Nếu tổng mọi lần chờ sẽ vượt `at_most` thì ném lỗi ngay: không bao giờ quay lại sớm hơn máy chủ cho phép. (Ở đây không thêm nhiễu, để máy so được.)'],
    ['Arguments go through, and the function keeps its name and docstring.', 'Đối số đi qua nguyên vẹn, và hàm giữ tên cùng docstring của nó.']],
  dau: `import time


def retry(times, sleep, base=1, at_most=60):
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
  viDu: [{ input: 'GET: 503, ReadTimeout, 200', output: '3 calls, pauses 1 and 2', explanation: { en: 'Both can pass by themselves. The same `ReadTimeout` for a POST would be raised at once.', vi: 'Cả hai đều có thể tự hết. Cũng `ReadTimeout` đó mà là POST thì ném ra ngay.' } }],
  giai: RE, tepDe: { 'fake.py': GIA },
  ca: [['(retry(4, waits.append)(fetch)("SM-1"), calls, waits)', null, { truoc: T + 'fetch, calls = play(503, httpx.ReadTimeout("late"), 200)', mong: "('SM-1', ['SM-1', 'SM-1', 'SM-1'], [1, 2])" }], ['(failure, len(calls), waits)', ['gives up, without a last pause', 'bỏ cuộc, không chờ thêm lần cuối'], { truoc: T + 'fetch, calls = play(503, 503, 502)\ntry:\n    retry(3, waits.append)(fetch)()\nexcept httpx.HTTPStatusError as e:\n    failure = e.response.status_code', mong: '(502, 3, [1, 2])' }], ['(failure, len(calls), waits)', ['a 404 goes through at once', 'mã 404 đi qua ngay'], { truoc: T + 'fetch, calls = play(404, 200)\ntry:\n    retry(3, waits.append)(fetch)()\nexcept httpx.HTTPStatusError as e:\n    failure = e.response.status_code', mong: '(404, 1, [])' }], ['(attempts(retry(5, waits.append, base=5), (429, "7"), 503, httpx.ConnectError("no"), 200), waits)', ['Retry-After, then the own rhythm', 'Retry-After, rồi tới nhịp của mình'], { truoc: T, mong: "((4, 'x'), [7, 10, 20])" }], ['(attempts(retry(5, waits.append, at_most=70), (503, "3600"), 200), waits)', ['one hour is too long: give up, do not come back early', 'một giờ là quá lâu: bỏ cuộc, không quay lại sớm'], { truoc: T, mong: "((1, 'HTTPStatusError'), [])" }], ['(attempts(retry(9, waits.append), (503, "25"), (503, "25"), (503, "25"), 200), waits)', ['the limit counts all pauses together', 'chặn trên tính tổng mọi lần chờ'], { truoc: T, mong: "((3, 'HTTPStatusError'), [25, 25])" }], ['[attempts(retry(4, waits.append), trouble, 200, method="POST")[0] for trouble in (httpx.ReadTimeout("late"), 504, 502, 503, 429, httpx.ConnectError("no"))]', ['POST: only when nothing was written', 'POST: chỉ khi chưa có gì được ghi'], { truoc: T, mong: '[1, 1, 1, 2, 2, 2]' }], ['(retry(2, waits.append)(fetch).__name__, retry(2, waits.append)(fetch).__doc__)', ['name and docstring', 'tên và docstring'], { truoc: T + 'fetch, calls = play(200)', mong: "('fetch', 'loads something')" }], ['len(calls)', ['your own mistakes are not repeated', 'lỗi của chính mình thì không lặp lại'], { truoc: T + 'fetch, calls = play(TypeError("bug"), 200)\ntry:\n    retry(3, waits.append)(fetch)()\nexcept TypeError:\n    pass', mong: '1' }], ['(retry(3, waits.append)(fetch)(name="SM-7"), waits)', ['a date in Retry-After, a named argument', 'Retry-After là ngày giờ, đối số theo tên'], { truoc: T + 'fetch, calls = play((503, "Wed, 23 Dec 2026 10:00:00 GMT"), 200)' }]],
  an: 5,
  goiY: [['Three functions, one inside the other: settings, function, call.', 'Ba hàm lồng nhau: tham số, hàm, lời gọi.'], ['`raise` without anything in an `except` block sends the same error on.', '`raise` trơn trong khối `except` ném tiếp đúng lỗi đó.'], ['`error.response.headers.get("Retry-After", "")` and `isdecimal()`.', '`error.response.headers.get("Retry-After", "")` và `isdecimal()`.']],
  loi: [['Repeating a `POST` after a `ReadTimeout`: the parcel is booked twice, and only the answer was lost.', 'Gửi lại `POST` sau `ReadTimeout`: kiện hàng bị ghi hai lần, vì chỉ mất câu trả lời.'], ['`min(30, 3600)`: calling again after 30 seconds although the server said one hour. This is how accounts get blocked.', '`min(30, 3600)`: máy chủ bảo một giờ mà 30 giây đã gọi lại. Tài khoản bị khoá là vì vậy.'], ['Sleeping also after the last attempt: the caller waits 30 seconds for the bad news.', 'Ngủ cả sau lần thử cuối: nơi gọi phải chờ thêm 30 giây mới nhận tin xấu.'], ['Falling out of the loop and returning `None`.', 'Rơi ra khỏi vòng lặp rồi trả về `None`.'], ['`except Exception`: a typing mistake is repeated four times.', '`except Exception`: gõ sai tên biến mà cũng thử lại bốn lần.']],
  gt: ['What may be repeated, how long to wait and how often are three separate decisions, each in one place. In real programs multiply the pause by `random.uniform(0.5, 1)`, so that many clients do not come back together.', 'Được lặp lại cái gì, chờ bao lâu, mấy lần: ba quyết định riêng, mỗi cái ở một chỗ. Trong chương trình thật thì nhân thời gian chờ với `random.uniform(0.5, 1)`, để nhiều client không quay lại cùng một lúc.'],
  kn: ['decorator', 'backoff', 'Retry-After'],
  sai: [['ngủ sau lần cuối', RE.replace('                    if attempt == times or not may_pass(e) or waited > at_most:\n                        raise\n                    sleep(pause)', '                    if not may_pass(e) or waited > at_most:\n                        raise\n                    sleep(pause)\n                    if attempt == times:\n                        raise')], ['không wraps', RE.replace('        @functools.wraps(call)\n', '')], ['bắt mọi lỗi', RE.replace('except httpx.HTTPError as e', 'except Exception as e').replace('    reading = error.request', '    if not isinstance(error, httpx.HTTPError):\n        return True\n    reading = error.request')], ['bỏ qua Retry-After', RE.replace('wish(e) or ', '')], ['quay lại sớm', RE.replace('wish(e) or base * 2 ** (attempt - 1)', 'min(30, wish(e) or base * 2 ** (attempt - 1))')], ['chặn từng lần, không chặn tổng', RE.replace('waited += pause', 'waited = pause')], ['chờ đều', RE.replace('base * 2 ** (attempt - 1)', 'base')], ['lặp 404', RE.replace('{429, 502, 503, 504} if reading', '{404, 429, 502, 503, 504} if reading')], ['int cho ngày', RE.replace('int(text) if text.isdecimal() else None', 'int(text) if text else None')], ['thừa một lần', RE.replace('range(1, times + 1)', 'range(1, times + 2)').replace('attempt == times', 'attempt > times')], ['trả None', RE.replace('attempt == times or not', 'not')], ['lặp POST khi hết giờ', RE.replace('return reading and isinstance(error, lost)', 'return isinstance(error, lost)')], ['lặp POST khi 504', RE.replace(' if reading else {429, 503}', '')], ['không bao giờ lặp POST', RE.replace('    if isinstance(error, httpx.HTTPStatusError):\n        passing', '    if not reading:\n        return False\n    if isinstance(error, httpx.HTTPStatusError):\n        passing')]],
  dung: [['while và tập lỗi', `import httpx\nfrom functools import wraps\n\n\ndef retry(times, sleep, base=1, at_most=60):\n    def outer(f):\n        @wraps(f)\n        def inner(*a, **k):\n            left, delay, budget = times, base, at_most\n            while True:\n                left -= 1\n                pause = delay\n                try:\n                    return f(*a, **k)\n                except httpx.HTTPStatusError as e:\n                    ok = {429, 503} | ({502, 504} if e.request.method in ("GET", "HEAD") else set())\n                    if left == 0 or e.response.status_code not in ok:\n                        raise\n                    try:\n                        pause = int(e.response.headers["Retry-After"])\n                    except (KeyError, ValueError):\n                        pass\n                    budget -= pause\n                    if budget < 0:\n                        raise\n                except httpx.TransportError as e:\n                    unsent = type(e) in (httpx.ConnectError, httpx.ConnectTimeout)\n                    budget -= pause\n                    if left == 0 or budget < 0 or not (unsent or e.request.method in ("GET", "HEAD")):\n                        raise\n                sleep(pause)\n                delay *= 2\n        return inner\n    return outer\n`]],
});
export default modun('py-8-2-loi-http', '8.2 Decorators and retries', [D1, D2]);
