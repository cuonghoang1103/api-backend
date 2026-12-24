"""Máy GHI câu trả lời thật: đứng ở cổng 8750 thay playback.py, chuyển câu chưa có tới cổng rồi ghi vào answers.jsonl.

CHƯA ĐƯỢC CHẠY VỚI CỔNG THẬT cho tới khi chủ máy đồng ý chi tiền (xem _KE-HOACH.md mục 7). Chạy trong thư mục dự án (có playback.py và data/):
  GHI_CLAUDE_URL=… GHI_CLAUDE_KEY=… GHI_GPT_URL=… GHI_GPT_KEY=… python ghi.py --luot 20 --do 0.5
Trần là TỔNG từ trước tới nay (đọc lại từ answers.jsonl), không phải của riêng lần chạy này. Khoá chỉ lấy từ biến môi trường, không ghi ra đâu.
"""

import argparse
import json
import os
import sys
import threading
from http.server import ThreadingHTTPServer
from pathlib import Path

import httpx

sys.path.insert(0, os.getcwd())
import playback  # noqa: E402

# đô la cho một triệu token vào, ra: Claude theo trang giá 24/12/2026. gpt-6-luna CHƯA tra được giá công bố, số ở đây là GIẢ ĐỊNH để phanh; tra lại trước khi ghi thật.
# Mô hình không có trong bảng ⇒ từ chối. Cổng trung gian tính giá riêng ⇒ đối chiếu với sổ của cổng sau 20 lượt đầu.
GIA = {"claude-haiku-5-5": (0.10, 0.50), "claude-sonnet-5-5": (2.00, 10.00), "claude-opus-5-5": (4.00, 20.00), "gpt-6-luna": (0.20, 1.60)}
KHOA = threading.Lock()


def tien(body: dict, dap: dict) -> float:
    u, (vao, ra) = dap["usage"], GIA[body["model"]]
    doc = u.get("input_tokens", 0) + u.get("cache_read_input_tokens", 0) + u.get("cache_creation_input_tokens", 0) * 1.25 + u.get("prompt_tokens", 0)
    return (doc * vao + (u.get("output_tokens", 0) + u.get("completion_tokens", 0)) * ra) / 1e6


class So:
    """Đếm mọi lượt đã trả tiền, kể cả lượt cổng trả lỗi (tính là một lượt, 0 đồng)."""

    def __init__(self, luot: int, do: float) -> None:
        self.tran_luot, self.tran_do, self.dem = luot, do, Path("data/ghi-so.json")
        self.luot, self.do = json.loads(self.dem.read_text()) if self.dem.exists() else (0, 0.0)

    def xin(self) -> str | None:
        if self.luot >= self.tran_luot:
            return f"đã {self.luot} lượt, chạm trần {self.tran_luot}"
        if self.do >= self.tran_do:
            return f"đã {self.do:.3f} đô, chạm trần {self.tran_do}"
        self.cong(1, 0)
        return None

    def cong(self, luot: int, do: float) -> None:
        self.luot, self.do = self.luot + luot, self.do + do
        self.dem.write_text(json.dumps([self.luot, self.do]))


class May(playback.Handler):
    so: So

    def tra_loi(self, body: dict) -> tuple[int, dict]:
        ma, dap = playback.reply(self.path, body, self.known)
        duong, lan, _ = playback.split_address(self.path)
        if ma != 404 or "not been recorded" not in dap["error"]["message"]:
            return ma, dap
        if body["model"] not in GIA:
            return 400, playback.error(f"ghi.py chưa biết giá của {body['model']}")
        ten = "CLAUDE" if duong == playback.CLAUDE else "GPT"
        with KHOA:  # từng lượt một: trần không bị vượt vì chạy song song
            if ly_do := self.so.xin():
                return 429, playback.error(f"ghi.py dừng: {ly_do}")
            khoa = os.environ[f"GHI_{ten}_KEY"]
            r = httpx.post(os.environ[f"GHI_{ten}_URL"] + duong, json=body, timeout=180, headers={"x-api-key": khoa, "authorization": f"Bearer {khoa}", "anthropic-version": "2023-06-01"})
            try:
                dap = r.json()
            except json.JSONDecodeError:
                return 502, playback.error(f"cổng trả {r.status_code}, không phải JSON")
            if r.status_code != 200 or "usage" not in dap:
                return r.status_code if r.status_code != 200 else 502, dap
            self.so.cong(0, tien(body, dap))
            k = playback.key(duong, lan, body)
            self.known[k] = dap
            with playback.ANSWERS.open("a", encoding="utf-8") as f:
                f.write(json.dumps({"key": k, "model": body["model"], "run": lan, "answer": dap}, ensure_ascii=False) + "\n")
        print(f"{self.so.luot} lượt, {self.so.do:.4f} đô", flush=True)
        return 200, dap

    def do_POST(self) -> None:
        body = json.loads(self.rfile.read(int(self.headers["content-length"])))
        ma, dap = self.tra_loi(body)
        data = json.dumps(dap, ensure_ascii=False).encode()
        self.send_response(ma)
        self.send_header("content-type", "application/json")
        self.send_header("content-length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("--luot", type=int, required=True)
    a.add_argument("--do", type=float, required=True)
    c = a.parse_args()
    May.known, May.so = playback.recorded(), So(c.luot, c.do)
    print(f"đã có {len(May.known)} câu, {May.so.luot} lượt, {May.so.do:.4f} đô; trần {c.luot} lượt, {c.do} đô", flush=True)
    ThreadingHTTPServer(("127.0.0.1", 8750), May).serve_forever()
