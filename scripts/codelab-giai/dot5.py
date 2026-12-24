"""Đợt 5: đề mà chính lời đề mâu thuẫn. Lời đề mới theo đúng cách hiểu mà mã mẫu và gợi ý có sẵn của đề đang dùng."""
from khung import VIET_LAI, de, thay


@de("java-core/prime-spiral-pattern-generator")
def _():
    def nt(n):
        return n > 1 and all(n % d for d in range(2, int(n ** .5) + 1))

    def ve(n):
        ra, x = [], 1
        for i in range(1, n + 1):
            ra.append(" ".join("*" if nt(k) else str(k) for k in range(x, x + i)))
            x += i
        return ra
    assert ve(6) == ["1", "* *", "4 * 6", "* 8 9 10", "* 12 * 14 15", "16 * 18 * 20 21"]
    mau = "\n".join(f"Row {i}: {d}" for i, d in enumerate(ve(6), 1))
    return {
        "problemHtml": thay(("<li>Check if each number from <code>1</code> to <code>n</code> (inclusive) is prime</li>\n<li>Print the pattern row by row where each row <code>i</code> contains exactly <code>i</code> numbers</li>",
                             "<li>Print <code>n</code> rows, where each row <code>i</code> contains exactly <code>i</code> numbers. The numbers count up from 1 and continue from one row to the next</li>\n<li>Check whether each number is prime. Remember that 1 is not prime</li>"),
                            ("Row 1: *\nRow 2: 2 3\nRow 3: 4 * 6\nRow 4: * 8 9 10\nRow 5: 11 12 13 14 15\nRow 6: 16 17 18 19 * 21", mau)),
        "constraints": thay(("- n=1 should output a single asterisk", "- n=1 should output 1, because 1 is not prime")),
        "1.output": "\n".join(ve(5)),
        "1.explanation": "The five rows hold the numbers 1 to 15. The primes among them are 2, 3, 5, 7, 11 and 13, and each of them becomes *. The number 1 is not prime, so row 1 prints 1.",
        "2.output": "\n".join(ve(1)),
        "2.explanation": "There is only one row, with the number 1. It is not prime, so it is printed as it is.",
    }


@de("javascript/build-a-chainable-number-sequence-generator")
def _():
    def lay(dem, buoc, n):
        return [dem + buoc * i for i in range(1, n + 1)]
    a, b, c, d = lay(0, 1 + 1, 5), lay(10, 5 * 3, 3), lay(0, 2, 3), lay(0, 1 + 2, 5)
    assert (a, b, c, d) == ([2, 4, 6, 8, 10], [25, 40, 55], [2, 4, 6], [3, 6, 9, 12, 15])
    return {
        "problemHtml": thay(("method that returns a generator yielding numbers from the current state.</li>",
                             "method that returns a generator yielding numbers from the current state. Each time, it yields <code>count + step</code> and then stores that value as the new count, so the first value is <code>start + step</code>, not <code>start</code>.</li>"),
                            ("method that limits the generator to yield at most <code>n</code> values.</li>", "method that limits the generator to yield at most <code>n</code> values. Its result can still be followed by <code>take(count)</code>, as in Example 1.</li>"),
                            ("method that consumes and returns an array of exactly <code>n</code> values from the generator.</li>", "method that consumes <code>count</code> values from the generator and returns them as an array. If a limit stops the generator earlier, the array is shorter.</li>")),
        "outputSpec": f"The class should produce correct numeric sequences when methods are chained. Example: starting at 0 with step 1, calling add(2) makes the step 3, then take(5) should yield {d}.",
        "maMau.1": thay(("console.log('Result:', result); // Expected: [1, 3, 5, 7, 9]", f"console.log('Result:', result); // Expected: {a}"),
                        ("  // TODO: Implement limit(n) - returns a generator that yields at most n values\n", "  // TODO: Implement limit(n) - returns a generator that yields at most n values\n  // The result must still support take(count)\n")),
        "1.output": str(a),
        "1.explanation": "Start at count 0 with step 1. add(1) returns a new instance with step 2. Each value is count + step: 2, 4, 6, 8, 10. limit(5) allows five values and take(5) collects all of them.",
        "2.output": str(b),
        "2.explanation": "Start at count 10 with step 5. multiply(3) returns a new instance with step 15. The values are 25, 40, 55 and so on. limit(10) would allow ten of them, take(3) collects the first three.",
        "3.output": str(c),
        "3.explanation": "gen1 starts at count 0 with step 2. gen2 gets step 3, but gen1 keeps its own step because every method returns a new instance. So gen1 yields 2, 4, 6.",
    }


