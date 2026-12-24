"""Đợt 2: data-structures-algorithms (nửa sau) tới javascript."""
from datetime import date, timedelta
from itertools import combinations

from khung import de, thay


@de("data-structures-algorithms/select-scientific-instruments-for-space-probe")
def _():
    def giai(w, p, ds):
        ok = [s for r in range(len(ds) + 1) for s in combinations(range(len(ds)), r) if sum(ds[i][0] for i in s) <= w and sum(ds[i][1] for i in s) <= p]
        return max((sum(ds[i][2] for i in s), s) for s in ok)
    a, b = giai(10, 15, [(5, 6, 10), (4, 7, 12), (6, 8, 15)]), giai(8, 12, [(3, 4, 5), (4, 5, 6), (5, 6, 8), (2, 3, 4)])
    assert a == (27, (1, 2)) and b == (13, (0, 2))
    return {
        "2.output": str(b[0]),
        "2.explanation": "Take instruments 1 and 3: weight = 3+5 = 8, power = 4+6 = 10, value = 5+8 = 13. The next best pair, instruments 3 and 4, gives 8+4 = 12. "
                         "Any three instruments weigh at least 3+4+2 = 9, which is over the limit of 8.",
    }


@de("data-structures-algorithms/task-dependency-level-calculator")
def _():
    g = {"project_config": [], "setup": ["project_config"], "build": ["setup"], "test": ["build"], "deploy": ["test"]}

    def muc(x):
        return 1 + max(map(muc, g[x])) if g[x] else 0
    ds = [muc(x) for x in ("deploy", "setup", "project_config")]
    assert ds == [4, 1, 0]
    return {
        "1.output": "\n".join(map(str, ds)),
        "1.explanation": "project_config has no dependencies, so it is level 0. Each later task depends on the one before it: setup is level 1, build is level 2, test is level 3 and deploy is level 4. "
                         "The queries ask for deploy (4), setup (1) and project_config (0).",
    }


@de("data-structures-algorithms/treap-based-order-statistics-tree-for-dynamic-rank-queries")
def _():
    s, ra = set(), []
    for x in "I 10,I 5,I 15,I 3,I 7,K 0,K 2,C 8,R 10,D 5,K 1".split(","):
        op, v = x.split()
        v = int(v)
        if op == "I":
            s.add(v)
        elif op == "D":
            s.discard(v)
        else:
            ra.append(sorted(s)[v] if op == "K" else sum(k < v for k in s))
    assert ra == [3, 7, 3, 3, 7]
    return {
        "1.output": "\n".join(map(str, ra)),
        "1.explanation": "After the inserts the sorted keys are [3, 5, 7, 10, 15].\n- K 0: the smallest key is 3\n- K 2: the key at index 2 is 7\n- C 8: three keys are below 8 (3, 5, 7)\n"
                         "- R 10: three keys are below 10 (3, 5, 7), so its rank is 3\nAfter deleting 5 the sorted keys are [3, 7, 10, 15].\n- K 1: the key at index 1 is 7",
    }


@de("data-structures-algorithms/verify-bipartite-property-in-social-network-groupings")
def _():
    return {"constraints": thay(("Self-loops and duplicate edges may exist but do not affect bipartiteness.", "Duplicate edges may exist and change nothing. A self-loop (u u) may exist too, and it makes the graph NOT BIPARTITE.")),
            "2.explanation": "Users 0, 1 and 2 form a triangle. Give user 0 color A. User 1 is a friend of 0, so it must be B. User 2 is a friend of 1, so it must be A. "
                             "But the edge 2-0 then joins two users of color A, a conflict. A cycle of length 3 is odd, hence the graph is not bipartite."}


