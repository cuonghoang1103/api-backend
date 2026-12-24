"""Đợt 4: rust tới vue."""
import math
import re
import sqlite3
from collections import Counter

from khung import de, thay


@de("rust/build-a-concurrent-number-pipeline-with-channels")
def _():
    assert sum(x * x for x in range(2, 11, 2)) == 220
    t = sum(x * x for x in range(2, 6, 2))
    return {"2.output": str(t), "2.explanation": f"Even numbers from 1-5: 2,4. Squared: 4,16. Sum: 4+16={t}."}


@de("rust/build-a-threaded-word-frequency-analyzer")
def _():
    def giai(*c):
        d = Counter(w.lower() for s in c for w in re.findall("[A-Za-z]+", s))
        return "[" + ", ".join(f'("{w}", {n})' for w, n in sorted(d.items())) + "]"
    c = giai("Test 123 numbers", "Mix3d W0rds")
    assert c == '[("d", 1), ("mix", 1), ("numbers", 1), ("rds", 1), ("test", 1), ("w", 1)]'
    return {
        # test có sẵn trong mã mẫu đòi thứ tự world, of, rust: không phải thứ tự chữ cái mà đề yêu cầu
        "maMau.1": thay(('            ("hello".to_string(), 1),\n            ("world".to_string(), 2),\n            ("of".to_string(), 1),\n            ("rust".to_string(), 1),\n',
                         '            ("hello".to_string(), 1),\n            ("of".to_string(), 1),\n            ("rust".to_string(), 1),\n            ("world".to_string(), 2),\n')),
        "1.output": giai("Hello world!", "World of Rust"),
        "2.output": giai("Rust rocks! Rust rocks!"),
        "2.explanation": "The single chunk goes to one worker, and the other three have nothing to do. The words are rust, rocks, rust, rocks, so each appears twice. Sorted alphabetically, rocks comes before rust.",
        "3.output": c,
        "3.explanation": "Only unbroken runs of letters count as words, so a digit ends a word. '123' gives nothing. 'Mix3d' splits into 'mix' and 'd', and 'W0rds' splits into 'w' and 'rds'. With 'test' and 'numbers' that makes six words.",
    }


@de("rust/eliminate-branches-in-conditional-sum-with-branchless-programming")
def _():
    ds = [x for x in [1, 5, 3, 8, 2, 9, 4, 7, 6] if x > 5]
    assert ds == [8, 9, 7, 6]
    return {"1.output": str(sum(ds)), "1.explanation": f"The values that exceed 5 are 8, 9, 7 and 6. The value 5 itself is not greater than the threshold. Sum = 8 + 9 + 7 + 6 = {sum(ds)}."}


@de("rust/implement-an-i2c-temperature-sensor-driver")
def _():
    raw = round(25 / 0.0625)
    hi, lo = (raw << 4) >> 8, (raw << 4) & 255
    assert (raw, hi, lo) == (400, 0x19, 0) and ((hi << 8 | lo) >> 4) * 0.0625 == 25
    return {
        "maMau.1": thay(("        // High byte: 0x01, Low byte: 0x90 (left-justified)\n        let bytes = [0x01, 0x90];", "        // Left-justified: 0x190 << 4 = 0x1900, so high byte 0x19, low byte 0x00\n        let bytes = [0x19, 0x00];")),
        "1.input": "Simulated I2C read returning bytes [0x19, 0x00] (representing 25.0°C)",
        "1.explanation": "The two bytes form 0x1900. The 12-bit value is left-justified, so shift right by 4 bits: 0x1900 >> 4 = 0x190, which is 400 in decimal. 400 * 0.0625 = 25.0°C.",
    }


