"""Máy chủ MCP của phép đo: chính là mcp_night.py của Bài 3.2, cộng một biến thể (BIEN_THE). Chạy qua stdio."""
import asyncio, json, os, sys
sys.path.insert(0, os.getcwd())
import mcp_night, tools
from bien_the import BO
from mcp.server.stdio import stdio_server

B = BO[os.environ.get("BIEN_THE", "goc")]
tools.TOOLS[:] = B.tool(list(tools.TOOLS))
if os.environ.get("CHI_TOOL"): tools.TOOLS[:] = [t for t in tools.TOOLS if t.name in os.environ["CHI_TOOL"].split(",")]   # cộng sự ở Chương 5 chỉ có phần của mình
goc = tools.call


def call(db, ten, tham_so):
    try:
        return goc(db, ten, tham_so)
    except tools.ToolError as e:
        raise tools.ToolError(B.loi(ten, str(e))) from None


mcp_night.call = call


async def main():
    moi = not mcp_night.WORLD.exists()
    db = mcp_night.shared_night()
    if moi:
        B.kho(db)
        if os.path.exists("notes.json"):
            for ma, chu in json.load(open("notes.json", encoding="utf-8")).items(): db.execute("UPDATE parcels SET note = ? WHERE code = ?", [chu, ma])
        db.commit()
    may = mcp_night.build(db, lambda: tools.TOOLS)
    async with stdio_server() as (doc, ghi):
        await may.run(doc, ghi, may.create_initialization_options())


asyncio.run(main())
