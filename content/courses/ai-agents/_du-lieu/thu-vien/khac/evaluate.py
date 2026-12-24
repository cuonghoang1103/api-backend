"""Kiểu khác: gom mọi lượt vào một danh sách trước, tính sau; trả phân số."""
from fractions import Fraction


def evaluate(jobs, run_one, times=1):
    runs = [(j, *map(bool, run_one(j))) for j in jobs for _ in range(times)]
    share = lambda good: Fraction(sum(good), len(good))  # noqa
    bad = {j.id for j, d, r in runs if d or r}
    return {"database": share([not d for _, d, _ in runs]), "report": share([not r for _, _, r in runs]), "always": share([j.id not in bad for j in jobs]),
            "by_kind": {k: share([not d for j, d, _ in runs if j.kind == k]) for k in {j.kind for j in jobs}}, "failed": [j.id for j in jobs if j.id in bad]}
