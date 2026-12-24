"""⟦Numbers instead of a feeling.|||Con số thay cho cảm giác.⟧"""

from collections import defaultdict


def evaluate(jobs: list, run_one, times: int = 1) -> dict:
    database, report, always, failed = 0, 0, 0, []
    by_kind: dict[str, list[bool]] = defaultdict(list)
    for job in jobs:
        good_runs = 0
        for _ in range(times):
            wrong_db, wrong_report = run_one(job)
            database += not wrong_db
            report += not wrong_report
            by_kind[job.kind].append(not wrong_db)
            good_runs += not wrong_db and not wrong_report
        always += good_runs == times
        if good_runs < times:
            failed.append(job.id)
    runs = len(jobs) * times
    return {
        "database": database / runs,
        "report": report / runs,
        "always": always / len(jobs),
        "by_kind": {kind: sum(ok) / len(ok) for kind, ok in by_kind.items()},
        "failed": failed,
    }
