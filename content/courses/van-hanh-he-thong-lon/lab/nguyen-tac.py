from pathlib import Path
from tempfile import TemporaryDirectory

def count_good(marker, minute):
    # One hundred synthetic reads, deadline 200 ms.
    times = [80] * 100
    if marker.exists():
        for i in range(min(10, 2 * minute)):
            times[i] += 150
    return sum(ms <= 200 for ms in times)

def trial(limit):
    with TemporaryDirectory(dir=".") as folder:
        marker = Path(folder) / "slow"
        try:
            for minute in range(1, 6):
                if Path("STOP").exists():
                    print("manual stop")
                    break
                marker.touch()
                control = count_good(Path(folder) / "control", minute)
                good = count_good(marker, minute)
                print("minute", minute, "control", control, "test", good)
                if good < limit:
                    print("stop", minute, "below", limit)
                    break
        finally:
            marker.unlink(missing_ok=True)
        print("fault_off", not marker.exists())
        print("recheck", count_good(marker, 5))

trial(95)
