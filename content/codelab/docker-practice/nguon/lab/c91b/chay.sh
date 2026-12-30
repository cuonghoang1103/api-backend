#!/usr/bin/env bash
set -eu
source "$(dirname "$0")/../_chay.sh"
mkdir dkp-c91b-old dkp-c91b-new
for dir in dkp-c91b-old dkp-c91b-new; do
  printf 'services:\n  book:\n    image: alpine:3.20\n    labels: {dkp.lab: c91b}\nnetworks:\n  default:\n    name: %s-net\n    labels: {dkp.lab: c91b}\n' "$dir" > "$dir/compose.yaml"
done
khoi loi
chay '(cd dkp-c91b-old && docker compose -p dkp-c91b-old config | grep '\''^name:'\'')'
chay '(cd dkp-c91b-new && docker compose -p dkp-c91b-new config | grep '\''^name:'\'')'
hoc
