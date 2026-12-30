#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
[ -s notes.tgz ] || fail 'Thiếu notes.tgz' 'Missing notes.tgz'
for file in page index; do
  original=$( docker run --pull=never --label dkp.lab=c143b --name dkp-c143b-read --rm --network=none -v dkp-c143b-data:/data:ro alpine:3.20 cat "/data/$file")
  [ "$(tar xOf notes.tgz "./$file")" = "$original" ] || fail 'So nội dung hai tệp' 'Compare both files'
done
echo ĐẠT