@de("data-structures-algorithms/verify-red-black-tree-invariants")
def _():
    def cao(t, cha="B"):
        if t is None:
            return 1
        if cha == "R" and t[1] == "R":
            return None
        a, b = cao(t[2], t[1]), cao(t[3], t[1])
        return None if a is None or a != b else a + (t[1] == "B")

    def dung(t):
        return t is None or (t[1] == "B" and cao(t) is not None)
    n = None
    kq = [dung(x) for x in (n, [5, "B", n, n], [5, "R", n, n], [5, "B", [3, "R", n, n], [7, "R", n, n]], [5, "B", [3, "R", n, n], [7, "B", n, n]],
                            [5, "B", [3, "R", n, n], [7, "R", [6, "R", n, n], n]])]
    assert kq == [True, True, False, True, False, False]
    return {
        "4.output": str(kq[3]),
        "4.explanation": "Root 5 is black and both children are red leaves. The two red nodes are siblings, not parent and child, so the red constraint holds. Every path from the root to a NIL leaf passes the same number of black nodes, so the tree is valid.",
        "5.output": str(kq[4]),
        "5.explanation": "The root is black and no two adjacent nodes are red, but the black heights differ. Going left, the path passes 5 (black) and 3 (red). Going right, it passes 5 (black) and 7 (black), one more black node, so property 5 fails.",
    }


@de("deploy-vps/implement-a-progressive-canary-release-weight-manager")
def _():
    c = 33
    return {
        "3.output": f"Canary weight set to {c}%, stable weight: {100 - c}%",
        "3.explanation": f"The weight must be an integer from 0 to 100, and stable takes the rest: 100 - {c} = {100 - c}. Both are integers and they sum to 100, so the command succeeds.",
    }


@de("domains-dns-tls/calculate-cdn-cache-hit-ratio-for-static-asset-distribution")
def _():
    kho, ra, trung, tong = {}, [], 0, 0
    for x in ("req1 logo 100 300 5000", "req2 logo 200 300 5000", "req3 banner 300 600 15000", "req4 logo 500 300 5000", "req5 banner 700 600 15000", "req6 css 800 120 8000"):
        ma, u, t, ttl, co = x.split()
        t, ttl, co = int(t), int(ttl), int(co)
        tong += co
        if kho.get(u, -1) >= t:
            ra.append(f"{ma} HIT")
            trung += co
        else:
            ra.append(f"{ma} MISS")
            kho[u] = t + ttl
    so = sum(x.endswith("HIT") for x in ra)
    assert (so, trung, tong) == (2, 20000, 53000)
    return {
        "1.output": "\n".join(ra) + f"\n\nCache hit ratio: {100 * so / 6:.2f}%\nByte hit ratio: {100 * trung / tong:.2f}%",
        "1.explanation": "req1 at t=100: Cache empty → MISS, entry stored with expiry at t=400.\nreq2 at t=200: Same URL, expiry (400) ≥ 200 → HIT.\nreq3 at t=300: New URL → MISS, entry stored with expiry at t=900.\n"
                         "req4 at t=500: Same URL as req1, but expiry (400) < 500 → expired → MISS, cache refreshed.\nreq5 at t=700: Same URL as req3, expiry (900) ≥ 700 → HIT.\nreq6 at t=800: New URL → MISS.\n\n"
                         "2 hits out of 6 requests = 33.33%.\nBytes from cache: 5000 (req2) + 15000 (req5) = 20000.\nTotal bytes: 5000 + 5000 + 15000 + 5000 + 15000 + 8000 = 53000.\nByte hit ratio: 20000 / 53000 = 37.74%.",
    }


@de("domains-dns-tls/calculate-dns-cache-expiration-and-refresh-timing")
def _():
    ttl, het, ra = {"www": 300, "mail": 600}, {}, []
    for t, n in ((0, "www"), (60, "www"), (120, "mail"), (300, "www"), (360, "www"), (610, "mail")):
        if het.get(n, 0) > t:
            ra.append("CACHED")
        else:
            ra.append("FRESH")
            het[n] = t + ttl[n]
    assert ra == ["FRESH", "CACHED", "FRESH", "FRESH", "CACHED", "CACHED"]
    return {
        "1.output": "\n".join(ra),
        "1.explanation": "The first 3 lines define the records and their TTLs.\n\nt=0, www: nothing in cache → FRESH, cached until t=300.\nt=60, www: 60 < 300 → CACHED.\nt=120, mail: first query for this name → FRESH, cached until t=720.\n"
                         "t=300, www: the TTL ends exactly now, so the entry has expired → FRESH, cached again until t=600.\nt=360, www: 360 < 600 → CACHED.\nt=610, mail: 610 < 720, with 110 seconds left → CACHED.",
    }


