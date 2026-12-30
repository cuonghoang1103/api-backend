#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
for tag in 3.1 3.2; do
  TAG=$tag docker buildx bake > bake.log 2>&1 || fail "TAG=$tag docker buildx bake bị lỗi, đọc bake.log" "TAG=$tag docker buildx bake fails, read bake.log"
  for ten in api web; do
    docker image inspect "dkp-c151a:$ten-$tag" >/dev/null 2>&1 || fail "Chưa có ảnh dkp-c151a:$ten-$tag" "There is no image dkp-c151a:$ten-$tag"
    ra=$(docker run --rm --name dkp-c151a-look --label dkp.lab=c151a "dkp-c151a:$ten-$tag")
    [ "$ra" = "$tag" ] || fail "Trong ảnh $ten-$tag ghi phiên bản $ra" "Inside the image $ten-$tag the version is $ra"
  done
done
docker buildx bake --print 2>/dev/null | grep -q '"dkp-c151a:web-dev"' || fail "Không đặt TAG thì tag phải kết thúc bằng dev" "Without TAG the tag has to end in dev"
rm -f bake.log
echo "api-3.1 web-3.1 api-3.2 web-3.2"
echo ĐẠT
