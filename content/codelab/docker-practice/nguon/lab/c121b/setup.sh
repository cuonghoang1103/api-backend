#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c121b)" ]; then
  echo "Đã có thứ mang tên dkp-c121b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c121b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Bộ ghi hình chạy một lúc rồi ngừng trong ca đêm / The camera recorder ran for a while, then ended during the night shift
docker run -d --init --name dkp-c121b-camera --label dkp.lab=c121b --memory 64m alpine:3.20 sh -c 'echo recording; exec sleep 1d'
cat > shift.txt <<'TXT'
21:00  the backup of the photos starts
21:20  docker stop dkp-c121b-camera, the disk in rack 3 is being changed
21:45  the new disk is in, shift ends
TXT
docker stop dkp-c121b-camera
