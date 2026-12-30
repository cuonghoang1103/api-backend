#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi bytes
chay 'cat launch.txt'
chay 'ls -l send.sh | cut -c 1-10'
chay 'head -1 send.sh | od -c'
im 'bash cleanup.sh --yes; rm send.sh launch.txt'
hoc