@de("domains-dns-tls/calculate-domain-registration-vs-renewal-cost-savings")
def _():
    def giai(ds):
        ba = {n: a + 2 * b for n, a, b in ds}
        dk, gh, tot = min((a, n) for n, a, _ in ds), min((b, n) for n, _, b in ds), min((v, n) for n, v in ba.items())
        return (f"Cheapest registration: {dk[1]} ({dk[0]:.2f})\nCheapest renewal: {gh[1]} ({gh[0]:.2f})\nBest 3-year value: {tot[1]} ({tot[0]:.2f})\n"
                f"Savings potential: {max(ba.values()) - tot[0]:.2f}")
    a = giai([("GoDaddy", 9.99, 14.99), ("Namecheap", 11.99, 10.99), ("Cloudflare", 7.5, 5.5)])
    b = giai([("Dynadot", 8.95, 12.5), ("Porkbun", 6.99, 9.99), ("Hover", 12, 11), ("Google Domains", 12, 12)])
    assert a.endswith("(18.50)\nSavings potential: 21.47") and b.endswith("(26.97)\nSavings potential: 9.03")
    return {
        "1.output": a,
        "1.explanation": "Cloudflare has the lowest registration (7.50) and renewal (5.50). Three years cost one registration and two renewals: Cloudflare 7.50 + 5.50 + 5.50 = 18.50, Namecheap 11.99 + 10.99 + 10.99 = 33.97, "
                         "GoDaddy 9.99 + 14.99 + 14.99 = 39.97. Savings = 39.97 - 18.50 = 21.47.",
        "2.output": b,
        "2.explanation": "Porkbun wins all categories. The 3-year costs are Porkbun 26.97, Dynadot 33.95, Hover 34.00 and Google Domains 36.00. Savings = 36.00 - 26.97 = 9.03.",
    }


@de("domains-dns-tls/calculate-domain-transfer-eligibility-and-estimated-completion-date")
def _():
    nay = date(2024, 6, 15)

    def giai(ten, moc, het):
        mo = moc + timedelta(60)
        if (het - nay).days < 60:
            mo = max(mo, het + timedelta(60))
        if mo > nay:
            return f"DOMAIN: {ten} | ELIGIBLE: NO | Wait {(mo - nay).days} days until {mo}"
        return f"DOMAIN: {ten} | ELIGIBLE: YES | Transfer eligible. Estimated completion: {nay + timedelta(6)}"
    assert giai("example.com", date(2023, 1, 1), date(2025, 1, 1)).endswith("YES | Transfer eligible. Estimated completion: 2024-06-21")
    b, c, e = giai("oldsite.org", date(2024, 5, 1), date(2024, 12, 1)), giai("expiring.net", date(2023, 1, 15), date(2024, 7, 1)), giai("newdomain.io", date(2024, 5, 20), date(2026, 5, 20))
    assert "Wait 15 days until 2024-06-30" in b and "Wait 76 days until 2024-08-30" in c and "Wait 34 days until 2024-07-19" in e
    return {
        "problemHtml": thay(("<strong>cannot transfer</strong> within 60 days of an intended expiration date.", "<strong>cannot transfer</strong> within 60 days of an intended expiration date. If the expiration is less than 60 days away, the domain must wait until 60 days after the expiration date.")),
        "2.input": "oldsite.org|2023-05-01|2024-05-01|2024-12-01|YES", "2.output": b,
        "2.explanation": "The last transfer was on May 1, 2024, and 60 days later is June 30, 2024. That is 15 days after June 15. The expiration in December is more than 60 days away, so it does not block anything.",
        "3.output": c,
        "3.explanation": "The last transfer in January 2023 is more than 60 days ago. But the domain expires on July 1, only 16 days after June 15, so it must wait until 60 days after the expiration: July 1 + 60 days = August 30, which is 76 days after June 15.",
        "4.output": e,
        "4.explanation": "The domain was never transferred, so the 60 days count from the registration date: May 20 + 60 days = July 19, which is 34 days after June 15.",
    }


