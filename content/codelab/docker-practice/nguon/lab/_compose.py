"""Lớp an toàn cho Compose từ Chương 10: đọc mô hình đã gộp (docker compose config --format json) từ stdin."""
import json, os, re, subprocess, sys
model, mine, lab = json.load(sys.stdin), sys.argv[1], os.environ["DKP_LAB"]
IMAGES = ("alpine:3.20", "nginx:1.27-alpine", "node:22-alpine", "postgres:17-alpine", "redis:8-alpine")
KEYS = {"image", "labels", "command", "networks", "volumes", "ports", "depends_on", "healthcheck", "environment", "restart",
        "entrypoint", "profiles", "init", "user", "logging", "stop_grace_period", "cpus", "mem_limit", "memswap_limit", "pids_limit", "tmpfs", "deploy"}

# Chương 13–16 tập vòng phát triển nên được gắn thư mục của bài ở chế độ ghi, và dùng volume ẩn danh che node_modules.
CUOI = re.fullmatch(r"c1[3456]\d[ab]", lab)
if CUOI:
    KEYS |= {"working_dir", "cap_drop", "read_only", "security_opt", "deploy", "develop", "build", "stop_signal", "configs", "secrets"}

def require(ok, what):
    if not ok:
        sys.exit("LỚP AN TOÀN TỪ CHỐI: mô hình Compose, " + what)

def labelled(item):
    return (item.get("labels") or {}).get("dkp.lab") == lab

require(model["name"] == mine, "tên dự án " + model["name"])
require(not model.get("secrets") and not model.get("configs"), "secrets, configs")
for group in ("networks", "volumes"):
    for key, item in model.get(group, {}).items():
        require(item["name"] == mine + "_" + key and labelled(item), group + " " + key)
        require(not item.get("external") and not item.get("driver_opts"), group + " " + key)
        require(item.get("driver") in (None, "bridge" if group == "networks" else "local"), group + " " + key)
for key, service in model["services"].items():
    image = service["image"]
    require(labelled(service), "nhãn dịch vụ " + key)
    require(image in IMAGES or re.fullmatch(re.escape(mine) + r":[a-z0-9]+", image), "ảnh " + image)
    if image not in IMAGES:
        # Ảnh chưa có thì để Compose tự báo. Có rồi thì phải do chính lab này dựng.
        got = subprocess.run([os.environ["DKP_DOCKER"], "image", "inspect", image, "-f", '{{index .Config.Labels "dkp.lab"}}'], capture_output=True, text=True)
        require(got.returncode or got.stdout.strip() == lab, "nhãn ảnh " + image)
    extra = set(service) - KEYS
    require(not extra, "khoá " + ", ".join(sorted(extra)))
    for port in service.get("ports", []):
        require(port.get("host_ip") == "127.0.0.1" and re.fullmatch(r"28\d{3}", port.get("published", "")), "cổng " + str(port))
    for mount in service.get("volumes", []):
        source = mount.get("source", "")
        if mount["type"] == "bind":
            # Chỉ gắn tệp nằm trong thư mục của bài, chỉ đọc, không đi vòng qua liên kết.
            require((mount.get("read_only") or CUOI) and os.path.realpath(source) == source and source.startswith(os.getcwd() + "/"), "gắn " + source)
            links = [x for root, dirs, files in os.walk(source) for x in dirs + files if os.path.islink(os.path.join(root, x))]
            require(not links, "liên kết trong " + source)
        else:
            require(mount["type"] == "volume" and (source in model.get("volumes", {}) or CUOI and not source), "gắn " + str(mount))
