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
sql "CREATE TABLE bookings AS SELECT i AS id, repeat(md5(i::text),16) AS note
     FROM generate_series(1,25000) i;
     CREATE UNIQUE INDEX booking_id ON bookings(id)"
sql "SELECT 'table_bytes='||pg_total_relation_size('bookings')"
now_ms() { sql "SELECT floor(extract(epoch FROM clock_timestamp())*1000)::bigint"; }
measure() {
  label=$1
  shift
  before=$(now_ms)
  "$@"
  elapsed=$(($(now_ms)-before))
  echo "$label ms=$elapsed"
}
measure dump pg_dump -Fc -f "$root/booking.dump"
echo "dump_bytes=$(wc -c <"$root/booking.dump" | tr -d ' ')"
createdb fresh
measure restore pg_restore -e -d fresh "$root/booking.dump"
PGDATABASE=fresh sql "SELECT 'restored='||count(*) FROM bookings"
measure base pg_basebackup -D "$root/base" -X stream -c fast
echo "base_KiB=$(du -sk "$root/base" | awk '{print $1}')"
pg_verifybackup "$root/base" >/dev/null
echo "manifest=ok"
