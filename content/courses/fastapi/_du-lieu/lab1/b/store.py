from dataclasses import dataclass, field, replace
from datetime import date, timedelta
from itertools import count

from problems import Refusal
from world import TODAY, events, parcels


@dataclass(frozen=True)
class Parcel:
    code: str
    receiver: str
    phone: str
    address: str
    district: str
    depot: str
    weight_kg: float
    cod: int
    status: str = "waiting"
    fee: int = 0
    promised: str = ""
    history: list = field(default_factory=list)


class Store:
    def __init__(self):
        known = Parcel.__dataclass_fields__
        self.rows = {
            code: Parcel(
                **{k: v for k, v in row.items() if k in known}, history=events(code)
            )
            for code, row in parcels().items()
        }
        self.numbers = count(1 + max(int(c.removeprefix("SM-")) for c in self.rows))

    def get(self, code: str) -> Parcel:
        try:
            return self.rows[code]
        except KeyError:
            raise Refusal(404, f"{code} is unknown") from None

    def add(self, draft: Parcel) -> Parcel:
        code = f"SM-{next(self.numbers):04}"
        due = date.fromisoformat(TODAY) + timedelta(days=3)
        fee = 15_000 + int(draft.weight_kg // 1) * 3_000
        self.rows[code] = replace(
            draft, code=code, fee=fee, promised=due.isoformat()
        )
        return self.rows[code]

    def cancel(self, code: str) -> None:
        if self.get(code).status != "waiting":
            raise Refusal(409, "only waiting parcels can be cancelled")
        self.rows.pop(code)

    def search(self, depot, statuses) -> list[Parcel]:
        found = (p for p in self.rows.values() if not depot or p.depot == depot)
        found = (p for p in found if not statuses or p.status in statuses)
        return sorted(found, key=lambda p: p.code)


store = Store()
