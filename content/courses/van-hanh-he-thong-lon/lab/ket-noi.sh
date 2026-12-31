#!/bin/sh
set -eu
umask 077
export LC_ALL=C PGUSER=postgres PGDATABASE=postgres
root=$(mktemp -d "$PWD/pg.XXXXXXXX")
export PGHOST="$root" PGPORT=55431
cleanup() {
  for dir in "$root"/standby "$root"/restore "$root"/main; do
    if [ -f "$dir/postmaster.pid" ]; then
      pg_ctl -D "$dir" -m fast -w -t 8 stop >/dev/null || return 1
    fi
  done
  rm -rf "$root"
}
trap cleanup EXIT
trap 'exit 1' HUP INT TERM
sql() { psql -XqAt -v ON_ERROR_STOP=1 -c "$1"; }
start() {
  pg_ctl -D "$root/$1" -l "$root/$1.log" -w -t 8 start >/dev/null
}
initdb -D "$root/main" -U postgres -A trust --no-locale >"$root/initdb.log" 2>&1 ||
  { cat "$root/initdb.log"; exit 1; }
cat >>"$root/main/postgresql.conf" <<EOF
listen_addresses = ''
unix_socket_directories = '$root'
port = 55431
shared_buffers = '16MB'
EOF
echo 'max_connections = 12' >>"$root/main/postgresql.conf"
echo 'superuser_reserved_connections = 3' >>"$root/main/postgresql.conf"
start main
sql "CREATE ROLE app LOGIN; CREATE TABLE bookings(id int); GRANT SELECT ON bookings TO app"
echo 'SELECT count(*) FROM bookings; SELECT pg_sleep(0.2);' >"$root/read.sql"
for clients in 1 6 9 10; do
  if pgbench -U app -n -c "$clients" -j 1 -t 1 -f "$root/read.sql" >"$root/out" 2>&1; then
    echo "clients=$clients ok"
  else
    grep -E 'reserved|too many clients' "$root/out" >/dev/null || { cat "$root/out"; exit 1; }
    echo "clients=$clients rejected"
  fi
done
sql "SELECT 'admin='||current_user"
