#!/usr/bin/env bash
# Lớp an toàn đứng trước lệnh docker khi thu output (máy chạy còn container của việc khác).
# _chay.sh đặt tệp này vào PATH với tên "docker". Lệnh hiện trong đề vẫn đúng như người học gõ;
# lớp này chỉ thêm giới hạn RAM, CPU, nhãn, --pull=never và từ chối mọi thứ ngoài phạm vi lab.
set -eu
real=${DKP_DOCKER:?} lab=${DKP_LAB:?}
no() { echo "LỚP AN TOÀN TỪ CHỐI: $1" >&2; exit 97; }
mine="dkp-$lab"
for a in "$@"; do
  case $a in
    prune|--privileged|--network|--network=*|--net|--net=*|-v|-v=*|--volume*|--mount*|--pid*|*docker.sock*|swarm|login|push|pull) no "$a" ;;
  esac
done
own() { for a in "$@"; do case $a in "$mine"|"$mine"[-:.]*) return 0 ;; esac; done; no "thiếu tên $mine"; }
case ${1:-} in
  run|create)
    verb=$1; shift; own "$@"
    prev=''
    for a in "$@"; do
      if [ "$prev" = -p ]; then case $a in 127.0.0.1:28[0-9][0-9][0-9]:*|127.0.0.1::*) ;; *) no "cổng $a" ;; esac; fi
      prev=$a
    done
    extra=()
    case " $* " in *' --pull=never '*) ;; *) extra+=(--pull=never) ;; esac
    case " $* " in *' --cpus 0.5 '*) ;; *) extra+=(--cpus 0.5) ;; esac
    case " $* " in *" --label dkp.lab=$lab "*) ;; *) extra+=(--label "dkp.lab=$lab") ;; esac
    case " $* " in *' --memory '*) ;; *) extra+=(--memory 128m) ;; esac
    exec "$real" "$verb" "${extra[@]}" "$@" ;;
  ps|images)
    case " $* " in *"$mine"*|*"dkp.lab=$lab"*) ;; *) no "liệt kê phải lọc theo $mine" ;; esac ;;
  build)
    shift
    tag='' label='' prev=''
    for a in "$@"; do
      case $prev in
        -t) tag=$a ;;
        --label) label=$a ;;
        --cache-to) [[ $lab =~ ^c54[ab]$ && $a = type=local,dest=dkp-$lab-cache,mode=max ]] || no "đích cache" ;;
        --cache-from) [[ $lab = c54b && $a = type=local,src=dkp-$lab-cache ]] || no "nguồn cache" ;;
      esac
      case $a in
        --pull*|--tag*|-t?*|--label=*|--output*|-o*|--push|--cache-to=*|--cache-from=*|--builder*|--build-context*|--file*|-f?*) no "$a" ;;
      esac
      prev=$a
    done
    [[ $tag =~ ^dkp-$lab:[a-z0-9]+$ && $label = "dkp.lab=$lab" && $prev = ctx ]] || no "build: tên, nhãn hoặc ngữ cảnh"
    if old=$("$real" image inspect "$tag" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null); then
      [ "$old" = "$lab" ] || no "ảnh $tag đã có chủ"
    fi ;;
  rm|stop|kill|start|restart|update|rename|exec|cp|pause|unpause|commit|save) own "$@" ;;
  tag) own "${@: -1}" ;;
  image)
    case ${2:-} in
      rm)
        if [[ $lab =~ ^c[456] ]]; then
          [[ $# = 3 && $3 =~ ^dkp-$lab:[a-z0-9]+$ ]] || no "tên ảnh"
          [ "$("$real" image inspect "$3" --format '{{index .Config.Labels "dkp.lab"}}')" = "$lab" ] || no "nhãn ảnh"
        else own "$@"; fi ;;
      inspect) ;;
      *) no "image ${2:-}" ;;
    esac ;;
  container) [ "${2:-}" = inspect ] || no "container ${2:-}" ;;
  inspect|history|logs|top|port|diff|wait|stats|version|load) ;;
  *) no "${1:-}" ;;
esac
exec "$real" "$@"
