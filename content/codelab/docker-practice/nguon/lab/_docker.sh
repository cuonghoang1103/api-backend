#!/usr/bin/env bash
# Lớp an toàn đứng trước lệnh docker khi thu output (máy chạy còn container của việc khác).
# _chay.sh đặt tệp này vào PATH và thêm giới hạn RAM, CPU, nhãn, --pull=never.
set -eu
real=${DKP_DOCKER:?} lab=${DKP_LAB:?}
no() { echo "LỚP AN TOÀN TỪ CHỐI: $1" >&2; exit 97; }
mine="dkp-$lab"
new=false; later=false
case $lab in
  c[789][1-5][ab]) new=true ;;
  c1[012][1-5][abcd]) new=true; later=true ;;
  c1[3456][1-4][ab]) new=true; later=true ;;
esac
named() {
  [[ $1 =~ ^[a-z0-9-]+$ ]] || no "tên $1"
  case $1 in "$mine"|"$mine"-*) ;; *) no "tên $1" ;; esac
}
owned() {
  if [ "$1" = image ]; then [[ $2 =~ ^$mine:[a-z0-9]+$ ]] || no "tên ảnh $2"; else named "$2"; fi
  local field='{{index .Config.Labels "dkp.lab"}}'
  case $1 in volume|network) field='{{index .Labels "dkp.lab"}}' ;; esac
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
  if $later && [ "$1" = build ] && [ "$a" = --network=none ]; then continue; fi
  if [[ $lab = c1[3456][1-4][ab] && $1 = run && $a = --network=none ]]; then continue; fi
  if $later && [[ $1 = run || $1 = create ]] && [ "$a" = --pull=never ]; then continue; fi
  case $a in
    prune|--privileged|--network=*|--net|--net=*|-v=*|--volume*|--mount=*|--pid*|*docker.sock*|swarm|login|push|pull|--publish*|-P|--cap-add*|--device*) no "$a" ;;
    --network|-v|--mount|--tmpfs) $new && [ "$1" = run ] || no "$a" ;;
  esac
