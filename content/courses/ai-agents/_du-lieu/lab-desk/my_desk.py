import json
from dataclasses import replace

from check_desk import size
from turns import Result

KEEP = ("code", "weight_kg", "status", "note")


def shorter(result: Result) -> Result:
    """⟦only what the job still needs; everything else can be looked up again|||chỉ giữ những gì việc còn cần; thứ khác tra lại được⟧"""
    try:
        parcel = json.loads(result.text)
    except ValueError:
        return result
    if not isinstance(parcel, dict) or "weight_kg" not in parcel:
        return result
    small = {key: parcel[key] for key in KEEP if parcel.get(key)}
    if parcel["status"] != "waiting":
        small.pop("note", None)
    return replace(result, text=json.dumps(small, ensure_ascii=False))


def desk(history: list, limit: int) -> list:
    if size(history) <= limit:
        return history
    old, newest = history[:-1], history[-1]
    return [
        [shorter(result) for result in item] if isinstance(item, list) else item
        for item in old
    ] + [newest]
