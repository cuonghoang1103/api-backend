#!/bin/sh
set -eu
umask 077
root=$(mktemp -d "$PWD/ssh.XXXXXXXX")
trap 'rm -rf "$root"' EXIT
trap 'exit 1' HUP INT TERM
ssh-keygen -q -t ed25519 -N '' -f "$root/host"
check() {
  cat >"$root/sshd_config" <<EOF
HostKey $root/host
ListenAddress 127.0.0.1
PasswordAuthentication $1
KbdInteractiveAuthentication $1
PubkeyAuthentication yes
PermitRootLogin no
EOF
  sshd -T -f "$root/sshd_config" |
    awk '{ $1=tolower($1) } /^(passwordauthentication|kbdinteractiveauthentication|pubkeyauthentication|permitrootlogin) / {print}' |
    LC_ALL=C sort
}
echo before
check yes
echo after
check no
