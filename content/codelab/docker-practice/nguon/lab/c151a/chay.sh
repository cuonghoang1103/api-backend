#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi kehoach
chay 'TAG=2.0 docker buildx bake --print web 2>/dev/null'
im 'bash cleanup.sh --yes'
hoc
