import argparse
import csv
import http.client
import json
import os
from pathlib import Path
import random
import select
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor

parser = argparse.ArgumentParser()
parser.add_argument("--minutes", type=int, choices=range(1, 11), default=5)
parser.add_argument("--seed", type=int)
parser.add_argument("--probe", action="store_true")
args = parser.parse_args()
start = time.monotonic()
key = 1

def elapsed():
    return round(time.monotonic() - start, 3)

def control(action, hidden=False):
    global key
    if action == "stop":
        raise KeyboardInterrupt
    if action == "check" or action.startswith("check "):
        value = action[5:].strip()
        if not (value.isascii() and value.isdecimal() and len(value) <= 16
                and 1 <= int(value) <= 2**53 - 1):
            print("usage: check ID", file=sys.stderr)
            return
        number = int(value)
        row = request("check", number, key)
        print("check", number, row[4], row[5], file=sys.stderr)
        return
    if action == "old":
        print(elapsed(), "previous revision", request("list", 1, key - 1)[4], file=sys.stderr)
        return
    if action == "refresh":
        key += 1
        print(elapsed(), "client revision", key, file=sys.stderr)
        return
    server.stdin.write(action + "\n")
    server.stdin.flush()
    state = json.loads(server.stdout.readline())
    if not hidden:
        print(elapsed(), state, file=sys.stderr)
    return state

def request(action, number, revision):
    conn = http.client.HTTPConnection("127.0.0.1", port, timeout=2)
    before = elapsed()
    status, version, correct = 0, "-", False
    try:
        headers = {"X-Action": action, "X-Key": f"fixture-{revision}"}
        conn.request("POST" if action == "book" else "GET", f"/{number}", headers=headers)
        response = conn.getresponse()
        status = response.status
        version = response.getheader("X-Version")
        data = json.loads(response.read())
        correct = data.get("room") == number % 8 and (
            "count" in data if action == "list" else data.get("id") == number)
    except (OSError, http.client.HTTPException, ValueError):
        pass
    finally:
        conn.close()
    return [before, action, number, version, status, int(correct),
            round((elapsed() - before) * 1000)]

def probe():
    for action in ("list", "book", "check"):
        row = request(action, 1, key)
        print(action, row[4], row[5])
    print("stored", control("status")["rows"])

def run():
    schedule = {}
    if args.seed is not None:
        faults = ["primary", "leak", "cache"]
        random.Random(args.seed).shuffle(faults)
        schedule = dict(zip([60, 120, 180], faults))
    writer = csv.writer(sys.stdout)
    writer.writerow(["second", "action", "id", "version", "status", "shape_ok", "ms"])
    number = 0
    pending = []
    commands = b""
    listening = True
    events = []
    with ThreadPoolExecutor(max_workers=12) as pool:
        for second in range(60 * args.minutes):
            if second in schedule:
                action = schedule[second]
                events.append((elapsed(), action))
                control(action, hidden=True)
            rate = [4, 12, 24, 24, 6][min(second // 60, 4)]
            for _ in range(rate):
                number += 1
                pending.append(pool.submit(request, "list", number, key))
                if number % 4 == 0:
                    pending.append(pool.submit(request, "book", number, key))
            if number >= 4:
                pending.append(pool.submit(request, "check", number - number % 4, key))
            while elapsed() < second + 1:
                while pending and pending[0].done():
                    writer.writerow(pending.pop(0).result())
                sys.stdout.flush()
                if not listening:
                    time.sleep(0.05)
                elif select.select([sys.stdin], [], [], 0.05)[0]:
                    data = os.read(sys.stdin.fileno(), 1024)
                    if not data:
                        listening = False
                        print("no keyboard input, traffic continues", file=sys.stderr)
                        continue
                    commands += data
                    while b"\n" in commands:
                        line, commands = commands.split(b"\n", 1)
                        action = line.decode().strip()
                        if action in ("primary", "cache", "leak"):
                            events.append((elapsed(), action))
                        control(action, hidden=action in ("primary", "cache", "leak"))
        for future in pending:
            writer.writerow(future.result())
        control("status")
    print("injections", events, file=sys.stderr)

script = Path(__file__).with_name("phong.mjs")
server = subprocess.Popen(["node", "--experimental-sqlite", str(script)],
                          stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
try:
    port = int(server.stdout.readline())
    start = time.monotonic()
    if args.probe:
        probe()
    else:
        run()
except KeyboardInterrupt:
    print("stopped", file=sys.stderr)
finally:
    server.stdin.close()
    try:
        server.wait(timeout=3)
    except subprocess.TimeoutExpired:
        server.kill()
        server.wait()
    server.stdout.close()
