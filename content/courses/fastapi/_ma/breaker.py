"""⟦Breaks a file of yours in many ways and runs your tests each time.|||Làm hỏng tệp của bạn theo nhiều cách, mỗi lần đều chạy test của bạn.⟧

from breaker import run
run("main.py", [("what is broken", "old text", "new text"), ...])

⟦Your file is not touched: the broken version lives in the memory of a second Python.|||Tệp của bạn không bị đụng tới: bản hỏng chỉ nằm trong bộ nhớ của một Python thứ hai.⟧
"""

import json
import os
import subprocess
import sys
from pathlib import Path
from types import ModuleType


def result(file: str, changes: list, *words: str) -> tuple[int, str]:
    """⟦0 = all green, 1 = something is red, 99 = does not start|||0 = xanh hết, 1 = có cái đỏ, 99 = không khởi động được⟧"""
    text = Path(file).read_text(encoding="utf-8")
    for old, new in changes:
        if old not in text:
            sys.exit(f"{file} has been changed: I cannot find {old!r}")
        text = text.replace(old, new)
    env = os.environ | {"PYTHONDONTWRITEBYTECODE": "1", "PYTHONUTF8": "1"}
    env["BREAKER"] = json.dumps([file, list(words)])
    me = [sys.executable, str(Path(__file__).resolve())]
    try:
        ran = subprocess.run(
            me,
            env=env,
            input=text,
            capture_output=True,
            encoding="utf-8",
            timeout=60,
        )
    except subprocess.TimeoutExpired:
        return 1, "the tests did not come to an end in 60 seconds"
    return ran.returncode, ran.stdout + ran.stderr


def run(file: str, broken: list[tuple[str, str, str]]) -> None:
    code, said = result(file, [])
    if code:
        sys.exit(f"the right version is not green yet:\n{said[-1500:]}")
    print("the right version is green")
    noticed = 0
    for name, old, new in broken:
        code, said = result(file, [(old, new)], "-x")
        if code == 99:
            sys.exit(f"{name}: this version does not even start\n{said[-500:]}")
        found = code != 0
        noticed += found
        print("noticed " if found else "MISSED  ", name, flush=True)
    print(f"{noticed} of {len(broken)}")


def _second_python() -> None:
    import pytest

    file, words = json.loads(os.environ["BREAKER"])
    sys.stdin.reconfigure(encoding="utf-8")
    path = Path(file).resolve()
    module = ModuleType(path.stem)
    module.__file__ = str(path)
    sys.modules[path.stem] = (
        module  # ⟦`import main` finds this one|||`import main` sẽ gặp bản này⟧
    )
    try:
        exec(compile(sys.stdin.read(), file, "exec"), module.__dict__)
    except Exception as error:
        print(f"{type(error).__name__}: {error}")
        sys.exit(99)
    quiet = ["-W", "ignore::pytest.PytestAssertRewriteWarning"]
    sys.exit(
        pytest.main(["-q", "--tb=short", "-p", "no:cacheprovider", *quiet, *words])
    )


if __name__ == "__main__":
    if "BREAKER" not in os.environ:
        sys.exit(__doc__)
    _second_python()
