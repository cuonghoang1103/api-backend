"""⟦Another company's price service, for Lab 13: 0.1 s, 10 calls at once.|||Dịch vụ tính giá của công ty khác, cho Lab 13: 0,1 s, 10 cuộc cùng lúc.⟧

price = partner.ask(weight)            ⟦in a def|||trong một hàm def⟧
price = await partner.ask_async(weight)  ⟦in an async def|||trong một hàm async def⟧

⟦Do not change this file: the partner is not yours.|||Đừng sửa tệp này: đối tác đâu phải của bạn.⟧
"""

import asyncio
import time
from contextlib import contextmanager
from threading import Lock

MOST = 10
SECONDS = 0.1
_lock = Lock()
_calls = 0


class TooMany(RuntimeError):
    """⟦the partner hangs up|||đối tác cúp máy⟧"""


@contextmanager
def _call():
    global _calls
    with _lock:
        if _calls >= MOST:
            raise TooMany(f"more than {MOST} calls at once")
        _calls += 1
    try:
        yield
    finally:
        with _lock:
            _calls -= 1


def ask(weight: float) -> int:
    with _call():
        time.sleep(SECONDS)
    return round(weight * 9000) + 16000


async def ask_async(weight: float) -> int:
    with _call():
        await asyncio.sleep(SECONDS)
    return round(weight * 9000) + 16000
