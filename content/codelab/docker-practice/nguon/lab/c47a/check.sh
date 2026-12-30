#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c47a:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c47a ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
cat ctx/.dockerignore | grep -Fq 'drafts' || fail "Loại bản nháp" "Ignore drafts"
[ "$(docker image inspect dkp-c47a:ok --format '{{index .Config.Labels "release"}}')" = "preview" ] || fail "Sai nhãn" "Check release"
[ "$(docker image inspect dkp-c47a:ok --format '{{.Config.StopSignal}}')" = "SIGQUIT" ] || fail "Sai tín hiệu dừng" "Check stop signal"
[ "$(docker inspect dkp-c47a-web --format '{{.State.Health.Status}}')" = "healthy" ] || fail "Chưa healthy, xem log và đợi" "Check logs and wait for healthy"
[ "$(docker port dkp-c47a-web 80/tcp)" = "127.0.0.1:28471" ] || fail "Sai cổng" "Check port"
[ "$(curl -fsS http://127.0.0.1:28471/)" = "approved" ] || fail "Sai trang" "Check page"
[ "$(docker inspect dkp-c47a-web --format '{{index .Config.Labels "dkp.lab"}}')" = c47a ] || fail "Sai nhãn container" "Check container label"
echo ĐẠT
