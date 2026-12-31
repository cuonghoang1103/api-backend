import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE deliveries(event_id INTEGER, subject INTEGER, sent INTEGER);
INSERT INTO deliveries VALUES (1,11,1),(2,11,1),(3,12,1),(4,13,0);
CREATE TABLE sessions(id INTEGER, active INTEGER);
INSERT INTO sessions VALUES (1,1),(2,1);
CREATE TABLE control(enabled INTEGER, generation INTEGER);
INSERT INTO control VALUES (1,1);
""")
def status():
    active, generation = db.execute("SELECT * FROM control").fetchone()
    sessions = db.execute("SELECT count(*) FROM sessions WHERE active=1").fetchone()[0]
    print("sending", active, "generation", generation, "sessions", sessions)

status()
with db:
    db.execute("UPDATE control SET enabled=0")
    db.execute("UPDATE sessions SET active=0")
    db.execute("UPDATE control SET generation=generation+1")
status()
print("sent_events subjects", *db.execute("""
SELECT count(*),count(DISTINCT subject) FROM deliveries WHERE sent=1
""").fetchone())
print("pending", db.execute("SELECT count(*) FROM deliveries WHERE sent=0").fetchone()[0])
