#!/usr/bin/env bash
set -eu
cat > publish.yml <<'END_FILE'
name: clinic
on:
  push:
    branches: [main]
concurrency:
  group: production
  cancel-in-progress: false
permissions:
  contents: read
  packages: write
jobs:
  publish:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: docker/setup-qemu-action@v3
      - uses: docker/setup-buildx-action@v3
      - uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      - uses: docker/build-push-action@v6
        with:
          context: ./api
          target: runtime
          platforms: linux/amd64,linux/arm64
          push: true
          tags: ghcr.io/example/dkp-c163a-api:${{ github.sha }}
          labels: dkp.lab=c163a
          cache-from: type=gha,scope=api
          cache-to: type=gha,mode=max,scope=api
END_FILE
