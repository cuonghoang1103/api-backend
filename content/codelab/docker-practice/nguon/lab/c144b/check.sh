#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
grep -Fxq -- '    models: [llm]' compose.yaml || fail 'Nối dịch vụ tới llm' 'Link service to llm'
grep -Fxq -- '    model: ai/smollm2' compose.yaml || fail 'Kiểm tên model' 'Check model name'
docker compose --project-name dkp-c144b -f compose.yaml config >/dev/null || fail 'Compose chưa đọc được tệp' 'Check Compose syntax'
echo ĐẠT
