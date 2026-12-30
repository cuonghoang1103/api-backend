#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh || exit 1'
khoi doc
chay 'docker buildx bake -f docker-bake.hcl --print'
im 'bash cleanup.sh --yes || exit 1'
hoc
