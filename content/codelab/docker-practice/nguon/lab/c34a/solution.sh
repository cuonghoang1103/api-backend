#!/usr/bin/env bash
set -eu
printf '#!/bin/sh\necho "hello from the container"\n' > hello.sh
docker cp hello.sh dkp-c34a-hello:/hello.sh
docker start -a dkp-c34a-hello
