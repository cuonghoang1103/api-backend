#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
khoi doc
chay "docker run --rm --name dkp-c65a-apk alpine:3.20 apk info -v 2>/dev/null | sort"
hoc
