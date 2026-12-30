#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
co() { [ "$(docker image inspect "$1" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null)" = c57b ] || fail "Chưa có ảnh $1 mang nhãn dkp.lab=c57b" "There is no image $1 with the label dkp.lab=c57b yet"; }
# Dựng thử trên một bản sao, để không đụng tới thư mục của bạn / Test builds use a copy of your folder
dung() { docker build --progress=plain --label dkp.lab=c57b -t dkp-c57b:thu "$@" 2>&1; }
don() { rm -rf .thu; docker image rm dkp-c57b:thu >/dev/null 2>&1; }
trap don EXIT
rm -rf .thu; cp -r team .thu
co dkp-c57b:ok
[ "$(docker image inspect dkp-c57b:ok --format '{{index .Config.Labels "job"}}')" = two ] || fail "Nhãn job của dkp-c57b:ok phải là two" "The label job of dkp-c57b:ok must be two"
[ "$(docker run --rm dkp-c57b:ok | paste -sd ' ' -)" = "express pg zod" ] || fail "Ảnh phải có express, pg, zod" "The image must hold express, pg and zod"
docker run --rm dkp-c57b:ok cat /src/readme.txt >/dev/null 2>&1 || fail "Ảnh phải vẫn có /src/readme.txt" "The image must still hold /src/readme.txt"
dung --build-arg JOB=a .thu > .thu.log || fail "Bản dựng thử bị lỗi" "The test build fails"; rm -f .thu.log
log=$(dung --build-arg JOB=b$RANDOM .thu); grep -Eq 'downloaded|from cache' <<< "$log" && fail "Đổi JOB mà bước cài vẫn chạy lại" "A new JOB still runs the install step"
echo "news $RANDOM" > .thu/readme.txt
log=$(dung --build-arg JOB=b .thu); grep -Eq 'downloaded|from cache' <<< "$log" && fail "Sửa readme.txt mà bước cài vẫn chạy lại" "A change in readme.txt still runs the install step"
moi=goi-$RANDOM; echo $moi >> .thu/list.txt; log=$(dung --build-arg JOB=b .thu)
tai=$(grep -c 'downloaded: ' <<< "$log")
[ "$tai" = 1 ] || fail "Thêm một gói mà tải tới $tai gói" "One new package, yet $tai were downloaded"
echo "new JOB             -> install step not run"
echo "readme.txt changed  -> install step not run"
echo "one package added   -> downloaded: 1, from cache: $(grep -c 'from cache: ' <<< "$log")"
echo ĐẠT