done
if [[ $lab = c1[3456][1-4][ab] ]]; then source "$(dirname "$0")/_kiem-c13.sh"; fi
own() { for a in "$@"; do case $a in "$mine"|"$mine"[-:.]*) return 0 ;; esac; done; no "thiếu tên $mine"; }
case ${1:-} in
  run|create)
    verb=$1; shift; own "$@"
    prev=''
    seen=''
    for a in "$@"; do
      if $new; then
        case $a in
          alpine:3.20|nginx:1.27-alpine) break ;;
          node:22-alpine|redis:8-alpine|postgres:17-alpine) $later || no "$a"; break ;;
          "$mine":*) $later || no "$a"; owned image "$a"; break ;;
        esac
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
          --tmpfs) [[ $lab = c1[3456][1-4][ab] && $a = /var/lib/postgresql/data:size=96m ]] || [[ $a =~ ^/[a-z]+:size=[0-9]+m(,mode=[0-7]+)?$ ]] || no "$a" ;;
        esac
        if [ "$a" != --pull=never ]; then
          case $a in -v?*|-p?*|--name=*|--label=*|--label-file*|--volumes-from*|--env-file*|--pull*|--add-host=*|--network-alias=*) no "$a" ;; esac
        fi
      fi
      prev=$a
    done
    if $new; then
      [ -n "$seen" ] || no 'thiếu --name'
      [ -z "$("$real" ps -aq --filter "name=^/$seen$")" ] || no "đã có $seen"
    fi
    extra=()
    case " $* " in *' --pull=never '*) ;; *) extra+=(--pull=never) ;; esac
    case " $* " in *" --label dkp.lab=$lab "*) ;; *) extra+=(--label "dkp.lab=$lab") ;; esac
    case " $* " in *' --cpus '*) ;; *) extra+=(--cpus 0.5) ;; esac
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
    [[ ( $lab = c9[1-5][ab] && $2 = -p ) || ( $later = true && $2 = --project-name ) ]] || no "$*"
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
    if $later; then
      [ "$project" = "$mine" ] && [ "${#files[@]}" = 0 ] || no "$*"
      case $1 in
        config|ps|logs) ;;
        up) [[ $* =~ ^up\ -d\ --pull\ never\ --no-build(\ --(wait|force-recreate|no-deps)|\ [a-z]+)*$ ]] || no "$*" ;;
        exec) [ "$2" = -T ] && [[ $3 =~ ^[a-z]+$ ]] || no "$*" ;;
        run)
          case "$*" in
            "run --rm --no-deps --name $mine-upgrade migrate"|"run --rm --no-deps --name $mine-trial worker node /worker.js 3001"|"run --rm --no-deps --name $mine-restore restore"|"run --no-deps --name $mine-old old"|"run --no-deps --name $mine-fixed fixed") ;;
            *) no "$*" ;;
          esac ;;
        *) no "$*" ;;
      esac
      [ -f compose.yaml ] && [ ! -L compose.yaml ] || no compose.yaml
      if grep -Ei 'docker.sock|env_file|include:|extends:|privileged|network_mode|driver_opts' compose.yaml; then no compose.yaml; fi
      "$real" compose -p "$mine" --profile '*' config --format json |
        python3 "$(dirname "$0")/_compose.py" "$mine" || no "$*"
      for type in network volume; do
        for item in $("$real" "$type" ls --filter "name=$mine" --format '{{.Name}}'); do
          owned "$type" "$item"
        done
      done
      for item in $("$real" ps -a --filter "name=$mine" --format '{{.Names}}'); do
        owned container "$item"
      done
      exec "$real" compose -p "$project" "$@"
    fi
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
  build)
    if $later; then
      [[ $* =~ ^build\ --network=none\ --pull=false\ --label\ dkp.lab=$lab\ -t\ $mine:[a-z0-9]+(\ --(target|build-arg|progress)\ [a-zA-Z0-9_:/.=-]+)*\ \.$ ]] || no "$*"
      if "$real" image inspect "$7" >/dev/null 2>&1; then owned image "$7"; fi
      [ -f Dockerfile ] && [ ! -L Dockerfile ] || no Dockerfile
      if grep -Ei 'docker.sock|--mount|^#.*syntax=|^ADD |^ONBUILD ' Dockerfile; then no Dockerfile; fi
      while read -r verb base rest; do
        if [ "$verb" = FROM ]; then
          case $base in alpine:3.20|node:22-alpine|postgres:17-alpine|src|build) ;; deps) [ "$lab" = c161a ] || no "$base" ;; *) no "$base" ;; esac
        fi
      done < Dockerfile
    else
      $new && no build
      own "$@"
    fi ;;
  rm|stop|kill|start|restart|update|rename|exec|cp|pause|unpause|commit|save)
    own "$@"
    if $new; then
      case $1 in
        rm|restart|stop) for a in "${@:2}"; do [ "$a" = -f ] || owned container "$a"; done ;;
        update) $later && [[ $* =~ ^update\ --restart\ (no|unless-stopped|on-failure:[1-5])\ [a-z0-9-]+$ ]] || no "$*"; owned container "$4" ;;
        start|kill) $later && [ "$#" = 2 ] || no "$*"; owned container "$2" ;;
        exec) if [ "$2" = -i ] || [ "$2" = -t ]; then owned container "$3"; else owned container "$2"; fi ;;
        cp) [ "$2" = dummy ] && [ "$3" = "$mine-copy:/keys/token" ] || no "$*"
            owned container "${3%%:*}" ;;
        *) no "$*" ;;
      esac
    fi ;;
  tag) ! $later || no tag; own "${@: -1}" ;;
  image)
    case ${2:-} in
      rm) own "$@"; if $later; then [ "$#" = 3 ] || no "$*"; owned image "$3"; fi ;;
      inspect) ;;
      *) no "image ${2:-}" ;;
    esac ;;
  container)
    [ "${2:-}" = inspect ] || no "container ${2:-}"
    if $new; then named "$3"; fi ;;
  events) $later && [[ $* = "events --since 1m --until 0s --filter container=$mine-batch --filter event=start --filter event=die --format "* ]] || no "$*"; owned container "$mine-batch" ;;
  inspect|history|logs|top|port|diff|wait|stats|version|load)
    if $new; then
      case $1 in
        stats) $later && [ "$2" = --no-stream ] || no "$*"; owned container "$3" ;;
        inspect|logs|port|diff|wait)
          owned container "$2"
          if [ "$1" = inspect ] && [ "$#" -gt 2 ] && [ "$3" != -f ]; then owned container "$3"; fi ;;
        *) no "$*" ;;
      esac
    fi ;;
  *) no "${1:-}" ;;
esac
exec "$real" "$@"
