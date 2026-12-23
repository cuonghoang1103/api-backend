/** Vòng sự kiện asyncio chạy bằng ĐỒNG HỒ ẢO: ngủ 5 giây xong ngay, kết quả đo luôn như nhau, chạy được trong Pyodide (không cần socket hay JSPI).
 *  Đưa cho người học dạng tệp có sẵn `virtual.py`: run(coro) → kết quả; clock() → số giây ảo đã trôi. */
export const VONG_AO = `"""asyncio with a virtual clock: sleeping costs no real time, and every run gives
the same result. run(coro) starts a coroutine, seconds() tells how long the last one took."""
import asyncio

_last = 0.0


class _Selector:
    """instead of waiting, move the clock forward"""

    def __init__(self, loop):
        self.loop = loop

    def select(self, timeout=None):
        if timeout is None:
            raise RuntimeError("nothing left to do, and the coroutine is still waiting")
        self.loop.now += max(0, timeout)
        return []


class _Loop(asyncio.BaseEventLoop):
    def __init__(self):
        super().__init__()
        self.now = 0.0
        self._selector = _Selector(self)
        self._clock_resolution = 1e-9

    def time(self):
        return self.now

    def _process_events(self, events):
        pass

    def _write_to_self(self):
        pass


def run(coro):
    global _last
    loop, outer = _Loop(), asyncio._get_running_loop()
    asyncio._set_running_loop(None)            # the browser has a loop of its own
    try:
        return loop.run_until_complete(coro)
    finally:
        left = [task for task in asyncio.all_tasks(loop)]
        for task in left:
            task.cancel()
        if left:
            loop.run_until_complete(asyncio.gather(*left, return_exceptions=True))
        _last = loop.now
        loop.close()
        asyncio._set_running_loop(outer)


def seconds():
    return round(_last, 3)
`;
