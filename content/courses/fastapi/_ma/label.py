"""⟦The label printer of the depot, with its old driver: whoever calls it waits.|||Máy in nhãn của kho, với bộ điều khiển đời cũ: ai gọi thì phải chờ.⟧"""

import time


def make_label(code: str) -> str:
    time.sleep(0.1)
    return f"*{code}* SAO MAI EXPRESS"
