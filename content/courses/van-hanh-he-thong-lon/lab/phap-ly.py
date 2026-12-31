from datetime import date, timedelta

# A fictional calendar. Replace it with the reviewed work calendar.
closed = {date(2026, 6, 8)}
limits = {"withdraw": (15, 20, 15), "access": (10, 15, 10),
          "delete": (20, 30, 20)}
def reply_by(received):
    day = received
    remaining = 2
    while remaining:
        day += timedelta(days=1)
        if day.weekday() < 5 and day not in closed:
            remaining -= 1
    return day

def deadline(received, action, external=False, extension=0, already=False):
    direct, delegated, cap = limits[action]
    if not 0 <= extension <= cap or (extension and already):
        raise ValueError("invalid extension")
    days = delegated if external else direct
    return received + timedelta(days=days + extension)

start = date(2026, 6, 5)
print("received", start, "reply", reply_by(start))
for action in limits:
    print(action, deadline(start, action), deadline(start, action, True),
          deadline(start, action, True, limits[action][2]))
try:
    deadline(start, "delete", True, 1, already=True)
except ValueError:
    print("second_extension rejected")
