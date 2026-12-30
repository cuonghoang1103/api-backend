#!/usr/bin/env bash
set -eu
cat > api/Dockerfile <<'DOCKER'
FROM node:22-alpine
WORKDIR /app
COPY index.js package.json ./
RUN mkdir uploads && chown node:node uploads
USER node
EXPOSE 3000
HEALTHCHECK --interval=5s --timeout=3s --start-period=10s CMD wget -qO- http://127.0.0.1:3000/health || exit 1
CMD ["node", "index.js"]
DOCKER
bash run.sh
