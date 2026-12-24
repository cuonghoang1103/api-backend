"""⟦The parcel service Sao Mai Express, read from data/. Everything is invented.|||Công ty chuyển phát Sao Mai Express, đọc từ data/. Mọi thứ đều là bịa.⟧

⟦You do not have to change this file.|||Bạn không phải sửa tệp này.⟧
"""

import csv
from pathlib import Path

DATA = Path(__file__).parent / "data"
TODAY = "2026-12-24"  # ⟦the clock stands still, so that every run looks the same|||đồng hồ đứng yên, để lần chạy nào cũng giống nhau⟧


def rows(name: str) -> list[dict[str, str]]:
    with (DATA / f"{name}.csv").open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f, delimiter=";"))


def parcels() -> dict[str, dict]:
    """⟦all parcels, by their code|||mọi đơn hàng, theo mã⟧"""
    found = {}
    for row in rows("parcels"):
        numbers = {"weight_kg": float(row["weight_kg"])}
        numbers |= {name: int(row[name]) for name in ("fee", "cod")}
        found[row["code"]] = row | numbers | {"driver": row["driver"] or None}
    return found


def people() -> dict[str, dict]:
    """⟦customers, drivers, dispatchers and the manager, by their id|||khách, tài xế, điều phối và quản lý, theo mã⟧"""
    return {
        row["id"]: row | {"depot": row["depot"] or None} for row in rows("people")
    }


def events(code: str) -> list[dict]:
    """⟦what has happened to one parcel, the oldest first|||chuyện gì đã xảy ra với một đơn, cũ nhất đứng đầu⟧"""
    return [row for row in rows("events") if row["parcel"] == code]