@de("rust/parallel-anomaly-detection-in-time-series-data")
def _():
    def z(ds, x):
        m = sum(ds) / len(ds)
        return m, math.sqrt(sum((v - m) ** 2 for v in ds) / len(ds)), (x - m) / math.sqrt(sum((v - m) ** 2 for v in ds) / len(ds))
    a, b, c = z([1, 2, 3, 100, 5, 4, 2], 100), z([1, 2, 50, 3, 1.5], 50), z([10, 11, 10.5, 10.2, 10.8], 11)
    assert [f"{x:.2f}" for x in a + b + c] == ["16.71", "34.02", "2.45", "11.50", "19.26", "2.00", "10.50", "0.37", "1.36"], a + b + c
    return {
        "constraints": lambda cu: cu + "\n6. The examples use the population standard deviation (divide by n). Dividing by n - 1 is also accepted; the z-scores are then slightly smaller",
        "1.output": f'[\n  AnomalyReport {{ series_id: 1, series_name: "sensor_a", index: 3, value: 100.0, z_score: {a[2]:.2f} }}\n]',
        "1.explanation": f"Using the population standard deviation: mean ≈ {a[0]:.2f} and std_dev ≈ {a[1]:.2f}, so 100.0 has a z-score of about {a[2]:.2f}. That is above 2.0, so it is reported. Every other value is less than half a standard deviation from the mean.",
        "2.input": 'series = [\n  TimeSeries { id: 1, name: "normal", values: vec![10.0, 11.0, 10.5, 10.2, 10.8] },\n  TimeSeries { id: 2, name: "spiky", values: vec![1.0, 2.0, 50.0, 3.0, 1.5] }\n]\nthreshold = 1.7',
        "2.output": f'[\n  AnomalyReport {{ series_id: 2, series_name: "spiky", index: 2, value: 50.0, z_score: {b[2]:.2f} }}\n]',
        "2.explanation": f"In 'spiky' the mean is {b[0]:.1f} and the population std_dev is about {b[1]:.2f}, so 50.0 has a z-score of about {b[2]:.2f}, above 1.7. In 'normal' the largest z-score is about {c[2]:.2f}, so nothing is reported. "
                         "With only 5 values a z-score can never exceed 2, so a higher threshold would find nothing here.",
    }


@de("sql/find-warehouses-underperforming-their-regional-average")
def _():
    db = sqlite3.connect(":memory:")
    db.executescript("""create table warehouses(warehouse_id, warehouse_name, region_id); create table regions(region_id, region_name); create table orders(order_id, warehouse_id, quantity);
      insert into warehouses values (1,'North Hub',1),(2,'North Express',1),(3,'South Depot',2); insert into regions values (1,'North'),(2,'South');
      insert into orders values (101,1,50),(102,1,30),(103,2,120),(104,3,20);""")
    ra = db.execute("""with t as (select w.warehouse_id i, w.warehouse_name n, w.region_id r, sum(o.quantity) s from warehouses w join orders o using (warehouse_id) group by 1,2,3)
      select t.i, t.n, g.region_name, t.s, round(a.tb, 2) from t join regions g on g.region_id = t.r join (select r, avg(s) tb from t group by r) a on a.r = t.r where t.s < a.tb order by 3, 4""").fetchall()
    assert ra == [(1, "North Hub", "North", 80, 100.0)]
    i, n, r, s, tb = ra[0]
    return {
        "1.input": "warehouses: (1,'North Hub',1), (2,'North Express',1), (3,'South Depot',2)\nregions: (1,'North'), (2,'South')\norders: (101,1,50), (102,1,30), (103,2,120), (104,3,20)",
        "1.output": f"warehouse_id: {i}, warehouse_name: '{n}', region_name: '{r}', total_items_shipped: {s}, regional_average: {tb:.2f}",
        "1.explanation": "North has two warehouses: North Hub shipped 50+30 = 80 items and North Express shipped 120, so the regional average is (80+120)/2 = 100. North Hub is below it. "
                         "South has only South Depot, so its average is its own total, 20. A warehouse that equals the average is not below it, so South Depot is not returned.",
    }


@de("sql/identify-products-discontinued-in-some-regions-but-still-sold-elsewhere-using-except")
def _():
    db = sqlite3.connect(":memory:")
    db.executescript("""create table p(id, ten); create table k(id, p, r, st); insert into p values (1,'Widget Pro'),(2,'Gadget Plus'),(3,'Tool Master');
      insert into k values (1,1,'NORTH','ACTIVE'),(2,1,'SOUTH','DISCONTINUED'),(3,2,'NORTH','DISCONTINUED'),(4,2,'EAST','DISCONTINUED'),(5,3,'WEST','ACTIVE');""")
    ra = db.execute("""select p.id, ten, count(distinct r) from p join k on k.p = p.id and st = 'ACTIVE' where p.id in (select id from p except select id from p where id not in (select p from k where st = 'DISCONTINUED')) group by 1, 2""").fetchall()
    assert ra == [(1, "Widget Pro", 1)]
    return {
        "1.output": "1 | Widget Pro | 1",
        "1.explanation": "Widget Pro is ACTIVE in NORTH and DISCONTINUED in SOUTH, so it qualifies, with 1 active region. Gadget Plus is DISCONTINUED everywhere, so it does not appear. "
                         "Tool Master is ACTIVE in WEST but not DISCONTINUED anywhere, so it does not appear either.",
    }


