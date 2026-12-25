"""⟦A pretend database: an archive with a few desks. Real SQL: Chapter 4.|||Một cơ sở dữ liệu giả: phòng lưu trữ chỉ có vài cái bàn. SQL thật ở Chương 4.⟧

⟦Whoever wants to read or write takes a desk. Changes are written in pencil;|||Ai muốn đọc hay ghi thì lấy một bàn. Thay đổi viết bằng bút chì;⟧
⟦only commit() makes them count. close() gives the desk back.|||có commit() mới tính. close() trả bàn lại.⟧
⟦You do not have to change this file.|||Bạn không phải sửa tệp này.⟧
"""

import threading
from typing import Self

from world import parcels, people, rows


class NoDesk(Exception):
    """⟦all desks are taken, and nobody has left while we waited|||mọi bàn đều có người, chờ mãi không ai rời đi⟧"""


class Archive:
    def __init__(self, desks: int = 3, wait: float = 0.5, talk: bool = False):
        self._parcels, self._people = parcels(), people()
        self._events: dict[str, list[dict]] = {}
        for event in rows("events"):
            self._events.setdefault(event["parcel"], []).append(event)
        self._seats, self._lock = threading.Semaphore(desks), threading.Lock()
        self.free, self.wait, self.talk, self.numbers = desks, wait, talk, 0
        self.broken = False  # ⟦True: the stamp for commit() is missing|||True: mất con dấu cho commit()⟧

    def desk(self) -> Desk:
        if not self._seats.acquire(timeout=self.wait):
            raise NoDesk("every desk is taken")
        with self._lock:
            self.free, self.numbers = self.free - 1, self.numbers + 1
        return Desk(self, self.numbers)


class Desk:
    def __init__(self, archive: Archive, number: int):
        self._archive, self.number, self.open = archive, number, True
        self._pencil: dict[str, dict] = {}
        self._new_events: list[dict] = []
        self._say("taken")

    def _say(self, what: str) -> None:
        if self._archive.talk:
            print(f"desk {self.number}: {what}", flush=True)

    def _here(self) -> Archive:
        if not self.open:
            raise RuntimeError(f"desk {self.number} is closed already")
        return self._archive

    # ⟦--- reading ---|||--- đọc ---⟧
    def person(self, number: str) -> dict | None:
        found = self._here()._people.get(number)
        return dict(found) if found else None

    def parcel(self, code: str) -> dict | None:
        found = self._here()._parcels.get(code)
        return found | self._pencil.get(code, {}) if found else None

    def parcels(self) -> list[dict]:
        return [self.parcel(code) for code in sorted(self._here()._parcels)]

    def events(self, code: str) -> list[dict]:
        kept = self._here()._events.get(code, [])
        return kept + [e for e in self._new_events if e["parcel"] == code]

    # ⟦--- writing, in pencil ---|||--- ghi, bằng bút chì ---⟧
    def change(self, code: str, **values) -> None:
        self._here()
        self._pencil[code] = self._pencil.get(code, {}) | values

    def add_event(self, code: str, kind: str, at: str, by: str) -> None:
        self._here()
        self._new_events.append({"parcel": code, "at": at, "kind": kind, "by": by})

    def commit(self) -> None:
        """⟦everything written at this desk counts from now on|||mọi thứ viết ở bàn này có hiệu lực từ giờ⟧"""
        archive = self._here()
        if archive.broken:
            self._say("commit FAILED")
            raise OSError("the stamp is missing")
        with archive._lock:
            for code in {e["parcel"] for e in self._new_events}:
                archive._events[code] = self.events(code)
            for code, values in self._pencil.items():
                archive._parcels[code] = archive._parcels[code] | values
        self._pencil, self._new_events = {}, []
        self._say("commit")

    def close(self) -> None:
        """⟦pencil that was not committed is rubbed out|||chữ bút chì chưa commit thì bị tẩy⟧"""
        if self.open:
            self.open = False
            with self._archive._lock:
                self._archive.free += 1
            self._archive._seats.release()
            self._say("closed")

    def __enter__(self) -> Self:
        return self

    def __exit__(self, *error) -> None:
        self.close()
