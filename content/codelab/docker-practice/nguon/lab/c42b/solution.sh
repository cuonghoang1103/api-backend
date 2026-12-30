#!/usr/bin/env bash
set -eu
cat > orders/Dockerfile <<'DOCKER'
FROM alpine:3.20
RUN <<EOF
set -e
sort /in/orders.txt > /orders.txt
echo "import finished" > /receipt.txt
EOF
CMD ["head", "/orders.txt", "/receipt.txt"]
DOCKER
docker build --label dkp.lab=c42b -t dkp-c42b:ok orders || echo "Hỏng đúng như mong đợi / fails as it should"
cat > orders/Dockerfile <<'DOCKER'
FROM alpine:3.20
COPY orders.txt /in/orders.txt
RUN <<EOF
set -e
sort /in/orders.txt > /orders.txt
echo "import finished" > /receipt.txt
EOF
CMD ["head", "/orders.txt", "/receipt.txt"]
DOCKER
docker build --label dkp.lab=c42b -t dkp-c42b:ok orders
docker run --rm dkp-c42b:ok
