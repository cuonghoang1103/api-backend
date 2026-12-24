"""⟦Sends many requests at the same time and measures how long all of them take.|||Gửi nhiều yêu cầu cùng một lúc và đo xem tất cả mất bao lâu.⟧

uv run many.py /a /b            ⟦100 requests for each path|||mỗi đường 100 yêu cầu⟧
uv run many.py -n 20 /a
"""

import asyncio
import os
import sys
import time
from collections import Counter

import httpx2

URL = os.environ.get("API", "http://127.0.0.1:8000")


async def volley(client: httpx2.AsyncClient, path: str, n: int) -> None:
    start = time.perf_counter()
    answers = await asyncio.gather(*(client.get(path) for _ in range(n)))
    seconds = time.perf_counter() - start
    counted = Counter(answer.status_code for answer in answers)
    print(f"{path:<18} {n:>4} requests {seconds:7.2f} s  {dict(counted)}")


async def main(words: list[str]) -> None:
    n = 100
    if words[:1] == ["-n"]:
        n, words = int(words[1]), words[2:]
    limits = httpx2.Limits(max_connections=n)
    async with httpx2.AsyncClient(
        base_url=URL, limits=limits, timeout=120
    ) as client:
        for path in words:
            await volley(client, path, n)


if __name__ == "__main__":
    asyncio.run(main(sys.argv[1:]))
