import random
from collections import deque

SLOTS = 10
DURATION = 5
DEADLINE = 4

def simulate(mode):
    rng = random.Random(34)
    waiting = deque()
    active = []
    rejected = core_rejected = good = late = extras = 0
    peak = 0
    for tick in range(40):
        active = [(end, core) for end, core in active if end > tick]
        if tick < DURATION:
            jobs = [True] * 6 + [False] * 14
            rng.shuffle(jobs)
            if mode == "priority":
                jobs.sort(reverse=True)
            for core in jobs:
                if mode == "lean" and not core:
                    continue
                if mode != "wait" and len(active) + len(waiting) >= SLOTS:
                    rejected += 1
                    core_rejected += int(core)
                    continue
                waiting.append((tick, core))
        while waiting and len(active) < SLOTS:
            start, core = waiting.popleft()
            end = tick + (2 if core else 4)
            active.append((end, core))
            if not core:
                extras += 1
            elif end - start <= DEADLINE:
                good += 1
            else:
                late += 1
        peak = max(peak, len(waiting))
    assert not active and not waiting
    assert good + late + core_rejected == 6 * DURATION
    print(mode, "503", rejected, "peak_wait", peak, "extra_done", extras)
    print("core_on_time", good, "core_late", late, "core_503", core_rejected)

for mode in ("wait", "early", "priority", "lean"):
    simulate(mode)
