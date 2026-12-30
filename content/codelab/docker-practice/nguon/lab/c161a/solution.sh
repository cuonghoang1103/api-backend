#!/usr/bin/env bash
set -eu
cat > Dockerfile <<'END_FILE'
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json ./
FROM deps AS build
COPY src ./dist
FROM node:22-alpine AS runtime
WORKDIR /app
COPY --from=build --chown=node:node /app/dist ./dist
USER node
CMD ["node", "dist/index.js"]
END_FILE
docker build --network=none --pull=false --label dkp.lab=c161a -t dkp-c161a:api --target runtime .
docker run --pull=never --label dkp.lab=c161a --name dkp-c161a --network=none --rm dkp-c161a:api
