#!/usr/bin/env bash
# Lớp an toàn đứng trước lệnh docker khi thu output (máy chạy còn container của việc khác).
# _chay.sh đặt tệp này vào PATH với tên "docker". Lệnh hiện trong đề vẫn đúng như người học gõ;
# lớp này chỉ thêm giới hạn RAM, CPU, nhãn, --pull=never và từ chối mọi thứ ngoài phạm vi lab.
set -eu
real=${DKP_DOCKER:?} lab=${DKP_LAB:?}
no() { echo "LỚP AN TOÀN TỪ CHỐI: $1" >&2; exit 97; }
mine="dkp-$lab"
new=false
dung=false   # Chương 4–6: được dựng ảnh, chỉ với tên dkp-<lab>:… và nhãn của lab
cuoi=false   # Chương 13–16: công cụ dùng một lần, Buildx, và Compose cho vòng phát triển
sau=false    # Chương 10–12: thêm ba ảnh Node, Postgres, Redis, gắn thư mục trong Compose và các lệnh vận hành
case $lab in c[789][1-5][ab]) new=true ;; c[456][1-57][ab]) new=true dung=true ;; c1[012][1-5][abcd]) new=true dung=true sau=true ;; c1[3456][1-5][ab]) new=true dung=true sau=true cuoi=true ;; esac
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
anh_cua_lab() { # ảnh gọi bằng tên thì phải là dkp-<lab>:tag, gọi bằng mã thì phải mang nhãn của lab
  case $1 in
    "$mine":*) [[ $1 =~ ^[a-z0-9-]+:[a-z0-9.-]+$ ]] || no "ảnh $1" ;;
    sha256:*|[0-9a-f][0-9a-f][0-9a-f][0-9a-f]*) [[ $1 =~ ^(sha256:)?[0-9a-f]{12,64}$ ]] || no "ảnh $1" ;;
    *) no "ảnh $1" ;;
  esac
  local nhan
  nhan=$("$real" image inspect "$1" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || return 0
  [ "$nhan" = "$lab" ] || no "nhãn của ảnh $1"
}
tep_ok() { # tệp hoặc thư mục nằm trong thư mục đang làm, không đi vòng qua liên kết
  [[ $1 =~ ^[a-z.][A-Za-z0-9._/-]*$ && $1 != *..* ]] || no "đường dẫn $1"
  local p=$1
  while [ "$p" != . ]; do [ ! -L "$p" ] || no "liên kết $p"; p=$(dirname "$p"); done
}
dockerfile_ok() { # chỉ dựng từ ảnh có sẵn đã khai, không kéo frontend hay ảnh lạ
  local f=$1 x stages=' '
  [ -f "$f" ] || return 0
  ! grep -qiE '^#[[:space:]]*syntax=' "$f" || no "$f có dòng syntax, sẽ kéo ảnh về"
  while read -r x; do
    set -- $x
    [[ ${2:-} != --* ]] || shift
    if [ "$2" = 'alpine:${ALPINE}' ]; then grep -qx 'ARG ALPINE=3.20' "$f" || no "$f"; continue; fi
    case $2 in alpine:3.20|nginx:1.27-alpine|node:22-alpine|scratch|"$mine":*) ;;
      postgres:17-alpine) $sau || no "FROM $2" ;;
      *) [[ $stages == *" $2 "* ]] || no "FROM $2" ;; esac
    [ -z "${4:-}" ] || stages+="$4 "
  done < <(grep -iE '^FROM ' "$f")
  for x in $(grep -oE -- '--from=[^ ]+' "$f" | cut -d= -f2) $(grep -oE -- '[,=]from=[^ ,]+' "$f" | sed 's/.*=//'); do
    [[ $x =~ ^[0-9]$ || $stages == *" $x "* ]] || no "COPY --from=$x"
  done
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
    prune|--privileged|--network=*|--net|--net=*|-v=*|--volume*|--mount=*|--pid|--pid=*|*docker.sock*|swarm|login|push|pull|--publish*|-P|--cap-add*|--device*) no "$a" ;;
    -v) $new && [[ $1 = run || $1 = compose || $1 = rm ]] || { $cuoi && [ "$1" = exec ]; } || no "$a" ;;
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
        case $a in alpine:3.20|nginx:1.27-alpine) break ;; node:22-alpine|postgres:17-alpine|redis:8-alpine) if $sau; then break; fi ;; esac
        if $dung; then case $a in "$mine":*) anh_cua_lab "$a"; anh=$a; break ;; esac; fi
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
            case $a in none) $cuoi || no "$a" ;; container:*) owned container "${a#container:}" ;; *) owned network "$a" ;; esac ;;
          -v) mount_ok "$a" ;;
          --mount)
            [[ $a =~ ^type=volume,src=([a-z0-9-]+),dst=/[a-z0-9/]+,volume-nocopy$ ]] || no "$a"
            owned volume "${BASH_REMATCH[1]}" ;;
          -p) [[ $a =~ ^127\.0\.0\.1:28[0-9]{3}:[0-9]+(/udp)?$ ]] || { $cuoi && [[ $a =~ ^127\.0\.0\.1::[0-9]+$ ]]; } || no "$a" ;;
          --tmpfs) [[ $a =~ ^/[a-z/]+:(rw,noexec,nosuid,)?size=[0-9]+m(,mode=[0-7]+)?$ ]] || no "$a" ;;
        esac
        # Chỉ hỏi xem Docker có đưa được GPU vào không, không chạy gì trên GPU.
        [ "$a" != --gpus ] || { $cuoi && [[ $* == *' --gpus all alpine:3.20 true' ]]; } || no "$a"
        case $a in -v?*|-p?*|--name=*|--label=*|--label-file*|--volumes-from*|--env-file*|--pull*|--add-host=*|--network-alias=*) no "$a" ;; esac
      fi
      prev=$a
    done
    if $new; then
      # Ảnh do lab dựng đã mang nhãn, container thừa hưởng nhãn đó nên --rm không cần tên.
      if $dung && [ -n "${anh:-}" ] && [[ " $* " = *' --rm '* ]]; then seen=${seen:-dkp-khong-ten}; fi
      [ -n "$seen" ] || no 'thiếu --name'
      # Từ Chương 13 để chính Docker báo trùng tên, vì có đề hỏi đúng câu lỗi đó.
      $cuoi || [ -z "$("$real" ps -aq --filter "name=^/$seen$")" ] || no "đã có $seen"
    fi
    extra=(--pull=never --cpus 0.5 --label "dkp.lab=$lab")
    case " $* " in *' --memory '*) ;; *) extra+=(--memory 128m) ;; esac
    exec "$real" "$verb" "${extra[@]}" "$@" ;;
  build)
    $dung || no build
    shift
    f='' ctx='' the='' nhan=false kiem=false
    [ -z "${BUILDX_BUILDER:-}" ] || no 'BUILDX_BUILDER'
    goc=("$@")
    while [ "$#" -gt 0 ]; do
      case $1 in
        -t) anh_cua_lab "$2"; case $2 in "$mine":*) the=$2 ;; *) no "tag $2" ;; esac; shift ;;
        --label) [ "$2" != "dkp.lab=$lab" ] || nhan=true; [[ $2 =~ ^[a-z.]+=[a-z0-9.-]+$ ]] || no "$2"; shift ;;
        -f) tep_ok "$2"; f=$2; shift ;;
        --build-arg) [[ $2 =~ ^[A-Z_]+=[A-Za-z0-9.-]*$ && $2 != ALPINE=* ]] || { $sau && [[ $2 =~ ^[A-Z_]+=https://[a-z]+\.example$ ]]; } || no "$2"; shift ;;
        --target) [[ $2 =~ ^[a-z]+$ ]] || no "$2"; shift ;;
        --secret) [[ $2 =~ ^id=[a-z]+,src=([a-z.]+)$ ]] || no "$2"; tep_ok "${BASH_REMATCH[1]}"; shift ;;
        --cache-to) [[ $2 =~ ^type=local,dest=([a-z-]+)(,mode=(min|max))?$ ]] || no "$2"; tep_ok "${BASH_REMATCH[1]}"; shift ;;
        --cache-from) [[ $2 =~ ^type=local,src=([a-z-]+)$ ]] || no "$2"; tep_ok "${BASH_REMATCH[1]}"; shift ;;
        --progress=plain|--no-cache|--no-cache-filter=[a-z]*|-q) ;;
        --check) kiem=true ;;
        -*) no "build $1" ;;
        *) [ -z "$ctx" ] && [ "$#" -eq 1 ] || no "ngữ cảnh $1"; tep_ok "$1"; [ -d "$1" ] || no "ngữ cảnh $1"; ctx=$1 ;;
      esac
      shift
    done
    [ -n "$ctx" ] || no 'thiếu ngữ cảnh'
    $kiem || [ -n "$the" ] || no "thiếu -t $mine:…"
    dockerfile_ok "${f:-$ctx/Dockerfile}"
    $nhan || goc=(--label "dkp.lab=$lab" "${goc[@]}")
    exec "$real" build --builder default "${goc[@]}" ;;
  buildx)
    # Chỉ "docker buildx bake [--print] [đích…]": xem kế hoạch trước, mọi đích phải là ảnh của lab.
    $cuoi && [ "${2:-}" = bake ] || no "$*"
    [ -z "${BUILDX_BUILDER:-}" ] || no 'BUILDX_BUILDER'
    for a in "${@:3}"; do [[ $a = --print || $a =~ ^[a-z]+$ ]] || no "bake $a"; done
    ke=("${@:3}")
    kh=$("$real" buildx bake --print "${ke[@]/#--print/--progress=quiet}" 2>/dev/null) || exec "$real" "$@"
    printf '%s' "$kh" | python3 -c '
