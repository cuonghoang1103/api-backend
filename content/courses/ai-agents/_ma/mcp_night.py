"""⟦The eight tools of the night, offered to any program that speaks MCP.|||Tám tool của Ca Đêm, đưa ra cho mọi chương trình biết nói MCP.⟧"""

import asyncio
import json
import sqlite3
from collections.abc import Callable
from pathlib import Path

from mcp import types
from mcp.server import Server
from mcp.server.stdio import stdio_server

from tools import TOOLS, Tool, ToolError, call
from world import open_night

WORLD = Path("night.db")
LOOKS = {"find_parcel", "search_parcels", "list_drivers", "read_rules"}


def shared_night(new: bool = False) -> sqlite3.Connection:
    """⟦one file for several programs; new: the night begins again|||một tệp cho nhiều chương trình; new: đêm bắt đầu lại⟧"""
    if new:
        WORLD.unlink(missing_ok=True)
    if not WORLD.exists():
        open_night(str(WORLD)).close()
    db = sqlite3.connect(WORLD)
    db.row_factory = sqlite3.Row
    return db


def answer(text: str, error: bool = False) -> types.CallToolResult:
    content = [types.TextContent(type="text", text=text)]
    return types.CallToolResult(content=content, is_error=error)


def build(
    db: sqlite3.Connection, offer: Callable[[], list[Tool]] = lambda: TOOLS
) -> Server:
    """⟦offer() says which tools exist for whoever is asking now|||offer() cho biết người đang hỏi được thấy những tool nào⟧"""

    async def list_tools(context, page) -> types.ListToolsResult:
        return types.ListToolsResult(
            tools=[
                types.Tool(
                    name=tool.name,
                    description=tool.description,
                    input_schema=tool.schema,
                    annotations=types.ToolAnnotations(
                        read_only_hint=tool.name in LOOKS
                    ),
                )
                for tool in offer()
            ]
        )

    async def call_tool(context, wanted) -> types.CallToolResult:
        try:
            if wanted.name not in {tool.name for tool in offer()}:
                raise ToolError(f"no tool {wanted.name}")
            found = call(db, wanted.name, wanted.arguments or {})
            db.commit()
        except ToolError as e:
            return answer(f"Error: {e}", error=True)
        if isinstance(found, str):
            return answer(found)
        return answer(json.dumps(found, ensure_ascii=False))

    return Server(
        "night", version="1.0.0", on_list_tools=list_tools, on_call_tool=call_tool
    )


async def main() -> None:
    server = build(shared_night())
    async with stdio_server() as (read, write):
        await server.run(read, write, server.create_initialization_options())


if __name__ == "__main__":
    asyncio.run(main())
