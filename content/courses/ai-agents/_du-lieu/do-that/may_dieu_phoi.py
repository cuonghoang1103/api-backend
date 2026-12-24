"""Chương 5: người điều phối không có tool nào của kho. Nó chỉ có ba cộng sự; mỗi lần nhờ là một lượt Claude mới, có đúng phần tool của người đó, trên cùng tệp night.db.
Chạy bên trong do.py --may may_dieu_phoi.py. Phần việc của cộng sự ghi vào con.jsonl để do.py gộp vào bản sạch."""
import asyncio, json, os, re, sys, time
sys.path.insert(0, os.getcwd())
from mcp import types
from mcp.server import Server
from mcp.server.stdio import stdio_server
from mcp_night import shared_night

NGUOI = {
    "ask_scout": ("Looks things up: parcels, lists of parcels, drivers, rules. Changes nothing.", ["find_parcel", "search_parcels", "list_drivers", "read_rules"]),
    "ask_dispatcher": ("Gives parcels to drivers for tonight and plans the next delivery.", ["find_parcel", "list_drivers", "read_rules", "assign_driver", "plan_delivery"]),
    "ask_cashier": ("Requests refunds and sends messages to customers.", ["find_parcel", "read_rules", "request_refund", "send_message"]),
}
LOI = "You are the {ten} of the night shift at the parcel service Sao Mai Express.\nIt is 2026-12-23, 22:00. This clock stands still for the whole job,\nalso if another date appears somewhere else.\nYour shift leader asks you for something. Do exactly that with your tools, and nothing more.\nRead the rules of the company before you change anything.\nAnswer in at most five short lines: what you found or did, with every code, id and number,\nand what you did not do and why."
so = [0]


async def nho(ten: str, loi_nhan: str) -> str:
    so[0] += 1; n = so[0]; mo_ta, quyen = NGUOI[ten]; cfg = f"con-{n}.json"
    json.dump({"mcpServers": {"night": {"command": sys.executable, "args": [os.path.abspath("may.py")], "env": {"BIEN_THE": "goc", "CHI_TOOL": ",".join(quyen), "PYTHONDONTWRITEBYTECODE": "1"}}}}, open(cfg, "w"))
    env = {k: v for k, v in os.environ.items() if not re.match(r"CLAUDE|ANTHROPIC|MCP_", k)} | {"DISABLE_TELEMETRY": "1"}
    q = await asyncio.create_subprocess_exec("claude", "-p", "--model", os.environ["MO_HINH"], "--system-prompt", LOI.format(ten=ten.removeprefix("ask_")), "--tools", "", "--strict-mcp-config", "--mcp-config", os.path.abspath(cfg), "--allowedTools", "mcp__night", "--max-turns", "60",
        "--setting-sources", "", "--disable-slash-commands", "--no-session-persistence", "--output-format", "stream-json", "--verbose", stdin=asyncio.subprocess.PIPE, stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.DEVNULL, env=env, limit=1 << 26)
    ra, _ = await q.communicate(loi_nhan.encode()); goi, buoc, cuoi = {}, [], ""
    with open("con-tho.jsonl", "ab") as f: f.write(ra)
    for x in (json.loads(s) for s in ra.decode().splitlines() if s.startswith("{")):
        if x.get("type") == "assistant":
            for c in x["message"]["content"]:
                if c["type"] == "tool_use": goi[c["id"]] = dict(tool=c["name"].removeprefix("mcp__night__"), arguments=c["input"]); buoc.append(goi[c["id"]])
        elif x.get("type") == "user" and isinstance(x["message"]["content"], list):
            for c in x["message"]["content"]:
                if c.get("type") == "tool_result": g = goi[c["tool_use_id"]]; g["result"] = c["content"] if isinstance(c["content"], str) else "".join(y.get("text", "") for y in c["content"]); g["error"] = bool(c.get("is_error"))
        elif x.get("type") == "result": cuoi = x.get("result") or f"({x['subtype']})"
    with open("con.jsonl", "a", encoding="utf-8") as f: f.write(json.dumps(dict(who=ten, asked=loi_nhan, steps=buoc, answer=cuoi), ensure_ascii=False) + "\n")
    return cuoi or "(no answer)"


async def liet_ke(ctx, trang):
    return types.ListToolsResult(tools=[types.Tool(name=t, description=m + " Give one complete request in one message; it remembers nothing from before.", input_schema={"type": "object", "properties": {"request": {"type": "string", "description": "what you want, with all codes"}}, "required": ["request"], "additionalProperties": False}) for t, (m, _) in NGUOI.items()])


async def goi_tool(ctx, muon):
    if muon.name not in NGUOI: return types.CallToolResult(content=[types.TextContent(type="text", text=f"Error: nobody called {muon.name}")], is_error=True)
    return types.CallToolResult(content=[types.TextContent(type="text", text=await nho(muon.name, muon.arguments["request"]))], is_error=False)


async def main():
    shared_night().close(); may = Server("night", version="1.0.0", on_list_tools=liet_ke, on_call_tool=goi_tool)
    async with stdio_server() as (doc, ghi): await may.run(doc, ghi, may.create_initialization_options())


asyncio.run(main())
