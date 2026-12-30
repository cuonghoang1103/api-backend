#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
co() { [ "$(docker image inspect "$1" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null)" = c61b ] || fail "Chưa có ảnh $1 mang nhãn dkp.lab=c61b" "There is no image $1 with the label dkp.lab=c61b yet"; }
# Dựng thử trên một bản sao, để không đụng tới thư mục của bạn / Test builds use a copy of your folder
dung() { docker build --progress=plain --label dkp.lab=c61b -t dkp-c61b:thu "$@" 2>&1; }
don() { rm -rf .thu; docker image rm dkp-c61b:thu >/dev/null 2>&1; }
trap don EXIT
rm -rf .thu; cp -r tool .thu
co dkp-c61b:dev; co dkp-c61b:prod
for tag in dev prod; do
  ra=$(docker run --rm dkp-c61b:$tag 2>&1)
  [ "$ra" = "report ready" ] || fail "dkp-c61b:$tag phải in report ready, đang in: $ra" "dkp-c61b:$tag must print report ready, it prints: $ra"
done
dev=$(docker run --rm dkp-c61b:dev ls /app | paste -sd ' ' -) prod=$(docker run --rm dkp-c61b:prod ls /app | paste -sd ' ' -)
[ "$dev" = "report.sh samples" ] || fail "/app trong bản dev phải có report.sh và samples, đang có: $dev" "/app in dev must hold report.sh and samples, now: $dev"
[ "$prod" = report.sh ] || fail "/app trong bản prod chỉ được có report.sh, đang có: $prod" "/app in prod must hold only report.sh, now: $prod"
# Cả hai phải ra từ cùng một Dockerfile / Both must come from the same Dockerfile
dung --target dev .thu > .thu/log || fail "Không có stage nào tên dev" "There is no stage named dev"
[ -n "$(docker run --rm dkp-c61b:thu ls /app/samples)" ] || fail "Stage dev chưa có thư mục samples" "The stage dev has no folder samples"
dung .thu > .thu/log || fail "Dựng mặc định bị lỗi" "The default build fails"
[ -z "$(docker run --rm dkp-c61b:thu ls /app | grep samples)" ] || fail "Dựng mặc định, không có --target, phải ra bản prod. Stage đó có đứng cuối không?" "A default build without --target must give prod. Is that stage the last one?"
echo "dev:  $dev"
echo "prod: $prod"
echo ĐẠT
