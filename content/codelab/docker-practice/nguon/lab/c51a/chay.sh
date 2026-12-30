#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir words
printf 'cat\nant\nbee\n' > words/words.txt
printf 'FROM alpine:3.20\nCOPY words.txt /words.txt\nRUN sort /words.txt > /sorted.txt\n' > words/Dockerfile
docker build -q -t dkp-c51a:words words
} >&2
khoi doc
chay 'touch words/words.txt'
chay "docker build --progress=plain -t dkp-c51a:words words 2>&1 | grep -E '^#[0-9]+ (\[|CACHED|DONE)'"
im 'docker image rm dkp-c51a:words'
im 'bash setup.sh'
khoi thu
chay 'docker build -q -t dkp-c51a:new book'
chay 'docker run --rm dkp-c51a:old'
chay 'docker run --rm dkp-c51a:new'
im 'bash cleanup.sh --yes'
hoc
