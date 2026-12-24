# Ca Dem: the project of the course AI Agents (cuongthai.com)

Everything in `data/` is invented: company, people, telephone numbers, rules. Study material, not legal or business advice.

- `data/parcels.csv`, `data/drivers.csv`, `data/policy.md`: one night at Sao Mai Express, 23 December 2026, 22:00
- `data/tasks.jsonl`: 36 jobs to practise with; `data/ways.jsonl`: one good way to do each of them
- `data/locked.jsonl`: 24 jobs for the end of the course. Please do not read them.
- `data/scripts.json`: answers written by us, for trying out your loop. They are not answers of a model.
- `world.py` (the night), `tools.py` (the eight tools), `tasks.py` (the machine that marks), `claim.py` (the REPORT line it reads)
- `mcp_night.py`: the eight tools as an MCP server, for Chapter 3
- `playback.py`: plays back answers on your own computer. Start it with `uv run playback.py`.

Made with the help of AI models; no person has checked the marking of the jobs yet. Found a mistake? cuongthai.com/courses/ai-agents/gop-y

Tất cả dữ liệu ở đây đều bịa, chỉ để học. Xin đừng đọc `locked.jsonl` trước cuối khoá.

Two kinds of answers, never mixed:
- playback.py plays SCRIPTS that we wrote (data/scripts.json).
- data/runs.jsonl and data/traces.jsonl are RECORDED runs of real models (Claude Haiku 5.5
  and Claude Sonnet 5.6, 24 December 2026), made inside Claude Code with its own tools
  switched off and the eight tools of this folder over MCP. recorded.py reads them.
  They say nothing about tokens, money or speed. The 24 locked jobs are not among them.
