#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir booking
printf '{\n  "name": "booking",\n  "version": "1.0.0",\n  "dependencies": { "ms": "2.1.3" }\n}\n' > booking/package.json
printf '{\n  "name": "booking",\n  "version": "1.0.0",\n  "lockfileVersion": 3,\n  "packages": { "": { "name": "booking", "version": "1.0.0" } }\n}\n' > booking/package-lock.json
printf 'FROM node:22-alpine\nWORKDIR /app\nCOPY package.json package-lock.json ./\nRUN npm ci --omit=dev\n' > booking/Dockerfile
} >&2
khoi loi
chay 'cat booking/Dockerfile'
chay "docker build --progress=plain -t dkp-c41b:booking booking 2>&1 | grep 'npm error' | head -8"
hoc
