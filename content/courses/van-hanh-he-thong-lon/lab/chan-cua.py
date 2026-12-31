import random
from collections import Counter, deque

def simulate(cache, gate, passes=120):
    rng = random.Random(32)
    people = list(range(1200))
    rng.shuffle(people)
    waiting = deque()
    seen = set()
    browser = set()
    edge = set()
    proxy = set()
    cards = set()
    hits = Counter()
    work = []
    for second in range(10):
        origin = 0
        for user in people:
            for path in ("index", "photo"):
                key = (user, path)
                if cache and key in browser:
                    hits["browser"] += 1
                elif cache and path in edge:
                    hits["cdn"] += 1
                else:
                    origin += 1
                    hits["static"] += 1
                    edge.add(path)
                browser.add(key)

            if gate and second < 3 and user in seen:
                hits["merged"] += 1
            elif second < 3:
                waiting.append(user)
                seen.add(user)

        take = min(len(waiting), passes) if gate else len(waiting)
        for _ in range(take):
            user = waiting.popleft()
            room = user % 12
            if cache and room in proxy:
                hits["nginx"] += 1
                continue
            origin += 1
            hits["api"] += 1
            if cache and room in cards:
                hits["redis"] += 1
            else:
                hits["sql"] += 1
                cards.add(room)
            proxy.add(room)
        proxy.clear()
        work.append(origin)
    print("cache", cache, "gate", gate, "origin/s", *work)
    print("static", hits["static"], "api", hits["api"], "sql", hits["sql"])
    print("browser", hits["browser"], "cdn", hits["cdn"],
          "nginx", hits["nginx"], "redis", hits["redis"])
    print("merged", hits["merged"], "still_waiting", len(waiting))

simulate(False, False)
simulate(True, False)
simulate(True, True)

# One shared address, 40 accounts, 3 clicks per account in one second.
for mode in ("ip", "account"):
    admitted = Counter()
    for user in range(40):
        for _ in range(3):
            key = "shared" if mode == "ip" else user
            limit = 20 if mode == "ip" else 1
            if admitted[key] < limit:
                admitted[key] += 1
    print(mode, "allowed", sum(admitted.values()), "keys", len(admitted))
