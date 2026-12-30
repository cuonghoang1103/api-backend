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
  [[ $1 =~ ^[a-z0-9-]+$ ]] || no "tên $1"
  case $1 in "$mine"|"$mine"-*) ;; *) no "tên $1" ;; esac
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
    --network|-v|--mount|--tmpfs) $new && [ "$1" = run ] || no "$a" ;;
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
          --network-alias) named "$a" ;;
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
          --tmpfs) [[ $a =~ ^/[a-z]+:size=[0-9]+m(,mode=[0-7]+)?$ ]] || no "$a" ;;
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
          "volume create --driver local --label dkp.lab=$lab --label team=books ${@: -1}") ;;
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
    [[ $lab = c9[1-5][ab] && $2 = -p ]] || no "$*"
    project=$3
    named "$project"
    shift 3
    files=()
    if [ "${1:-}" = --profile ]; then
      [ "$2" = tools ] || no "$2"
      files+=(--profile tools)
      shift 2
    fi
    while [ "${1:-}" = -f ]; do
      case $2 in compose.yaml|dev.yaml|prod.yaml|base.yaml|local.yaml) ;; *) no "$2" ;; esac
      files+=(-f "$2")
      shift 2
    done
    case $1 in
      config) ;;
      ps|logs) [ "$project" = "$mine" ] || no "$project" ;;
      up)
        [ "$project" = "$mine" ] || no "$project"
        case $* in
          'up -d --pull never --no-build'|'up -d --pull never --no-build --force-recreate') ;;
          *) no "$*" ;;
        esac
        "$real" compose -p "$mine" "${files[@]}" config --format json | python3 -c '
import json, os, sys
model = json.load(sys.stdin)
project = sys.argv[1]
def require(ok):
    if not ok:
        sys.exit("LỚP AN TOÀN TỪ CHỐI: mô hình Compose")
require(model["name"] == project and not model.get("secrets") and not model.get("configs"))
for group in ("networks", "volumes"):
    for item in model.get(group, {}).values():
        require(item["name"].startswith(project + "-") and item["labels"]["dkp.lab"] == os.environ["DKP_LAB"])
        require(not item.get("external") and not item.get("driver_opts"))
        require(item.get("driver") in (None, "bridge" if group == "networks" else "local"))
for service in model["services"].values():
    require(service["image"] == "alpine:3.20" and service["labels"]["dkp.lab"] == os.environ["DKP_LAB"])
    require(set(service) <= {"image","labels","command","networks","volumes","depends_on","healthcheck","environment","restart","mem_limit","cpus","pull_policy","profiles","deploy","entrypoint","user","working_dir"})
    for mount in service.get("volumes", []):
        require(mount["type"] == "volume" and mount["source"] in model.get("volumes", {}))
' "$mine" || no "$*"
        for type in network volume; do
          for item in $("$real" "$type" ls --filter "name=$mine" --format '{{.Name}}'); do
            owned "$type" "$item"
          done
        done ;;
      *) no "$*" ;;
    esac
    exec "$real" compose -p "$project" "${files[@]}" "$@" ;;
  rm|stop|kill|start|restart|update|rename|exec|cp|pause|unpause|commit|save|build)
    own "$@"
    if $new; then
      case $1 in
        rm|restart|stop) for a in "${@:2}"; do [ "$a" = -f ] || owned container "$a"; done ;;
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
        inspect|logs|port|diff|wait)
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
