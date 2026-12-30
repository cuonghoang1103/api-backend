#!/usr/bin/env bash
set -eu
cat > ctx/Dockerfile <<'EOF'
FROM alpine:3.20
COPY cards.tar /keep/
ADD cards.tar /open/
CMD ["find","/keep","/open"]
EOF
docker build --progress=plain --label dkp.lab=c42a -t dkp-c42a:ok ctx
docker run --rm --pull=never --name dkp-c42a-run --label dkp.lab=c42a dkp-c42a:ok
