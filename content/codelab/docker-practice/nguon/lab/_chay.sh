# Phần chung cho mọi chay.sh: source tệp này ở dòng đầu.
#   DON="tên1 tên2"  container chỉ có trong chay.sh (cleanup.sh của người học không biết)
#   khoi ten         mở một khối "### ten"
#   chay 'lệnh'      in "$ lệnh", chạy, in cả stdout lẫn stderr; lệnh sau đọc được $? của lệnh trước
#   im 'lệnh'        chạy mà không in
#   hoc              chạy setup.sh, solution.sh, rồi in khối kiem bằng check.sh
set -u
export LC_ALL=C.UTF-8
nguon=$(cd "$(dirname "$0")" && pwd -P)
export DKP_LAB=${nguon##*/}
DKP_DOCKER=${DKP_DOCKER:-$(command -v docker)}
export DKP_DOCKER
work=$(mktemp -d "${TMPDIR:-/tmp}/dkp-$DKP_LAB.XXXXXXXX")
mkdir "$work/bin" "$work/bai"
cp "$nguon/../_docker.sh" "$work/bin/docker"
cp "$nguon/../_compose.py" "$work/bin/_compose.py"
chmod +x "$work/bin/docker"
export PATH="$work/bin:$PATH"
cp "$nguon"/* "$work/bai/"
cd "$work/bai"
[ -f setup.sh ] || rm -f cleanup.sh   # lab chỉ để thu output thì dọn bằng DON, DON_ANH
_ma=0
case $DKP_LAB in
  c[789][1-5][ab]|c1[0-6][1-5][abcd])
    unset COMPOSE_FILE COMPOSE_PROFILES COMPOSE_PROJECT_NAME COMPOSE_ENV_FILES
    for type in network volume; do
      existing=$(docker "$type" ls -q --filter "name=dkp-$DKP_LAB") || exit 1
      if [ -n "$existing" ]; then echo "Đã có $type của $DKP_LAB" >&2; exit 1; fi
    done
    if [ -n "$(docker ps -aq --filter "name=dkp-$DKP_LAB")" ]; then
      echo "Đã có container của $DKP_LAB" >&2
      exit 1
    fi ;;
esac
don() {
  _loi=$?
  trap - EXIT
  [ ! -f cleanup.sh ] || bash cleanup.sh --yes >&2 || _loi=1
  for ten in ${DON:-}; do
    if [ "$(docker container inspect "$ten" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null)" = "$DKP_LAB" ]; then
      docker rm -f "$ten" >&2 || _loi=1
    fi
  done
  for anh in ${DON_ANH:-}; do
    if docker image inspect "$anh" >/dev/null 2>&1; then docker image rm "$anh" >&2 || _loi=1; fi
  done
  case $DKP_LAB in
    c[789][1-5][ab]|c1[0-6][1-5][abcd])
      for type in network volume; do
        if [ -n "$(docker "$type" ls -q --filter "label=dkp.lab=$DKP_LAB")" ]; then
          echo "CÒN SÓT $type của $DKP_LAB" >&2
          _loi=1
        fi
      done ;;
  esac
  # Dựng lại cùng một tag thì bản cũ còn đó dưới dạng <none>, chỉ nhãn mới nhận ra được.
  if [[ $DKP_LAB =~ ^c([456]|1[0-6][1-5][abcd]$) ]]; then
    for ma in $(docker images -aq --no-trunc --filter "label=dkp.lab=$DKP_LAB" | sort -u); do docker image rm -f "$ma" >&2 || _loi=1; done
    [ -z "$(docker images -aq --filter "label=dkp.lab=$DKP_LAB")" ] || { echo "CÒN SÓT ảnh mang nhãn $DKP_LAB" >&2; _loi=1; }
  fi
  if [ -n "$(docker ps -aq --filter "label=dkp.lab=$DKP_LAB")$(docker images -q --filter "reference=dkp-$DKP_LAB*:*")" ]; then
    echo "CÒN SÓT container hoặc ảnh của $DKP_LAB" >&2; _loi=1
  fi
  cd /
  rm -r "$work"
  exit "$_loi"
}
trap don EXIT
trap 'exit 1' TERM INT
if [ -n "$(docker ps -aq --filter "name=dkp-$DKP_LAB")" ]; then echo "Đã có container tên dkp-$DKP_LAB" >&2; DON=''; exit 1; fi
if [[ $DKP_LAB =~ ^c([456]|1[0-6][1-5][abcd]$) ]] && [ -n "$(docker images -q --filter "reference=dkp-$DKP_LAB:*")" ]; then
  echo "Đã có ảnh tên dkp-$DKP_LAB" >&2
  trap - EXIT
  cd /
  rm -r "$work"
  exit 1
fi
khoi() { echo "### $1"; }
im() { eval "$1" >&2; _ma=$?; }
_dat() { return "$_ma"; }
chay() {
  printf '$ %s\n' "$1"
  _dat; eval "$1" 2>&1
  _ma=$?
}
hoc() {
  bash setup.sh >&2 || exit 1
  if bash check.sh > /dev/null 2>&1; then echo "check.sh đạt khi CHƯA làm bài" >&2; exit 1; fi
  bash solution.sh >&2 || exit 1
  khoi kiem
  printf '$ bash check.sh\n'
  bash check.sh || exit 1
}
