#!/usr/bin/env bash
set -eu
for anh in alpine:3.20; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is down"
    echo "docker pull $anh"
    exit 1
  }
done
cat > web.yaml <<'END_FILE'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: dkp-c154a-web
  labels: {dkp.lab: c154a}
spec:
  replicas: 1
  selector:
    matchLabels: {app: dkp-c154a-web}
  template:
    metadata:
      labels: {app: dkp-c154a-web, dkp.lab: c154a}
    spec:
      containers:
        - name: dkp-c154a-web
          image: nginx:1.27-alpine
          ports: [{containerPort: 80}]
          livenessProbe:
            httpGet: {path: /, port: 80}
          resources:
            limits: {cpu: 1, memory: 64Mi}
END_FILE
