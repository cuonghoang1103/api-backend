"""⟦Starts your app as a program of its own, and stops it when the block is over.|||Bật ứng dụng của bạn thành một chương trình riêng, và tắt nó khi hết khối.⟧

from serve import serving
with serving("main:app", "--workers", "2", MODE="production") as server:
    httpx2.get(server.url + "/health")

⟦Words are passed on to uvicorn; NAME="…" becomes an environment variable.|||Các từ được chuyển cho uvicorn; NAME="…" thành biến môi trường.⟧
server.process  ⟦the program, with .pid|||chương trình đó, có .pid⟧      server.log()  ⟦what it has said|||những gì nó đã nói⟧
"""

import os
import signal
import socket
import subprocess
import sys
import tempfile
import time
from contextlib import contextmanager
from dataclasses import dataclass
from typing import IO


@dataclass
class Server:
    process: subprocess.Popen
    url: str
    paper: IO[bytes]

    def log(self) -> str:
        self.paper.seek(0)
        return self.paper.read().decode("utf-8", "replace")


def somebody_at(port: int) -> bool:
    with socket.socket() as line:
        line.settimeout(1)
        return line.connect_ex(("127.0.0.1", port)) == 0


def start(app: str, *words: str, port: int = 8000, **env: str) -> Server:
    if somebody_at(port):
        sys.exit(f"port {port} is taken; stop the other program first")
    paper = tempfile.TemporaryFile()
    command = [sys.executable, "-m", "uvicorn", app, "--port", str(port), *words]
    # ⟦Windows needs this to be able to ask politely|||Windows cần cái này thì mới nhờ tắt lịch sự được⟧
    group = getattr(subprocess, "CREATE_NEW_PROCESS_GROUP", 0)
    process = subprocess.Popen(
        command,
        env=os.environ | {"PYTHONUNBUFFERED": "1"} | env,
        stdout=paper,
        stderr=subprocess.STDOUT,
        creationflags=group,
    )
    server = Server(process, f"http://127.0.0.1:{port}", paper)
    for _ in range(300):
        if somebody_at(port):
            return server
        if process.poll() is not None:
            break
        time.sleep(0.05)
    stop(server)
    sys.exit(f"{app} does not start:\n{server.log()[-1500:]}")


def stop(server: Server, seconds: float = 20) -> None:
    """⟦asks politely (SIGTERM), then waits|||nhờ tắt một cách lịch sự (SIGTERM), rồi chờ⟧"""
    if server.process.poll() is None:
        polite = getattr(signal, "CTRL_BREAK_EVENT", signal.SIGTERM)
        server.process.send_signal(polite)
    try:
        server.process.wait(seconds)
    except subprocess.TimeoutExpired:
        server.process.kill()
        server.process.wait()


@contextmanager
def serving(app: str, *words: str, port: int = 8000, **env: str):
    server = start(app, *words, port=port, **env)
    try:
        yield server
    finally:
        stop(server)
