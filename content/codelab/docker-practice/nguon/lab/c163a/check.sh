#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
grep -Fxq -- '          target: runtime' publish.yml || fail 'Kiểm target' 'Check target'
grep -Fxq -- '          platforms: linux/amd64,linux/arm64' publish.yml || fail 'Kiểm platforms' 'Check platforms'
grep -Fxq -- '          tags: ghcr.io/example/dkp-c163a-api:${{ github.sha }}' publish.yml || fail 'Kiểm tags' 'Check tags'
grep -Fxq -- '          cache-from: type=gha,scope=api' publish.yml || fail 'Kiểm cache-from' 'Check cache-from'
grep -Fxq -- '          cache-to: type=gha,mode=max,scope=api' publish.yml || fail 'Kiểm cache-to' 'Check cache-to'
echo ĐẠT
