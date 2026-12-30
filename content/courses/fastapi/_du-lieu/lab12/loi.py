"""Vá nửa vời, để thử bộ chấm Lab 12: (bản, tên, tệp, chỗ cũ, chỗ mới). Mỗi cái là một cách vá người mới hay làm."""
M = "main.py"
SORT = '    if sort not in SORT:\n        raise HTTPException(422, f"sort by one of {\', \'.join(SORT)}")\n'
EQ = "        rows = rows.where(Parcel.status == status)"
VER = "    if not hasher.verify(password, kept or NOBODY) or kept is None:\n"
SHOW = '    if not re.fullmatch(r"[0-9a-f]{32}", name) or not (PHOTOS / name).exists():'
NAME = '    name = secrets.token_hex(16) + ".jpg"'
HOST = '    if where.scheme != "https" or where.host != HOOK or where.userinfo:'
LOI = [
  ("a", "đăng ký trả cả hàng", M, "def join(new: NewPerson, db: Db) -> PersonOut:", "def join(new: NewPerson, db: Db):"),
  ("a", "cùng câu nhưng khác giờ", M, VER, "    if kept is None or not hasher.verify(password, kept):\n"),
  ("a", "cùng giờ nhưng khác câu", M, VER, '    if not hasher.verify(password, kept or NOBODY) and kept is None:\n        raise HTTPException(401, "nobody here has this address")\n' + VER),
  ("a", "status chỉ bỏ dấu nháy đầu", M, EQ, "        from sqlalchemy import text\n\n        rows = rows.where(text(\"status = '\" + status.replace(\"'\", \"\", 1) + \"'\"))"),
  ("a", "status dán chuỗi", M, EQ, "        from sqlalchemy import text\n\n        rows = rows.where(text(f\"status = '{status}'\"))"),
  ("b", "sort nhận rồi bỏ qua", M, "    return sorted(rows, key=lambda row: row[sort])", "    return rows"),
  ("a", "sort dán vào text, chỉ cấm ; và --", M, SORT, '    from sqlalchemy import text\n\n    if ";" in sort or "--" in sort:\n        raise HTTPException(422, "no")\n    SORT = {sort: text(sort)}\n'),
  ("a", "ghi chú vẫn ra", M, "def one(code: str, me: Me, db: Db) -> ParcelOut:", "def one(code: str, me: Me, db: Db):"),
  ("b", "PIN ra ở câu trả lời khi sửa", M, "    return parcel | new.model_dump(exclude_none=True)", '    return parcel | {"pin": "1"}'),
  ("a", "sửa thì quên hỏi chủ", M, '    if parcel is None or parcel.sender != me.id:\n        raise HTTPException(404, "there is no such parcel")\n    for', '    if parcel is None:\n        raise HTTPException(404, "there is no such parcel")\n    for'),
  ("a", "tiền cước vẫn đặt được", M, "    address: str | None = None\n", "    address: str | None = None\n    fee: int | None = None\n"),
  ("a", "ảnh: chỉ bỏ ../", M, NAME, '    name = photo.filename.replace("../", "")'),
  ("a", "ảnh: giữ tên người gửi", M, NAME, "    name = photo.filename"),
  ("a", "ảnh: lấy tên cuối nên đè nhau", M, NAME, "    name = Path(photo.filename).name"),
  ("b", "tải xuống: chỉ cấm bắt đầu bằng ..", M, SHOW, '    if name.startswith("..") or not (PHOTOS / name).exists():'),
  ("b", "tải xuống: không kiểm", M, SHOW, "    if not (PHOTOS / name).exists():"),
  ("b", "tải xuống: rửa ../", M, SHOW, '    name = name.replace("../", "")\n    if not (PHOTOS / name).exists():'),
  ("b", "PIN: đếm theo người", M, "if wrong[code] >= 5", 'if wrong[me["id"]] >= 5'),
  ("b", "PIN: đếm mà không khoá", M, "if wrong[code] >= 5", "if wrong[code] >= 5000"),
  ("a", "PIN: quên lưu số lần", M, "        db.commit()\n        raise HTTPException(403", "        raise HTTPException(403"),
  ("b", "PIN: khoá ngay lần đầu", M, "if wrong[code] >= 5", "if wrong[code] >= 1"),
  ("b", "webhook: chỉ xem có chữ hooks", M, "if not ALLOWED.match(hook.url)", 'if "hooks.tradon.example" not in hook.url'),
  ("b", "webhook: startswith quên dấu /", M, "if not ALLOWED.match(hook.url)", 'if not hook.url.startswith("https://hooks.tradon.example")'),
  ("a", "webhook: vẫn theo redirect", M, "follow_redirects=False", "follow_redirects=True"),
  ("a", "webhook: cấm 127.0.0.1", M, HOST, '    if where.host in ("127.0.0.1", "localhost"):'),
  ("a", "webhook: cấm hết", M, HOST, "    if True:"),
  ("a", "email trùng thì đọc nguyên lỗi", M, 'except IntegrityError:\n        raise HTTPException(409, "please use another address") from None', "except IntegrityError as error:\n        raise HTTPException(409, str(error)) from None"),
  ("a", "đối tác im thì đọc nguyên lỗi", M, 'except httpx2.HTTPError:\n        raise HTTPException(502, "nobody answers there") from None', "except httpx2.HTTPError as error:\n        raise HTTPException(502, str(error)) from None"),
  ("b", "bản cũ còn đó", M, '@app.get("/v1/export")', '@app.get("/v0/parcels/{code}", include_in_schema=False)\ndef old(code: str):\n    return ask("SELECT * FROM parcels WHERE code = :code", code=code)\n\n\n@app.get("/v1/export")'),
  ("b", "xuất dữ liệu ai cũng xem", M, 'if me["role"] != "manager"', 'if me["role"] == "driver"'),
  ("b", "tên có dấu nháy bị từ chối", M, "    id = uuid.uuid4().hex\n    if", "    id = uuid.uuid4().hex\n    if \"'\" in new.name:\n        raise Refused(422, \"no quotation marks\")\n    if"),
  ("b", "giao xong không đổi trạng thái", M, "SET status = 'delivered'", "SET status = status"),
]
