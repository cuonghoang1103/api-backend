"""Đợt 1: android-kotlin, authentication, c, data-structures-algorithms (nửa đầu)."""
from datetime import date
from itertools import combinations
from math import prod

from khung import de, thay, tien


@de("android-kotlin/build-a-stock-portfolio-analyzer-with-flow-transformation")
def _():
    a = 10 * 152.5 + 5 * 2850 + 15 * 695
    b = 100 * 156 + 50 * 686
    return {
        "1.output": "ALERT: AAPL +1.67% at $152.50 (below threshold)\nALERT: GOOGL +1.79% at $2850.00 (below threshold)\n"
                    f"ALERT: TSLA -0.71% at $695.00 (within bounds)\nPortfolio Value: ${tien(a)}",
        "1.explanation": "AAPL and GOOGL gains are below the 2% threshold, and the TSLA loss is smaller than 5%. "
                         f"Portfolio: 10*152.50 + 5*2850 + 15*695 = 1525 + 14250 + 10425 = {a:.0f}.",
        "2.output": "ALERT: AAPL +4.00% at $156.00 (GAIN threshold exceeded!)\nALERT: TSLA -2.00% at $686.00 (at max loss threshold)\n"
                    f"Portfolio Value: ${tien(b)}",
        "2.explanation": "AAPL exceeds the 3% gain threshold, TSLA exactly hits the -2% max loss. Both trigger alerts. "
                         f"Portfolio: 100*156 + 50*686 = 15600 + 34300 = {b}.",
    }


@de("android-kotlin/implement-deterministic-cohort-based-gradual-rollout")
def _():
    bat = 67 < 75
    return {
        "2.output": f"cohortIndex=67, isEnabled={str(bat).lower()} (67 < 75)",
        "2.explanation": "The same user still gets cohort 67. A 75% rollout enables cohorts 0 to 74, and 67 < 75, so the feature is now on.",
    }


@de("android-kotlin/process-inventory-stock-and-generate-restock-report")
def _():
    dt, sach = 999.99 * 5 + 79.99 * 2 + 49.99 * 3, 14.99 * 50 + 89.99
    rau = 0.5 * 100 + 0.3 * 5 + 0.6 * 0
    return {
        "1.output": "LOW STOCK PRODUCTS\n- Headphones (Electronics): 2 units\n- Keyboard (Electronics): 3 units\n- Textbook (Books): 1 units\n\n"
                    f"INVENTORY VALUE BY CATEGORY\nBooks: ${sach:.2f}\nElectronics: ${dt:.2f}\n\n"
                    "MOST EXPENSIVE BY CATEGORY\nBooks: Textbook ($89.99)\nElectronics: Laptop ($999.99)",
        "1.explanation": "Headphones (2) and Keyboard (3) are below the Electronics threshold of 5. Textbook (1) is below the Books threshold of 10. "
                         "Laptop has exactly 5, which is not below 5, so it is not low stock. "
                         f"Electronics: 999.99*5 + 79.99*2 + 49.99*3 = 4999.95 + 159.98 + 149.97 = {dt:.2f}. Books: 14.99*50 + 89.99*1 = 749.50 + 89.99 = {sach:.2f}. "
                         "Most expensive: Laptop for Electronics, Textbook for Books.",
        "2.output": "LOW STOCK PRODUCTS\n- Banana (Produce): 5 units\n- Orange (Produce): 0 units\n\n"
                    f"INVENTORY VALUE BY CATEGORY\nProduce: ${rau:.2f}\n\nMOST EXPENSIVE BY CATEGORY\nProduce: Orange ($0.60)",
    }


