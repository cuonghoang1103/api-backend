#!/usr/bin/env bash
set -eu
anh=nginx:1.27-alpine
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Thiếu ảnh hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Missing image or Docker is down. Run: docker pull $anh"
  exit 1
}
for tag in dkp-c45b:ok; do
  if nhan=$(docker image inspect "$tag" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null); then
    [ "$nhan" = c45b ] || { echo "Giữ $tag vì thiếu nhãn / Foreign image: $tag"; exit 1; }
  fi
done
mkdir ctx
mkdir ctx/site
printf '%s\n' 'shop' > ctx/site/index.html
printf '%s\n' 'body{}' > ctx/site/theme.css
cat > ctx/site.conf <<'EOF'
server {
  listen 80;
  root /usr/share/nginx/html;
  location / { try_files $uri =404; }
}
EOF
cat > ctx/Dockerfile <<'EOF'
FROM nginx:1.27-alpine
COPY site /usr/share/nginx/html
COPY site.conf /etc/nginx/conf.d/default.conf
EOF
