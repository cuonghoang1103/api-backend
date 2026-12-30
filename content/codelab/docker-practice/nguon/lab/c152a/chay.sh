#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
khoi map
chay 'unshare --map-auto --map-root-user sh -c "cat /proc/self/uid_map; touch a.txt b.txt; chown 101 b.txt; ls -ln a.txt b.txt"'
chay 'ls -ln a.txt b.txt'
im 'unshare --map-auto --map-root-user rm a.txt b.txt'
im 'bash setup.sh'
khoi unshare
chay 'docker exec dkp-c152a-shop unshare -U id -u'
chay 'docker exec dkp-c152a-tool unshare -U id -u'
im 'bash cleanup.sh --yes'
hoc