@de("swiftui-ios/build-a-coffee-order-form")
def _():
    m = 4 + 1 + .5 + .75 + 1.5
    return {
        "1.output": f"Order Summary: Large Iced Coffee with Whipped Cream, Extra Shot × 2 = ${2 * m:.2f}",
        "1.explanation": f"Base $4.00 + Large (+$1.00) + Iced (+$0.50) + Whipped Cream (+$0.75) + Extra Shot (+$1.50) = ${m:.2f} per item. Two items cost ${2 * m:.2f}. The base price is for a Medium, which has no size modifier.",
    }


@de("swiftui-ios/implement-velocity-based-flick-animation")
def _():
    vx, vy = 50 / .05, -20 / .05
    v = math.hypot(vx, vy)
    g = min(v / 800, 2)
    assert f"{v:.0f} {g:.2f} {vx * .15:.0f} {vy * .15:.0f}" == "1077 1.35 150 -60"
    return {
        "1.output": f"Token moves 150pt right and 60pt up from the release point (clamped to the screen bounds) with a {g:.2f}s easeOut animation. The overlay shows {v:.0f}.",
        "1.explanation": "Velocity: dx = 50/0.05 = 1000 pt/s and dy = -20/0.05 = -400 pt/s, so the magnitude is sqrt(1000² + 400²) ≈ 1077. Duration = min(1077/800, 2) ≈ 1.35s. Offset = (1000 × 0.15, -400 × 0.15) = (150, -60); a negative dy means up. "
                         "The target is (400, 320), which is then clamped to the screen bounds.",
    }


@de("tailwind-css/build-a-password-strength-indicator-with-visual-feedback")
def _():
    def dat(p):
        return [len(p) >= 8, bool(re.search("[A-Z]", p)), bool(re.search("[a-z]", p)), bool(re.search("[0-9]", p)), bool(re.search("[!@#$%^&*]", p))]
    assert dat("abc") == [False, False, True, False, False] and sum(dat("Password123!")) == 5 and dat("MyPass1") == [False, True, True, True, False] and len("Password123!") == 12
    return {
        "1.output": "Weak strength, red meter at ~20% width, only the lowercase criterion met (shows checkmark), others show X",
        "1.explanation": "'abc' has only 3 characters, no uppercase letter, no number and no special character. Only the lowercase criterion passes: 1 of 5, so the password is Weak.",
        "2.explanation": "This password has 12 characters (meets length), an uppercase P, lowercase letters, the number 123 and the special character !. All 5 criteria pass, resulting in a Strong rating.",
        "3.output": "Fair strength, orange/yellow meter at 60% width, 3 criteria met (uppercase, lowercase, number); length and special character show X",
        "3.explanation": "This password has 7 characters, so it fails the 8-character rule, and it has no special character. It does have uppercase letters (M, P), lowercase letters (y, a, s, s) and a number (1). Exactly 3 criteria pass, giving Fair strength.",
    }


@de("typescript/build-a-product-catalog-manager-with-type-safe-collections")
def _():
    t = 1000 * 10 + 25 * 100
    return {"2.output": str(t), "2.explanation": f"Total value = (1000 * 10) + (25 * 100) = 10000 + 2500 = {t}."}


@de("typescript/build-a-type-safe-student-grade-manager")
def _():
    g = (4 * 3 + 3 * 4 + 2 * 3) / 10
    assert g == 3
    return {
        "2.output": "[[3, 'Carol', LetterGrade.B, 3, SemesterStatus.COMPLETED]]",
        "2.explanation": "GradeFilter.B keeps only the students whose grade is exactly B. Alice has an A and Bob has a C, so only Carol is returned.",
        "3.explanation": f"GPA = ((4.0×3) + (3.0×4) + (2.0×3)) / (3+4+3) = (12+12+6)/10 = 30/10 = {g:.2f}.",
    }


