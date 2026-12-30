"""⟦Sends load to your API and says how long people waited.|||Dồn tải lên API của bạn và cho biết người ta phải chờ bao lâu.⟧

uv run load.py /parcels          ⟦20 people; each asks, waits, asks again|||20 người; mỗi người hỏi, chờ, rồi hỏi tiếp⟧
uv run load.py -u 50 -t 3 /a /b  ⟦50 people, 3 seconds for each path|||50 người, mỗi đường 3 giây⟧
uv run load.py -r 40 /a          ⟦40 new questions per second, come what may|||mỗi giây 40 câu hỏi mới, bất kể thế nào⟧

⟦Only against your own computer. In a program: await measure(url, users=20)|||Chỉ bắn vào máy của chính bạn. Trong chương trình: await measure(url, users=20)⟧
"""

import argparse
import asyncio
import math
import os
import time
from collections import Counter
from dataclasses import dataclass, field

import httpx2

URL = os.environ.get("API", "http://127.0.0.1:8000")


def percentile(numbers: list[float], p: float) -> float:
    """⟦p percent of the numbers are not larger than this one|||p phần trăm các con số không lớn hơn con số này⟧"""
    if not numbers:
        return math.nan
    return sorted(numbers)[max(0, math.ceil(p / 100 * len(numbers)) - 1)]


@dataclass
class Result:
    seconds: float
    good: list[float] = field(default_factory=list)  # ⟦waits in ms|||số ms phải chờ⟧
    codes: Counter = field(default_factory=Counter)
    busy: float = 0  # ⟦how busy load.py itself was, 0 to 1|||bản thân load.py bận tới đâu, 0 tới 1⟧

    @property
    def rate(self) -> float:
        return len(self.good) / self.seconds

    @property
    def bad(self) -> int:
        return self.codes.total() - len(self.good)

    def p(self, percent: float) -> float:
        return percentile(self.good, percent)

    def __str__(self) -> str:
        waits = "  ".join(f"p{p} {self.p(p):5.0f}" for p in (50, 95, 99))
        text = f"{self.rate:6.0f}/s   {waits} ms   {self.bad} bad"
        if self.bad:
            text += f" {dict(self.codes)}"
        return text + ("   (load.py is at its limit)" if self.busy > 0.85 else "")


async def measure(
    url: str,
    users: int = 20,
    seconds: float = 3,
    warm: float = 1,
    rate: float | None = None,
    patience: float = 30,
    **request,
) -> Result:
    """⟦the first `warm` seconds are thrown away; `rate` asks for the open kind|||`warm` giây đầu bỏ đi; có `rate` thì là kiểu mở⟧"""
    request = {"method": "GET", "url": url} | request
    limits = httpx2.Limits(max_connections=None, max_keepalive_connections=1000)
    result = Result(seconds)
    async with httpx2.AsyncClient(timeout=patience, limits=limits) as web:
        clock = time.perf_counter
        begin = clock() + warm
        end = begin + seconds

        async def ask(planned: float) -> None:
            try:
                code: int | str = (await web.request(**request)).status_code
            except httpx2.HTTPError as error:
                code = type(error).__name__
            if begin <= planned < end:
                result.codes[code] += 1
                if code in range(200, 400):
                    result.good.append((clock() - planned) * 1000)

        async def person() -> None:
            while (now := clock()) < end:
                await ask(now)

        async def crowd() -> None:
            async with asyncio.TaskGroup() as group:
                for n in range(int((warm + seconds) * rate)):
                    planned = begin - warm + n / rate
                    await asyncio.sleep(planned - clock())
                    group.create_task(ask(planned))

        cpu = time.process_time()
        if rate:
            await crowd()
        else:
            await asyncio.gather(*(person() for _ in range(users)))
        result.busy = (time.process_time() - cpu) / (clock() - begin + warm)
    return result


async def main() -> None:
    words = argparse.ArgumentParser(description="load for your own API")
    words.add_argument("paths", nargs="+")
    words.add_argument("-u", "--users", type=int, default=20)
    words.add_argument("-r", "--rate", type=float)
    words.add_argument("-t", "--seconds", type=float, default=3)
    told = words.parse_args()
    width = max(map(len, told.paths))
    for path in told.paths:
        result = await measure(
            URL + path, users=told.users, seconds=told.seconds, rate=told.rate
        )
        print(f"{path:<{width}}  {result}")


if __name__ == "__main__":
    asyncio.run(main())