import json, os, sys
mine, lab = sys.argv[1], os.environ["DKP_LAB"]
for ten, d in json.load(sys.stdin)["target"].items():
    la = set(d) - {"context", "dockerfile", "args", "labels", "tags"}
    ok = not la and d["context"].isalpha() and d.get("dockerfile", "Dockerfile") == "Dockerfile" and all(t.startswith(mine + ":") for t in d["tags"]) and d.get("labels", {}).get("dkp.lab") == lab
    if not ok: sys.exit("LỚP AN TOÀN TỪ CHỐI: đích " + ten + " " + str(la))
    print(d["context"])
' "$mine" > /dev/null || no "$*"
    for a in */Dockerfile; do dockerfile_ok "$a"; done ;;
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
    [[ $lab = c9[1-5][ab] ]] || $sau || no "$*"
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
      stop|start|restart) $sau || no "compose $1" ;;
      *) no "compose $1" ;;
    esac
    # Mô hình không hợp lệ thì chính compose cũng dừng ở đây, chưa tạo gì.
    model=$("$real" compose --profile '*' "${opts[@]}" config --format json 2>/dev/null) || exec "$real" compose "${opts[@]}" config -q
    if $sau; then
      printf '%s' "$model" | python3 "$(dirname "$0")/_compose.py" "$mine" || no "$*"
    else printf '%s' "$model" | python3 -c '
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
    fi
    verb=$1; shift
    case $verb in
      up) for a in "$@"; do case $a in -d|--wait|--force-recreate) ;; --no-deps) $sau || no "$a" ;; *) [[ $a =~ ^[a-z]+$ ]] || no "$a" ;; esac; done
        [ "$1" = -d ] || no 'up phải có -d'
        set -- --pull never --no-build "$@" ;;
      down) for a in "$@"; do case $a in -v|--remove-orphans|-t|1) ;; *) no "$a" ;; esac; done ;;
      run) truoc=''
        for a in "$@"; do
          if [ "$truoc" = -e ]; then [[ $a =~ ^[A-Z_]+=[a-z0-9:/.-]*$ ]] || no "$a"; truoc=''; continue; fi
          truoc=$a
          case $a in --rm|-d|--no-deps) ;; -T) $sau || no "$a" ;; -e) $cuoi || no "$a" ;; -*) no "$a" ;; *) break ;; esac
        done
        set -- --pull never "$@" ;;
    esac
    exec "$real" compose "${opts[@]}" "$verb" "$@" ;;
  rm|stop|kill|start|restart|update|rename|exec|cp|pause|unpause|commit|save)
    own "$@"
    if $new; then
      case $1 in
        rm|restart|stop|start) for a in "${@:2}"; do case $a in -f|-t|-v|-a|1) ;; *) owned container "$a" ;; esac; done ;;
        kill) $sau && [ "$#" = 2 ] || no "$*"; owned container "$2" ;;
        update) $sau && [[ $* =~ ^update\ --restart\ (no|unless-stopped|always|on-failure:[1-5])\ [a-z0-9-]+$ ]] || no "$*"; owned container "$4" ;;
        exec)
          if $cuoi; then
            for ((i = 2; i <= $#; i++)); do case ${!i} in -i|-d) ;; -w|-e|-u) i=$((i + 1)) ;; *) owned container "${!i}"; break ;; esac; done
          elif [ "$2" = -i ] || [ "$2" = -t ]; then owned container "$3"; else owned container "$2"; fi ;;
        cp) if $cuoi; then tep_ok "$2"; owned container "${3%%:*}"; exec "$real" cp "$2" "$3"; fi
            [ "$2" = dummy ] && [ "$3" = "$mine-copy:/keys/token" ] || no "$*"
            owned container "${3%%:*}" ;;
        *) no "$*" ;;
      esac
    fi ;;
  tag) own "${@: -1}" ;;
  image)
    case ${2:-} in
      rm)
        if $dung; then
          [ "$#" -ge 3 ] || no "$*"
          for a in "${@:3}"; do case $a in -f) ;; *) anh_cua_lab "$a" ;; esac; done
        else own "$@"; fi ;;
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
        history) $dung || no history; case ${2:-} in "$mine":*|alpine:3.20|nginx:1.27-alpine|node:22-alpine) ;; *) no "history phải đặt tên ảnh ngay sau lệnh" ;; esac ;;
        inspect|port|diff|wait)
          owned container "$2"
          if [ "$1" = inspect ] && [ "$#" -gt 2 ] && [ "$3" != -f ]; then
            owned container "$3"
          fi ;;
        stats) $sau && [ "$2" = --no-stream ] || no "$*"; owned container "${@: -1}" ;;
        *) no "$*" ;;
      esac
    fi ;;
  events)
    # Chỉ xem lại sự kiện đã qua của một container thuộc lab, không ngồi chờ.
    $sau && [[ " $* " = *" --until "* && " $* " =~ \ --filter\ container=($mine-[a-z]+)\  ]] || no "$*"
    owned container "${BASH_REMATCH[1]}" ;;
  info) $cuoi && [ "$2" = --format ] || no info ;;
  *) no "${1:-}" ;;
esac
exec "$real" "$@"
