/** Đồ dùng riêng của chương 11, 12: link tài liệu Codex, Antigravity, và mẩu mã dùng ở nhiều bài. */
import { ngoai } from './_ch10.mjs';
export const cx = (p, chu) => ngoai(`https://learn.chatgpt.com/docs/${p}`, chu);
export const ag = (p, chu) => ngoai(`https://antigravity.google/docs/${p}`, chu);
export const CX = 'Codex CLI 0.180.0'; export const CXX = 'codex --version';
export const HO_SO = `
# .codex/config.toml
default_permissions = "datlich"

[features]
network_proxy = true

[permissions.datlich]
extends = ":workspace"

[permissions.datlich.filesystem]
":workspace_roots" = { "**/.env" = "deny" }

[permissions.datlich.network]
enabled = true
allow_local_binding = true

[permissions.datlich.network.domains]
"localhost" = "allow"
"127.0.0.1" = "allow"`;
