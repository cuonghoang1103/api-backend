"""⟦Pulls the plug at the n-th line that our own files execute.|||Rút điện ở đúng dòng thứ n mà các tệp của ta chạy tới.⟧"""

import os
import sys

OURS = ("durable.py", "journal.py", "tools.py", "postman.py", "overnight.py")


class PowerCut(BaseException):
    """⟦for tests in one process: nothing in our code catches it|||cho test trong một tiến trình: không gì trong mã của ta bắt nó⟧"""


def arm(n: int, real: bool = False, files: tuple = OURS) -> None:
    left = n

    def watch(frame, event, _argument):
        nonlocal left
        if not frame.f_code.co_filename.endswith(files):
            return None
        if event == "line":
            left -= 1
            if left == 0:
                if real:
                    os._exit(
                        9
                    )  # ⟦gone at once, no goodbye|||tắt ngay, không kịp chào⟧
                raise PowerCut
        return watch

    sys.settrace(watch)


def disarm() -> None:
    sys.settrace(None)
