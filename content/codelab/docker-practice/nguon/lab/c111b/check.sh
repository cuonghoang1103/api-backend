#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
[ "$(docker container inspect dkp-c111b-meter --format '{{.State.Running}}' 2>/dev/null)" = true ] || fail "Đồng hồ đo không còn chạy" "The meter is no longer running"
[ "$(docker inspect dkp-c111b-meter -f '{{.Id}} {{.State.StartedAt}}')" = "$(cat before.txt)" ] || fail "Đồng hồ đã bị bật lại hoặc tạo lại. Dọn rồi làm lại từ đầu" "The meter was restarted or created again. Clean up and start over"
ten=$(docker inspect dkp-c111b-meter -f '{{.HostConfig.RestartPolicy.Name}}')
[ "$ten" = unless-stopped ] || fail "Chính sách đang là: $ten" "The policy is: $ten"
echo "$ten, same container, same start time"
echo ĐẠT
