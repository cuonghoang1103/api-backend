#!/usr/bin/env bash
set -eu
cat > Caddyfile <<'END_FILE'
vault.localhost:28143 {
  tls internal
  reverse_proxy vaultwarden:80
}
END_FILE
