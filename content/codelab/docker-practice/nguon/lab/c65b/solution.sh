#!/usr/bin/env bash
set -eu
cat > scan/gate.sh <<'TXT'
#!/bin/sh
# Đọc kết quả quét ở đầu vào chuẩn: mức độ, fixed hoặc open, tên gói
# Reads scan results from standard input: severity, fixed or open, package
awk '
  ($1 == "HIGH" || $1 == "CRITICAL") && $2 == "fixed" { print "blocked by: " $0; chan = 1 }
  END { if (NR == 0) exit 2; exit chan }
'
TXT
docker build --label dkp.lab=c65b -t dkp-c65b:ok scan
docker run --rm -i dkp-c65b:ok < scan/monday.txt
docker run --rm -i dkp-c65b:ok < scan/friday.txt || true
