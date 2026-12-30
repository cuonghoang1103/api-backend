#!/usr/bin/env bash
set -eu
for anh in alpine:3.20; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is down"
    echo "docker pull $anh"
    exit 1
  }
done
cat > db.yaml <<'END_FILE'
apiVersion: v1
kind: Service
metadata:
  name: dkp-c154b-db
  labels: {dkp.lab: c154b}
spec:
  type: ClusterIP
  selector: {app: dkp-c154b-api}
  ports: [{port: 5432, targetPort: 80}]
END_FILE
