Mỗi tệp *.json ở đây là một mảng công cụ MCP bổ sung: [{ "name", "description", "inputSchema", "hetGioMs"? }].
tro-ly-mcp.cjs nạp tất cả lúc khởi động; renderer xử lý trong src/renderer/dung/congCu/<nhóm>.ts (đăng ký ở congCu/index.ts).
