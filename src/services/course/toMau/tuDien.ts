/** Từ điển của bộ tô màu lệnh (mục 4b, Nang-cap-khoa-hoc.md). Gặp lệnh mới thì thêm vào đây. */

/** Tên lệnh chỉ có một nghĩa: gặp ở đâu cũng là lệnh. */
export const LENH = new Set((
  'journalctl systemctl systemd-analyze systemd-run systemd-cgls systemd-cgtop systemd-cat hostnamectl loginctl timedatectl resolvectl networkctl coredumpctl '
  + 'logger dmesg grep egrep fgrep zgrep awk gawk sed uniq zcat xargs ls cd cp mv rm mkdir rmdir touch chmod chown chgrp umask du df lsof fuser ps pkill pgrep '
  + 'pidof pstree htop nice renice ionice nohup disown strace ltrace lsblk blkid fdisk mkfs mount umount swapon swapoff vmstat iostat mpstat sar uptime uname '
  + 'whoami tee xxd hexdump readlink realpath basename dirname mktemp rsync '
  + 'ss netstat ip ifconfig curl wget dig nslookup traceroute tracepath mtr arp nmap ncat nc tcpdump tshark iptables ip6tables nft ufw firewall-cmd ethtool iperf3 '
  + 'ssh scp sftp ssh-keygen ssh-copy-id ssh-add ssh-agent sshd sshpass sudo su visudo useradd usermod userdel groupadd passwd chpasswd logrotate invoke-rc.d '
  + 'docker docker-compose podman buildah skopeo containerd ctr crictl nerdctl kubectl kubeadm kubelet kustomize helm minikube k3s k9s argocd istioctl etcdctl '
  + 'git gh glab npm npx pnpm yarn bun deno corepack nvm fnm volta pip pip3 pipx poetry conda uv uvicorn gunicorn pytest python3 '
  + 'mvn mvnw gradle gradlew javac jshell jps jstack jmap jcmd jstat javap gcc clang cmake gdb valgrind objdump readelf rustc rustup dotnet '
  + 'psql pg_dump pg_restore pg_basebackup pgbench createdb dropdb pg_ctl mysql mysqldump mysqladmin sqlite3 redis-cli redis-server redis-benchmark mongosh mongodump '
  + 'mongorestore nginx certbot openssl gpg jq yq tar gzip gunzip zip unzip apt apt-get apt-cache dpkg dnf yum rpm apk brew snap crontab '
  + 'auditctl ausearch aureport auditd rsyslogd fail2ban-client tmux chroot setfacl getfacl getenforce setenforce semanage restorecon '
  + 'terraform tofu ansible ansible-playbook ansible-vault vagrant packer aws gcloud eksctl prisma tsc eslint prettier vitest jest nodemon pm2 tsx wscat k6 '
  + 'ffmpeg ffprobe promtool logcli kcat kafka-topics.sh trivy gitleaks semgrep hadolint cosign syft grype actionlint shellcheck'
).split(' '));

/**
 * Tên lệnh TRÙNG với chữ thường, từ khoá hay tên hàm của ngôn ngữ khác (`export default`, `find()`, `sort`, `top`).
 * Chỉ coi là lệnh khi có cờ, đường dẫn, tệp đi kèm, hoặc chính bài đó có chạy nó ở dòng `$ …` / khối bash.
 */
export const LENH_MO_HO = new Set((
  'sort head tail cut tr wc cat less more find kill top free ping node python pip java make man echo printf export source set unset trap read test type time date '
  + 'watch at who w id env expr split join paste diff patch stat file host route service screen history alias exit wait jobs bg fg sleep seq yes true false '
  + 'install update next vite go cargo flutter az code sh bash zsh kafka ab hey act act.sh check sync dd log sum strings locate which where last mail group'
).split(' '));
