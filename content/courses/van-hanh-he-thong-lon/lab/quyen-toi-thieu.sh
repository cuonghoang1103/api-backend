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
sql "CREATE ROLE student_a; CREATE ROLE student_b;
     CREATE TABLE bookings(owner name, room text);
     INSERT INTO bookings VALUES ('student_a','R1'),('student_b','R2');
     GRANT SELECT ON bookings TO student_a,student_b"
sql "SET ROLE student_a; SELECT 'before='||count(*) FROM bookings"
sql "ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
     CREATE POLICY own ON bookings FOR SELECT USING (owner=current_user)"
for role in student_a student_b; do
  sql "SET ROLE $role; SELECT current_user||'='||room FROM bookings"
done
if sql "SET ROLE student_a; DELETE FROM bookings" >"$root/result" 2>&1; then exit 1; fi
grep 'permission denied' "$root/result" >/dev/null
echo 'delete=denied'
sql "CREATE TABLE audit(seq integer PRIMARY KEY, action text, digest bytea);
     INSERT INTO audit VALUES (1,'read',sha256(convert_to('1:read','UTF8')));
     INSERT INTO audit SELECT 2,'export',sha256(digest||convert_to('2:export','UTF8'))
       FROM audit WHERE seq=1"
anchor=$(sql "SELECT encode(digest,'hex') FROM audit WHERE seq=2")
verify() {
  sql "WITH first AS (SELECT sha256(convert_to(seq||':'||action,'UTF8')) AS h
                       FROM audit WHERE seq=1)
       SELECT encode(sha256(h||convert_to(seq||':'||action,'UTF8')),'hex')='$anchor'
       FROM first,audit WHERE seq=2"
}
echo "chain=$(verify)"
sql "UPDATE audit SET action='change' WHERE seq=1"
echo "after_edit=$(verify)"
