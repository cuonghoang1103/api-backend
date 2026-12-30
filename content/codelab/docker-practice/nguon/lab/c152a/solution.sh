#!/usr/bin/env bash
set -eu
cat > uid_map <<'END_FILE'
0 1000 1
1 100000 65536
END_FILE
awk '{
  for (i=0; i<=42; i++) if (i==0 || i==1 || i==42)
    if (i >= $1 && i < $1+$3) print i, $2+i-$1
}' uid_map > ids.txt
