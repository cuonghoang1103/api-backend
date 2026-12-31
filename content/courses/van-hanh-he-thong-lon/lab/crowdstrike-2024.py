from pathlib import Path

def validate(pattern):
    return len(pattern) == 21

def read(pattern, fields):
    for index, rule in enumerate(pattern):
        if rule != "*" and fields[index] != rule:
            return False
    return True

def rollout(pattern, batches, guard=False):
    fields = ["room"] * 20
    if not validate(pattern) or (guard and len(pattern) != len(fields)):
        print("rejected before delivery")
        return
    delivered = errors = 0
    for batch in batches:
        if Path("STOP").exists():
            raise SystemExit("stopped")
        for _ in range(batch):
            delivered += 1
            try:
                read(pattern, fields)
            except IndexError:
                errors += 1
        if errors:
            break
    print("delivered", delivered, "errors", errors)

old = ["*"] * 21
new = old[:-1] + ["room"]
print("validator", validate(old), validate(new))
rollout(old, [100])
rollout(new, [100])
rollout(new, [5, 20, 75])
rollout(new, [5, 20, 75], guard=True)
