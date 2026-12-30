#!/usr/bin/env bash
set -eu
source "$(dirname "$0")/../_chay.sh"

khoi loi
chay 'bash -c '\''false | gzip > attempt.gz; echo status=$?'\'''
chay 'bash -o pipefail -c '\''false | gzip > attempt.gz; echo status=$?'\'''
hoc
