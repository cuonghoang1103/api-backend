#!/usr/bin/env bash
DON="dkp-c14b-draft dkp-c14b-notes"
source "$(dirname "$0")/../_chay.sh"
khoi restart
im "docker run -d --name dkp-c14b-draft alpine:3.20 sh -c 'sleep 1d'; docker exec dkp-c14b-draft sh -c 'echo chapter 1 > /tmp/draft.txt'"
chay 'docker stop -t 1 dkp-c14b-draft'
chay 'docker start dkp-c14b-draft'
chay 'docker exec dkp-c14b-draft cat /tmp/draft.txt'
khoi mat
im "docker run -d --name dkp-c14b-notes alpine:3.20 sleep 1d; docker exec dkp-c14b-notes sh -c 'echo hello > /tmp/notes.txt'"
chay 'docker exec dkp-c14b-notes cat /tmp/notes.txt'
chay "docker container inspect dkp-c14b-notes --format '{{json .Mounts}}'"
chay 'docker rm -f dkp-c14b-notes'
chay 'docker run -d --name dkp-c14b-notes alpine:3.20 sleep 1d'
chay 'docker exec dkp-c14b-notes cat /tmp/notes.txt'
