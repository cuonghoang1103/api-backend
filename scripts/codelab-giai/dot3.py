"""Đợt 3: javascript tới rest-apis, cùng TOTP của aspnet-core."""
import base64
import hashlib
import hmac
import math
import struct
from datetime import date

from khung import de, thay


@de("aspnet-core/implement-totp-two-factor-authentication-service")
def _():
    khoa = base64.b32decode("JBSWY3DPEHPK3PXP")
    h = hmac.new(khoa, struct.pack(">Q", 1234567890 // 30), hashlib.sha1).digest()
    o = h[-1] & 15
    ma = f"{(struct.unpack('>I', h[o:o + 4])[0] & 0x7fffffff) % 10 ** 6:06d}"
    return {
        "1.output": f'Code: "{ma}"',
        "1.explanation": f"Given a known secret and timestamp, the TOTP algorithm produces a deterministic 6-digit code. The time step is 1234567890 / 30 = 41152263. HMAC-SHA1 of that counter with the secret JBSWY3DPEHPK3PXP, "
                         f"cut down to 6 digits as RFC 4226 describes, gives {ma}. Your implementation must pass this known-answer test.",
    }


@de("javascript/product-inventory-report-generator")
def _():
    a, b = 23 * 29.99, 50 * 99.99
    t = round(a + b, 2)
    assert t == 5689.27
    return {
        "1.output": '{"products":[{"id":1,"name":"Widget A","totalStock":23,"averageMonthlySales":107.5,"reorderStatus":"low"},{"id":3,"name":"Gadget X","totalStock":50,"averageMonthlySales":30,"reorderStatus":"adequate"}],'
                    f'"category":"electronics","totalProducts":2,"criticalCount":0,"totalValue":{t}}}',
        "1.explanation": f"Widget A (23 in stock) and Gadget X (50) pass the minStock=10 filter. Widget B has only 3, so it is excluded. The results are sorted by totalStock ascending. totalValue = (23*29.99) + (50*99.99) = {a:.2f} + {b:.2f} = {t}.",
    }


@de("javascript/robot-path-navigator-through-grid-obstacles")
def _():
    def di(g, toi_da):
        x, y = next((i, j) for i, h in enumerate(g) for j, v in enumerate(h) if v == 4)
        qua, duong = {(x, y)}, []
        while len(duong) < toi_da:
            for ten, a, b in (("right", 0, 1), ("down", 1, 0), ("left", 0, -1), ("up", -1, 0)):
                i, j = x + a, y + b
                if 0 <= i < len(g) and 0 <= j < len(g[0]) and g[i][j] not in (1, 2) and (i, j) not in qua:
                    break
            else:
                return False, duong
            x, y = i, j
            qua.add((x, y))
            duong.append(ten)
            if g[x][y] == 3:
                return True, duong
        return False, duong

    def viet(kq):
        return "{ reached: %s, stepsTaken: %d, path: [%s] }" % (str(kq[0]).lower(), len(kq[1]), ", ".join(f"'{x}'" for x in kq[1]))
    a, b, c = di([[4, 0, 1], [2, 0, 0], [1, 0, 3]], 10), di([[4, 1, 0], [1, 0, 0], [0, 0, 3]], 5), di([[4, 0, 0], [1, 1, 0], [0, 0, 3]], 10)
    assert a[1] == ["right", "down", "right", "down"] and b == (False, []) and c[1] == ["right", "right", "down", "down"]
    return {
        "1.output": viet(a),
        "1.explanation": "The robot starts at (0,0). Right is free, so it moves to (0,1). There, right is a wall, so it goes down to (1,1). Right is free again: (1,2). Then right is out of bounds, so it goes down to (2,2), which is the target.",
        "2.input": "grid = [[4, 1, 0], [1, 0, 0], [0, 0, 3]], maxSteps = 5", "2.output": viet(b),
        "2.explanation": "The robot starts at (0,0). Right is a wall, down is a wall, left and up are out of bounds. There is no valid move, so it stops at once with 0 steps.",
        "3.output": viet(c),
        "3.explanation": "Right has the highest priority, so the robot moves right twice to (0,2). There, right is out of bounds, so it goes down to (1,2) and down again to (2,2), which is the target.",
    }


@de("kotlin/build-a-transaction-analytics-engine-with-higher-order-functions")
def _():
    ds = [("acc1", 100.0, "groceries"), ("acc1", -50.0, "groceries"), ("acc2", 200.0, "salary"), ("acc2", -80.0, "entertainment"), ("acc1", -30.0, "entertainment")]
    so = {a: sum(x for b, x, _ in ds if a == b) for a in ("acc1", "acc2")}
    assert sum(x for *_, x, c in ds if c == "entertainment") == -110
    lon = sorted((x for _, x, _ in ds if abs(x) > 50), reverse=True)
    assert lon == [200, 100, -80]
    return {
        "problemHtml": thay(("calculating net balance (credits minus debits) per account ID.", "calculating net balance (credits minus debits) per account ID. Debits are stored as negative amounts, so the balance is the sum of the signed amounts."),
                            ("Returns transactions above a threshold amount, sorted descending.", "Returns transactions whose absolute amount is above a threshold, sorted by amount from largest to smallest.")),
        "1.input": 'val transactions = listOf(\n    Transaction("acc1", 100.0, "groceries", true),\n    Transaction("acc1", -50.0, "groceries", false),\n    Transaction("acc2", 200.0, "salary", true),\n'
                   '    Transaction("acc2", -80.0, "entertainment", false),\n    Transaction("acc1", -30.0, "entertainment", false)\n)\ntotalByCategory(transactions)',
        "2.output": "{acc1=%s, acc2=%s}" % (so["acc1"], so["acc2"]),
        "2.explanation": "Debits are stored as negative amounts, so the balance is a plain sum. acc1: 100 + (-50) + (-30) = 20; acc2: 200 + (-80) = 120.",
        "3.output": "[Transaction(acc2, 200.0, salary, true), Transaction(acc1, 100.0, groceries, true), Transaction(acc2, -80.0, entertainment, false)]",
        "3.explanation": "Keeps the transactions whose absolute amount is above 50. The debit of -80 counts, because |-80| = 80. The debit of -50 does not, because 50 is not above 50. The result is sorted by amount: 200, 100, -80.",
    }


@de("media-processing/build-a-ffmpeg-video-throughput-analyzer")
def _():
    f = 100 / (100 / 1000)
    return {
        "1.output": f"getThroughput() returns: {f:.1f} (100 frames / 0.1 seconds)",
        "1.explanation": f"The two operations overlap, so throughput uses wall-clock time, from the first start to the last end. That is 100ms = 0.1s, not 100ms + 50ms. 100 frames / 0.1s = {f:.0f} frames per second.",
    }


@de("media-processing/center-crop-user-avatar-to-target-aspect-ratio")
def _():
    w, h = 1600, 900
    k = min(w // 4, h // 3)
    r, c = 4 * k, 3 * k
    assert (r, c, (w - r) // 2, (h - c) // 2) == (1200, 900, 200, 0)
    return {
        "3.input": f'Input: {w}x{h} image, targetRatio: "4:3"\nOutput: {r}x{c} image, left: {(w - r) // 2}, top: {(h - c) // 2}',
        "3.explanation": "The image is wider than 4:3, so the height is the limit. Crop height = 900 and crop width = 900 × 4/3 = 1200. To center: (1600-1200)/2 = 200 pixels from the left, 0 from the top.",
    }


@de("object-storage-s3/build-an-s3-budget-alert-system")
def _():
    gb = 1024 ** 3

    def giai(ngan, ds, ngay):
        c = sum(b / gb * g for b, g in ds)
        return round(c, 2), round(c / ngay * 30, 2), round(100 * c / ngan, 1)
    a = giai(100, [(1073741824, 0.023)], 15)
    b = giai(50, [(2147483648000, 0.023), (1073741824, 0.004)], 10)
    assert a == (0.02, 0.05, 0.0) and b == (46.0, 138.01, 92.0)
    return {
        "1.output": "0.02\n0.05\n0\nOK",
        "1.explanation": "1073741824 bytes = 1 GB. Current cost: 1 * $0.023 = $0.023, shown as 0.02. Projected: $0.023 / 15 * 30 = $0.046, shown as 0.05. "
                         "Utilization: 0.023 / 100 * 100 is about 0.02%, which rounds to 0 with one decimal. It is below 70%, so the alert level is OK.",
        "2.input": "const system = new BudgetAlertSystem(50);\nsystem.addStorage('Standard', 2147483648000, 30, 10); // 2000 GB\nsystem.addStorage('Glacier', 1073741824, 30, 10); // 1 GB\nconsole.log(system.getAlertLevel());\nconsole.log(system.getProjectedCost());",
        "2.output": f"CRITICAL\n{b[1]}",
        "2.explanation": "2000 GB of Standard cost 2000 * $0.023 = $46.00 and 1 GB of Glacier costs $0.004, so the current cost is $46.004. Utilization: 46.004 / 50 * 100 = 92.0%, between 90% and 100%, so the level is CRITICAL. "
                         "Projected: $46.004 / 10 * 30 = $138.01.",
    }


@de("object-storage-s3/implement-client-side-file-validation-for-direct-browser-uploads")
def _():
    return {
        "3.input": "File { name: 'hack.jpg', type: 'application/octet-stream', size: 1024 }, config { extensions: ['jpg','png'], mimeTypes: ['image/jpeg','image/png'], minSize: 1000, maxSize: 5000000 }",
        "3.explanation": "The name ends in .jpg, so the extension check passes. The MIME type application/octet-stream is not in the allowed list, so validation stops there. A renamed file like this is why checking the extension alone is not enough.",
    }


@de("observability-monitoring/implement-alert-slo-compliance-tracker")
def _():
    cua, xau = 7 * 24 * 3600 * 1000, (3000 - 1000) * 4
    dot, con = xau / cua / 0.001, round(cua * 0.001) - xau
    assert f"{dot:.4f}" == "0.0132" and con == 596800
    return {
        "1.output": f"{{mttd:1000, mttr:2000, burnRate:{dot:.4f}, errorBudgetRemaining:{con}, sloStatus:'HEALTHY', totalAlerts:1}}",
        "1.explanation": "Time to acknowledge = 2000-1000 = 1000ms, time to resolve = 3000-1000 = 2000ms. The window is 7 days = 604800000ms, and a 99.9% target allows 0.1% of it: 604800ms. "
                         f"The alert is CRITICAL, so its 2000ms count 4 times: 8000ms. Burn rate = (8000 / 604800000) / 0.001 ≈ {dot:.4f}. Budget left = 604800 - 8000 = {con}ms. The burn rate is below 1, so the status is HEALTHY.",
    }


@de("observability-monitoring/implement-slo-calculator-with-error-budget-tracking")
def _():
    t = 30 * 1440

    def giai(slo, xuong):
        up, con = 100 * (t - xuong) / t, t * (100 - slo) / 100 - xuong
        return f"Uptime: {up:.2f}%, Error Budget: {con:.1f} minutes, Status: {'healthy' if up >= slo else 'at_risk' if up >= slo - 0.1 else 'breached'}"
    a, c = giai(99.9, 1440), giai(99.5, 720 * 0.5)
    assert a.startswith("Uptime: 96.67%, Error Budget: -1396.8") and c.startswith("Uptime: 99.17%, Error Budget: -144.0")
    return {
        "1.output": a,
        "1.explanation": "30 days = 43200 minutes, and a 99.9% target allows 43.2 minutes of downtime. One day of critical downtime counts in full: 1440 minutes. Error budget = 43.2 - 1440 = -1396.8 minutes; a negative number means the budget is gone. "
                         "Uptime = (43200 - 1440) / 43200 = 96.67%, far below the target, so the status is breached.",
        "3.output": c,
        "3.explanation": "Half a day is 720 minutes, and major severity counts 50%, so 360 minutes are consumed. The window has 43200 minutes and a 99.5% target allows 216 of them. Error budget = 216 - 360 = -144 minutes. Uptime = (43200 - 360) / 43200 = 99.17%, so the status is breached.",
    }


@de("opengl/force-edge-tessellation-parity-for-crack-free-adjacent-patches")
def _():
    a, b = 5, 4
    n = b + 1 if (a - b) % 2 else b
    assert n == a
    return {
        "problemHtml": thay(("<p>When two patches with different requested tessellation factors share an edge, the shared edge must use the same subdivision count on both sides, eliminating T-junctions and cracks.</p>",
                             "<p>When two patches with different requested tessellation factors share an edge, the two factors of that edge must have the same parity after the correction. Factors that already have the same parity are left alone.</p>"
                             "<p>Parity is only the first half of a crack-free edge: 3 and 5 are both odd, but they still split the edge differently. A real engine then gives both sides the same factor, for example the higher one. That second step is not part of this exercise.</p>")),
        "1.input": "Patch A requests TF=[4,5,6,7] (edges 0-3), adjacent patch on edge 1 requests TF=4",
        "1.output": "Shared edge 1: the neighbor's TF=4 is raised to 5, patch A keeps TF=5, so both sides use 5 segments",
        "1.explanation": "Patch A asks for 5 on edge 1 (odd) and the neighbor asks for 4 (even). The lower factor goes up to the next value with the same parity as the higher one: 4 becomes 5. Both patches then split the edge into 5 segments, so their vertices line up.",
    }


@de("opengl/implement-ggx-normal-distribution-function")
def _():
    a = 0.3 * 0.3
    d = 0.707 / math.hypot(0.707, 0.707)
    v = a * a / (math.pi * (d * d * (a * a - 1) + 1) ** 2)
    assert f"{v:.6f}" == "0.010148", v
    return {
        "1.input": "0.3\n0.0 1.0 0.0\n0.0 0.707 0.707",
        "1.output": f"{v:.6f}",
        "1.explanation": "roughness = 0.3, so α = 0.09 and α² = 0.0081. After normalizing, the half-vector is (0, 0.7071, 0.7071) and dot(N,H) = 0.7071, whose square is 0.5. "
                         f"The bracket is 0.5 × (0.0081 - 1) + 1 = 0.50405. D = 0.0081 / (π × 0.50405²) = 0.0081 / 0.79817 ≈ {v:.6f}.",
    }


@de("opengl/implement-hdr-tone-mapping-operators-for-pbr-rendering")
def _():
    def rh(x, w):
        return min(1, x * (1 + x / w ** 2) / (1 + x))

    def aces(x):
        return min(1, x * (2.51 * x + 0.03) / (x * (2.43 * x + 0.59) + 0.14))

    def hable(x):
        a, b, c, d, e, f = 0.22, 0.30, 0.10, 0.20, 0.01, 0.30      # hệ số trong mã mẫu của đề
        return (x * (a * x + c * b) + d * e) / (x * (a * x + b) + d * f) - e / f
    b = [rh(2 ** 1 * x, 4) for x in (0.5, 1, 2)]
    c, u = aces(1), hable(0.18) / hable(1)
    assert [f"{x:.3f}" for x in b] == ["0.531", "0.750", "1.000"] and f"{c:.3f}" == "0.804" and f"{u:.3f}" == "0.216", u

    def ba(*x):
        return "(" + ", ".join(f"{v:.3f}" for v in x) + ")"
    return {
        "problemHtml": thay(("<li><strong>ACES Filmic</strong> (Academy Color Encoding System): Industry-standard filmic curve</li>",
                             "<li><strong>ACES Filmic</strong> (Academy Color Encoding System), the common fitted curve: <code>Ldr = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14)</code></li>"),
                            ("<li><strong>Uncharted 2</strong> (Hable): Cinematic filmic operator with shoulder and toe</li>",
                             "<li><strong>Uncharted 2</strong> (Hable): <code>f(x) = ((x * (A*x + C*B) + D*E) / (x * (A*x + B) + D*F)) - E/F</code> with A=0.22, B=0.30, C=0.10, D=0.20, E=0.01, F=0.30, then <code>Ldr = f(x) / f(white)</code></li>"),
                            ("<li>An <strong>exposure-based luminance computation</strong> from HDR color</li>",
                             "<li>An <strong>exposure-based luminance computation</strong> from HDR color. Exposure is given in stops: <code>x = HDR * 2^exposure</code>, so exposure 0 changes nothing</li>")),
        "goiY.3": "ACES uses a filmic curve with an S shape. Apply (x*(2.51*x + 0.03)) / (x*(2.43*x + 0.59) + 0.14) to each channel, then clamp the result.",
        "1.input": "operator=REINHARD, exposure=0.0, whitePoint=1.0, HDR=(2.0, 4.0, 8.0)",
        "1.explanation": "Exposure 0 multiplies by 2^0 = 1, so nothing changes. Reinhard: 2/(1+2) = 0.667, 4/(1+4) = 0.800, 8/(1+8) = 0.889. All examples show the values before gamma correction.",
        "2.input": "operator=REINHARD_EXT, exposure=1.0, whitePoint=4.0, HDR=(0.5, 1.0, 2.0)",
        "2.output": ba(*b),
        "2.explanation": "Exposure comes first: (0.5, 1, 2) × 2^1 = (1, 2, 4). Then L × (1 + L/W²) / (1 + L) with W² = 16. For 1: 1 × 1.0625 / 2 = 0.531. For 2: 2 × 1.125 / 3 = 0.750. For 4: 4 × 1.25 / 5 = 1.000, because 4 is exactly the white point.",
        "3.input": "operator=ACES, exposure=0.0, whitePoint=1.0, HDR=(1.0, 1.0, 1.0)",
        "3.output": ba(c, c, c),
        "3.explanation": "For x = 1 the ACES curve gives (2.51 + 0.03) / (2.43 + 0.59 + 0.14) = 2.54 / 3.16 = 0.804.",
        "4.input": "operator=UNCHARTED2, exposure=0.0, whitePoint=1.0, HDR=(0.18, 0.18, 0.18)",
        "4.output": ba(u, u, u),
        "4.explanation": "For x = 0.18 the curve gives about 0.0866, for the white point 1.0 it gives about 0.4011, and 0.0866 / 0.4011 ≈ 0.216.",
    }


@de("opengl/implement-point-light-attenuation")
def _():
    v = 1 / (1 + 0.09 * 5 + 0.032 * 25)
    s = f"{v:.2f}"
    return {
        "1.output": f"attenuation = {s}, lightContribution = vec3({s}, {s}, {s}) for white light",
        "1.explanation": f"distance = sqrt(9+16+0) = 5. attenuation = 1/(1 + 0.09*5 + 0.032*25) = 1/(1 + 0.45 + 0.8) = 1/2.25 ≈ {s}. Multiplying white light (1,1,1) by it gives ({s}, {s}, {s}).",
    }


@de("payment-integration/implement-bank-statement-reconciliation-engine")
def _():
    assert abs((date(2024, 1, 18) - date(2024, 1, 16)).days) <= 3 and (date(2024, 2, 4) - date(2024, 2, 1)).days == 3
    return {
        "1.output": f"Matched: [['L1','B1'], ['L2','B2']], UnmatchedLedger: [], UnmatchedBank: [], Summary: {{matched:2 (${100 + 250.5:.2f}), unmatched_ledger:0 ($0), unmatched_bank:0 ($0)}}",
        "1.explanation": "L1 matches B1 exactly (same reference, amount and date). L2 and B2 have the same reference and amount, and their dates are 2 days apart, within the 3-day tolerance, so they match too. Nothing is left over.",
        "2.input": "Ledger: [{id:'L1', reference:'PAY-100', amount:500.00, date:'2024-02-01'}]\nBank: [{id:'B1', reference:'PAY-099', amount:500.00, date:'2024-02-01'}, {id:'B2', reference:'PAY-100', amount:500.00, date:'2024-02-04'}]",
        "2.explanation": "L1 matches B2: the reference 'PAY-100' and the amount 500.00 are the same, and the dates are 3 days apart, exactly at the 3-day tolerance. B1 has the same amount but a different reference, so it stays unmatched.",
    }


@de("payment-integration/implement-partial-refund-calculator-for-order-items")
def _():
    def giai(ma, sl, gia, thue, giam, n):
        g = giam / sl * n
        s = gia * n - g
        return f"{{itemId:'{ma}', refundedQuantity:{n}, subtotalRefund:{s:.2f}, taxRefund:{s * thue:.2f}, discountReversal:{g:.2f}, totalRefund:{s * (1 + thue):.2f}}}"
    a, b = giai("A1", 5, 20, 0.1, 5, 2), giai("B2", 4, 25, 0.08, 10, 1)
    assert "totalRefund:41.80" in a and "totalRefund:24.30" in b
    return {
        "problemHtml": thay(("  grandTotalRefund: number;\n}</code></pre>", "  grandTotalRefund: number;\n}</code></pre><p><code>discountReversal</code> is the share of the discount that belongs to the returned units. "
                             "<code>subtotalRefund</code> is the price of the returned units minus that share. Tax is calculated on <code>subtotalRefund</code>, and <code>totalRefund = subtotalRefund + taxRefund</code>.</p>")),
        "1.output": a,
        "1.explanation": "Two units cost 2 * 20 = 40.00. The discount of 5.00 covers 5 units, so 1.00 per unit and 2.00 for the two returned units. The customer really paid 40.00 - 2.00 = 38.00 for them, and that is subtotalRefund. Tax: 38.00 * 0.10 = 3.80. Total: 38.00 + 3.80 = 41.80.",
        "2.output": b,
        "2.explanation": "One unit costs 25.00 and carries a quarter of the 10.00 discount: 2.50. So subtotalRefund = 25.00 - 2.50 = 22.50. Tax: 22.50 * 0.08 = 1.80. Total: 22.50 + 1.80 = 24.30.",
    }


@de("payment-integration/implement-period-end-closing-entries-processor")
def _():
    tk = {"A1": 150000, "A2": 50000, "L1": 30000, "E1": 80000, "RE": 20000, "R1": 80000, "R2": 40000, "X1": 30000, "X2": 20000}
    assert tk["A1"] + tk["A2"] + tk["X1"] + tk["X2"] == tk["L1"] + tk["E1"] + tk["RE"] + tk["R1"] + tk["R2"]
    lai = tk["R1"] + tk["R2"] - tk["X1"] - tk["X2"]
    re = tk["RE"] + lai
    no, co = tk["A1"] + tk["A2"], tk["L1"] + tk["E1"] + re
    assert (lai, re, no, co) == (70000, 90000, 200000, 200000)
    return {
        "1.input": "Accounts: [{id:'A1',name:'Cash',type:'asset',normalBalance:'debit',balance:150000},{id:'A2',name:'Accounts Receivable',type:'asset',normalBalance:'debit',balance:50000},{id:'L1',name:'Accounts Payable',type:'liability',normalBalance:'credit',balance:30000},"
                   "{id:'E1',name:'Common Stock',type:'equity',normalBalance:'credit',balance:80000},{id:'RE',name:'Retained Earnings',type:'equity',normalBalance:'credit',balance:20000},{id:'R1',name:'Sales Revenue',type:'revenue',normalBalance:'credit',balance:80000},"
                   "{id:'R2',name:'Service Revenue',type:'revenue',normalBalance:'credit',balance:40000},{id:'X1',name:'Salaries Expense',type:'expense',normalBalance:'debit',balance:30000},{id:'X2',name:'Rent Expense',type:'expense',normalBalance:'debit',balance:20000}], Dividends: none, Period: '2024-Q4'",
        "1.output": f"Closing Entries: [1: Close Revenue R1 80000->IncomeSummary, 2: Close Revenue R2 40000->IncomeSummary, 3: Close Expense X1 30000->IncomeSummary, 4: Close Expense X2 20000->IncomeSummary, 5: Close IncomeSummary to RE +{lai} (net income)]. "
                    f"Post-closing Trial Balance: A1:150000, A2:50000, L1:30000, E1:80000, RE:{re}. Debits={no}, Credits={co}. Valid: true",
        "1.explanation": f"All amounts are in cents. Net income = (80000 + 40000) - (30000 + 20000) = {lai}. Closing Income Summary moves it to Retained Earnings: 20000 + {lai} = {re}. There are no dividends, so no entry is needed for them. "
                         f"Only permanent accounts remain: debits 150000 + 50000 = {no}, credits 30000 + 80000 + {re} = {co}. The two sides are equal, so the trial balance is valid.",
    }


@de("prisma-orm/create-a-user-a-profile-and-posts-in-one-nested-write")
def _():
    assert sorted(["DBT Models", "Airflow Notes"])[0] == "Airflow Notes"
    return {"outputSpec": "One summary line for the created user with the bio and a post count of 2, then two post lines ordered by title: Airflow Notes published with 40 views, then DBT Models unpublished with 0 views."}


@de("python/build-a-document-publishing-system-with-composition-and-delegation")
def _():
    n = sum(len(x.split()) for x in ("Welcome to the guide", "Let's begin our journey", "Deep dive into concepts"))
    assert n == 12
    return {
        "2.output": "1. Getting Started\n2. Advanced Topics\n\n{'total_sections': 2, 'total_blocks': 4, 'total_words': %d, 'block_type_counts': {'Paragraph': 3, 'Quote': 1}}" % n,
        "2.explanation": "TableOfContents delegates to Document to extract section headings. DocumentStatistics delegates down the composition chain: Document → Section → ContentBlock. Only paragraphs contribute words: "
                         f"'Welcome to the guide', 'Let's begin our journey' and 'Deep dive into concepts' have 4 words each, so the total is {n}. The quote contributes 0.",
    }


@de("python/build-a-hierarchical-product-inventory-system-with-discounts")
def _():
    so, vat = 50 * (1 - 0.10 * 1.2), 1000 * 0.9 * 0.95
    assert round(so, 6) == 44 and round(vat, 6) == 855
    return {
        "2.output": f"{so:.1f}",
        "2.explanation": "Digital products get a discount 20% larger than the one given: 10% * 1.2 = 12%. 50 * (1 - 0.12) = 44.0.",
        "3.explanation": "The 10% discount comes first: 1000 * 0.90 = 900. The 5% shipping reduction is then taken from that price: 900 * 0.95 = 855.0.",
        "4.output": f"{1000.0 * 5 + 50.0 * 100}",
        "4.explanation": "p1 is worth 1000 * 5 = 5000 and p2, from Example 2, is worth 50 * 100 = 5000. The total is 10000.0.",
    }


@de("python/optimize-repeated-lookups-with-memoization")
def _():
    def tsnt(n):
        r, p = [], 2
        while n > 1:
            while n % p == 0:
                r.append(p)
                n //= p
            p += 1
        return r

    def giai(ds):
        return sum(len(tsnt(n)) == 1 for n in ds), sum(len(tsnt(n)) for n in ds), sum(d for n in ds for d in range(1, n + 1) if n % d == 0)

    def viet(k):
        return "{\n  'prime_count': %d,\n  'total_prime_factors': %d,\n  'sum_of_all_divisors': %d\n}" % k
    a, b = giai([2, 4, 6, 8, 10]), giai([1, 2, 3, 4, 5])
    assert a == (1, 10, 55) and b == (3, 5, 21)
    return {
        "1.output": viet(a),
        "1.explanation": "Only 2 is prime. Prime factors: 2=[2], 4=[2,2], 6=[2,3], 8=[2,2,2], 10=[2,5], so 1+2+2+3+2 = 10 in total. The divisor sums are 3 for 2, 7 for 4, 12 for 6, 15 for 8 and 18 for 10: 3+7+12+15+18 = 55.",
        "2.output": viet(b),
        "2.explanation": "2, 3 and 5 are prime, 1 is not. Prime factors: none for 1, one each for 2, 3 and 5, two for 4, so 5 in total. The divisor sums are 1, 3, 4, 7 and 6: 1+3+4+7+6 = 21.",
    }


@de("react-native/implement-an-image-cache-with-lru-eviction-for-react-native")
def _():
    kho = ["a", "b", "c"]
    kho.append(kho.pop(kho.index("a")))
    bo = kho.pop(0)
    kho.append("d")
    assert bo == "b" and kho == ["c", "a", "d"]
    return {"1.explanation": "After the three set() calls the order from oldest to newest is a, b, c. get('a') marks 'a' as used, so the order becomes b, c, a. The cache is full when 'd' arrives, so the oldest entry, 'b', is evicted. The cache now holds c, a, d."}


@de("rest-apis/calculate-tiered-overage-billing-with-volume-discounts")
def _():
    con, t = 15000, 0
    for g, r in ((5000, .005), (10000, .003), (20000, .002)):
        n = min(con, g)
        t += n * r
        con -= n
    assert f"{t:.2f}" == "55.00" and con == 0
    return {
        "6.output": f"{t:.2f}",
        "6.explanation": "Tier 0 takes 5000 calls: 5000×$0.005 = $25.00. Tier 1 takes the remaining 10000: 10000×$0.003 = $30.00. Nothing is left for tier 2 or for overage. Total: $55.00.",
    }


@de("rest-apis/implement-a-token-bucket-rate-limiter-2")
def _():
    cap, tok, t0, ra = 2, 2.0, 0, []
    for op, t in (("A", 0), ("A", 0), ("A", 0), ("T", 1), ("A", 1), ("T", 10)):
        tok, t0 = min(cap, tok + (t - t0) * 1.0), t
        if op == "T":
            ra.append(str(int(tok)))
        elif tok >= 1:
            tok -= 1
            ra.append("allowed")
        else:
            ra.append("rejected")
    assert ra == ["allowed", "allowed", "rejected", "1", "allowed", "2"]
    return {
        "inputSpec": "Line 1: capacity (int). Line 2: refillRate (float). Line 3: the number of operations n. Then n lines, each one \"ALLOW timestamp\" or \"TOKENS timestamp\".",
        "1.input": "2\n1.0\n6\nALLOW 0\nALLOW 0\nALLOW 0\nTOKENS 1\nALLOW 1\nTOKENS 10",
        "1.output": "\n".join(ra),
        "1.explanation": "The bucket starts full with 2 tokens.\n- Two requests at t=0 use both tokens: allowed, allowed.\n- The third request at t=0 finds an empty bucket: rejected.\n- At t=1 one second has passed, so 1 token was added: TOKENS prints 1.\n"
                         "- The request at t=1 uses it: allowed.\n- At t=10 nine seconds have passed. Nine tokens would be added, but the bucket holds at most 2: TOKENS prints 2.",
    }


@de("rest-apis/implement-basic-authentication-header-validation")
def _():
    users = {"alice": "secret123", "bob": "p@ssw0rd", "charlie": "qwerty", "admin": "admin!"}

    def kiem(b):
        if not b:
            return "401 Unauthorized - Malformed Authorization header"
        u, p = base64.b64decode(b).decode().split(":", 1)
        return f"200 OK - Welcome, {u}" if users.get(u) == p else "401 Unauthorized - Invalid credentials"
    ra = [kiem(x) for x in ("YWxpY2U6c2VjcmV0MTIz", "Ym9iOnBAc3N3MHJk", "dXNlcjpwYXNz", "")]
    assert ra[1] == "200 OK - Welcome, bob"
    return {
        "1.output": "\n".join(ra),
        "1.explanation": "1. 'YWxpY2U6c2VjcmV0MTIz' decodes to 'alice:secret123', which is valid.\n2. 'Ym9iOnBAc3N3MHJk' decodes to 'bob:p@ssw0rd', which is also valid.\n3. 'dXNlcjpwYXNz' decodes to 'user:pass', and there is no such user.\n4. There is no Base64 value after 'Basic', so the header is malformed.",
    }