@de("nestjs/build-a-pricecalculator-with-configurable-pricing-strategies")
def _():
    def giai(gia, moi, ten):
        return "{ finalPrice: %s, discountApplied: %s, strategy: '%s' }" % (f"{round(moi * 1.08, 2):g}", f"{round(gia - moi, 2):g}", ten)
    a, b, c = giai(100, 90, "Standard"), giai(100, 100 * .75 + 5, "Premium"), giai(50, 50, "Bulk")
    assert a == "{ finalPrice: 97.2, discountApplied: 10, strategy: 'Standard' }" and "86.4, discountApplied: 20" in b and "54, discountApplied: 0" in c
    return {
        "problemHtml": thay(("- applies a 25% discount plus a $5 flat bonus credit (returns original price + 5)</li>", "- applies a 25% discount, then adds a $5 bonus credit to the discounted price (100 becomes 75, then 80)</li>"),
                            ("<p>The service should calculate final price by applying the strategy discount, then adding tax.</p>",
                             "<p>The service should calculate final price by applying the strategy discount, then adding tax. <code>discountApplied</code> is the base price minus the price that the strategy returns, before tax.</p>")),
        # mã mẫu nhập ba lớp chiến lược từ sai tệp, không biên dịch được
        "maMau.4": thay(("import { \n  StandardPricingStrategy, \n  PremiumPricingStrategy, \n  BulkPricingStrategy,\n  PRICING_STRATEGY,\n  PRICING_CONFIG \n} from './pricing.interface';",
                         "import {\n  StandardPricingStrategy,\n  PremiumPricingStrategy,\n  BulkPricingStrategy\n} from './strategies.service';\nimport { PRICING_STRATEGY, PRICING_CONFIG } from './pricing.interface';")),
        "2.output": b,
        "2.explanation": "100 - 25% = 75, plus the $5 bonus credit = 80. The strategy returns 80, so discountApplied is 100 - 80 = 20. With 8% tax: 80 * 1.08 = 86.4.",
        "3.output": c,
        "3.explanation": "50 is not over $100, so the bulk discount does not apply and discountApplied is 0. With 8% tax: 50 * 1.08 = 54.",
    }


