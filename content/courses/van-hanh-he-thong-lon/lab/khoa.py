import subprocess
import tempfile
from pathlib import Path

def run(*args):
    return subprocess.check_output(args, text=True, timeout=10).strip()

def test(folder):
    client = ["psql", "-XqAt", "-v", "ON_ERROR_STOP=1",
              "-h", folder, "-p", "55432", "-d", "postgres"]

    def sql(query):
        return run(*client, "-c", query)

    sql("CREATE TABLE bookings(id int PRIMARY KEY, room int);"
        "INSERT INTO bookings VALUES (1, 42)")
    for name, ddl in [
        ("add", "ALTER TABLE bookings ADD COLUMN label text"),
        ("index", "CREATE INDEX by_room ON bookings(room)")
    ]:
        with subprocess.Popen(client, stdin=subprocess.PIPE,
                              stdout=subprocess.PIPE, text=True) as lock:
            lock.stdin.write("BEGIN; " + ddl + "; SELECT 'ready';\n")
            lock.stdin.flush()
            assert lock.stdout.readline().strip() == "ready"
            for action, query in [
                ("read", "SELECT id FROM bookings"),
                ("write", "UPDATE bookings SET room=43 WHERE id=1")
            ]:
                probe = subprocess.run(
                    client + ["-c", "SET lock_timeout='150ms'; " + query],
                    capture_output=True, text=True, timeout=5)
                if probe.returncode:
                    assert "lock timeout" in probe.stderr, probe.stderr
                print(name, action, "timeout" if probe.returncode else "ok")
            lock.stdin.write("ROLLBACK;\n")
            lock.stdin.close()

    sql("CREATE INDEX CONCURRENTLY by_room ON bookings(room)")
    print("concurrent index valid", sql(
        "SELECT indisvalid FROM pg_index WHERE indexrelid='by_room'::regclass"))

with tempfile.TemporaryDirectory(dir=".") as root:
    folder = str(Path(root).resolve())
    data = folder + "/data"
    run("initdb", "-D", data, "-A", "trust", "--no-locale")
    run("pg_ctl", "-D", data, "-l", folder + "/log",
        "-o", "-k '" + folder + "' -p 55432 -h ''", "-w", "start")
    try:
        test(folder)
    finally:
        run("pg_ctl", "-D", data, "-m", "fast", "-w", "stop")
