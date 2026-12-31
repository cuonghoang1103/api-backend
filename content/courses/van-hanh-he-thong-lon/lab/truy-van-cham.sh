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
echo "shared_preload_libraries = 'pg_stat_statements'" >>"$root/main/postgresql.conf"
start main
sql "CREATE EXTENSION pg_stat_statements; CREATE TABLE bookings(id int PRIMARY KEY);
     INSERT INTO bookings VALUES(1); SELECT pg_stat_statements_reset()" >/dev/null
for i in 1 2 3; do sql 'SELECT pg_sleep(0.05)' >/dev/null; done
sql "SELECT calls, total_exec_time >= 150 FROM pg_stat_statements
     WHERE query LIKE 'SELECT pg_sleep%' ORDER BY total_exec_time DESC LIMIT 1"
PGAPPNAME=holder sql 'BEGIN; UPDATE bookings SET id=2; SELECT pg_sleep(20)' >"$root/a" 2>&1 &
a=$!
wait_for() {
  tries=0
  until [ "$(sql "$1")" = t ]; do
    tries=$((tries+1)); [ "$tries" -lt 60 ] || exit 1
    sleep 0.1
  done
}
wait_for "SELECT EXISTS(SELECT FROM pg_stat_activity WHERE application_name='holder' AND wait_event='PgSleep')"
PGAPPNAME=writer sql 'UPDATE bookings SET id=3 WHERE id=1' >"$root/b" 2>&1 &
b=$!
wait_for "SELECT EXISTS(SELECT FROM pg_stat_activity WHERE application_name='writer' AND cardinality(pg_blocking_pids(pid))>0)"
sql "SELECT 'blocked_by='||h.application_name FROM pg_stat_activity w
     JOIN pg_stat_activity h ON h.pid=ANY(pg_blocking_pids(w.pid))
     WHERE w.application_name='writer'"
sql "SELECT 'cancel='||pg_cancel_backend(pid) FROM pg_stat_activity WHERE application_name='writer'"
if wait "$b"; then exit 1; fi
sql "SELECT 'holder_alive='||count(*) FROM pg_stat_activity WHERE application_name='holder'"
sql "SELECT 'terminate='||pg_terminate_backend(pid) FROM pg_stat_activity WHERE application_name='holder'"
if wait "$a"; then exit 1; fi
sql 'SELECT id FROM bookings'
