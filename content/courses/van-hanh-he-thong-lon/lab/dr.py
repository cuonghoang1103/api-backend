# Fictional monthly units and rehearsal times, not provider prices.
plans = [
    ("backup-restore", 10, 60, 180),
    ("pilot-light", 35, 15, 60),
    ("warm-standby", 80, 5, 20),
    ("multi-site", 160, 1, 3),
]

def choose(rpo, rto):
    eligible = [p for p in plans if p[2] <= rpo and p[3] <= rto]
    return min(eligible, key=lambda p: p[1]) if eligible else None

print("plan monthly loss_min outage_min")
for row in plans:
    print(*row)
for rpo, rto in [(60, 180), (15, 60), (5, 30), (1, 5), (0, 5)]:
    best = choose(rpo, rto)
    print("target", rpo, rto, best[0] if best else "none")
