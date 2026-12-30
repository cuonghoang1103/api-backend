#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
for anh in node:22-alpine alpine:3.20; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
    echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
    exit 1
  }
done
if [ -n "$(docker ps -aq --filter name=dkp-c131a)$(docker network ls -q --filter name=dkp-c131a)$(docker volume ls -q --filter name=dkp-c131a)$(docker images -q --filter 'reference=dkp-c131a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c131a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c131a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Một dự án nhỏ và công thức môi trường của nó / A small project and the recipe of its environment
mkdir -p app/.devcontainer
cat > app/index.js <<'TXT'
require('http').createServer((req, res) => res.end('bus 7 in 4 minutes, Node ' + process.version + '\n')).listen(3000)
TXT
cat > app/.devcontainer/devcontainer.json <<'TXT'
{
  "name": "bus-board",
  "image": "alpine:3.20",
  "runArgs": ["--name", "dkp-c131a-dev", "--label", "dkp.lab=c131a"],
  "forwardPorts": [3000],
  "postCreateCommand": "node -v"
}
TXT
# 3. Bản tí hon của lệnh `devcontainer up`, chỉ hiểu image, runArgs, postCreateCommand
#    A tiny version of `devcontainer up`. It knows image, runArgs and postCreateCommand only
cat > devup.sh <<'TXT'
set -eu
docker rm -f dkp-c131a-dev >/dev/null 2>&1 || true
cd app
docker run --rm --name dkp-c131a-read --label dkp.lab=c131a -v "$PWD/.devcontainer:/in:ro" node:22-alpine node -e '
  const d = JSON.parse(require("fs").readFileSync("/in/devcontainer.json", "utf8"))
  console.log([d.image, d.postCreateCommand || "true", ...(d.runArgs || [])].join("\n"))' > ../plan.txt
{ read -r image; read -r post; args=(); while IFS= read -r a; do args+=("$a"); done; } < ../plan.txt
rm ../plan.txt
echo "+ docker run -d ${args[*]} -v <app>:/workspaces/app -w /workspaces/app $image"
docker run -d "${args[@]}" -v "$PWD:/workspaces/app" -w /workspaces/app --entrypoint /bin/sh "$image" -c 'while sleep 1000; do :; done' >/dev/null
echo "+ postCreateCommand: $post"
docker exec dkp-c131a-dev sh -c "$post" || { ma=$?; echo "postCreateCommand failed with exit code $ma"; exit "$ma"; }
echo "ready: docker exec dkp-c131a-dev <command>"
TXT
bash devup.sh || true
