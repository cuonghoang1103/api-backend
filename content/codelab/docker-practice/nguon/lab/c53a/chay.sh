#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
{
sed 's/^RUN .*/RUN --mount=type=cache,id=dkp-c53a-doc,target=\/cache rm -f \/cache\/*/' packs/Dockerfile > packs/xoa.Dockerfile
docker build --no-cache -q -f packs/xoa.Dockerfile -t dkp-c53a:xoa packs
sed 's/^RUN /RUN --mount=type=cache,id=dkp-c53a-doc,target=\/cache /' packs/Dockerfile > packs/Dockerfile.moi
mv packs/Dockerfile.moi packs/Dockerfile
docker build --no-cache -q -t dkp-c53a:doc packs
echo redis >> packs/list.txt
} >&2
khoi doc
chay 'grep RUN packs/Dockerfile'
chay 'cat packs/list.txt'
chay "docker build --progress=plain -t dkp-c53a:doc packs 2>&1 | grep -E 'downloaded|from cache'"
khoi doan
chay "docker build --no-cache --progress=plain -t dkp-c53a:doc packs 2>&1 | grep -E 'downloaded|from cache'"
im 'bash cleanup.sh --yes'
hoc
