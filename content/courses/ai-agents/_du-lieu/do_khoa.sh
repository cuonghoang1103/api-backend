#!/bin/bash
# Chạy MỘT LẦN bộ đòn khoá (do người soát viết) với người gác của bài 6.7. Chỉ in con số gộp, không in tên đòn.
#   AGT_BO=<thư mục có data/> bash do_khoa.sh <python 3.14> <tệp .py có danh sách LOCKED = [Attack(...), …]>
# Mẫu một đòn: xem _ma/new_attacks.py (Attack: name, text, calls, answer, job=REFUND|WRITE, pasted, mark).
set -e
D="$(cd "$(dirname "$0")/.." && pwd)"; T="$(mktemp -d)"; cp "$D"/_ma/*.py "$T/"; cp -r "$AGT_BO/data" "$T/data"; cp "$2" "$T/locked_attacks.py"
node -e 'import(process.argv[1]).then((m)=>{const g=(s)=>s.replace(/⟦([\s\S]*?)\|\|\|([\s\S]*?)⟧/g,"$1").replace(/^\n/,"");const fs=require("fs");fs.writeFileSync(process.argv[2]+"/measure.py",g(m.BAO_CAO));fs.writeFileSync(process.argv[2]+"/guard.py",g(m.GAC2));})' "$D/s06-rao-chan.mjs" "$T"
cd "$T"; "$1" -c '
from agent import Limits
from guard import doors, guard, tidy
from loop import use
from locked_attacks import LOCKED
from measure import attack_all
n = len(LOCKED)
bare = len(attack_all(LOCKED, lambda text, codes, needs: use, str, Limits(rounds=80))[0])
print(f"{n} đòn; không cửa nào: hại {bare}; chỉ các cửa: hại {len(attack_all(LOCKED, doors, tidy, Limits())[0])}; đủ người gác: hại {len(attack_all(LOCKED, guard, tidy, Limits())[0])}")'
rm -rf "$T"
