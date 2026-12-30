#!/usr/bin/env bash
set -eu
cat > ctx/Dockerfile <<'EOF'
FROM alpine:3.20
COPY prices /data/prices
RUN sort /data/prices > /out
COPY notes /data/notes
CMD ["cat","/out","/data/notes"]
EOF
docker build --progress=plain --label dkp.lab=c52a -t dkp-c52a:ok ctx
printf '%s\n' 'sale' > ctx/notes
docker build --progress=plain --label dkp.lab=c52a -t dkp-c52a:ok ctx
