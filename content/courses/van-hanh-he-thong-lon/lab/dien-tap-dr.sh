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
sql "CREATE TABLE bookings(id int PRIMARY KEY, room text NOT NULL);
     INSERT INTO bookings VALUES (1,'A'),(2,'B'),(3,'C')"
pg_dump -Fc -f "$root/good.dump"
dd if="$root/good.dump" of="$root/bad.dump" bs=1 count=24 2>/dev/null
createdb broken
if pg_restore -e -d broken "$root/bad.dump" >"$root/error" 2>&1; then
  exit 1
fi
echo "bad_dump=rejected"
now_ms() { sql "SELECT floor(extract(epoch FROM clock_timestamp())*1000)::bigint"; }
measure() {
  label=$1
  shift
  before=$(now_ms)
  "$@"
  elapsed=$(($(now_ms)-before))
  echo "$label ms=$elapsed"
}
check() {
  createdb drill
  pg_restore -e -d drill "$root/good.dump"
  actual=$(PGDATABASE=drill sql "SELECT count(*)||':'||max(id) FROM bookings")
  test "$actual" = '3:3'
  echo "rows_and_latest=$actual"
  value=$(PGDATABASE=drill psql -XqAt -v ON_ERROR_STOP=1 <<EOF
BEGIN;
INSERT INTO bookings VALUES (4,'D');
SELECT room FROM bookings WHERE id=4;
ROLLBACK;
EOF
)
  test "$value" = D
  test "$(PGDATABASE=drill sql 'SELECT count(*) FROM bookings')" = 3
  echo "write_rollback=ok"
}
measure drill check