@de("authentication/implement-a-totp-time-step-calculator")
def _():
    def giai(t, dai):
        return t // 30, (30 - t % 30) % 30, f"{(t // 30 + dai) % 1000000:06d}"
    a, b = giai(1700000000, 6), giai(1609459200, 6)
    giong = "Mock TOTP with a 6-character secret: "
    return {
        "problemHtml": thay(("code = (hash of (timeStep + secret.length)) mod 1000000", "code = (timeStep + secret.length) mod 1000000"),
                            ("<p>The code must be zero-padded to 6 digits.</p>", "<p>This is a mock, so it skips the hash: a real TOTP code comes from HMAC-SHA1. The code must be zero-padded to 6 digits.</p>")),
        "goiY.3": "For the mock TOTP code, add secret.length to the time step, then apply modulo 1000000, and finally use padStart(6, '0') to ensure 6 digits",
        "1.output": "\n".join(map(str, a)),
        "1.explanation": f"1700000000 / 30 = 56666666.67, so the time step is {a[0]}. 1700000000 mod 30 = 20, so {a[1]} seconds remain. "
                         f"{giong}({a[0]} + 6) mod 1000000 gives {a[2]}.",
        "2.output": "\n".join(map(str, b)),
        "2.explanation": f"1609459200 / 30 = {b[0]} exactly. The timestamp sits on a step boundary, so {b[1]} seconds remain. "
                         f"{giong}({b[0]} + 6) mod 1000000 gives {b[2]}.",
    }


@de("authentication/implement-push-notification-authentication-with-device-trust-evaluator")
def _():
    s = 85 - 15 - 15
    return {"4.explanation": f"The score is 85 after Example 3. The first denial here gives 85 - 15 = 70, the second gives 70 - 15 = {s}. IsTrusted is false since {s} < 70."}


@de("c/build-a-multi-file-line-statistics-analyzer")
def _():
    def dem(ten, chu):
        ds = chu.split("\n")
        co = [x for x in ds if x.strip()]
        return ten, len(ds), len(ds) - len(co), len(co), max(map(len, ds)), sum(map(len, co)) // len(co)
    a = dem("sample.txt", "Hello World\n\n  \nC programming\n\nis fun!")
    b = dem("data.txt", "alpha\nbeta\ngamma")
    assert a[1:] == (6, 3, 3, 13, 10) and b[1:] == (3, 0, 3, 5, 4)
    return {
        "1.output": "\t".join(map(str, a)),
        "1.explanation": "The file has 6 lines. Lines 2, 3 and 5 hold nothing or only spaces, so 3 lines are empty. The other three are 'Hello World' (11 characters), "
                         "'C programming' (13) and 'is fun!' (7). The longest is 13. Average = floor((11+13+7)/3) = floor(31/3) = 10.",
        "2.output": "\t".join(map(str, b)),
        "2.explanation": "Three lines, none empty, with lengths 5, 4 and 5. The longest is 5. Average = floor((5+4+5)/3) = floor(14/3) = 4.",
    }


@de("c/calendar-system-with-enum-based-date-validation")
def _():
    n = (date(2024, 1, 1) - date(2023, 12, 25)).days
    return {
        "1.output": f"Valid\nValid\n{n}",
        "1.explanation": f"From Dec 25 to Dec 31 is 31 - 25 = 6 days, and one more day reaches Jan 1, so the dates are {n} days apart.",
    }


@de("c/compute-memory-layout-from-linker-script")
def _():
    tong = 128 + 128
    assert tong == 0x100
    return {
        "3.output": f"ROM 0x0000 {tong} .text\nSUCCESS",
        "3.explanation": "This is an exact fit. The first section takes 128 bytes at 0x0000. The next one starts at 0x80, which is already 4-byte aligned, and takes the last 128 bytes. "
                         "The total is 256 bytes and LENGTH is 0x100 = 256, so nothing overflows. One more byte would.",
    }


@de("c/sort-strings-using-pointer-arithmetic")
def _():
    assert sorted(["cat", "bat", "ant"]) == ["ant", "bat", "cat"]
    return {"2.explanation": "The first letters already decide the order: 'a' < 'b' < 'c', so 'ant' comes first, then 'bat', then 'cat'."}


