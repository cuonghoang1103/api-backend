#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
grep -Fxq -- '  replicas: 2' web.yaml || fail 'Cần hai Pod' 'Use two Pods'
grep -Fxq -- '          readinessProbe:' web.yaml || fail 'Kiểm sẵn sàng' 'Check readiness'
grep -Fxq -- '            limits: {cpu: 250m, memory: 64Mi}' web.yaml || fail 'Kiểm tài nguyên' 'Check limits'
echo ĐẠT
