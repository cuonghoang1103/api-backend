import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE accounts(id INTEGER PRIMARY KEY);
CREATE TABLE sessions(owner INTEGER);
CREATE TABLE logs(owner INTEGER);
CREATE TABLE exports(owner INTEGER);
CREATE TABLE snapshot(owner INTEGER);
INSERT INTO accounts VALUES (1),(2);
INSERT INTO sessions VALUES (1),(1),(2);
INSERT INTO logs VALUES (1),(2);
INSERT INTO exports VALUES (1);
INSERT INTO snapshot VALUES (1),(2);
""")
def counts():
    return [db.execute("SELECT count(*) FROM " + t + " WHERE owner=?", (1,)).fetchone()[0]
            for t in ("sessions", "logs", "exports", "snapshot")]
db.execute("DELETE FROM accounts WHERE id=?", (1,))
print("after_account", counts())
with db:
    for table in ("sessions", "logs", "exports", "snapshot"):
        db.execute("DELETE FROM " + table + " WHERE owner=?", (1,))
print("after_cleanup", counts())
# A synthetic release with two people in each group.
db.executescript("""
CREATE TABLE sample(group_id TEXT, room TEXT);
INSERT INTO sample VALUES ('A','R1'),('A','R2'),('B','R1'),('B','R2');
CREATE TABLE fixture(group_id TEXT, room TEXT, ref INTEGER);
INSERT INTO fixture VALUES ('A','R1',1),('A','R2',2),('B','R1',3),('B','R2',4);
""")
for columns in ("group_id", "group_id,room"):
    groups = db.execute("SELECT count(*) FROM sample GROUP BY " + columns)
    print(columns, "min_group", min(n for n, in groups))
print("unique_matches", db.execute("""
SELECT count(*) FROM sample JOIN fixture USING(group_id,room)
""").fetchone()[0])
