"""⟦Runs a program that a model has written, in a box that is thrown away.|||Chạy chương trình do mô hình viết, trong một cái hộp dùng xong là bỏ.⟧"""

import subprocess
from threading import Timer
from uuid import uuid4

IMAGE = "python:3.14-alpine"
BOX = [
    *("--rm", "--interactive"),
    *("--network", "none"),
    *("--memory", "64m", "--memory-swap", "64m"),
    *("--cpus", "0.5", "--pids-limit", "32"),
    *("--read-only", "--tmpfs", "/tmp:size=8m"),
    *("--user", "65534:65534"),  # ⟦nobody|||người dùng không là ai cả⟧
    *("--cap-drop", "ALL", "--security-opt", "no-new-privileges"),
]


def run_code(
    code: str, data: str = "", seconds: float = 5, most: int = 2000
) -> str:
    """⟦code goes in as an argument, data through stdin; text comes out|||mã vào bằng tham số, dữ liệu vào qua stdin; chữ đi ra⟧"""
    name = f"agents-{uuid4().hex[:8]}"
    command = [
        "docker",
        "run",
        "--name",
        name,
        *BOX,
        IMAGE,
        "python",
        "-I",
        "-c",
        code,
    ]
    box = subprocess.Popen(
        command,
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
    )
    ends: list[str] = []

    def stop(why: str) -> None:
        ends.append(why)
        # ⟦our end of the pipe first: a box that writes into a full pipe hangs|||đầu ống của ta trước: hộp đang gào vào ống đầy thì không tắt được⟧
        box.kill()
        subprocess.run(["docker", "kill", name], capture_output=True, timeout=20)

    clock = Timer(seconds, stop, [f"stopped after {seconds} seconds"])
    clock.start()
    try:
        box.stdin.write(data.encode())
        box.stdin.close()
    except OSError:
        pass  # ⟦the program did not want the data|||chương trình không cần dữ liệu⟧
    # ⟦never read more than we want to keep: 10 GB of x would fill OUR memory|||đừng đọc nhiều hơn mức muốn giữ: 10 GB chữ x sẽ làm đầy bộ nhớ CỦA TA⟧
    text = box.stdout.read(most + 1)
    box.stdout.close()
    if len(text) > most:
        stop("cut, too much text")
    code_out = box.wait()
    clock.cancel()
    if code_out == 137 and not ends:
        ends.append("killed, too much memory")
    return "\n".join(
        [text[:most].decode("utf-8", "replace").strip(), *ends]
    ).strip()
