import random

FORECAST = 600
CAPACITY = 100
WARMUP = 3

def drill(early, warm, growth=0):
    rng = random.Random(36)
    offered = [FORECAST + growth + rng.randint(-60, 60) for _ in range(8)]
    ready_at = -1 if early else WARMUP
    cached = set(range(80)) if warm else set()
    served = refused = misses = 0
    print("early", early, "warm", warm)
    print("sec demand nodes cold served refused")
    for second, demand in enumerate(offered):
        nodes = 8 if second >= ready_at else 4
        budget = nodes * CAPACITY
        # Same sequence of room lookups in each run.
        rooms = [rng.randrange(100) for _ in range(demand)]
        ok = cold = 0
        for room in rooms:
            cost = 1 if room in cached else 5
            if cost > budget:
                continue
            budget -= cost
            if room not in cached:
                cold += 1
                cached.add(room)
            ok += 1
        print(second, demand, nodes, cold, ok, demand - ok)
        served += ok
        refused += demand - ok
        misses += cold
    print("peak", max(offered), "served", served, "refused", refused,
          "cold", misses)

for early, warm in ((False, False), (True, False), (True, True)):
    drill(early, warm)
