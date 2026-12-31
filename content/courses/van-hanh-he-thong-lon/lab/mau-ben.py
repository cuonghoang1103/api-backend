from collections import Counter
from pathlib import Path
from random import Random

def check_stop():
    if Path("STOP").exists():
        raise SystemExit("stopped")

def slots(timeout, cap):
    # Each tick is 100 ms. Healthy calls arrive at tick 3, due at tick 4.
    active = []
    calls = healthy = 0
    for tick in range(5):
        active = [end for end in active if end > tick]
        if tick == 0:
            for _ in range(10):
                if len(active) < cap:
                    active.append(tick + min(timeout or 12, 12))
                    calls += 1
        if tick == 3:
            for _ in range(6):
                if len(active) < 10:
                    active.append(tick + 1)
                    healthy += 1
    return calls, 16 - healthy, healthy

def retries(jitter):
    rng = Random(113)
    pending = [(0, 0)] * 100
    traffic = Counter()
    failed = 0
    while pending:
        tick, attempt = pending.pop()
        traffic[tick] += 1
        if tick >= 4:
            continue
        if attempt == 2:
            failed += 1
        else:
            delay = rng.randint(1, 5 * 2**attempt) if jitter else 1
            pending.append((tick + delay, attempt + 1))
    peak = max(count for tick, count in traffic.items() if tick > 0)
    return sum(traffic.values()), failed, peak

for timeout in (None, 2):
    check_stop()
    print("timeout", timeout, "calls affected healthy_ok", *slots(timeout, 10))
for jitter in (False, True):
    check_stop()
    print("jitter", jitter, "calls affected retry_peak", *retries(jitter))
for breaker in (False, True):
    check_stop()
    calls = failures = 0
    for _ in range(100):
        if not breaker or failures < 5:
            calls += 1
            failures += 1
    print("breaker", breaker, "calls", calls, "affected", 100)
for cap in (10, 4):
    check_stop()
    print("cap", cap, "calls affected healthy_ok", *slots(None, cap))
