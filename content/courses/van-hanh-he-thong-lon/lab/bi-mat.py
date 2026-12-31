import secrets
import re

# A local fixture only. No files or services are read.
prefix = "lab" + "_only" + "_"
value = prefix + secrets.token_hex(16)
lines = ["mode=demo", "key=" + value, "status=ready"]
pattern = re.compile(re.escape(prefix) + r"[a-f0-9]{32}\b")
def scan(records):
    return [i for i, line in enumerate(records, 1) if pattern.search(line)]
print("before", scan(lines))
lines[1] = "key_reference=booking-worker"
print("after", scan(lines))
leases = {value: 60}
def allowed(token, now):
    return now < leases.get(token, 0)
print("at_59", allowed(value, 59), "at_60", allowed(value, 60))
new = prefix + secrets.token_hex(16)
leases[new] = 90
del leases[value]
print("at_30_old", allowed(value, 30), "at_30_new", allowed(new, 30))