@de("typescript/build-a-weather-station-data-logger")
def _():
    c = (30 - 32) * 5 / 9
    tb = (20 + c + 25) / 3
    assert f"{tb:.2f}" == "14.63"
    return {
        "3.output": "{ avgTemp: 14.63, conditions: [WeatherCondition.Sunny, WeatherCondition.Cloudy] }",
        "3.explanation": f"Convert everything to Celsius first: 30°F = (30 - 32) × 5/9 ≈ {c:.2f}°C. Average: (20 - 1.11 + 25) / 3 ≈ {tb:.2f}°C (shown with 2 decimals). The conditions come from the structured readings only: Sunny and Cloudy. A raw reading has no condition.",
    }


@de("typescript/build-an-employee-hierarchy-with-inheritance-and-polymorphism")
def _():
    m, d, a = 100000 + 100000 * .2 + 5 * 500, 75000 * 1.15, 80000 * 1.15
    assert (m, round(d, 6), round(a, 6), round(m + d + a, 6)) == (122500, 86250, 92000, 300750)
    return {
        "2.output": f'"Manager Bob leads a team of 6 (including self)"\n{m:.0f}',
        "2.explanation": "teamSize is 5, so with Bob the team has 6 people. Manager bonus = 100000 * 0.2 + (5 * 500) = 20000 + 2500 = 22500. Annual salary = 100000 + 22500 = 122500.",
        "3.input": 'const company = new Company("TechCorp");\ncompany.hire(alice); // Alice, from Example 1\ncompany.hire(charlie); // Charlie, from Example 2\ncompany.hire(bob); // Bob, from Example 2\ncompany.getTotalPayroll();\ncompany.getEmployeesByRole("Developer");',
        "3.output": f"{m + d + a:.0f}\n[Developer Alice, Developer Charlie]",
        "3.explanation": "Alice earns 92000, Charlie earns 75000 + 75000 * 0.15 = 86250 and Bob earns 122500, so the total payroll is 300750. getEmployeesByRole calls getRole() on each employee: Alice and Charlie are Developers, Bob is a Manager.",
    }


@de("unity-c/achieve-code-coverage-targets-for-a-combo-scoring-system")
def _():
    d = [round(100 * min(5, 1 + .1 * i)) for i in (1, 2, 3)]
    assert sum(d) == 360
    return {"2.output": "360", "2.explanation": "The combo count goes up before the score is added. Hit 1: 100 * 1.1 = 110. Hit 2: 100 * 1.2 = 120. Hit 3: 100 * 1.3 = 130. Total = 110 + 120 + 130 = 360."}


@de("unity-c/build-a-constraint-based-room-connection-system")
def _():
    p = [(0, 0, 4, 4), (16, 0, 5, 5), (10, 15, 4, 4)]

    def cach(a, b):
        def g(x, w, y, h):
            return max(0, y - (x + w), x - (y + h))
        return g(a[0], a[2], b[0], b[2]) + g(a[1], a[3], b[1], b[3])
    k = [cach(p[0], p[1]), cach(p[0], p[2]), cach(p[1], p[2])]
    assert k == [12, 17, 12]
    return {
        "maMau.1": thay(("system.AddRoom(new Room(1, 20, 0, 5, 5));", "system.AddRoom(new Room(1, 16, 0, 5, 5));")),
        "1.input": "System with 3 rooms: Room(0,0,4,4), Room(16,0,5,5), Room(10,15,4,4)",
        "1.output": f"Room 0-1: CanConnect=true (distance={k[0]}, within bounds)\nRoom 0-2: CanConnect=false (distance={k[1]}, above maximum)\nRoom 1-2: CanConnect=true (distance={k[2]}, within bounds)",
        "1.explanation": "Add the gap on x and the gap on y, counted as the empty tiles between the two rooms. Rooms 0 and 1: x gap 16-4 = 12, no y gap, distance 12. Rooms 0 and 2: x gap 10-4 = 6, y gap 15-4 = 11, distance 17, more than the maximum of 15. "
                         "Rooms 1 and 2: x gap 16-14 = 2, y gap 15-5 = 10, distance 12. No third room lies in the way of the two valid connections.",
        "2.explanation": "The first room covers tiles 0 to 4 on both axes, and the other room starts at (3,3), so they share the tiles from (3,3) to (4,4). They violate the non-overlap constraint and cannot be connected.",
    }


