#!/usr/bin/env bash
set -eu
docker history dkp-c12a:web
docker image inspect dkp-c12a:web --format '{{len .RootFS.Layers}}' > layers.txt
cat layers.txt
