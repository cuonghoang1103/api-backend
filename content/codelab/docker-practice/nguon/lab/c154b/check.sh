#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
grep -Fxq -- '  selector: {app: dkp-c154b-db}' db.yaml || fail 'Khớp nhãn db' 'Match db label'
grep -Fxq -- '  ports: [{port: 5432, targetPort: 5432}]' db.yaml || fail 'Kiểm cả hai cổng' 'Check both ports'
grep -Fxq -- '  type: ClusterIP' db.yaml || fail 'Giữ nội bộ' 'Keep internal'
echo ĐẠT