@de("rest-apis/implement-adaptive-rate-limiter-with-server-load-feedback")
def _():
    def tai(c, m, d):
        return max(0, min(1, .4 * c + .3 * m + .3 * (d / 1000)))

    def muc(x):
        return ("BLOCKED", 0) if x > .95 else ("SEVERELY_THROTTLED", .25) if x > .85 else ("THROTTLED", .5) if x > .7 else ("NORMAL", 1)

    def trang_thai(c, m, d):
        x = tai(c, m, d)
        ten, he = muc(x)
        g = 1000 * he * (1 - x * .5)
        assert int(g) == round(g) and abs(g - round(g)) < 1e-6, g      # cắt hay làm tròn đều ra một số
        return f"State: currentLimit={int(g)} throttleLevel={ten} loadFactor={x:.2f} serverHealth={{cpu:{c} memory:{m} latency:{float(d)}}}"
    a, b = trang_thai(.5, .6, 400), trang_thai(.9, .8, 800)
    assert "currentLimit=750 throttleLevel=NORMAL loadFactor=0.50" in a and "currentLimit=290 throttleLevel=THROTTLED loadFactor=0.84" in b, (a, b)
    assert .4 * .98 + .3 * .95 + .3 * 1.2 > 1 and muc(tai(.98, .95, 1200))[0] == "BLOCKED"
    return {
        "problemHtml": thay(("0.3 * (latency / maxLatencyThreshold)</code></li>", "0.3 * (latency / maxLatencyThreshold)</code>, where <code>maxLatencyThreshold</code> is 1000 ms</li>"),
                            ("SEVERELY_THROTTLED → BLOCKED (loadFactor > 0.95)</li>", "SEVERELY_THROTTLED → BLOCKED (loadFactor > 0.95). A sudden overload may skip levels, for example from NORMAL straight to BLOCKED</li>")),
        "constraints": thay(("Load factor must be clamped to [0.0, 1.0].", "Load factor must be clamped to [0.0, 1.0]. In the BLOCKED state every request is rejected with retryAfterMs = 5000.")),
        "1.input": "INIT 1000\nSET_METRICS 0.5 0.6 400\nGET_STATE client1",
        "1.output": f"Rate limit initialized to 1000 req/min\nMetrics updated: cpu=0.5 memory=0.6 latency=400.0ms\n{a}",
        "1.explanation": "loadFactor = 0.4*0.5 + 0.3*0.6 + 0.3*(400/1000) = 0.20 + 0.18 + 0.12 = 0.50, which is not above 0.7, so the state is NORMAL. Adjusted limit = 1000 * 1 * (1 - 0.50*0.5) = 750.",
        "2.input": "SET_METRICS 0.9 0.8 800\nGET_STATE client1",
        "2.output": f"Metrics updated: cpu=0.9 memory=0.8 latency=800.0ms\n{b}",
        "2.explanation": "loadFactor = 0.36 + 0.24 + 0.24 = 0.84. It is above 0.7 but not above 0.85, so the state is THROTTLED (0.5x). Adjusted limit = 1000 * 0.5 * (1 - 0.84*0.5) = 290.",
        "3.output": "Metrics updated: cpu=0.98 memory=0.95 latency=1200.0ms\nRequest rejected: throttleLevel=BLOCKED retryAfterMs=5000\nRequest rejected: throttleLevel=BLOCKED retryAfterMs=5000",
        "3.explanation": "loadFactor = 0.392 + 0.285 + 0.36 = 1.037, clamped to 1.0. That is above 0.95, so the state is BLOCKED and every request is rejected.",
    }


CHUA_THAY_LOI_GIAI = ("Đã viết lại xong đề và có lời giải mẫu chạy đúng ở scripts/codelab-giai/viet-lai/, nhưng lời giải đang khoá trên web chưa ai đối chiếu. "
                      "Mở lời giải bằng tài khoản admin: khớp thì bỏ dòng cho=, không khớp thì thay lời giải bằng bản mẫu rồi bỏ.")


