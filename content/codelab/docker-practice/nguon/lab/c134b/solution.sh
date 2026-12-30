#!/usr/bin/env bash
set -eu
od -c laptop-win/print.sh | head -2
cd team
echo '*.sh text eol=lf' > .gitattributes
git add .gitattributes
git commit -qm 'shell scripts always use LF'
cd ..
bash checkout.sh
