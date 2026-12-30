#!/usr/bin/env bash
set -eu
cat > Dockerfile <<'END_FILE'
# check=error=true
FROM alpine:3.20 AS base
ENV APP_ENV=production
RUN --mount=type=secret,id=token,env=TOKEN,required=true test -n "$TOKEN"
CMD ["true"]
END_FILE
