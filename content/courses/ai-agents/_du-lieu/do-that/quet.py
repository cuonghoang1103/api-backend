"""Quét thông tin riêng của người đo trước khi commit: email, thư mục nhà, tên máy, tên tài khoản, khoá, mã phiên. Dò cả trong tệp .zip.
    python quet.py <tệp hoặc thư mục>…      mã thoát 1 nếu thấy. Không in ra thứ tìm được, chỉ in loại và chỗ.
Tên thật của người đo lấy từ chính máy đang chạy, không ghi trong tệp này."""
import getpass, io, os, re, socket, subprocess, sys, zipfile
from pathlib import Path


def cua_may() -> dict[str, re.Pattern]:
    lenh = lambda *c: subprocess.run(c, capture_output=True, text=True).stdout.strip()
    rieng = {"tên máy": {socket.gethostname(), socket.gethostname().split(".")[0], lenh("scutil", "--get", "ComputerName") if sys.platform == "darwin" else ""},
             "email của git": {lenh("git", "config", "user.email"), lenh("git", "config", "--global", "user.email")}, "thư mục nhà": {str(Path.home())}}
    if getpass.getuser() not in ("admin", "root", "user", "runner"): rieng["tên đăng nhập"] = {getpass.getuser()}
    return {k: re.compile("|".join(re.escape(x) for x in v if len(x) > 3), re.I) for k, v in rieng.items() if any(len(x) > 3 for x in v)}


MAU = {"email": re.compile(r"[\w.+-]+@(?!(?:[\w-]+\.)*(?:example|invalid|test|local)\b)(?!example\.)[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}", re.I), "đường dẫn /Users/": re.compile(r"/Users/(?!an\b|ban\b|you\b|\.\.\.|<)\w+"),
       "khoá API": re.compile(r"\b(?:sk-(?!test|fake|example|invented)(?:ant-)?[A-Za-z0-9_-]{20,}|ghp_\w{20,})"), "mã yêu cầu của hãng": re.compile(r"\b(?:msg|toolu|req)_01[A-Za-z0-9]{12,}"),
       "tài khoản Claude Code": re.compile("|".join(("account" + "Uuid", "organization" + "Uuid", "user" + "Email", "session" + "_id", '"session' + 'Id"')))}
DUOC = re.compile(r"^(?:git@github\.com|noreply@|[\w.+-]*@(?:app|pytest|dataclass|mcp|server|tool|router))", re.I)
KHONG_DOC = {".png", ".jpg", ".webp", ".pdf", ".db", ".woff2"}


def soi(ten: str, du: bytes, mau) -> list[str]:
    if ten.endswith(".zip"): z = zipfile.ZipFile(io.BytesIO(du)); return [x for n in z.namelist() for x in soi(f"{ten}!{n}", z.read(n), mau)]
    if Path(ten).suffix in KHONG_DOC: return []
    chu, ra = du.decode("utf-8", "replace"), []
    for i, d in enumerate(chu.split("\n"), 1):
        for loai, m in mau.items():
            if any(not (loai == "email" and DUOC.match(x[0])) for x in m.finditer(d)): ra.append(f"{ten}:{i} · {loai}")
    return ra


if __name__ == "__main__":
    mau = MAU | cua_may(); thay, n = [], 0
    for goc in map(Path, sys.argv[1:]):
        for t in ([goc] if goc.is_file() else sorted(x for x in goc.rglob("*") if x.is_file() and "__pycache__" not in x.parts)):
            n += 1; thay += soi(str(t), t.read_bytes(), mau)
    for x in thay[:40]: print("❌ thông tin riêng:", x)
    print(f"quét {n} tệp, {len(thay)} chỗ"); sys.exit(bool(thay))
