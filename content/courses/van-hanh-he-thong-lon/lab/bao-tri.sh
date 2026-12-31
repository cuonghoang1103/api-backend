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
sql "CREATE TABLE bookings(id int PRIMARY KEY, note text) WITH (autovacuum_enabled=false);
     INSERT INTO bookings SELECT i,repeat('x',200) FROM generate_series(1,10000) i;
     DELETE FROM bookings WHERE id<=9000"
sizes() {
  sql "SELECT count(*),pg_relation_size('bookings'),pg_relation_size('bookings_pkey')
       FROM bookings"
}
echo "live|heap_bytes|index_bytes"
sizes
sql 'VACUUM bookings'
sizes
sql 'REINDEX INDEX CONCURRENTLY bookings_pkey'
sizes
sql "SELECT 'age='||age(datfrozenxid) FROM pg_database WHERE datname=current_database()"
tries=0
until [ "$(sql "SELECT vacuum_count FROM pg_stat_user_tables WHERE relname='bookings'")" -gt 0 ]; do
  tries=$((tries+1)); [ "$tries" -lt 50 ] || exit 1
  sleep 0.1
done
sql "SELECT 'manual_vacuum='||vacuum_count FROM pg_stat_user_tables WHERE relname='bookings'"
sql "ALTER TABLE bookings SET (autovacuum_enabled=true)"
