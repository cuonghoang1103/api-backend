#!/usr/bin/env bash
set -eu
docker images --filter label=dkp.lab=c63b
docker image inspect dkp-c63b:light dkp-c63b:heavy --format '{{.Size}}'
cat > gate.sh <<'TXT'
#!/usr/bin/env bash
# bash gate.sh <image> <limit in bytes>
# exit 0: vừa / fits · exit 1: quá lớn / too big · exit 2: không đo được / cannot measure
set -u
size=$(docker image inspect "$1" --format '{{.Size}}' 2>/dev/null) || { echo "cannot inspect $1" >&2; exit 2; }
echo "$1: $size bytes, limit $2"
[ "$size" -le "$2" ]
TXT
bash gate.sh dkp-c63b:light 5000000 || true
bash gate.sh dkp-c63b:heavy 5000000 || true
