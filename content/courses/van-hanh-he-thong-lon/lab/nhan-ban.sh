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
replica "SELECT pg_wal_replay_pause()" >/dev/null
wait_for "SELECT pg_get_wal_replay_pause_state()='paused'"
sql "INSERT INTO bookings SELECT i,repeat('x',200) FROM generate_series(2,1001) i"
lsn=$(sql "SELECT pg_current_wal_flush_lsn()")
wait_for "SELECT pg_last_wal_receive_lsn() >= '$lsn'::pg_lsn"
sleep 1
echo "primary=$(sql 'SELECT count(*) FROM bookings') standby=$(replica 'SELECT count(*) FROM bookings')"
replica "SELECT 'received='||(pg_last_wal_receive_lsn()>='$lsn'::pg_lsn)
  ||' replayed='||(pg_last_wal_replay_lsn()>='$lsn'::pg_lsn)
  ||' gap_bytes='||pg_wal_lsn_diff(pg_last_wal_receive_lsn(),pg_last_wal_replay_lsn())"
sql "SELECT state, sent_lsn >= '$lsn'::pg_lsn, replay_lsn >= '$lsn'::pg_lsn,
     pg_wal_lsn_diff(pg_current_wal_lsn(),replay_lsn)
     FROM pg_stat_replication"
replica "SELECT pg_wal_replay_resume()" >/dev/null
wait_for "SELECT pg_last_wal_replay_lsn() >= '$lsn'::pg_lsn"
echo "after_replay=$(replica 'SELECT count(*) FROM bookings')"
