#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi loi
chay 'docker exec dkp-c142a-redis redis-cli SET code:vinh 1357 EX 60'
chay 'docker exec dkp-c142a-redis redis-cli TTL code:vinh'
chay 'docker exec dkp-c142a-redis redis-cli SET code:vinh 8642'
chay 'docker exec dkp-c142a-redis redis-cli TTL code:vinh'
chay 'docker exec dkp-c142a-redis redis-cli TTL code:nobody'
im 'bash cleanup.sh --yes'
hoc