@de("linux-bash/build-a-directory-tree-analyzer-with-recursive-nested-array-processing", cho=CHUA_THAY_LOI_GIAI)
def _():
    def dung(vao):
        """Cùng quy tắc với tree_analyzer.sh, để kiểm chéo mà không cần bash 4."""
        cay, ra, ds = {}, [], vao.split("\n")

        def nut(t, loai, co=0):
            cay.setdefault(t, [loai, co, []])

        def xay(cha, con):
            nut(cha, "dir")
            for c in con:
                loai, t, con_lai = c.split(":", 2)
                nut(t, loai, int(con_lai) if loai == "file" else 0)
                if loai == "dir" and con_lai != "0":
                    xay(t, [f"dir:{x}:0" for x in con_lai.split("+")])
                cay[cha][2].append(t)

        def duyet(t, sau=1):
            yield t, sau
            for c in cay[t][2]:
                yield from duyet(c, sau + 1)
        while ds:
            op = ds.pop(0)
            if not op:
                continue
            goc = ds.pop(0)
            if op == "BUILD":
                con = []
                while ds and ds[0]:
                    con.append(ds.pop(0))
                xay(goc, con)
                continue
            tat = list(duyet(goc))
            tep = [t for t, _ in tat if cay[t][0] == "file"]
            if op == "COUNT_FILES":
                ra.append(len(tep))
            elif op == "TOTAL_SIZE":
                ra.append(sum(cay[t][1] for t in tep))
            elif op == "MAX_DEPTH":
                ra.append(max(s for _, s in tat))
            elif op == "FIND_NAME":
                duoi = ds.pop(0).lstrip("*")
                ra += [t for t, _ in tat if t.endswith(duoi)]
            elif op == "LIST_DEPTH":
                sau = int(ds.pop(0))
                ra += [t for t, s in tat if s == sau]
            elif op == "FIND_SIZE":
                so = int(ds.pop(0)[1:])
                ra += [t for t in tep if cay[t][1] > so]
        return "\n".join(map(str, ra))
    v1, v2 = ((VIET_LAI / f"tree_analyzer.vd{i}.txt").read_text().rstrip("\n") for i in (1, 2))
    a, b = dung(v1), dung(v2)
    assert a == "3\n280\n4\nreadme.txt" and b == "a\nf1\nb\nf2\nc\nf3\nf3"
    return {
        "problemHtml": thay(("— Creates a tree from CLI args. Each child has format <code>type:name:size</code> or <code>type:name:child1+child2+...</code> for directories.</li>",
                             "— Adds children to <code>parent</code>, and creates <code>parent</code> as a directory if it does not exist yet. A child is <code>file:NAME:SIZE</code>, <code>dir:NAME:0</code> for an empty directory, or "
                             "<code>dir:NAME:CHILD1+CHILD2+...</code> for a directory that already contains empty directories with those names. Call it again with one of those names to fill that directory.</li>"),
                            ("— Returns maximum depth of subtree (leaf = 1).</li>", "— Returns maximum depth of subtree (a node without children = 1).</li>"),
                            ("<li><code>find_by_size size_op size node</code> — Prints nodes matching size criteria. <code>size_op</code> is <code>+N</code> (greater than N), <code>-N</code> (less than N), or <code>N</code> (equals N).</li>",
                             "<li><code>find_by_size op size node</code> — Prints the files matching the size criterion. <code>op</code> is <code>+</code> (greater than), <code>-</code> (less than) or <code>=</code> (equal). Directories are never printed.</li>"),
                            ("— Prints all nodes at exactly that depth level.</li>", "— Prints all nodes at exactly that depth level. The starting node is level 1.</li>"),
                            ("<p>All functions output only the computed value or matching names.", "<p>Node names are unique in the whole tree. Names are printed in tree order: a node first, then its children in the order they were added.</p><p>All functions output only the computed value or matching names.")),
        "inputSpec": "The script reads operations from stdin until the input ends, and the tree stays in memory between them. Each operation is one line with its code, one line with a node name, and sometimes one more argument line.\n"
                     "- BUILD: the parent name, then one child per line, then an empty line\n- COUNT_NODES, COUNT_FILES, COUNT_DIRS, TOTAL_SIZE, MAX_DEPTH, CHECKSUM: the node name\n- FIND_NAME: the node name, then a glob pattern\n"
                     "- FIND_SIZE: the node name, then +N (greater than N), -N (less than N) or N (equal to N)\n- LIST_DEPTH: the node name, then the depth",
        "constraints": thay(("Node names contain only alphanumeric and dash characters (1-50 chars).", "Node names are unique and contain only letters, digits, dots and dashes (1-50 chars).")),
        "goiY.2": "For BUILD, read the type and the name of each child with IFS=:. A file ends with its size. A directory ends with 0 or with names joined by '+': split them with IFS=+ and call build_tree again to create those empty directories.",
        "maMau.1": (VIET_LAI / "tree_analyzer.starter.sh").read_text(),
        "1.input": v1, "1.output": a,
        "1.explanation": "The first BUILD creates root with the directory usr and the file readme.txt; usr already contains the empty directories lib and bin. The next two BUILD operations fill lib and bin. "
                         "There are 3 files with 50 + 200 + 30 = 280 bytes. The deepest path is root → usr → lib → core.so, 4 levels. Only readme.txt matches *.txt.",
        "2.input": v2, "2.output": b,
        "2.explanation": "All six children hang directly under root, so LIST_DEPTH 2 prints them in the order they were added: a, f1, b, f2, c, f3. FIND_SIZE +25 then prints the files larger than 25 bytes: only f3 with 30.",
    }


