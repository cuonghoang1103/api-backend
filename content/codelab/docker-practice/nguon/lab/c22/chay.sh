#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
hoc
khoi bang
chay 'docker stats --no-stream dkp-c22-api dkp-c22-worker dkp-c22-cron'