@de("c/student-grade-analyzer-with-file-io")
def _():
    tb = (85.5 + 55 + 95 + 75) / 4
    dau = "=== Grade Report ==="
    return {
        "1.output": f"Console:\nClass Average: {tb:.2f}\nPassing Students: 3\n\nreport.txt:\n{dau}\nID: 1\nName: Alice\nAge: 20\nGrade: 85.50% (Good)\n---\n"
                    f"{dau}\nID: 2\nName: Bob\nAge: 19\nGrade: 55.00% (Fail)\n---\n{dau}\nID: 3\nName: Carol\nAge: 21\nGrade: A\n---\n"
                    f"{dau}\nID: 4\nName: Dave\nAge: 20\nGrade: C\n---",
        "1.explanation": "The program reads all 4 records. Alice (85.5%) and Bob (55.0%) use percentages. Carol (A = 95) and Dave (C = 75) use letters. "
                         f"Class average: (85.5 + 55.0 + 95 + 75) / 4 = {tb}, and printf with %.2f prints {tb:.2f} because it rounds an exact half to the even digit. "
                         "Passing: Alice, Carol and Dave (3 students, Bob fails with 55%).",
    }


@de("data-structures-algorithms/arbitrage-opportunity-detector")
def _():
    r = [[1, .5, 2], [2, 1, .5], [.5, 2, 1]]
    xuoi, nguoc = r[0][1] * r[1][2] * r[2][0], r[0][2] * r[2][1] * r[1][0]
    assert (xuoi, nguoc) == (0.125, 8)
    return {"1.explanation": f"Call the currencies 0 = USD, 1 = EUR, 2 = GBP. The cycle USD→EUR→GBP→USD gives 0.5 × 0.5 × 0.5 = {xuoi}, a loss. "
                             f"The other way round, USD→GBP→EUR→USD gives 2.0 × 2.0 × 2.0 = {nguoc:.1f}, which is greater than 1, so arbitrage exists."}


@de("data-structures-algorithms/compute-shopping-cart-total-with-tax-and-discount")
def _():
    g = 49.99 * (1 - 20 / 100)
    t = g * (1 + 7.5 / 100)
    return {
        "2.output": f"{t:.2f}",
        "2.explanation": f"Original price: 49.99\nDiscount of 20% -> 49.99 * 0.80 = {g:.3f}\nTax of 7.5% -> {g:.3f} * 1.075 = {t:.4f}\nRounded to 2 decimals: {t:.2f}",
    }


@de("data-structures-algorithms/count-islands-in-a-binary-grid")
def _():
    g = [[1, 1, 1], [0, 1, 0], [1, 1, 1]]
    con = {(i, j) for i in range(3) for j in range(3) if g[i][j]}
    dao = 0
    while con:
        dao += 1
        ngan = [con.pop()]
        while ngan:
            i, j = ngan.pop()
            for o in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
                if o in con:
                    con.remove(o)
                    ngan.append(o)
    assert dao == 1
    return {"2.explanation": "The three cells of the top row touch each other, and so do the three cells of the bottom row. The 1 in the centre, [1][1], touches [0][1] above and [2][1] below, "
                             "so it joins both rows into one island."}


@de("data-structures-algorithms/count-strings-by-prefix-using-a-trie")
def _():
    def dem(tu, hoi):
        return "\n".join(str(sum(w.startswith(p) for w in tu)) for p in hoi)
    return {
        "1.output": dem("apple app application apply banana band".split(), ["app", "ban", "ap"]),
        "1.explanation": "Prefix 'app' matches apple, app, application and apply (4). Prefix 'ban' matches banana and band (2). Prefix 'ap' matches the same four words as 'app' (4).",
        "2.output": dem("hello help helicopter world wise".split(), ["he", "hel", "z", "w"]),
        "2.explanation": "Both 'he' and 'hel' match hello, help and helicopter (3 each). No word starts with 'z' (0). Prefix 'w' matches world and wise (2).",
    }


