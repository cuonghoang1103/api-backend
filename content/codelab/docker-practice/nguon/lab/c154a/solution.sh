#!/usr/bin/env bash
set -eu
cat > web.yaml <<'END_FILE'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: dkp-c154a-web
  labels: {dkp.lab: c154a}
spec:
  replicas: 2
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
          readinessProbe:
            httpGet: {path: /, port: 80}
          resources:
            limits: {cpu: 250m, memory: 64Mi}
END_FILE
