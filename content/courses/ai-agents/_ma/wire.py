"""⟦One request to a provider, and an error that a person can read.|||Một yêu cầu gửi tới nhà cung cấp, và một lời báo lỗi người đọc được.⟧"""

import os

import httpx

URL = os.environ.get("AGENT_URL", "http://127.0.0.1:8750")
KEY = os.environ.get("AGENT_KEY", "none")


def post(path: str, body: dict, headers: dict) -> dict:
    answer = httpx.post(f"{URL}{path}", json=body, headers=headers, timeout=60)
    try:
        found = answer.json()
    except ValueError:  # ⟦an error page of some proxy in between|||một trang báo lỗi của proxy nào đó ở giữa⟧
        found = {}
    if answer.status_code != 200 or not found:
        problem = found.get("error") or {}
        why = problem.get("message") or answer.text[:80] or "empty answer"
        raise RuntimeError(f"{answer.status_code}: {why}")
    return found
