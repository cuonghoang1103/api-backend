#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
bash setup.sh >&2 || exit 1
if bash check.sh >/dev/null 2>&1; then echo "Đạt khi chưa làm" >&2; exit 1; fi
cp compose.yaml before
awk '/^networks:/{print "  seed:\n    image: alpine:3.20\n    labels: {dkp.lab: c101b}\n    pull_policy: never\n    cpus: 0.5\n    mem_limit: 128m\n    networks: [front]"} {print}' before > compose.yaml
khoi seed
chay 'docker compose --project-name dkp-c101b config --services'
cat before > compose.yaml
bash solution.sh >&2 || exit 1
khoi kiem
chay 'bash check.sh'
[ "$_ma" = 0 ] || exit 1
