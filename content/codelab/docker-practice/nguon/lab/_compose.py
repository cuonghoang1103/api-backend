import json, os, sys, subprocess
model = json.load(sys.stdin)
project, lab = sys.argv[1], os.environ["DKP_LAB"]
def require(ok):
    if not ok:
        sys.exit("LỚP AN TOÀN TỪ CHỐI: mô hình Compose")
require(model["name"] == project and not model.get("secrets") and not model.get("configs"))
for group in ("networks", "volumes"):
    for item in model.get(group, {}).values():
        require(item["name"].startswith(project + "-") and item["labels"]["dkp.lab"] == lab)
        require(not item.get("external") and not item.get("driver_opts"))
        require(item.get("driver") in (None, "bridge" if group == "networks" else "local"))
for service in model["services"].values():
    require(service["labels"]["dkp.lab"] == lab and service["pull_policy"] == "never")
    require(service["image"] in ("alpine:3.20","node:22-alpine","nginx:1.27-alpine","postgres:17-alpine","redis:8-alpine") or service["image"].startswith(project + ":"))
    if service["image"].startswith(project + ":"):
        label = subprocess.check_output([os.environ["DKP_DOCKER"], "image", "inspect", service["image"], "-f", '{{index .Config.Labels "dkp.lab"}}'], text=True)
        require(label.strip() == lab)
    require(set(service) <= {"image","labels","command","networks","volumes","depends_on","healthcheck","environment","restart","mem_limit","cpus","pull_policy","entrypoint","user","working_dir","ports","init","logging","stop_grace_period","pids_limit","memswap_limit","read_only","tmpfs"})
    require(0 < float(service["cpus"]) <= 1 and 0 < int(service["mem_limit"]) <= 536870912)
    for port in service.get("ports", []):
        require(port["host_ip"] == "127.0.0.1" and 28000 <= int(port["published"]) < 29000)
    for mount in service.get("volumes", []):
        if mount["type"] == "bind":
            source = mount["source"]
            require(mount.get("read_only") and os.path.realpath(source) == source and source.startswith(os.getcwd()+"/") and os.path.exists(source))
            if os.path.isdir(source):
                require(not any(os.path.islink(os.path.join(root, item)) for root, dirs, files in os.walk(source) for item in dirs + files))
        else:
            require(mount["type"] == "volume" and mount["source"] in model.get("volumes", {}))
