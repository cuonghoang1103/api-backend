import random
from collections import deque

STOCK = 60
RATE = 8
LIMIT = 24

def sale(protected):
    rng = random.Random(33)
    buyers = list(range(90))
    rng.shuffle(buyers)
    queue = deque()
    seen = set()
    sold = set()
    busy = empty = repeats = peak = longest = 0
    last_notice = None

    for second in range(7 + 120 // RATE + 1):
        arrivals = buyers[second * 30:second * 30 + 30]
        if second == 6:
            arrivals = list(range(90, 120))
        for buyer in arrivals + arrivals[:5]:
            if buyer in seen:
                repeats += 1
                continue
            if protected and len(sold) + len(queue) >= STOCK:
                empty += 1
                continue
            if protected and len(queue) >= LIMIT:
                busy += 1
                continue
            # The unsafe producer trusts the opening stock snapshot.
            seen.add(buyer)
            queue.append((buyer, second))
        peak = max(peak, len(queue))
        for _ in range(min(RATE, len(queue))):
            buyer, start = queue.popleft()
            sold.add(buyer)
            last_notice = second
            longest = max(longest, second - start)
        if queue or arrivals:
            print("sec", second, "pending", len(queue), "sold", len(sold))

    assert not queue and seen == sold
    if protected:
        assert len(sold) + len(queue) <= STOCK
    print("sold", len(sold), "excess", max(0, len(sold) - STOCK),
          "peak", peak, "busy", busy, "empty", empty, "repeat", repeats)
    print("last_notice_sec", last_notice, "longest_wait", longest)

for protected in (False, True):
    print("protected", protected)
    sale(protected)
