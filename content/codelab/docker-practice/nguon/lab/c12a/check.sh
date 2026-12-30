#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
[ -f layers.txt ] || fail "Chưa có layers.txt trong thư mục này" "layers.txt is not in this folder"
ghi=$(tr -d '[:space:]' < layers.txt)
that=$(docker image inspect dkp-c12a:web --format '{{len .RootFS.Layers}}')
dong=$(docker history -q dkp-c12a:web | wc -l | tr -d ' ')
[ "$ghi" != "$dong" ] || fail "$ghi là số dòng của docker history. Dòng 0B không phải là tầng" "$ghi is the number of docker history rows. A 0B row is not a layer"
[ "$ghi" = "$that" ] || fail "layers.txt ghi '$ghi', chưa đúng. Đếm trong .RootFS.Layers" "layers.txt says '$ghi'. Count .RootFS.Layers"
echo "layers=$ghi, history rows=$dong"
echo ĐẠT
