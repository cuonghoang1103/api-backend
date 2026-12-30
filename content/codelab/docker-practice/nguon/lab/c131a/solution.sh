#!/usr/bin/env bash
set -eu
cat > .devcontainer/devcontainer.json <<'END_FILE'
{
  "image": "node:22-bookworm-slim",
  "runArgs": ["--name","dkp-c131a","--label","dkp.lab=c131a"],
  "forwardPorts": [3000],
  "postCreateCommand": "node -v",
  "customizations": {"vscode":{"extensions":["dbaeumer.vscode-eslint"]}}
}
END_FILE
