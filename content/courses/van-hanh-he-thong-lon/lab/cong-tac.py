import random

def rehearse(mode, lease=4):
    rng = random.Random(35)
    delays = [1, 2, 3, 5]
    rng.shuffle(delays)
    delays[-1] = None
    revision = [1] * 4
    last_contact = [0] * 4
    expensive = 0
    stopped = None
    print(mode, "delays", delays)
    for second in range(12):
        # Operator publishes revision 2 at second 2.
        for node, delay in enumerate(delays):
            if mode == "static" or delay is None:
                continue
            incoming = 2 if second >= 2 + delay else 1
            if second == 8:
                incoming = 1
            if mode == "guarded" and incoming < revision[node]:
                continue
            last_contact[node] = second
            revision[node] = incoming
        enabled = []
        for node, version in enumerate(revision):
            fresh = second - last_contact[node] < lease
            if version == 1 and (mode != "guarded" or fresh):
                enabled.append(node)
        calls = 50 * len(enabled)
        if second >= 2:
            expensive += calls
            if calls:
                stopped = None
            elif stopped is None:
                stopped = second
        print(second, "on", len(enabled), "calls", calls)
    print("after_command", expensive, "quiet_from", stopped,
          "versions", revision)

for mode in ("static", "unguarded", "guarded"):
    rehearse(mode)