@de("domains-dns-tls/debug-dmarc-alignment-failures-in-multi-domain-email-architectures")
def _():
    return {
        "constraints": thay(("- Organizational domain calculation matters: sub.example.com is its own organizational domain, example.com is the org domain for subdomains\n- When fo=1, DMARC passes if ANY mechanism passes with alignment\n- DKIM d= domain must exactly match or be a subdomain of From domain for alignment",
                             "- Organizational domain: example.com is the organizational domain of itself and of all its subdomains, such as sub.example.com\n- Relaxed alignment: the two domains have the same organizational domain. Strict alignment: the two domains are identical\n"
                             "- DMARC passes if at least one mechanism passes and is aligned. The fo tag only chooses when failure reports are sent, it does not change the result\n- DKIM alignment compares the d= domain with the From domain")),
        "goiY.4": "DMARC passes if EITHER aligned SPF OR aligned DKIM passes, even if the other mechanism fails. The fo tag does not take part in this decision: it only tells receivers when to send a failure report.",
        "2.output": "Case 0: SPF=pass DKIM=pass DMARC=fail - Both checks pass for thirdparty.com, but neither SPF nor DKIM is aligned with example.com",
        "2.explanation": "SPF and DKIM both pass, but for the domain thirdparty.com. The From domain is example.com. Relaxed alignment only accepts domains that share the same organizational domain, and thirdparty.com does not, "
                         "so neither mechanism is aligned. DMARC needs at least one aligned pass, so it fails.",
    }


@de("domains-dns-tls/simulate-stale-while-revalidate-cache-behavior")
def _():
    luc, tuoi, cu, d = 1000, 3600, 1800, 5
    ra, xong = [], None
    for i, t in enumerate((1050, 4700, 4702, 4710), 1):
        if t < luc + tuoi:
            k = "FRESH"
        elif t >= luc + tuoi + cu:
            k = "MISS blocking"
        elif xong is None:
            k, xong = "STALE revalidationStarted", t + d
        else:
            k = "STALE revalidating" if t < xong else "STALE revalidated"
        ra.append(f"Request {i}: {k}")
    return {
        "constraints": thay(("- Only one revalidation can be in progress at a time", "- Only one revalidation can be in progress at a time\n- The two boundaries never move: they are always counted from cachedAt, even after a revalidation finishes. "
                             "A request exactly at cachedAt + maxAge is STALE, a request exactly at cachedAt + maxAge + swrValue is MISS\n- A finished revalidation is reported once: the first STALE request after it prints \"revalidated\". The next STALE request starts a new revalidation")),
        "1.input": "1000 3600 1800\n5\n4\n1050\n4700\n4702\n4710", "1.output": "\n".join(ra),
        "1.explanation": "The resource is cached at t=1000. It is fresh until 1000 + 3600 = 4600 and may be served stale until 4600 + 1800 = 6400.\n\nRequest 1 (t=1050): before 4600 → FRESH.\n"
                         "Request 2 (t=4700): inside the stale window and nothing is running → STALE, and a revalidation starts. It ends at 4700 + 5 = 4705.\nRequest 3 (t=4702): the revalidation is still running → STALE revalidating.\n"
                         "Request 4 (t=4710): the revalidation ended at 4705 → STALE revalidated.\n\nWithout any request in the stale window, a request after t=6400 would be MISS blocking.",
    }


@de("fastapi/test-shipping-cost-calculator-with-parametrized-test-cases")
def _():
    c = 20 * (1 + 10 * 0.5) * 1.5 + 15
    return {
        "2.output": '{"cost": %s, "breakdown": {"base_rate": 20.0, "weight_charge": 100.0, "service_multiplier": 1.5, "fragile_surcharge": 15}}' % c,
        "2.explanation": f"Base rate 20, weight factor 1 + 10*0.5 = 6, so 20*6 = 120. Express multiplies by 1.5: 120*1.5 = 180. The fragile surcharge adds 15, so the total is {c}.",
    }


@de("git/implement-custom-repository-access-control-lists-using-update-hooks")
def _():
    return {
        "5.output": "Push allowed (bob is in admin group, release/v1.2 matches release/*)",
        "5.explanation": "release/v1.2 matches the pattern 'release/*', which is listed under protected. The [acl] line 'protected = admin' lets the admin group push, and bob is in [users] as admin, so the push is allowed.",
    }


