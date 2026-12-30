#!/usr/bin/env bash
set -eu
cat > .gitattributes <<'END_FILE'
*.sh text eol=lf
END_FILE
tr -d '\r' < start.sh > fixed
mv fixed start.sh