@de("data-structures-algorithms/find-minimum-path-sum-in-grid-with-obstacles")
def _():
    def giai(g):
        vc = float("inf")
        dp = [[vc] * len(g[0]) for _ in g]
        for i, h in enumerate(g):
            for j, x in enumerate(h):
                if x == -1:
                    continue
                truoc = 0 if i == j == 0 else min(dp[i - 1][j] if i else vc, dp[i][j - 1] if j else vc)
                dp[i][j] = x + truoc
        return dp[-1][-1] if dp[-1][-1] < vc else -1
    a, b, c = giai([[1, 2, 3], [4, 5, 6], [7, 8, 9]]), giai([[1, 2, -1], [3, 4, 5], [6, 7, 8]]), giai([[1, -1], [1, 1]])
    mau = giai([[1, -1, 3], [4, 5, 6], [7, 8, 9]])
    assert (a, b, c, mau) == (21, 20, 3, 25)
    return {
        "maMau.1": thay(("print(min_path_sum_with_obstacles(grid2))  # Expected: 33", f"print(min_path_sum_with_obstacles(grid2))  # Expected: {mau}")),
        "1.explanation": f"Best path: 1 → 2 → 3 → 6 → 9. Sum = 1+2+3+6+9 = {a}. Every other right/down path passes through larger numbers.",
        "2.output": str(b),
        "2.explanation": f"The cell with -1 is blocked, so the path must turn down before it. Best path: 1 → 2 → 4 → 5 → 8 = 1+2+4+5+8 = {b}. Going down first costs more: 1 → 3 → 4 → 5 → 8 = 21.",
        "3.output": str(c),
        "3.explanation": f"The cell to the right of the start is blocked, so the only path goes down and then right: 1 → 1 → 1. Sum = 1+1+1 = {c}.",
    }


def duong_la(cay):
    v, *con = cay
    return [[v]] if not con else [[v] + d for c in con for d in duong_la(c)]


@de("data-structures-algorithms/find-root-to-leaf-paths-with-maximum-product")
def _():
    def giai(cay, dich):
        ds = [d for d in duong_la(cay) if sum(d) == dich]
        return min(ds, key=lambda d: (-prod(d), d)) if ds else []
    c1 = (2, (3, (4,), (5,)), (8, (6,), (1,)))
    c2 = (2, (3, (4,), (6,)), (8, (5,), (1,)))
    c5 = (-2, (-3, (3,)), (4, (1,)))
    a, b, c, e = giai(c1, 10), giai(c2, 11), giai(c1, 12), giai(c5, -5)
    assert (a, b, c, e) == ([2, 3, 5], [2, 3, 6], [], [])
    ve1 = "Tree:    2\\n   / \\  \\n 3   8\\n / \\ / \\n4  5 6 1"
    ve2 = "Tree:    2\\n   / \\  \\n 3   8\\n / \\ / \\n4  6 5 1"
    return {
        "1.input": f"{ve1}, target_sum = 10", "1.output": str(a),
        "1.explanation": "The four root-to-leaf paths sum to 9 [2,3,4], 10 [2,3,5], 16 [2,8,6] and 11 [2,8,1]. Only [2,3,5] sums to 10. Product = 2×3×5 = 30.",
        "2.input": f"{ve2}, target_sum = 11", "2.output": str(b),
        "2.explanation": "Two paths sum to 11: [2,3,6] (product = 36) and [2,8,1] (product = 16). Since 36 > 16, [2,3,6] is returned.",
        "3.input": f"{ve1}, target_sum = 12",
        "3.explanation": "The root-to-leaf paths sum to 9, 10, 16 and 11. None sums to 12, so the result is an empty list.",
        "5.output": str(e),
        "5.explanation": "The two root-to-leaf paths are [-2,-3,3] with sum -2 and [-2,4,1] with sum 3. The part [-2,-3] does sum to -5, but it stops at a node that still has a child, so it does not count.",
    }


