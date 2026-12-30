#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
for anh in alpine:3.20; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
    echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
    exit 1
  }
done
if [ -n "$(docker ps -aq --filter name=dkp-c151b)$(docker network ls -q --filter name=dkp-c151b)$(docker volume ls -q --filter name=dkp-c151b)$(docker images -q --filter 'reference=dkp-c151b:*')" ]; then
  echo "Đã có thứ mang tên dkp-c151b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c151b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Bảng giá tải về bằng mã truy cập, ngay trong lúc dựng / A price list fetched with a token during the build
mkdir -p shop
cat > shop/fetch.sh <<'TXT'
#!/bin/sh
# Thay cho máy chủ bảng giá: mã của ai thì ra bảng giá của người đó.
# Stands in for the price server: each token gets the list of its own account.
account=$(cut -d- -f1 /run/secrets/token)
echo "price list for account: $account"
TXT
cat > shop/Dockerfile <<'DOCKER'
FROM alpine:3.20
COPY fetch.sh /fetch.sh
RUN --mount=type=secret,id=token sh /fetch.sh > /prices.txt
CMD ["cat", "/prices.txt"]
DOCKER
echo basic-demo > basic.txt
echo partner-demo > partner.txt
cat > build.sh <<'TXT'
# bash build.sh <tệp mã / token file> <ngày / date>
docker build --progress=plain --secret id=token,src="$1" --build-arg PRICES_DATE="$2" --label dkp.lab=c151b -t dkp-c151b:shop shop
TXT
bash build.sh basic.txt 0901
