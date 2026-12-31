import random

TARGET = 0.99
MINIMUM = 500

def decide(n, bad, control, minutes):
    if bad >= 5 and bad / n > 0.03:
        return "stop"
    if n < MINIMUM or minutes < 10:
        return "hold"
    if 1 - bad / n < TARGET or bad / n > control + 0.005:
        return "stop"
    return "advance"

def run(name, rate):
    rng = random.Random(43)
    for share, n, minutes in [(1, 50, 1), (1, 500, 10),
                              (10, 5000, 10), (100, 50000, 10)]:
        bad = sum(rng.random() < rate(share) for _ in range(n))
        verdict = decide(n, bad, 0.002, minutes)
        print(name, share, n, bad, verdict)
        if verdict == "stop":
            break

run("stable", lambda share: 0.002)
run("regression", lambda share: 0.002 if share == 1 else 0.025)
print("tiny", decide(2, 1, 0.002, 1))
print("severe", decide(20, 5, 0.002, 1))
