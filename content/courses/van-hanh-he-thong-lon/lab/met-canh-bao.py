from collections import Counter

events = []
for minute in range(10):
    for service in ("booking", "search"):
        for node in range(10):
            for metric in ("latency", "timeouts"):
                events.append(("db-42", service, node, metric))
events.append(("mail-7", "mail", 1, "delivery"))
owners = {"db-42": "database", "mail-7": "messaging"}
unique = set(events)
incidents = {event[0] for event in unique}
pages = Counter(owners[incident] for incident in incidents)
actions = len(incidents)
for label, count in [("raw", len(events)), ("dedup", len(unique)),
                     ("grouped", sum(pages.values()))]:
    print(label, count, "actionable", actions, "pct", round(100*actions/count, 2))
print("owners", sorted(pages.items()))

def evaluate(name, failures):
    # One minute per entry, 1,000 calls per minute, SLO 99.9%.
    long = round(sum(failures) / 60, 2)
    short = sum(failures[-5:]) / 5
    print(name, "burn_60m", long, "burn_5m", short,
          "page", long >= 10 and short >= 10)

evaluate("recovered", [20]*55 + [0]*5)
evaluate("brief", [0]*55 + [20]*5)
evaluate("ongoing", [12]*60)