@de("opengl/implement-transparency-sorting-for-forward-clustered-rendering", cho=CHUA_THAY_LOI_GIAI)
def _():
    v = (VIET_LAI / "transparent_sorter.vd1.txt").read_text().rstrip("\n")
    so = v.split()
    w, h, d, tx, ty, n = map(int, so[:6])
    vat = [(int(so[6 + 6 * i]), *map(float, so[7 + 6 * i:12 + 6 * i])) for i in range(n)]
    cam = [float(x) for x in so[-3:]]
    lat = max(z + r for _, _, _, z, r, _ in vat) / d

    def o(x, co, sl):
        return max(0, min(sl - 1, int(x // co)))
    cum = {}
    for ma, x, y, z, r, _ in vat:
        cach = sum((p - q) ** 2 for p, q in zip((x, y, z), cam)) ** .5
        for i in range(o(x - r, tx, -(-w // tx)), o(x + r, tx, -(-w // tx)) + 1):
            for j in range(o(y - r, ty, -(-h // ty)), o(y + r, ty, -(-h // ty)) + 1):
                for k in range(o(z - r, lat, d), o(z + r, lat, d) + 1):
                    cum.setdefault((i, j, k), []).append((-cach, ma))
    ra = []
    for (i, j, k), ds in sorted(cum.items()):
        ra.append(f"Tile {i},{j},Z={k}: {len(ds)} object(s)")
        ra += [f"{ma} {-c:.1f}" for c, ma in sorted(ds)]
    ra = "\n".join(ra)
    assert ra == "Tile 0,0,Z=0: 1 object(s)\n0 30.0\nTile 0,0,Z=1: 2 object(s)\n2 53.7\n1 39.7\nTile 1,0,Z=1: 1 object(s)\n2 53.7"
    return {
        "problemHtml": thay(("Assign transparent objects to 3D clusters based on their bounding sphere center. A cluster is defined by tile-X, tile-Y, and tile-Z (depth slice). Each cluster stores a list of object indices.</li>",
                             "Assign transparent objects to 3D clusters. A cluster is defined by tile-X, tile-Y, and tile-Z (depth slice). Tile <code>i</code> covers <code>i*TX</code> to <code>(i+1)*TX</code> pixels, and the same goes for Y. "
                             "The depth range runs from 0 to the largest <code>z + radius</code> of all objects and is cut into <code>D</code> equal slices. An object belongs to every cluster that its bounding box, center ± radius on each axis, reaches. "
                             "Indices are clamped to the screen and to the last slice. Each cluster stores a list of object indices.</li>")),
        "outputSpec": "For each cluster that contains objects, output one line \"Tile tx,ty,Z=tz: n object(s)\", then one line per object: objID distance (its distance from the camera with 1 decimal place), far to near; equal distances by smaller ID first. "
                      "Clusters are ordered by TX, then TY, then TZ. Output 'NO_TRANSPARENT_OBJECTS' if there are no objects.",
        "constraints": thay(("1 <= numObjects <= 10000", "0 <= numObjects <= 10000"), ("objects may span multiple clusters if radius is large.", "objects may span multiple clusters. Positions and distances are in the same unit as the screen pixels.")),
        "goiY.2": "For Z-slice assignment, divide the range from 0 to the largest z + radius into D equal parts. Objects occupying multiple Z slices should be added to all affected clusters.",
        "1.input": v, "1.output": ra,
        "1.explanation": "The largest z + radius is 40 + 4 = 44, so the two depth slices are 0 to 22 and 22 to 44. Object 0 covers x 16 to 24 and z 6 to 14: tile 0,0 in slice 0, at distance sqrt(20² + 20² + 10²) = 30.0. "
                         "Object 1 covers z 26 to 34: tile 0,0 in slice 1, at distance 39.7. Object 2 covers x 28 to 36, so it reaches both tile 0,0 and tile 1,0 in slice 1, at distance 53.7. In tile 0,0 it comes before object 1 because it is farther away.",
    }
