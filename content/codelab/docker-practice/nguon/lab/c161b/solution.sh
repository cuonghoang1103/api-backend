#!/usr/bin/env bash
set -eu
cat > .dockerignore <<'END_FILE'
node_modules
dist
.env*
!.env.example
.git
Dockerfile*
END_FILE
