"""⟦Tools that live in other programs, for our loop that knows nothing of async.|||Tool nằm ở chương trình khác, cho vòng lặp không biết gì về async của ta.⟧"""

import sqlite3
from collections.abc import Iterator
from contextlib import ExitStack, contextmanager
from dataclasses import dataclass

from anyio.from_thread import start_blocking_portal
from mcp import Client

from model import Call, Result

# ⟦a server that says nothing for so long has failed|||máy chủ im lặng lâu chừng này thì coi như hỏng⟧
PATIENCE = 20


@dataclass(frozen=True)
class RemoteTool:
    name: str
    description: str
    schema: dict


class Remote:
    def __init__(self, portal, clients: dict[str, Client]) -> None:
        self.portal, self.clients = portal, clients
        # ⟦night__find_parcel: the prefix says whose tool it is|||night__find_parcel: phần đầu cho biết tool của ai⟧
        self.tools = [
            RemoteTool(
                f"{name}__{tool.name}", tool.description or "", tool.input_schema
            )
            for name, client in clients.items()
            for tool in portal.call(client.list_tools).tools
        ]

    def use(self, db: sqlite3.Connection, wanted: Call) -> Result:
        """⟦takes the place of loop.use; db is not needed here|||đứng vào chỗ của loop.use; ở đây không cần db⟧"""
        if wanted.name not in {tool.name for tool in self.tools}:
            return Result(wanted, f"Error: no tool {wanted.name}", error=True)
        server, name = wanted.name.split("__", 1)
        found = self.portal.call(
            self.clients[server].call_tool, name, wanted.arguments
        )
        text = "\n".join(b.text for b in found.content if b.type == "text")
        return Result(wanted, text, bool(found.is_error))


@contextmanager
def connect(**servers: object) -> Iterator[Remote]:
    """⟦async work goes to a second thread; we call it like normal functions|||việc async chạy ở luồng thứ hai; ta gọi nó như hàm thường⟧"""
    with start_blocking_portal() as portal, ExitStack() as opened:
        clients = {}
        for name, server in servers.items():
            client = Client(server, read_timeout_seconds=PATIENCE)
            # ⟦open it now, and close it when the with block ends|||mở ngay, và đóng khi khối with kết thúc⟧
            clients[name] = opened.enter_context(
                portal.wrap_async_context_manager(client)
            )
        yield Remote(portal, clients)
