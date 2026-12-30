#!/usr/bin/env bash
set -eu
cat > ctx/Dockerfile <<'EOF'
FROM alpine:3.20
RUN --mount=type=secret,id=permit,required=true test -s /run/secrets/permit && echo approved > /status
CMD ["cat","/status"]
EOF
docker build --progress=plain --label dkp.lab=c44b -t dkp-c44b:ok --secret id=permit,src=approval ctx
