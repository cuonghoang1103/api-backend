import sqlite3
import re

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE students(id INTEGER, email TEXT);
CREATE TABLE bookings(student_id INTEGER, note TEXT);
CREATE TABLE events(kind TEXT, message TEXT);
INSERT INTO students VALUES (1, 'a@example.test'), (2, 'b@example.test');
INSERT INTO bookings VALUES (1, 'reply to a@example.test'), (2, 'morning');
INSERT INTO events VALUES ('debug', 'sent to b@example.test');
""")
mail = re.compile(r"[\w.+-]+@[\w.-]+\.[a-z]+", re.I)
def inventory():
    for table in ("students", "bookings", "events"):
        columns = db.execute("PRAGMA table_info(" + table + ")").fetchall()
        for pos, name, *_ in columns:
            rows = db.execute("SELECT * FROM " + table).fetchall()
            hits = sum(bool(mail.search(str(row[pos]))) for row in rows)
            if hits or name in ("id", "student_id"):
                print(table + "." + name, "matches", hits)
print("before")
inventory()
db.execute("UPDATE bookings SET note='contact requested' WHERE student_id=1")
db.execute("UPDATE events SET message='sent'")
print("after")
inventory()
