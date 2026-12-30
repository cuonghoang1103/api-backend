import random

rng = random.Random(41)
events = [
    (0, "app", "all", "build-8"),
    (2, "data", "west", "calendar-3"),
    (4, "config", "east", "timeout-2"),
    (6, "vendor", "west", "route-7"),
]
traffic = [(second, rng.choice(["east", "west"])) for second in range(10)
           for _ in range(100)]

def observe(restore):
    failures = []
    for second, region in traffic:
        if region == "west" and second >= 6 and restore != "vendor":
            failures.append((second, region))
    return failures

bad = observe(None)
first, area = bad[0]
print("first", first, area, "errors", len(bad))
print("latest internal", events[-2][3])
for time, kind, region, version in reversed(events):
    if time <= first and region in (area, "all"):
        print("check", version, "age", first - time)
for kind in ("app", "vendor"):
    print("restore", kind, "errors", len(observe(kind)))
