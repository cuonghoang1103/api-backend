import { ham, modun } from './_agents.mjs';

export default modun('agt-10-4-tong-ket', '10.4 After the first week', [
  ham({
    ten: ['What has it been doing all week?', 'Cả tuần nó đã làm gì?'], kho: 'MEDIUM', phut: 20, kn: ['aggregation', 'median'],
    mo: ['Each run leaves a line in the log: a dict with `reason` (`done`, `rounds`, …), `refused` (number of refused calls) and `dollars`. Write `week(runs)`, the short report for Monday morning.', 'Mỗi lượt chạy để lại một dòng trong nhật ký: dict có `reason` (`done`, `rounds`, …), `refused` (số lời gọi bị từ chối) và `dollars`. Viết `week(runs)`, bản báo cáo ngắn cho sáng thứ Hai.'],
    yeu: [['Return a dict with exactly these keys: `runs`, `not_done`, `knocking`, `middle`, `dearest`.', 'Trả dict có đúng các khoá: `runs`, `not_done`, `knocking`, `middle`, `dearest`.'], ['`runs`: the number of runs. `not_done`: dict from each other reason than `done` to its number, the most frequent first (tie: by name).', '`runs`: số lượt chạy. `not_done`: dict từ mỗi lý do khác `done` tới số lần, hay gặp nhất đứng đầu (bằng nhau thì theo tên).'], ['`knocking`: how many runs have at least 3 refused calls.', '`knocking`: bao nhiêu lượt có từ 3 lời gọi bị từ chối trở lên.'], ['`middle`: the median of the costs, `dearest`: the largest one; both `0` without runs.', '`middle`: trung vị của chi phí, `dearest`: chi phí lớn nhất; không có lượt nào thì cả hai là `0`.']],
    dau: `from statistics import median


def week(runs):
    pass
`,
    giai: `from collections import Counter
from statistics import median


def week(runs):
    reasons = Counter(run["reason"] for run in runs if run["reason"] != "done")
    costs = [run["dollars"] for run in runs]
    return {
        "runs": len(runs),
        "not_done": dict(sorted(reasons.items(), key=lambda pair: (-pair[1], pair[0]))),
        "knocking": sum(run["refused"] >= 3 for run in runs),
        "middle": median(costs) if costs else 0,
        "dearest": max(costs, default=0),
    }
`,
    ca: [
      ['week([r("done", 0, 0.01), r("done", 4, 0.02), r("rounds", 0, 0.9)])', ['three runs', 'ba lượt'], { truoc: 'def r(reason, refused, dollars):\n    return {"reason": reason, "refused": refused, "dollars": dollars}', mong: "{'runs': 3, 'not_done': {'rounds': 1}, 'knocking': 1, 'middle': 0.02, 'dearest': 0.9}" }],
      ['list(week([r("stuck", 0, 0), r("error", 3, 0), r("rounds", 2, 0), r("rounds", 0, 0), r("done", 0, 0)])["not_done"].items())', ['the order of the reasons', 'thứ tự các lý do'], { truoc: 'def r(reason, refused, dollars):\n    return {"reason": reason, "refused": refused, "dollars": dollars}', mong: "[('rounds', 2), ('error', 1), ('stuck', 1)]" }],
      ['week([]) == {"runs": 0, "not_done": {}, "knocking": 0, "middle": 0, "dearest": 0}', ['a quiet week', 'một tuần yên ắng'], { mong: 'True' }],
      ['float(week([r("done", 3, 1), r("done", 2, 3)])["middle"]), week([r("done", 3, 1), r("done", 2, 3)])["knocking"]', ['the middle of two; exactly three refused', 'trung vị của hai số; đúng ba lần bị từ chối'], { truoc: 'def r(reason, refused, dollars):\n    return {"reason": reason, "refused": refused, "dollars": dollars}', mong: '(2.0, 1)' }],
    ], an: 2,
    goiY: [['Sort by a pair: minus the number first, then the name.', 'Sắp theo một cặp: trừ số lần trước, rồi tới tên.'], ['`median` and `max` do not like empty lists.', '`median` và `max` không chịu danh sách rỗng.']],
    loi: [['The mean instead of the median: one run of 0.90 makes thirty cheap ones look expensive, and hides itself in the same number.', 'Lấy trung bình thay vì trung vị: một lượt 0,90 làm ba mươi lượt rẻ trông đắt, và tự giấu mình trong chính con số đó.'], ['Counting only errors: a run that ends with `rounds` costs the most and never raises anything.', 'Chỉ đếm lỗi: lượt kết thúc bằng `rounds` tốn nhiều nhất mà không hề ném lỗi nào.']],
    gt: ['`knocking` is the line to read first. An honest agent meets a closed door now and then; three times in one run means that it is lost, or that somebody is trying the handles.', '`knocking` là dòng nên đọc đầu tiên. Agent ngay thẳng thỉnh thoảng gặp cửa đóng; ba lần trong một lượt nghĩa là nó đang lạc, hoặc có người đang vặn thử tay nắm.'],
    sai: [['trung bình', `from collections import Counter


def week(runs):
    n = Counter(r["reason"] for r in runs if r["reason"] != "done")
    c = [r["dollars"] for r in runs]
    return {"runs": len(runs), "not_done": dict(sorted(n.items(), key=lambda p: (-p[1], p[0]))), "knocking": sum(r["refused"] >= 3 for r in runs), "middle": sum(c) / len(c) if c else 0, "dearest": max(c, default=0)}
`], ['most_common giữ thứ tự gặp', `from collections import Counter
from statistics import median


def week(runs):
    n = Counter(r["reason"] for r in runs if r["reason"] != "done")
    c = [r["dollars"] for r in runs]
    return {"runs": len(runs), "not_done": dict(n.most_common()), "knocking": sum(r["refused"] >= 3 for r in runs), "middle": median(c) if c else 0, "dearest": max(c, default=0)}
`], ['hơn ba', `from collections import Counter
from statistics import median


def week(runs):
    n = Counter(r["reason"] for r in runs if r["reason"] != "done")
    c = [r["dollars"] for r in runs]
    return {"runs": len(runs), "not_done": dict(sorted(n.items(), key=lambda p: (-p[1], p[0]))), "knocking": sum(r["refused"] > 3 for r in runs), "middle": median(c) if c else 0, "dearest": max(c, default=0)}
`]],
    dung: [['số thực khi trống', `from collections import Counter
from statistics import median


def week(runs):
    costs = [float(run["dollars"]) for run in runs] or [0.0]
    count = Counter(run["reason"] for run in runs)
    del count["done"]
    ranking = sorted(count, key=lambda reason: (-count[reason], reason))
    return {
        "runs": len(runs),
        "not_done": {reason: count[reason] for reason in ranking},
        "knocking": len([run for run in runs if run["refused"] >= 3]),
        "middle": median(costs),
        "dearest": max(costs),
    }
`], ['vòng lặp', `import statistics


def week(runs):
    counts, knocking, costs = {}, 0, [0] if not runs else []
    for run in runs:
        costs.append(run["dollars"])
        knocking += 1 if run["refused"] > 2 else 0
        if run["reason"] == "done":
            continue
        counts[run["reason"]] = counts.get(run["reason"], 0) + 1
    order = sorted(sorted(counts), key=counts.get, reverse=True)
    return dict(
        runs=len(runs),
        not_done={reason: counts[reason] for reason in order},
        knocking=knocking,
        middle=statistics.median(costs),
        dearest=max(costs),
    )
`]],
  }),
]);
