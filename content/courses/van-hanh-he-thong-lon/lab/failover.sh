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
start main
sql "CREATE TABLE bookings(id int PRIMARY KEY, note text);
     INSERT INTO bookings VALUES (1,'original')"
pg_basebackup -D "$root/standby" -X stream -R
echo 'port = 55432' >>"$root/standby/postgresql.conf"
start standby
replica() { PGPORT=55432 sql "$1"; }
wait_for() {
  count=0
  until [ "$(replica "$1")" = t ]; do
    count=$((count+1))
    [ "$count" -lt 80 ] || exit 1
    sleep 0.1
  done
}
wait_for "SELECT count(*)=1 FROM bookings"
lsn=$(sql "SELECT pg_current_wal_flush_lsn()")
wait_for "SELECT pg_last_wal_replay_lsn() >= '$lsn'::pg_lsn"
pg_ctl -D "$root/main" -m fast -w -t 8 stop >/dev/null
before=$(date +%s)
pg_ctl -D "$root/standby" -w -t 8 promote >/dev/null
replica "INSERT INTO bookings VALUES (2,'new')" >/dev/null
echo "promotion_to_write_s=$(($(date +%s)-before))"
# Deliberately unsafe, only on these isolated disposable clusters.
start main
sql "INSERT INTO bookings VALUES (2,'old')" >/dev/null
echo "old=$(sql 'SELECT note FROM bookings WHERE id=2') new=$(replica 'SELECT note FROM bookings WHERE id=2')"
pg_ctl -D "$root/main" -m fast -w -t 8 stop >/dev/null
if pg_isready -q -p 55431; then exit 1; fi
echo "old_offline new=$(replica 'SELECT note FROM bookings WHERE id=2')"
