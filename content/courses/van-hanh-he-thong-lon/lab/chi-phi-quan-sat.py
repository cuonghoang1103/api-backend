from itertools import product

base = set(product(range(5), range(4), range(3)))
with_user = {(key, user) for key in base for user in range(2000)}
for label, series in [("base", base), ("user", with_user)]:
    samples = len(series) * 86400 // 15
    print(label, "series", len(series), "daily_samples", samples,
          "daily_bytes", samples * 2)

# A fixed fixture, not a random estimate.
traces = [(i, i in (317, 742)) for i in range(1000)]
head = [(i, bad) for i, bad in traces if i % 10 == 0]
tail = [t for t in traces if t[1]]
tail += [t for t in traces if not t[1]][:100-len(tail)]
for name, saved in [("head", head), ("tail", tail)]:
    print(name, "kept", len(saved), "errors", sum(bad for i, bad in saved))
daily_gb = 50
price = 0.15
print("ingest_30d", round(daily_gb * 30 * price, 2))
