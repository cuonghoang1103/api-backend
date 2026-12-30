# Chương 13–16 chỉ đọc cấu hình Compose và kế hoạch Bake.
case "$1" in
  compose)
    case "$*" in
      "compose --project-name $mine -f compose.yaml config") ;;
      "compose --project-name $mine -f compose.yaml -f prod.yaml config") [ "$lab" = c162b ] || no "$*" ;;
      *) no "$*" ;;
    esac
    for f in compose.yaml prod.yaml; do
      [ ! -L "$f" ] || no "$f"
      if [ -f "$f" ] && grep -Ei 'env_file|include:|extends:|docker.sock|\.\./' "$f"; then no "$f"; fi
    done
    exec "$real" "$@" ;;
  buildx)
    [[ $lab = c151a && $* = 'buildx bake -f docker-bake.hcl --print' ]] || no "$*"
    [ -f docker-bake.hcl ] && [ ! -L docker-bake.hcl ] || no docker-bake.hcl
    if grep -Ei 'docker.sock|\.\./|https?://|ssh://' docker-bake.hcl; then no docker-bake.hcl; fi
    exec "$real" "$@" ;;
  build)
    [[ $lab = c161a && $* = "build --network=none --pull=false --label dkp.lab=$lab -t $mine:api --target runtime ." ]] || no "$*" ;;
  run)
    case "$*" in
      *" --network=none "*) ;;
      *) no "thiếu mạng cô lập" ;;
    esac ;;
esac