@de("data-structures-algorithms/grundy-value-of-the-bit-removal-game")
def _():
    def g(m, k):
        cum = (1 << k) - 1
        toi = {g(m & ~(cum << i), k) for i in range(31) if (m >> i) & cum == cum}
        return next(x for x in range(99) if x not in toi)
    a, b = [g(14, 2), g(7, 2)], [g(0, 1), g(1, 1), g(3, 2)]
    assert a == [1, 1] and b == [0, 1, 1]
    return {
        "1.output": "\n".join(map(str, a)),
        "1.explanation": "M=14 is 1110 in binary. Clearing bits 1 and 2 leaves 1000, clearing bits 2 and 3 leaves 0010. Neither has two 1-bits side by side, so both have Grundy number 0, and mex({0}) is 1. "
                         "M=7 is 111 in binary. Clearing bits 0 and 1 leaves 100, clearing bits 1 and 2 leaves 001. Both have Grundy number 0, so the answer is again mex({0}), which is 1.",
        "2.output": "\n".join(map(str, b)),
        "2.explanation": "M=0 has no move, so its Grundy number is 0 (the player to move loses). M=1 with k=1 can only move to 0, and mex({0}) is 1. "
                         "M=3 is 11 in binary; with k=2 the only move clears both bits and reaches 0, so the answer is mex({0}), which is 1.",
    }


def lat_cat(n, canh):
    return min(sum(w for u, v, w in canh if (u in s) != (v in s)) for r in range(1, n) for s in map(set, combinations(range(n), r)))


@de("data-structures-algorithms/implement-randomized-min-cut-via-edge-contraction")
def _():
    a = lat_cat(4, [(0, 1, 1), (1, 2, 1), (2, 3, 1), (3, 0, 1), (1, 3, 2)])
    b = lat_cat(3, [(0, 1, 5), (1, 2, 3), (0, 2, 4)])
    assert (a, b) == (2, 7)
    return {
        "1.explanation": "One minimum cut separates vertex 0 from the rest: it removes edges (0,1) and (3,0), of total weight 2. Separating vertex 2 also costs 2. "
                         "Running the contraction algorithm 16 times (n*n) with different random seeds will find such a cut with high probability.",
        "2.output": str(b),
        "2.explanation": "With 3 vertices there are three cuts. Isolating vertex 0 removes weights 5+4 = 9, isolating vertex 1 removes 5+3 = 8, isolating vertex 2 removes 3+4 = 7. The minimum is 7. "
                         "Removing only the edge of weight 3 is not enough, because the vertices stay connected through the other two edges.",
    }


@de("data-structures-algorithms/maximum-grade-points-with-course-conflicts")
def _():
    def giai(v, x):
        n = len(v)
        return max(sum(v[i] for i in s) for r in range(n + 1) for s in combinations(range(n), r) if not any(a in s and b in s for a, b in x))
    a, b = giai([10, 20, 30, 40], [(0, 1), (2, 3)]), giai([5, 10, 15], [(0, 1)])
    assert (a, b) == (60, 25)
    return {
        "1.output": str(a),
        "1.explanation": f"Courses 0 and 1 conflict, and courses 2 and 3 conflict, so take the better one of each pair: course 1 (20) and course 3 (40), totaling {a} grade points.",
        "2.output": str(b),
        "2.explanation": f"Only courses 0 and 1 conflict. The valid subsets are {{0}}, {{1}}, {{2}}, {{0,2}} and {{1,2}}, worth 5, 10, 15, 20 and 25. The best is {{1,2}} with 10+15 = {b}.",
    }


