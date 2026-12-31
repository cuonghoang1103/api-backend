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
mkdir "$root/archive"
cat >>"$root/main/postgresql.conf" <<EOF
archive_mode = on
archive_command = 'test ! -f "$root/archive/%f" && cp "%p" "$root/archive/%f"'
EOF
start main
sql "CREATE TABLE bookings(id int PRIMARY KEY); INSERT INTO bookings VALUES (1)"
pg_basebackup -D "$root/restore" -X stream
sql "INSERT INTO bookings VALUES (2)"
target=$(sql "SELECT clock_timestamp()")
sql "DELETE FROM bookings"
echo "after_delete=$(sql 'SELECT count(*) FROM bookings')"
segment=$(sql "SELECT pg_walfile_name(pg_current_wal_flush_lsn())")
sql "SELECT pg_switch_wal()" >/dev/null
tries=0
until [ -s "$root/archive/$segment" ] &&
      [ "$(sql "SELECT last_archived_wal='$segment' FROM pg_stat_archiver")" = t ]; do
  tries=$((tries+1)); [ "$tries" -lt 100 ] || exit 1
  sleep 0.1
done
echo "delete_segment=archived"
pg_ctl -D "$root/main" -m fast -w -t 8 stop >/dev/null
cat >>"$root/restore/postgresql.conf" <<EOF
archive_mode = off
restore_command = 'cp "$root/archive/%f" "%p"'
recovery_target_time = '$target'
recovery_target_action = 'promote'
EOF
touch "$root/restore/recovery.signal"
start restore
tries=0
until [ "$(sql 'SELECT NOT pg_is_in_recovery()')" = t ]; do
  tries=$((tries+1)); [ "$tries" -lt 80 ] || exit 1
  sleep 0.1
done
sql "SELECT 'restored='||string_agg(id::text,',' ORDER BY id) FROM bookings"
test "$(sql 'SELECT count(*) FROM bookings')" = 2
