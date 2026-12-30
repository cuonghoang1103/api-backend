#!/usr/bin/env bash
set -eu
cat > ctx/gate <<'EOF'
while read -r level patch; do
  case "$level:$patch" in
    HIGH:fixed|CRITICAL:fixed) exit 1 ;;
  esac
done
exit 0
EOF
docker build --progress=plain --label dkp.lab=c65b -t dkp-c65b:ok ctx
printf "HIGH open\n" | docker run -i --rm --pull=never --name dkp-c65b-run --label dkp.lab=c65b dkp-c65b:ok
