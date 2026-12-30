import random
import json

def publish(staged):
    rng = random.Random(45)
    order = list(range(4))
    rng.shuffle(order)
    active = [1] * 4
    attempts = 0
    bad = 0
    for region in order:
        config = json.loads('{"limit":0,"version":2}')
        attempts += 1
        if staged and not 1 <= config["limit"] <= 100:
            print("blocked", region)
            break
        active[region] = config["version"]
        bad += 100
    print("staged", staged, "attempts", attempts, "failed", bad, "active", active)

publish(False)
publish(True)
