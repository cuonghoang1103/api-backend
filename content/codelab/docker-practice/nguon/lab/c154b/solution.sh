#!/usr/bin/env bash
set -eu
cat > db.yaml <<'END_FILE'
apiVersion: v1
kind: Service
metadata:
  name: dkp-c154b-db
  labels: {dkp.lab: c154b}
spec:
  type: ClusterIP
  selector: {app: dkp-c154b-db}
  ports: [{port: 5432, targetPort: 5432}]
END_FILE
