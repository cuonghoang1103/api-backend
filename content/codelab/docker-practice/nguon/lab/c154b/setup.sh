#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
for anh in postgres:17-alpine; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
    echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
    exit 1
  }
done
if [ -n "$(docker ps -aq --filter name=dkp-c154b)$(docker network ls -q --filter name=dkp-c154b)$(docker volume ls -q --filter name=dkp-c154b)$(docker images -q --filter 'reference=dkp-c154b:*')" ]; then
  echo "Đã có thứ mang tên dkp-c154b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c154b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Một Postgres và một Secret của Kubernetes / A Postgres and a Kubernetes Secret
docker network create --label dkp.lab=c154b dkp-c154b-net >/dev/null
docker run -d --name dkp-c154b-db --label dkp.lab=c154b --network dkp-c154b-net -e POSTGRES_PASSWORD=demo-only --tmpfs /var/lib/postgresql/data:size=100m postgres:17-alpine >/dev/null
cat > secret.yaml <<'YAML'
apiVersion: v1
kind: Secret
metadata:
  name: db-login
type: Opaque
data:
YAML
echo "  password: $(echo demo-only | base64)" >> secret.yaml
cat > pod.sh <<'TXT'
# Làm như Kubernetes: giải mã base64 rồi đưa nguyên từng byte vào biến môi trường
# As Kubernetes does it: decodes base64 and puts every byte into the environment
b64=$(awk '$1 == "password:" { print $2 }' secret.yaml)
docker run --rm --name dkp-c154b-pod --label dkp.lab=c154b --network dkp-c154b-net -e B64="$b64" postgres:17-alpine sh -c '
  value=$(printf %s "$B64" | base64 -d; printf x); export PGPASSWORD="${value%x}"
  exec psql -h dkp-c154b-db -U postgres -Atc "select '"'logged in as '"' || current_user"'
TXT
for i in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15; do sleep 1; docker exec dkp-c154b-db pg_isready -q -h 127.0.0.1 && break; done
