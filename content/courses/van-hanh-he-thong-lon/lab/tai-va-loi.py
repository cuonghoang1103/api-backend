from pathlib import Path

def drill(load):
    # Each tick represents one second. A spare replaces the lost worker at t=5.
    backlog = 0
    detected = recovered = None
    peak = 0
    for t in range(30):
        if Path("STOP").exists():
            print("stopped")
            return
        capacity = 60 if t < 5 else 100
        backlog = max(0, backlog + load - capacity)
        peak = max(peak, backlog)
        if detected is None and (backlog >= 40 or t == 3):
            detected = t + 1
        if t >= 5 and backlog == 0:
            recovered = t + 1
            break
    print("load", load, "peak_queue", peak, "detect_s", detected,
          "recover_s", recovered)
    if peak:
        print("owner=booking-team due=2027-01-08 action=verify_spare_capacity")

drill(30)
drill(90)
