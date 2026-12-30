#!/usr/bin/env bash
set -eu
docker run --rm dkp-c65a:api
cat > find.sh <<'TXT'
#!/usr/bin/env bash
# bash find.sh <package>   in tag và phiên bản của mỗi ảnh có gói đó / print tag and version per image
set -eu
for tag in $(docker images --filter label=dkp.lab=c65a --format '{{.Tag}}'); do
  docker run --rm "dkp-c65a:$tag" | awk -v goi="$1" -v tag="$tag" '$1 == goi {print tag, $2}'
done
TXT
bash find.sh tiny