@de("go/build-a-csv-log-analyzer")
def _():
    ds = [("/api/users", 45), ("/api/users", 120), ("/api/users", 55), ("/api/slow", 1500), ("/api/slow", 2000), ("/api/users/1", 30), ("/api/users", 200)]
    nhom = {}
    for p, t in ds:
        nhom.setdefault(p, []).append(t)
    xep = sorted(((sum(v) / len(v), p) for p, v in nhom.items()), reverse=True)
    tb = sum(t for _, t in ds) / len(ds)
    assert f"{tb:.2f}" == "564.29" and xep[1] == (105, "/api/users")
    return {
        "1.output": "=== Log Analysis Report ===\nTotal Requests: 7\n\nRequests by Method:\n  GET: 5\n  POST: 1\n  DELETE: 1\n\n"
                    f"Average Response Time: {tb:.2f} ms\n\nSlow Requests (>1000ms): 2\n\nError Rate: {200 / 7:.2f}%\n\nTop 5 Slowest Endpoints:\n"
                    + "".join(f"  {i}. {p} - avg {v:.2f} ms\n" for i, (v, p) in enumerate(xep, 1)) + "\n=== End of Report ===",
        "1.explanation": "All 7 rows are valid: 5 GET, 1 POST, 1 DELETE. Average response time = (45+120+55+1500+2000+30+200)/7 = 3950/7 = 564.29 ms. Two requests are slower than 1000 ms (1500 and 2000). "
                         "Two return errors (404 and 500), so the error rate is 2/7 = 28.57%. Average per path: /api/slow 1750 ms, /api/users (45+120+55+200)/4 = 105 ms, /api/users/1 30 ms.",
    }


@de("go/build-a-csv-sales-data-analyzer")
def _():
    a, b, c = 10 * 25.5, 5 * 100, 3 * 25.5
    t = a + b + c
    assert t == 831.5 and a + c == 331.5
    return {
        "1.output": f"Sales Summary Report\n====================\nTotal Records: 3\nTotal Revenue: ${t:.2f}\nAverage Sale Amount: ${t / 3:.2f}\nTop Product: Gadget B ($500.00)\n"
                    f"Daily Breakdown:\n  2024-01-15: 2 sales, ${a + b:.2f}\n  2024-01-16: 1 sales, ${c:.2f}",
        "1.explanation": "The three rows are worth 10*25.50 = 255.00, 5*100.00 = 500.00 and 3*25.50 = 76.50. Total revenue = 831.50, average = 831.50/3 = 277.17. "
                         "Gadget B earned 500.00, more than Widget A with 255.00 + 76.50 = 331.50. January 15 has two sales: 255.00 + 500.00 = 755.00.",
    }


@de("go/build-a-multi-stage-data-processing-pipeline")
def _():
    a = [x * x for x in range(1, 11) if x * x > 10]
    return {
        "outputSpec": "A slice of integers containing only the squared values greater than the threshold (default 10). For input [1,2,3,4,5,6,7,8,9,10] with threshold 10, output should be [" + ",".join(map(str, a)) + "].",
        "1.output": "[" + " ".join(map(str, a)) + "]",
        "1.explanation": "The generator emits 1 to 10. The squarer produces 1, 4, 9, 16, 25, 36, 49, 64, 81 and 100. The filter keeps only values greater than 10, so 1, 4 and 9 are dropped.",
    }


@de("go/implement-http-request-timeout-handler")
def _():
    q = "distributedsystems"
    ms = 500 + 100 * len(q)
    assert ms > 2000
    return {
        "4.input": f"GET /search?q={q}",
        "4.explanation": f"The query has {len(q)} characters, so the search takes 500ms + {len(q)}*100ms = {ms}ms. That is over the 2s timeout, so 504 is returned.",
    }


