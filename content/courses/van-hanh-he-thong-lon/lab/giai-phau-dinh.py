import random
from collections import Counter

PEOPLE = 10_000
CAPACITY = 2_000
ROUNDS = 8

def simulate(policy):
    rng = random.Random(31)
    traffic = [Counter() for _ in range(ROUNDS + 4)]
    traffic[0]["first"] = PEOPLE
    done = 0
    peak_after_open = 0
    attempts = 0
    print(policy, "sec first refresh retry bot served")
    for second in range(ROUNDS):
        batch = traffic[second]
        batch["bot"] = 300
        count = sum(batch.values())
        attempts += count
        if second:
            peak_after_open = max(peak_after_open, count)

        # Each person has at most one outstanding attempt.
        requests = list(batch.elements())
        rng.shuffle(requests)
        served = Counter(requests[:CAPACITY])
        done += sum(served.values()) - served["bot"]
        for kind in requests[CAPACITY:]:
            if kind == "bot":
                continue
            if policy == "storm":
                source = "refresh" if rng.random() < 0.25 else "retry"
                traffic[second + 1][source] += 1
            elif policy == "spread":
                delay = rng.randint(1, 4)
                traffic[second + delay]["retry"] += 1

        print(second, batch["first"], batch["refresh"], batch["retry"],
              batch["bot"], sum(served.values()))
    print("attempts", attempts, "later_peak", peak_after_open,
          "people_done", done, "unserved", PEOPLE - done)

for policy in ("once", "storm", "spread"):
    simulate(policy)
