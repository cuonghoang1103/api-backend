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
    extra=(--pull=never --cpus 0.5 --label "dkp.lab=$lab")
    case " $* " in *' --memory '*) ;; *) extra+=(--memory 128m) ;; esac
    exec "$real" "$verb" "${extra[@]}" "$@" ;;
  ps|images)
    case " $* " in *"$mine"*|*"dkp.lab=$lab"*) ;; *) no "liệt kê phải lọc theo $mine" ;; esac ;;
  rm|stop|kill|start|restart|update|rename|exec|cp|pause|unpause|commit|save|build) own "$@" ;;
  tag) own "${@: -1}" ;;
  image)
    case ${2:-} in
      rm) own "$@" ;;
      inspect) ;;
      *) no "image ${2:-}" ;;
    esac ;;
  container) [ "${2:-}" = inspect ] || no "container ${2:-}" ;;
  inspect|history|logs|top|port|diff|wait|stats|version|load) ;;
  *) no "${1:-}" ;;
esac
exec "$real" "$@"
