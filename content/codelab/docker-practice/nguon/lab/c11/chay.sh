#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
hoc
khoi nhan
im 'docker exec dkp-c11-web1 uname -r > web1.txt; docker exec dkp-c11-web2 uname -r > web2.txt'
chay 'docker exec dkp-c11-web1 hostname'
chay 'docker exec dkp-c11-web2 hostname'
chay 'docker exec dkp-c11-web1 uname -r > web1.txt'
chay 'docker exec dkp-c11-web2 uname -r > web2.txt'
chay 'cmp web1.txt web2.txt && echo same kernel'
