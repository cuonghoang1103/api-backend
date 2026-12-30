#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
ten=dkp-c13-fixed
tt=$(xem $ten '{{.State.Status}}') || fail "Chưa có container $ten" "The container $ten does not exist yet"
[ "$tt" = exited ] || fail "$ten đang ở trạng thái $tt, nó phải chạy xong rồi" "$ten is $tt, it should have finished"
ma=$(xem $ten '{{.State.ExitCode}}')
docker logs $ten 2>&1 | grep -q "can't stat" || fail "$ten phải chạy đúng lệnh cp của đề. Xem docker logs $ten" "$ten must run the same cp command. See docker logs $ten"
[ "$ma" != 0 ] || fail "$ten vẫn thoát với mã 0 dù cp lỗi" "$ten still exits with 0 although cp failed"
! docker logs $ten 2>&1 | grep -q finished || fail "$ten vẫn in finished khi chưa chép được gì" "$ten still prints finished although nothing was copied"
echo "exit code=$ma"
echo ĐẠT