@de("data-structures-algorithms/optimal-project-team-formation")
def _():
    def giai(k, phi, s):
        return {t: sum(phi[i] for i in t) + sum(s[i][j] for i in t for j in t if i != j) for t in combinations(range(len(phi)), k)}
    a = giai(2, [10, 5, 7], [[0, 4, 1], [4, 0, 2], [1, 2, 0]])
    b = giai(3, [5, 10, 3, 8], [[0, 2, 5, 1], [2, 0, 3, 4], [5, 3, 0, 6], [1, 4, 6, 0]])
    assert a == {(0, 1): 23, (0, 2): 19, (1, 2): 16} and b == {(0, 1, 2): 38, (0, 1, 3): 37, (0, 2, 3): 40, (1, 2, 3): 47}
    return {
        "1.output": str(min(a.values())),
        "1.explanation": "Synergy is given for ordered pairs, so both directions count. Team {0,1}: 10 + 5 + 4 + 4 = 23. Team {0,2}: 10 + 7 + 1 + 1 = 19. Team {1,2}: 5 + 7 + 2 + 2 = 16. The minimum is 16.",
        "2.output": str(min(b.values())),
        "2.explanation": "Each pair counts in both directions. Team {0,1,2}: fees 18, synergies 2×(2+5+3) = 20, total 38. Team {0,1,3}: fees 23, synergies 2×(2+1+4) = 14, total 37. "
                         "Team {0,2,3}: fees 16, synergies 2×(5+1+6) = 24, total 40. Team {1,2,3}: fees 21, synergies 2×(3+4+6) = 26, total 47. The minimum is 37.",
    }


@de("data-structures-algorithms/optimize-scientific-computation-pipeline")
def _():
    def giai(p):
        def f(i, j):
            if i == j:
                return 0, str(i)
            return min((f(i, k)[0] + f(k + 1, j)[0] + p[i - 1] * p[k] * p[j], f"({f(i, k)[1]} {f(k + 1, j)[1]})") for k in range(i, j))
        return f(1, len(p) - 1)
    c, ngoac = giai([10, 30, 5, 60, 10, 20])
    assert (c, ngoac) == (6500, "((1 2) ((3 4) 5))") and giai([1, 2, 3, 4]) == (18, "((1 2) 3)")
    return {
        "1.output": f"{c}\n{ngoac}",
        "1.explanation": "The matrices are A₁(10×30), A₂(30×5), A₃(5×60), A₄(60×10), A₅(10×20). A₁×A₂ costs 10×30×5 = 1500 and gives 10×5. A₃×A₄ costs 5×60×10 = 3000 and gives 5×10. "
                         "Multiplying that by A₅ costs 5×10×20 = 1000 and gives 5×20. The last product costs 10×5×20 = 1000. Total: 1500 + 3000 + 1000 + 1000 = 6500.",
    }


@de("data-structures-algorithms/parse-and-normalize-mixed-sensor-readings")
def _():
    def giai(ds):
        ok = []
        for x in ds:
            try:
                v = float(x)
            except ValueError:
                continue
            if 0 <= v <= 1000:
                ok.append(v)
        lo, hi = min(ok), max(ok)
        chuan = " ".join(f"{(v - lo) / (hi - lo):.4f}" for v in ok)
        return ok, f"Valid readings: {len(ok)}\nErrors: {len(ds) - len(ok)}\nMean: {sum(ok) / len(ok):.4f}\nNormalized: {chuan}"
    ok, a = giai("25.5 32.0 INVALID 18.7 NaN 42.3 -5.0 1500.0 1.5e-2 OK".split())
    _, b = giai("100 0 50 ERROR 1000".split())
    assert len(ok) == 5 and "23.7030" in a and "0.1000 0.0000 0.0500 1.0000" in b
    return {
        "problemHtml": thay(("list of readings scaled to 0-100 range using", "list of readings scaled to the 0-1 range using")),
        "1.output": a,
        "1.explanation": "Five readings are valid: 25.5, 32.0, 18.7, 42.3 and 1.5e-2 (0.015). INVALID and OK cannot be parsed. NaN does parse as a float, but it fails every range check. "
                         "-5.0 and 1500.0 are out of range. That makes 5 errors. Mean = (25.5+32.0+18.7+42.3+0.015)/5 = 118.515/5 = 23.7030. "
                         "Normalized with min = 0.015 and max = 42.3, for example (25.5-0.015)/42.285 = 0.6027.",
        "2.output": b,
        "2.explanation": "100, 0, 50 and 1000 are valid (within 0-1000). ERROR is unparseable. Mean = (100+0+50+1000)/4 = 287.5. With min = 0 and max = 1000 the normalized values are 0.1, 0, 0.05 and 1.0, in input order.",
    }


