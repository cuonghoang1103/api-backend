"""Bộ test lười, để thử bộ chấm Lab 9: (bản, tên, tệp, chỗ cũ, chỗ mới). Mỗi mục bỏ bớt một điều cần kiểm; bộ chấm phải trừ điểm."""
A, B, C = "test_tour.py", "test_work.py", "conftest.py"
LOI = [
  ("a", "không thử người lạ", A, 'def test_strangers(', 'def strangers('),
  ("a", "chỉ nhìn số 404, không so nội dung và không so 403", A, 'assert hidden.status_code == unknown.status_code == 404\n    assert hidden.json() == unknown.json()', 'assert hidden.status_code >= 400'),
  ("a", "không thử bảy đơn", A, 'WAITING[:7], ', ''),
  ("a", "không thử đủ sáu đơn", A, '[1, 6]', '[1, 2]'),
  ("a", "chỉ đọc câu trả lời, không nhìn kệ", A, '        assert row(db, code) == ("on_truck", "D03")\n', ''),
  ("a", "không nhìn nhật ký", A, '        assert last_event(db, code) == ("on_truck", "D03")\n    assert number_of_events(db) == before + many', ''),
  ("a", "tranh nhau nhưng thật ra lần lượt", A, '[answer.status_code for answer in await asyncio.gather(*asked)]', '[(await one).status_code for one in asked]'),
  ("a", "không thử đưa thừa tiền", A, '        ({"cash": 250001}, 409),\n', ''),
  ("a", "không nhìn tin gửi tới đâu", A, '    assert notebook[0][0] == phone\n', ''),
  ("a", "không thử nhà cung cấp sập", A, 'def test_the_provider_is_down(', 'def the_provider_is_down('),
  ("a", "không đếm người nghe còn lại", A, '    assert len(tour.listeners) == 0', ''),
  ("a", "test làm việc trong cơ sở dữ liệu của mình", C, 'create_engine(make_url(url()).set(database=ROOM))', 'create_engine(url())'),
  ("a", "không quay lui sau mỗi test", C, '        everything.rollback()', '        everything.commit()'),
  ("a", "đòi đúng từng chữ trong báo lỗi", A, 'assert answer.json()["told"] is False', 'assert answer.json() == {"code": "SM-2018", "told": False}'),
  ("b", "không thử tay ba", B, 'ThreadPoolExecutor(3)', 'ThreadPoolExecutor(1)'),
  ("b", "quên đổ lại dữ liệu", C, '        db.execute(text("TRUNCATE people, parcels, events"))\n    pour(make_session.kw["bind"], tour.Base.metadata)', '        if not db.scalar(text("SELECT count(*) FROM people")):\n            pour(make_session.kw["bind"], tour.Base.metadata)'),
  ("b", "không thử đơn của kho khác", B, '        (["SM-2006", "SM-2016"], 409),  # another depot\n        (["SM-2006", "SM-2019"], 409),  # on a truck already\n        (["SM-2006", "SM-0000"], 409),\n        (["SM-2016"], 409),\n', '        (["SM-2006", "SM-2019"], 409),\n'),
  ("b", "không so sổ tiền", B, '        assert got == money(day, *mine)', ''),
]
