#!/usr/bin/env bash
# Chạy lab trên Docker thật và ghi output NGUYÊN VĂN vào ra/<lab>.txt.
#   bash _thu-docker.sh            mọi lab
#   bash _thu-docker.sh c11 c11a   vài lab
# Mã container, giờ, PID giữ như Docker in ra. Muốn so hai lượt thu: bash _thu-docker.sh --so <cũ> <mới>
set -euo pipefail
cd "$(dirname "$0")"

chuan_hoa() { # chỉ dùng để so hai lượt thu, không đụng tới tệp trong ra/
  sed -E -e 's/(sha256:)?[0-9a-f]{12,64}/ID/g' \
    -e 's/[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9:.]+(Z|[+-][0-9:]+)/TIME/g' -e 's/[0-9]{2}:[0-9]{2}(:[0-9]{2})?/TIME/g' \
    -e 's/(Less than a second|About a minute|[0-9]+ (second|minute|hour|day|week|month)s?)( ago)?/AGE/g' \
    -e 's/[0-9]{4,}/N/g' -e 's/ +/ /g' "$1"
}
if [[ ${1:-} == --so ]]; then diff <(chuan_hoa "$2") <(chuan_hoa "$3") && echo "Giống nhau sau khi bỏ mã, giờ, PID"; exit; fi

mkdir -p ra
labs=("$@"); [[ $# -gt 0 ]] || labs=($(cd lab && ls -d c[1-9]*))
hong=0
for id in "${labs[@]}"; do
  [[ $id =~ ^c[0-9]{2,3}[a-z]?$ && -f lab/$id/chay.sh ]] || { echo "Không có lab $id" >&2; exit 2; }
  tam=ra/.$id.tam
  # Từ Chương 10 dựng cả hệ có Postgres và chờ khoẻ, máy bận thì một lab mất hơn một phút.
  han=60s; [[ $id =~ ^c1[0-6][1-5][abcd]$ ]] && han=240s
  if ! timeout --kill-after=60s "$han" bash "lab/$id/chay.sh" > "$tam" 2> "$tam.log"; then
    echo "HỎNG $id" >&2; tail -15 "$tam.log" >&2; tail -5 "$tam" >&2; hong=1; rm "$tam" "$tam.log"; continue
  fi
  if ! python3 - "$tam" <<'PY'
import getpass, os, re, socket, sys
text = open(sys.argv[1], encoding='utf-8').read()
parts = re.split(r'^### ([a-z][a-z0-9-]*)\n', text, flags=re.M)
keys = parts[1::2]
loi = []
if parts[0] or not keys or len(keys) != len(set(keys)): loi.append('khối trống hoặc trùng tên')
if any(not x.startswith('$ ') for x in parts[2::2]): loi.append('khối phải mở bằng dòng lệnh')
if 'kiem' in keys and not parts[2 * keys.index('kiem') + 2].endswith('\nĐẠT\n'): loi.append('check.sh chưa đạt')
if 'LỚP AN TOÀN' in text: loi.append('lệnh bị lớp an toàn chặn')
rieng = {'tên máy': socket.gethostname().split('.')[0], 'tên người dùng': getpass.getuser(), 'thư mục nhà': os.path.expanduser('~')}
for ten, gia in rieng.items():
    if gia and gia != 'root' and gia.lower() in text.lower(): loi.append('lộ ' + ten)
if re.search(r'\b(?:192\.168|10\.\d+|172\.(?:1[6-9]|2\d|3[01]))\.\d+(?:\.\d+)?\b', text): loi.append('lộ IP nội bộ')
if re.search(r'/tmp/dkp-|/home/', text): loi.append('lộ đường dẫn máy chạy')
if loi: raise SystemExit(sys.argv[1] + ': ' + '; '.join(loi))
PY
  then hong=1; rm "$tam" "$tam.log"; continue; fi
  mv "$tam" "ra/$id.txt"; rm "$tam.log"
  echo "xong $id"
done
exit "$hong"
