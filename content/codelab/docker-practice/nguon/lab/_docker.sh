#!/usr/bin/env bash
# Lớp an toàn đứng trước lệnh docker khi thu output (máy chạy còn container của việc khác).
# _chay.sh đặt tệp này vào PATH với tên "docker". Lệnh hiện trong đề vẫn đúng như người học gõ;
# lớp này chỉ thêm giới hạn RAM, CPU, nhãn, --pull=never và từ chối mọi thứ ngoài phạm vi lab.
set -eu
real=${DKP_DOCKER:?} lab=${DKP_LAB:?}
no() { echo "LỚP AN TOÀN TỪ CHỐI: $1" >&2; exit 97; }
mine="dkp-$lab"
new=false
case $lab in c[789][1-5][ab]) new=true ;; esac
named() {
  [[ $1 =~ ^[a-z0-9_-]+$ ]] || no "tên $1"
  case $1 in "$mine"|"$mine"[-_]*) ;; *) no "tên $1" ;; esac
}
owned() {
  named "$2"
  local field='{{index .Labels "dkp.lab"}}'
  if [ "$1" = container ]; then field='{{index .Config.Labels "dkp.lab"}}'; fi
  [ "$("$real" "$1" inspect "$2" -f "$field")" = "$lab" ] || no "nhãn $2"
}
mount_ok() {
  local source target mode
  IFS=: read -r source target mode <<< "$1"
  [[ $target = /* && ( -z $mode || $mode = ro ) ]] || no "$1"
  case $source in
    "$PWD"|"$PWD"/*)
      [[ $source != */../* && $source != */.. && $source != *docker.sock* ]] || no "$source"
      while [ "$source" != "$PWD" ]; do
        [ ! -L "$source" ] || no "$source"
        source=${source%/*}
      done ;;
    *) owned volume "$source" ;;
  esac
}
for a in "$@"; do
  case $a in
    prune|--privileged|--network=*|--net|--net=*|-v=*|--volume*|--mount=*|--pid*|*docker.sock*|swarm|login|push|pull|--publish*|-P|--cap-add*|--device*) no "$a" ;;
    -v) $new && [[ $1 = run || $1 = compose ]] || no "$a" ;;
    --network|--mount|--tmpfs) $new && [ "$1" = run ] || no "$a" ;;
  esac
done
own() { for a in "$@"; do case $a in "$mine"|"$mine"[-:.]*) return 0 ;; esac; done; no "thiếu tên $mine"; }
case ${1:-} in
  run|create)
    verb=$1; shift; own "$@"
    prev=''
    seen=''
    for a in "$@"; do
      if $new; then
        case $a in alpine:3.20|nginx:1.27-alpine) break ;; esac
      fi
      if [ "$prev" = -p ]; then case $a in 127.0.0.1:28[0-9][0-9][0-9]:*|127.0.0.1::*) ;; *) no "cổng $a" ;; esac; fi
      if $new; then
        case $prev in
          --name) [ -z "$seen" ] || no 'lặp --name'; named "$a"; seen=$a ;;
          --network-alias) [[ $a =~ ^[a-z]+$ ]] || no "$a" ;;
          --add-host)
            case $a in host.docker.internal:host-gateway|"$mine"-host:host-gateway) ;; *) no "$a" ;; esac ;;
          --label) [ "$a" = "dkp.lab=$lab" ] || no "$a" ;;
          --network)
            case $a in container:*) owned container "${a#container:}" ;; *) owned network "$a" ;; esac ;;
          -v) mount_ok "$a" ;;
          --mount)
            [[ $a =~ ^type=volume,src=([a-z0-9-]+),dst=/[a-z0-9/]+,volume-nocopy$ ]] || no "$a"
            owned volume "${BASH_REMATCH[1]}" ;;
          -p) [[ $a =~ ^127\.0\.0\.1:28[0-9]{3}:[0-9]+(/udp)?$ ]] || no "$a" ;;
          --tmpfs) [[ $a =~ ^/[a-z/]+:size=[0-9]+m(,mode=[0-7]+)?$ ]] || no "$a" ;;
        esac
        case $a in -v?*|-p?*|--name=*|--label=*|--label-file*|--volumes-from*|--env-file*|--pull*|--add-host=*|--network-alias=*) no "$a" ;; esac
      fi
      prev=$a
    done
    if $new; then
      [ -n "$seen" ] || no 'thiếu --name'
      [ -z "$("$real" ps -aq --filter "name=^/$seen$")" ] || no "đã có $seen"
    fi
    extra=(--pull=never --cpus 0.5 --label "dkp.lab=$lab")
    case " $* " in *' --memory '*) ;; *) extra+=(--memory 128m) ;; esac
    exec "$real" "$verb" "${extra[@]}" "$@" ;;
  ps|images)
    case " $* " in *"$mine"*|*"dkp.lab=$lab"*) ;; *) no "liệt kê phải lọc theo $mine" ;; esac ;;
  volume|network)
    $new || no "$1"
    type=$1
    case ${2:-} in
      ls) [[ " $* " = *" name=$mine"* || " $* " = *" label=dkp.lab=$lab "* ]] || no "$*" ;;
      inspect) owned "$type" "$3" ;;
      create)
        named "${@: -1}"
        case "$*" in
          "$type create --label dkp.lab=$lab ${@: -1}") ;;
          "network create --internal --label dkp.lab=$lab ${@: -1}") ;;
          "volume create --label dkp.lab=$lab --label team="[a-z]*" ${@: -1}") ;;
          *) no "$*" ;;
        esac
        [ -z "$("$real" "$type" ls -q --filter "name=^${@: -1}$")" ] || no "đã có ${@: -1}" ;;
      rm)
        for a in "${@:3}"; do owned "$type" "$a"; done ;;
      connect|disconnect)
        [ "$type" = network ] && [ "$#" -eq 4 ] || no "$*"
        owned network "$3"; owned container "$4" ;;
      *) no "$*" ;;
    esac ;;
  compose)
    [[ $lab = c9[1-5][ab] ]] || no "$*"
    shift
    if [ "$1" = ls ]; then
      [[ " $* " = *" name=$mine"* ]] || no "liệt kê phải lọc theo $mine"
      exec "$real" compose "$@"
    fi
    opts=()
    while :; do
      case $1 in
        -p) named "$2" ;;
        --profile) [[ $2 =~ ^([a-z]+|\*)$ ]] || no "$2" ;;
        -f|--env-file) [[ $2 =~ ^[a-z.][a-z0-9./-]*$ && $2 != *..* && -f $2 && ! -L $2 ]] || no "$2" ;;
        *) break ;;
      esac
      opts+=("$1" "$2")
      shift 2
    done
    case $1 in
      config) exec "$real" compose "${opts[@]}" "$@" ;;
      ps|logs|exec|up|down|run) ;;
      *) no "compose $1" ;;
    esac
    # Mô hình không hợp lệ thì chính compose cũng dừng ở đây, chưa tạo gì.
    model=$("$real" compose --profile '*' "${opts[@]}" config --format json 2>/dev/null) || exec "$real" compose "${opts[@]}" config -q
    printf '%s' "$model" | python3 -c '
import json, os, re, sys
model, mine, lab = json.load(sys.stdin), sys.argv[1], os.environ["DKP_LAB"]
def require(ok, what):
    if not ok:
        sys.exit("LỚP AN TOÀN TỪ CHỐI: mô hình Compose, " + what)
def labelled(item):
    return (item.get("labels") or {}).get("dkp.lab") == lab
name = model["name"]
require(re.fullmatch(re.escape(mine) + r"(-[a-z]+)?", name), "tên dự án " + name)
require(not model.get("secrets") and not model.get("configs"), "secrets, configs")
for group in ("networks", "volumes"):
    for key, item in model.get(group, {}).items():
        require(item["name"].startswith(name + "_") and labelled(item), group + " " + key)
        require(not item.get("external") and not item.get("driver_opts"), group + " " + key)
        require(item.get("driver") in (None, "bridge" if group == "networks" else "local"), group + " " + key)
for key, service in model["services"].items():
    require(service["image"] in ("alpine:3.20", "nginx:1.27-alpine") and labelled(service), "dịch vụ " + key)
    extra = set(service) - {"image","labels","command","networks","volumes","ports","env_file","depends_on","healthcheck","environment","restart","profiles","deploy","entrypoint"}
    require(not extra, "khoá " + ", ".join(extra))
    for mount in service.get("volumes", []):
        require(mount["type"] == "volume" and mount.get("source") in model.get("volumes", {}), "gắn " + str(mount))
    for port in service.get("ports", []):
        require(port.get("host_ip") == "127.0.0.1" and re.fullmatch(r"28\d{3}", port.get("published", "")), "cổng " + str(port))
' "$mine" || no "$*"
    verb=$1; shift
    case $verb in
      up) for a in "$@"; do case $a in -d|--wait|--force-recreate) ;; *) [[ $a =~ ^[a-z]+$ ]] || no "$a" ;; esac; done
        [ "$1" = -d ] || no 'up phải có -d'
        set -- --pull never --no-build "$@" ;;
      down) for a in "$@"; do case $a in -v|--remove-orphans|-t|1) ;; *) no "$a" ;; esac; done ;;
      run) for a in "$@"; do case $a in -*) case $a in --rm|-d|--no-deps) ;; *) no "$a" ;; esac ;; *) break ;; esac; done
        set -- --pull never "$@" ;;
    esac
    exec "$real" compose "${opts[@]}" "$verb" "$@" ;;
  rm|stop|kill|start|restart|update|rename|exec|cp|pause|unpause|commit|save|build)
    own "$@"
    if $new; then
      case $1 in
        rm|restart|stop) for a in "${@:2}"; do case $a in -f|-t|1) ;; *) owned container "$a" ;; esac; done ;;
        exec) if [ "$2" = -i ] || [ "$2" = -t ]; then owned container "$3"; else owned container "$2"; fi ;;
        cp) [ "$2" = dummy ] && [ "$3" = "$mine-copy:/keys/token" ] || no "$*"
            owned container "${3%%:*}" ;;
        *) no "$*" ;;
      esac
    fi ;;
  tag) own "${@: -1}" ;;
  image)
    case ${2:-} in
      rm) own "$@" ;;
      inspect) ;;
      *) no "image ${2:-}" ;;
    esac ;;
  container)
    [ "${2:-}" = inspect ] || no "container ${2:-}"
    if $new; then named "$3"; fi ;;
  inspect|history|logs|top|port|diff|wait|stats|version|load)
    if $new; then
      case $1 in
        logs) owned container "${@: -1}" ;;
        inspect|port|diff|wait)
          owned container "$2"
          if [ "$1" = inspect ] && [ "$#" -gt 2 ] && [ "$3" != -f ]; then
            owned container "$3"
          fi ;;
        *) no "$*" ;;
      esac
    fi ;;
  *) no "${1:-}" ;;
esac
exec "$real" "$@"
