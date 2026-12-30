#!/usr/bin/env bash
set -eu
cat > ci.sh <<'TXT'
#!/usr/bin/env bash
# BRANCH=main bash ci.sh
set -eu
echo "branch: $BRANCH"
ghi=()
if [ "$BRANCH" = main ]; then ghi=(--cache-to type=local,dest=cache-svc,mode=max); fi
docker build --label dkp.lab=c54b -t dkp-c54b:ok --progress=plain \
  --cache-from type=local,src=cache-svc ${ghi[@]+"${ghi[@]}"} svc
TXT
BRANCH=fix-typo bash ci.sh
BRANCH=main bash ci.sh
