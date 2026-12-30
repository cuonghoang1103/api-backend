"""⟦Asks for something that arrives in pieces, and writes down when each piece came.|||Hỏi một thứ trả về từng mẩu, và ghi lại mẩu nào tới lúc nào.⟧

uv run listen.py /ticks
uv run listen.py /ticks --for 0.7                 ⟦hangs up after 0.7 seconds|||cúp máy sau 0,7 giây⟧
uv run listen.py /ticks Last-Event-ID:3           ⟦with a header|||kèm một header⟧
uv run listen.py POST /chat text=hello            ⟦with a JSON body|||kèm thân JSON⟧
"""

import os
import sys
import time

import httpx2

URL = os.environ.get("API", "http://127.0.0.1:8000")


def main(words: list[str]) -> None:
    method = words.pop(0) if words[0].isupper() else "GET"
    path, headers, body, end = words.pop(0), {}, {}, None
    while words:
        word = words.pop(0)
        if word == "--for":
            end = float(words.pop(0))
        elif "=" in word:
            name, _, value = word.partition("=")
            body[name] = value
        else:
            name, _, value = word.partition(":")
            headers[name] = value
    more = {"json": body} if body else {}
    start = time.perf_counter()

    def note(text: str) -> None:
        print(f"{time.perf_counter() - start:5.2f} s  {text}", flush=True)

    limits = httpx2.Timeout(60)
    with httpx2.stream(
        method, URL + path, headers=headers, timeout=limits, **more
    ) as answer:
        kind = answer.headers.get("content-type", "").split(";")[0]
        note(f"{answer.status_code} {kind}")
        try:
            rest = ""
            for piece in answer.iter_text():
                *whole, rest = (rest + piece).split("\n")
                for line in whole:
                    note(line)
                if end and time.perf_counter() - start > end:
                    return note("(I hang up)")
            if rest:
                note(rest)
            note("(the end)")
        except httpx2.RemoteProtocolError:
            note("(the line went dead)")


if __name__ == "__main__":
    main(sys.argv[1:])
