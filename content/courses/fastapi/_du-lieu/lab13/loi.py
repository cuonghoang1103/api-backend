"""Sửa nửa vời, để thử bộ chấm Lab 13: (bản, tên, tệp, chỗ cũ, chỗ mới). Chạy từng cái một (cổng 8000, và đo giờ)."""
M = "main.py"
PRICE = '''        weight = find(code, db).weight
    return {"code": code, "price": partner.ask(weight)}'''
HELD = '''        weight = find(code, db).weight
        return {"code": code, "price": partner.ask(weight)}'''
DOOR = "Door(places=partner.MOST, line=30, patience=0.5)"
LOI = [
  ("a", "giá: vẫn giữ đường dây", M, PRICE, HELD),
  ("a", "giá: gọi hai lần", M, PRICE, '''        weight = find(code, db).weight
    partner.ask(weight)
    return {"code": code, "price": partner.ask(weight)}'''),
  ("a", "không có cửa", M, ", dependencies=[Depends(door)]", ""),
  ("a", "cửa rộng hơn đối tác cho", M, DOOR, "Door(places=20, line=30, patience=0.5)"),
  ("a", "hàng dài vô tận", M, DOOR, "Door(places=partner.MOST, line=1000, patience=60)"),
  ("a", "cửa quá hẹp", M, DOOR, "Door(places=4, line=30, patience=0.5)"),
  ("a", "cửa không có hàng", M, DOOR, "Door(places=partner.MOST, line=0, patience=0.5)"),
  ("a", "503 thiếu Retry-After", M, ', headers={"Retry-After": "1"}', ""),
  ("a", "nói 429 thay vì 503", M, 'HTTPException(503, "full"', 'HTTPException(429, "full"'),
  ("a", "cửa đặt trước cả nhà", M, "app = FastAPI(lifespan=lifespan)", "async def early():\n    async for _ in door():\n        yield\n\n\napp = FastAPI(lifespan=lifespan, dependencies=[Depends(early)])"),
  ("a", "báo cáo giữ mãi", M, "time.monotonic() + 3", "time.monotonic() + 3000"),
  ("a", "báo cáo giữ 20 giây", M, "time.monotonic() + 3", "time.monotonic() + 20"),
  ("a", "báo cáo vẫn tính trên vòng lặp, không giữ lại", M, "kept[\"report\"] = await run_in_threadpool(cook)\n            kept[\"until\"] = time.monotonic() + 3", "time.sleep(0.3)\n            kept[\"report\"] = cook()"),
  ("a", "giá giữ lại nên cũ", M, 'def price(code: str):\n', 'def price(code: str):\n    if code not in OLD:\n        OLD[code] = fresh_price(code)\n    return OLD[code]\n\n\nOLD: dict = {}\n\n\ndef fresh_price(code: str):\n'),
  ("a", "danh sách giữ lại nên cũ", M, 'def parcels(db: Db, depot: str = "D1", page: int = 1):\n', 'def parcels(db: Db, depot: str = "D1", page: int = 1, old: Annotated[dict, Depends(lambda: LISTS)] = {}):  # noqa: B006\n    if (depot, page) not in old:\n        old[depot, page] = fresh_list(db, depot, page)\n    return old[depot, page]\n\n\nLISTS: dict = {}\n\n\ndef fresh_list(db, depot, page):\n'),
  ("a", "sự kiện đầu thay vì cuối", M, "Event.at.desc()", "Event.at"),
  ("a", "quên trang", M, "question.offset((page - 1) * PAGE)", "question.offset(0)"),
  ("a", "bỏ kiểm cân nặng", M, "Field(gt=0, le=1000)", "Field()"),
  ("a", "mở 12 đường dây", M, "pool_size=5, max_overflow=0)", "pool_size=12, max_overflow=0)\nHOLD = [engine.connect() for _ in range(9)]"),
  ("b", "đối tác bị gọi 20 cuộc", M, "asyncio.Semaphore(partner.MOST)", "asyncio.Semaphore(20)"),
  ("b", "cho vào tất cả", M, "if inside >= 45", "if inside >= 4500"),
  ("b", "từ chối gần hết", M, "if inside >= 45", "if inside >= 12"),
  ("b", "ra khỏi cửa mà quên đếm xuống", M, "        inside -= 1", "        inside -= 0"),
  ("b", "chỉ trả chỗ khi không có lỗi", M, "raise HTTPException(404, \"there is no such parcel\")\n        async with", "raise LookupError(code)\n        async with"),
  ("b", "báo cáo mỗi 20 giây", M, "asyncio.sleep(2)", "asyncio.sleep(20)"),
  ("b", "báo cáo chỉ làm lúc bật", M, "        await make_report()\n\n\n@asynccontextmanager", "        pass\n\n\n@asynccontextmanager"),
  ("b", "danh sách kho lạ thì 404", M, "    return await ask(LIST, depot=depot, skip=(page - 1) * 20)", "    found = await ask(LIST, depot=depot, skip=(page - 1) * 20)\n    if not found:\n        raise HTTPException(404, \"no such depot\")\n    return found"),
]
