#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
anh=nginx:1.27-alpine
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c115b)" ]; then
  echo "Đã có thứ mang tên dkp-c115b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c115b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Trang web cần theo dõi, một bản sao lưu tốt và một bản rỗng / A site to watch, one good backup and one empty backup
docker run -d --name dkp-c115b-web --label dkp.lab=c115b -p 127.0.0.1:28115:80 nginx:1.27-alpine
echo 'shop data' > good.dump
: > empty.dump
cat > monitor.sh <<'TXT'
#!/usr/bin/env bash
# bash monitor.sh <backup> <url>   ghi pulse.txt khi mọi thứ ổn / writes pulse.txt when all is well
ls "$1" > /dev/null
curl -s "$2" > /dev/null
echo ok > pulse.txt
TXT
for i in {1..20}; do curl -fsS http://127.0.0.1:28115/ >/dev/null 2>&1 && break; sleep 1; done
bash monitor.sh empty.dump http://127.0.0.1:28115/no-page
cat pulse.txt
