"""⟦A little Redis for practising. It lives in memory and forgets all at the end.|||Một Redis nhỏ để tập. Nó giữ mọi thứ trong bộ nhớ và quên hết khi tắt.⟧

⟦shelf.start() lets it run along inside your own program, at shelf.URL.|||shelf.start() cho nó chạy ké trong chương trình của bạn, ở shelf.URL.⟧
⟦Do you have a real Redis? Set REDIS_URL=redis://localhost:6379/0,
and start() does nothing.|||Bạn có Redis thật? Đặt REDIS_URL=redis://localhost:6379/0,
khi đó start() không làm gì.⟧
"""

import os
import threading

from fakeredis import TcpFakeServer

PORT = 6380
URL = os.environ.get("REDIS_URL") or f"redis://127.0.0.1:{PORT}/0"


class Shelf(TcpFakeServer):
    request_queue_size = 200


def start() -> None:
    if not os.environ.get("REDIS_URL"):
        try:
            server = Shelf(("127.0.0.1", PORT), server_type="redis")
        except OSError:
            raise SystemExit("⟦another program holds port 6380, stop it first|||cổng 6380 đang có chương trình khác giữ, tắt nó đã⟧")
        server.daemon_threads = True  # ⟦ends together with your program|||tắt cùng lúc với chương trình của bạn⟧
        threading.Thread(target=server.serve_forever, daemon=True).start()
