#!/usr/bin/env bash
set -eu
cat > ctx/Dockerfile <<'EOF'
FROM alpine:3.20
COPY plan /plan
RUN tr a-z A-Z < /plan > /route
COPY stamp /stamp
CMD ["cat","/route","/stamp"]
EOF
docker build --progress=plain --label dkp.lab=c52b -t dkp-c52b:ok ctx
printf '%s\n' 'day2' > ctx/stamp
docker build --progress=plain --label dkp.lab=c52b -t dkp-c52b:ok ctx