@de("go/text-statistics-analyzer-with-variadic-functions")
def _():
    def giai(*d):
        tu = " ".join(d).split()
        c = sum(map(len, tu))
        return len(tu), c, f"Word Count: {len(tu)}\nChar Count: {c}\nLine Count: {len(d)}\nAverage Word Length: {c / len(tu):.2f}\nAnalysis complete."
    a, b = giai("The quick brown fox", "jumps over"), giai("Go is awesome", "Learn functions")
    assert a[:2] == (6, 25) and b[:2] == (5, 25)
    return {
        "2.output": a[2],
        "2.explanation": "Line 1 has 4 words with 3 + 5 + 5 + 3 = 16 characters. Line 2 has 2 words with 5 + 4 = 9 characters. Total: 6 words and 25 characters. Average = 25/6 = 4.17.",
        "3.output": b[2],
    }


@de("graphql/build-a-configurable-analytics-dashboard-query")
def _():
    return {"2.explanation": "Each analytics section follows its own variable. @skip(if: $skipAdminFields) removes a field only when the variable is true. Here it is false, so the plan field stays in the response."}


@de("graphql/implement-field-weighted-query-cost-scoring")
def _():
    a, b = 1 + 3 * 5 + 1 * 5, 1 + 2 + 1
    assert 1 + 1 + 2 + 3 * 5 + 1 * 5 + 2 * 5 == 34      # đúng như số ghi sẵn trong mã mẫu của đề
    return {
        "problemHtml": thay(("<li><strong>List fields with limit arguments</strong>: Base cost multiplied by the limit value</li>",
                             "<li><strong>List fields with limit arguments</strong>: Base cost multiplied by the limit value. The subfields selected inside the list are read once per item, so their cost is multiplied by the same limit</li>")),
        "2.output": str(a),
        "2.explanation": f"users costs 1. posts costs 3 and has limit 5, so it counts 3*5 = 15. title costs 1 and is read once for each of the 5 posts, so it adds 1*5 = 5. Total: 1 + 15 + 5 = {a}.",
        "3.output": str(b),
        "3.explanation": f"users: 1 + friends: 2 + friends.name: 1 = {b} total. The cost map also lists User.name, but this query does not ask for it.",
    }


@de("graphql/implement-graphql-query-complexity-analyzer-and-limiter")
def _():
    gia = {"user": 1, "user.posts": 5, "user.posts.title": 5, "user.posts.comments": 5 * 3, "user.posts.comments.id": 5 * 3}
    t = 1 + 5 * (1 + 1 + 3 * (1 + 1))
    assert sum(gia.values()) == t == 41
    return {
        "2.input": "Query: { user { posts { title comments { id } } } }, where posts has listSize 5 and comments has listSize 3.",
        "2.output": "{ complexity: %d, allowed: true, exceedsBy: 0, breakdown: [%s] }" % (t, ",".join('{"path":"%s","cost":%d}' % x for x in gia.items())),
        "2.explanation": "Work from the inside out. One comment costs 1 + 1 (id) = 2, so 3 comments cost 6. One post costs 1 + 1 (title) + 6 = 8, so 5 posts cost 40. Adding 1 for user gives 41. "
                         "In the breakdown, a field inside a list is counted once per item: comments appears 5 × 3 = 15 times.",
    }


@de("graphql/implement-query-cost-analysis-and-depth-limiting-for-graphql")
def _():
    n, s = 7, 6
    return {
        "3.output": f"{{ depth: {s}, totalFields: {n}, cost: {n * s}, isAllowed: true }}",
        "3.explanation": f"The fields are users, posts, comments, author, name, firstName and lastName: {n} in total. The deepest path has {s} levels, because firstName and lastName share the last one. Cost = {n} * {s} = {n * s}.",
        "4.input": "query with 60 root fields",
        "4.output": "{ depth: 1, totalFields: 60, cost: 60, isAllowed: false }",
        "4.explanation": "Depth 1 and cost 60*1 = 60 are both within their limits, but 60 fields exceed maxFields (50), so isAllowed is false.",
    }


@de("javascript/build-a-fibonacci-sequence-analyzer-with-search")
def _():
    d = [0, 1, 1, 2, 3, 5, 8]
    assert (sum(d), round(sum(d) / 7, 2), sum(x % 2 == 0 for x in d)) == (20, 2.86, 3)
    return {"4.explanation": "The sum is 20 and the average is 20/7 ≈ 2.86. The largest value is 8 and the smallest is 0. The even numbers are 0, 2 and 8 (3 of them); the odd numbers are 1, 1, 3 and 5 (4 of them)."}
