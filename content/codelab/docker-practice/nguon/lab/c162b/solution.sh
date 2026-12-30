#!/usr/bin/env bash
set -eu
cat > prod.yaml <<'END_FILE'
x-log: &log
  driver: json-file
  options: {max-size: "10m", max-file: "3"}
services:
  api:
    restart: unless-stopped
    mem_limit: 256m
    logging: *log
END_FILE