@de("data-structures-algorithms/partition-array-into-two-equal-subsets-using-bitmask-dp")
def _():
    def giai(v):
        return str(any(2 * sum(x for i, x in enumerate(v) if m >> i & 1) == sum(v) for m in range(1, 2 ** len(v) - 1))).lower()
    assert [giai(x) for x in ([1, 5, 11, 5], [1, 2, 3, 5], [1, 2, 1])] == ["true", "false", "true"]
    return {
        "1.explanation": "The total is 22, so each subset must sum to 11. Mask 0100 selects index 2 (value 11), and the other mask 1011 selects indices 0, 1 and 3 (values 1, 5, 5), which also sum to 11.",
        "2.explanation": "The total sum is 11, which is odd, so two equal halves are impossible.",
        "3.input": "3\n1 2 1",
        "3.explanation": "The total is 4, so each subset must sum to 2. Mask 010 selects the value 2, and the other mask 101 selects 1 and 1, which also sum to 2.",
    }


@de("data-structures-algorithms/round-robin-cpu-scheduling-simulator")
def _():
    def rr(q, ds):
        con = {p: b for p, _, b in ds}
        cho, hang, t, thu, xong = sorted(ds, key=lambda x: x[1]), [], 0, [], {}

        def vao():
            while cho and cho[0][1] <= t:
                hang.append(cho.pop(0)[0])
        vao()
        while hang or cho:
            if not hang:
                t = cho[0][1]
                vao()
            p = hang.pop(0)
            c = min(q, con[p])
            t += c
            con[p] -= c
            thu.append(p)
            vao()                       # tiến trình mới tới vào hàng trước tiến trình vừa hết lượt
            if con[p]:
                hang.append(p)
            else:
                xong[p] = t
        tat = sum(xong[p] - a for p, a, _ in ds)
        return tat, tat - sum(b for *_, b in ds), " ".join(thu)
    a = rr(4, [("A", 0, 8), ("B", 1, 4), ("C", 2, 2)])
    assert a == (29, 15, "A B C A")
    return {
        "1.output": f"{a[0]} {a[1]}\n{a[2]}",
        "1.explanation": "Time quantum = 4.\nt=0: only A has arrived, so A runs until t=4 with 4 cycles left. B and C arrived meanwhile, so they join the queue before A goes to the back.\n"
                         "t=4: B runs 4 cycles and finishes at t=8.\nt=8: C runs 2 cycles and finishes at t=10.\nt=10: A runs its last 4 cycles and finishes at t=14.\n"
                         "Turnaround: A = 14-0 = 14, B = 8-1 = 7, C = 10-2 = 8, total 29.\nWaiting: A = 14-8 = 6, B = 7-4 = 3, C = 8-2 = 6, total 15.",
    }


@de("data-structures-algorithms/select-rooms-for-hotel-renovation")
def _():
    lay = bo = 0
    for x in [9, 1, 3, 7, 2]:
        lay, bo = bo + x, max(lay, bo)
    a = max(lay, bo)
    assert a == 16
    return {
        "1.output": str(a),
        "1.explanation": "Renovate rooms 0 and 3 (scores 9 and 7) for a total of 16. They are not adjacent. The other good choice, rooms 0, 2 and 4, gives only 9+3+2 = 14.",
    }