@de("unity-c/implement-a-unity-trading-post-with-method-overloading")
def _():
    v = 500 - 2 * 100 - 5 * 25 - 75
    c = v + 60 + int(3 * 12.5)
    assert (v, c) == (100, 197)
    return {
        "outputSpec": "After buying 2 Swords at 100 each: Purchase successful! (or Purchase failed! if insufficient funds)\nAfter buying 5 Potions at default price: Purchase successful!\nAfter buying 1 Shield: Purchase successful!\n"
                      f"Inventory: Sword x2, Potion x5, Shield x1\nGold: {v}\nAfter selling 1 Sword at 60: Sold for 60 gold (or Not enough items to sell!)\nAfter selling 3 Potions: Sold for 37 gold (or Not enough items to sell!)\n"
                      f"Inventory: Sword x1, Potion x2, Shield x1\nGold: {c}",
        "1.output": f"Purchase successful!\nPurchase successful!\nPurchase successful!\nInventory: Sword x2, Potion x5, Shield x1\nGold: {v}\nSold for 60 gold\nSold for 37 gold\nInventory: Sword x1, Potion x2, Shield x1\nGold: {c}",
        "1.explanation": f"The player starts with 500 gold. Buying 2 Swords (200), 5 Potions (125) and 1 Shield (75) costs 400 and leaves {v}. Selling 1 Sword at 60 gives 160. "
                         f"Three Potions at 50% of 25 are worth 3 * 12.5 = 37.5, which becomes 37 as an integer, so the final balance is {c}.",
    }


@de("unity-c/implement-fresnel-rim-lighting-for-stylized-character-highlights")
def _():
    r = .04 + .96 * (1 - .5) ** 5
    assert f"{r:.2f}" == "0.07"
    return {
        "3.output": f"Rim intensity ≈ {r:.2f} (with R0=0.04, power=5)",
        "3.explanation": f"cos 60° = 0.5, so (1 - 0.5)^5 ≈ 0.031 and R = 0.04 + 0.96 × 0.03125 = {r:.2f}. The Schlick term stays low until the view is close to grazing. A smaller rim power such as 3 makes the rim wider and brighter.",
    }


@de("unity-c/parallelize-mass-entity-state-updates-with-unity-job-system")
def _():
    def tt(d, h):
        return "Flee" if h < .2 else "Attack" if d < 10 and h > .3 else "Chase" if d < 30 else "Idle" if h < .5 else "Patrol"
    ds = [tt(5, .9), tt(8, .15), tt(15, .6)]
    assert ds == ["Attack", "Flee", "Chase"]
    return {
        "1.output": f"states=[{', '.join(ds)}]",
        "1.explanation": "Taking the player at position 0, the positions are the distances. Entity 0 (distance 5, health 90%): closer than 10 and healthy → Attack. Entity 1 (distance 8, health 15%): health is below 20%, which is checked first → Flee. "
                         "Entity 2 (distance 15, health 60%): not closer than 10, but closer than 30 → Chase.",
    }


@de("vue/build-a-tournament-leaderboard-with-dynamic-rankings")
def _():
    ds = sorted([("Alice", 1500), ("Bob", 2000), ("Carol", 1800)], key=lambda x: -x[1])
    hang = [("Champion", "gold"), ("Runner-up", "silver"), ("Bronze", "bronze")]
    return {
        "1.input": "Initial array: [{name: 'Alice', score: 1500}, {name: 'Bob', score: 2000}, {name: 'Carol', score: 1800}], then click 'Sort by Score'",
        "1.output": "Table rows: " + ", ".join(f"({i}) {n} - {s} - {h} with {m} styling" for i, ((n, s), (h, m)) in enumerate(zip(ds, hang), 1)),
        "1.explanation": "Sorting by score, highest first, gives Bob (2000), Carol (1800), Alice (1500). Rank, tier and styling all come from the position in that sorted list, so Bob is rank 1 with the Champion badge and gold styling.",
    }


@de("docker/design-resource-allocation-strategy-for-a-three-tier-microservices-stack")
def _():
    loi = 5000 / 60 * 0.05 * 2
    assert f"{loi:.1f}" == "8.3"
    return {"maMau.1": lambda cu: cu.replace("# - Calculate CPU: (5000 req/min * 50ms / 1000 / 60) * 2 (safety) = ~8.3 cores?? No wait...",
                                             "# - Calculate CPU: (5000 req/min / 60) * 0.05 s per request * 2 (safety) = ~8.3 cores")}


@de("html-css/refactor-mixed-styles-into-itcss-layer-architecture")
def _():
    return {"maMau.2": lambda cu: cu.replace("/* First we have some button styles? No wait... */", "/* First we have some button styles */")}
