#!/bin/sh
set -eu
umask 077
: "${OLD_BIN:?set OLD_BIN}" "${NEW_BIN:?set NEW_BIN}"
case "$OLD_BIN:$NEW_BIN" in /*:/*) ;; *) exit 1 ;; esac
export LC_ALL=C PGUSER=postgres PGDATABASE=postgres PGOPTIONS='-c client_min_messages=warning'
root=$(mktemp -d "$PWD/up.XXXXXXXX")
export PGHOST="$root" PGPORT=56431
cd "$root"
stop() {
  if [ -f "$1/postmaster.pid" ]; then
    "$2/pg_ctl" -D "$1" -m fast -w -t 10 stop >/dev/null
  fi
}
cleanup() {
  stop target "$NEW_BIN" && stop source "$OLD_BIN" &&
  stop upgraded "$NEW_BIN" && stop original "$OLD_BIN" &&
  rm -rf "$root"
}
trap cleanup EXIT
trap 'exit 1' HUP INT TERM
init() {
  "$2/initdb" -D "$1" -U postgres -A trust --no-locale ${3:-} >"$1.log" 2>&1 ||
    { cat "$1.log"; exit 1; }
  cat >>"$1/postgresql.conf" <<EOF
listen_addresses = ''
unix_socket_directories = '$root'
shared_buffers = '16MB'
wal_level = logical
EOF
}
start() {
  "$2/pg_ctl" -D "$1" -l "$1.server" -o "-p $3" -w -t 10 start >/dev/null
}
old() { "$OLD_BIN/psql" -XqAt -v ON_ERROR_STOP=1 -p 56431 -c "$1"; }
new() { "$NEW_BIN/psql" -XqAt -v ON_ERROR_STOP=1 -p 56432 -c "$1"; }
upgrade() {
  "$NEW_BIN/pg_upgrade" -b "$OLD_BIN" -B "$NEW_BIN" -d "$root/original" \
    -D "$root/upgraded" -p 56431 -P 56432 -s "$root" -U postgres "$@"
}
init original "$OLD_BIN"
init upgraded "$NEW_BIN"
start original "$OLD_BIN" 56431
old "CREATE TABLE bookings(id serial PRIMARY KEY, room int NOT NULL);
     INSERT INTO bookings(room) SELECT i%7 FROM generate_series(1,1000) i;
     ANALYZE bookings"
signature="SELECT count(*),md5(string_agg(id||':'||room,',' ORDER BY id)) FROM bookings"
stats="SELECT count(*) FROM pg_stats WHERE tablename='bookings'"
room_stats="SELECT n_distinct FROM pg_stats WHERE tablename='bookings' AND attname='room'"
before=$(old "$signature")
echo "old=$before stats=$(old "$stats") room_distinct=$(old "$room_stats")"
stop original "$OLD_BIN"
if upgrade --check >check.log 2>&1; then exit 1; fi
grep -i checksum check.log || { cat check.log; exit 1; }
mv upgraded mismatched
init upgraded "$NEW_BIN" --no-data-checksums
upgrade --check >ready.log 2>&1 || { cat ready.log; exit 1; }
echo "check=ok"
case "${MODE:-copy}" in copy|link) ;; *) exit 1 ;; esac
upgrade "--${MODE:-copy}" >upgrade.log 2>&1 || { cat upgrade.log; exit 1; }
start upgraded "$NEW_BIN" 56432
after=$(new "$signature")
test "$before" = "$after"
echo "new=$after stats=$(new "$stats") room_distinct=$(new "$room_stats")"
new 'ANALYZE bookings'
echo "after_analyze=$(new "$stats") room_distinct=$(new "$room_stats")"
stop upgraded "$NEW_BIN"

init source "$OLD_BIN"
init target "$NEW_BIN"
start source "$OLD_BIN" 56431
start target "$NEW_BIN" 56432
schema="CREATE TABLE bookings(id serial PRIMARY KEY, room int NOT NULL)"
old "$schema; INSERT INTO bookings(room) VALUES(10),(20);
     CREATE PUBLICATION lab_pub FOR TABLE bookings"
new "$schema"
new "CREATE SUBSCRIPTION lab_sub
     CONNECTION 'host=$root port=56431 user=postgres dbname=postgres'
     PUBLICATION lab_pub"
await_query() {
  tries=0
  until [ "$(new "$1")" = t ]; do
    tries=$((tries+1)); [ "$tries" -lt 100 ] || exit 1
    sleep 0.1
  done
}
await_query "SELECT count(*)=2 FROM bookings"
await_query "SELECT srsubstate='r' FROM pg_subscription_rel"
new 'ALTER SUBSCRIPTION lab_sub DISABLE'
await_query "SELECT NOT EXISTS(SELECT FROM pg_stat_subscription WHERE pid IS NOT NULL)"
old "INSERT INTO bookings(room) VALUES(30),(40),(50)"
echo "paused old=$(old 'SELECT count(*) FROM bookings') new=$(new 'SELECT count(*) FROM bookings')"
old 'ALTER TABLE bookings ADD COLUMN note text'
old 'SELECT lo_create(90001)' >/dev/null
lsn=$(old "SELECT pg_current_wal_flush_lsn()")
old "SELECT 'pending_bytes='||pg_wal_lsn_diff('$lsn',confirmed_flush_lsn)
     FROM pg_replication_slots WHERE slot_name='lab_sub'"
begin_ms=$(old 'SELECT floor(extract(epoch FROM clock_timestamp())*1000)::bigint')
new 'ALTER SUBSCRIPTION lab_sub ENABLE'
await_query "SELECT count(*)=5 FROM bookings"
tries=0
until [ "$(old "SELECT confirmed_flush_lsn >= '$lsn' FROM pg_replication_slots WHERE slot_name='lab_sub'")" = t ]; do
  tries=$((tries+1)); [ "$tries" -lt 100 ] || exit 1
  sleep 0.1
done
end_ms=$(old 'SELECT floor(extract(epoch FROM clock_timestamp())*1000)::bigint')
echo "caught_up=$(new 'SELECT count(*) FROM bookings') elapsed_ms=$((end_ms-begin_ms))"
new "SELECT 'sequence='||last_value||' called='||is_called FROM bookings_id_seq"
new "SELECT 'note_columns='||count(*) FROM information_schema.columns
     WHERE table_name='bookings' AND column_name='note'"
new "SELECT 'large_objects='||count(*) FROM pg_largeobject_metadata"
new 'DROP SUBSCRIPTION lab_sub'
stop source "$OLD_BIN"
new "SELECT setval('bookings_id_seq',(SELECT max(id) FROM bookings))" >/dev/null
echo "first_new_id=$(new 'INSERT INTO bookings(room) VALUES (60) RETURNING id')"
echo "new_writer=$(new 'SELECT count(*) FROM bookings')"
stop target "$NEW_BIN"
