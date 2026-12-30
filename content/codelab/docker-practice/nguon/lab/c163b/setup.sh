#!/usr/bin/env bash
set -eu
for anh in alpine:3.20; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is down"
    echo "docker pull $anh"
    exit 1
  }
done
cat > smoke.sh <<'END_FILE'
#!/usr/bin/env bash
set -u
base=http://127.0.0.1:28163
curl -fsS "$base/healthz" >/dev/null
curl -fsS "$base/healthz" >/dev/null
curl -sS "$base/" >/dev/null
END_FILE
