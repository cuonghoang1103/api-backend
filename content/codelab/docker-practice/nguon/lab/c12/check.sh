#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
tang() { docker image inspect "$1" --format '{{len .RootFS.Layers}}' 2>/dev/null; }
moi=$(tang dkp-c12:motd) || fail "Chưa có ảnh dkp-c12:motd. Xem docker images --filter reference=dkp-c12" "The image dkp-c12:motd does not exist yet"
cu=$(tang alpine:3.20)
chu=$(docker run --rm --name dkp-c12-check --label dkp.lab=c12 dkp-c12:motd cat /motd.txt 2>/dev/null)
[ "$chu" = hello ] || fail "Trong ảnh mới, /motd.txt đang là '$chu'. Ghi tệp trước rồi mới commit" "In the new image /motd.txt is '$chu'. Write the file first, then commit"
[ "$moi" -gt "$cu" ] || fail "Ảnh mới vẫn có $moi tầng như ảnh gốc" "The new image still has $moi layer, like the base"
echo "alpine:3.20 layers=$cu, dkp-c12:motd layers=$moi"
echo ĐẠT
