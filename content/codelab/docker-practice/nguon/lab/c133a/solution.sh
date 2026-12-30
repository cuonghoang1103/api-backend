#!/usr/bin/env bash
set -eu
cat > seed/01.sql <<'TXT'
CREATE TABLE booking (
  court  int  NOT NULL,
  starts text NOT NULL,
  UNIQUE (court, starts)
);
INSERT INTO booking VALUES (1, '18:00');
TXT
bash test.sh || echo "still red: the volume keeps the old table"
cat > compose.yaml <<'YAML'
name: dkp-c133a

services:
  db:
    image: postgres:17-alpine
    labels: [dkp.lab=c133a]
    environment:
      POSTGRES_HOST_AUTH_METHOD: trust   # chỉ để tập / practice only
      POSTGRES_DB: courts
    volumes: ["./seed:/docker-entrypoint-initdb.d:ro"]
    tmpfs: [/var/lib/postgresql/data]
    healthcheck:
      test: ["CMD", "pg_isready", "-h", "127.0.0.1", "-U", "postgres", "-d", "courts"]
      interval: 1s
      timeout: 2s
      retries: 60

networks:
  default:
    labels: [dkp.lab=c133a]
YAML
bash test.sh
