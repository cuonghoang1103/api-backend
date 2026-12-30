#!/usr/bin/env bash
# Cài / cập nhật MÁY CHẤM JAVA lên máy nhà (ssh linux-nha). Chạy từ gốc repo trên Mac:  bash may-cham/cai-dat.sh
# Chỉ đụng: ~/ct-cham/ và unit user ct-cham-java.service. KHÔNG đụng VPS, đường hầm, unit khác.
set -euo pipefail
cd "$(dirname "$0")/.."
MAY="${MAY:-linux-nha}"

ssh "$MAY" 'mkdir -p ~/ct-cham/app ~/ct-cham/o ~/.config/systemd/user'
scp -q may-cham/server.mjs may-cham/hop.mjs may-cham/vaoRa.mjs may-cham/luat.mjs may-cham/thu-that.mjs frontend/src/components/code-lab/cham/daNgon.mjs "$MAY":ct-cham/app/
scp -q may-cham/ct-cham-java.service "$MAY":.config/systemd/user/ct-cham-java.service

# khoá HMAC: tạo MỘT lần trên máy nhà, không bao giờ in ra
ssh "$MAY" 'bash -s' <<'EOF'
set -e
if [ ! -s ~/ct-cham/.khoa ]; then (umask 077; openssl rand -hex 32 > ~/ct-cham/.khoa); echo "đã tạo ~/ct-cham/.khoa (600)"; fi
chmod 600 ~/ct-cham/.khoa
systemctl --user daemon-reload
systemctl --user enable ct-cham-java.service >/dev/null 2>&1 || true
systemctl --user restart ct-cham-java.service
sleep 2
systemctl --user --no-pager --lines=5 status ct-cham-java.service | head -12
EOF
echo "Xong. Kiểm: ssh $MAY 'curl -s 127.0.0.1:8110/suc-khoe'  ·  thử thật: ssh $MAY 'cd ~/ct-cham/app && node thu-that.mjs'"
