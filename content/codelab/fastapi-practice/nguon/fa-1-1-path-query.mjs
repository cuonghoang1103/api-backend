import { modun, app, read, write } from './_fa.mjs';

export default modun('fa-1-1-path-query', '1.1 Path and query', [

  read('A seat called free|||Ghế tên free',
    'The cinema adds a page for free seats. Predict the status before the staff move any routes.|||Rạp phim thêm trang xem ghế trống. Đoán mã HTTP trước khi nhân viên đổi thứ tự khai báo.',
    app + `
@app.get("/seats/{seat}")
def seat_info(seat: int, row: str | None):
    return {"seat": seat, "row": row}

@app.get("/seats/free")
def free():
    return [1, 2]
`,
    [['get("/seats/free")',422],['get("/seats/3")',422],['get("/seats/3?row=A&roe=B")',200]],
    [['The first matching route wins.|||Đường khớp đầu tiên được chọn.',[200,422,200]],
     ['A nullable type needs a default to allow omission.|||Muốn bỏ qua tham số thì phải có mặc định.',[422,200,200]]],
    'The router chooses before it checks the integer.|||Router chọn đường trước khi kiểm số nguyên.',
    'The first route catches free. Row is required. The misspelled extra parameter is ignored.|||Đường đầu bắt cả chữ free. row là bắt buộc. Tham số thừa viết sai chính tả bị bỏ qua.'),
  write('Locker keys|||Chìa khóa tủ đồ',
    'At a skating hall the clerk checks how many keys to issue for a group.|||Ở sân trượt, nhân viên kiểm tra số chìa khóa tủ cần phát cho một nhóm khách.',
    'Write `keys(zone, count)` for `GET /lockers/{zone}`. Require `zone` from 1 to 4 and query `count` from 1 to 6, both integers. Default count is 1. Return 200 `{"zone":zone,"count":count}`. Bad values get 422.|||Viết `keys(zone, count)` cho `GET /lockers/{zone}`. Số nguyên `zone` từ 1 đến 4, số nguyên `count` trong truy vấn từ 1 đến 6, mặc định 1. Trả 200 `{"zone":zone,"count":count}`. Sai nhận 422.',
    app + `from fastapi import Path, Query

@app.get("/lockers/{zone}")
def keys(zone: int = Path(ge=1, le=4), count: int = Query(1, ge=1, le=6)):
    return {"zone": zone, "count": count}
`,
    [['get("/lockers/2")',200,{zone:2,count:1}],['get("/lockers/4?count=6")',200,{zone:4,count:6}],
     ['get("/lockers/0?count=7")',422,['path.zone','query.count']],['get("/lockers/5")',422,['path.zone']],['get("/lockers/1?count=0")',422,['query.count']]],
    [['Check both fields.|||Kiểm cả hai trường.','Path(ge=1, le=4)','Path()'],['The default is one key.|||Mặc định phát một chìa.','Query(1','Query(2']],
    ['return {"zone": zone, "count": count}','return dict(zone=zone, count=count)'],
    'Use Path for the zone and Query for the count.|||Dùng Path cho khu và Query cho số chìa.',
    'The two bounds are inclusive. FastAPI reports bad path and query values together.|||Hai đầu khoảng đều được nhận. FastAPI báo cùng lúc lỗi ở đường dẫn và truy vấn.'),
  write('A shift report|||Phiếu trực ca',
    'The lighthouse keeper filters the log by day and duty. The radio app repeats a key for several duties.|||Người gác đèn biển lọc sổ theo ngày và nhiệm vụ. Ứng dụng bộ đàm gửi lặp tên tham số khi chọn nhiều việc.',
    'Write `report` for `GET /posts/{code}`. Code is L plus two digits. Require query `day` as a date YYYY-MM-DD. Accept repeated `duty` values watch or repair, default empty list. Query `urgent` is boolean, default false. Return 200 with these four fields, 422 for invalid input.|||Viết `report` cho `GET /posts/{code}`. Mã gồm L và hai chữ số. Truy vấn bắt buộc có ngày `day` dạng YYYY-MM-DD. Cho phép lặp `duty` với giá trị watch hoặc repair, mặc định danh sách rỗng. `urgent` là kiểu đúng sai, mặc định false. Trả 200 với bốn trường đó, sai nhận 422.',
    app + `from datetime import date
from enum import StrEnum
from typing import Annotated, Literal
from fastapi import Path, Query

class Duty(StrEnum):
    watch = "watch"
    repair = "repair"

@app.get("/posts/{code}")
def report(day: date, duty: Annotated[list[Duty], Query(default_factory=list)],
           code: str = Path(pattern=r"^L[0-9]{2}$"), urgent: bool = False):
    return {"code": code, "day": day, "duty": duty, "urgent": urgent}
`,
    [['get("/posts/L03?day=2026-04-02")',200,{code:'L03',day:'2026-04-02',duty:[],urgent:false}],
     ['get("/posts/L40?day=2026-04-03&duty=repair&duty=watch&urgent=yes")',200,{code:'L40',day:'2026-04-03',duty:['repair','watch'],urgent:true}],
     ['get("/posts/L4?day=bad&duty=other&urgent=maybe")',422,['path.code','query.day','query.duty.0','query.urgent']],
     ['get("/posts/L07")',422,['query.day']]],
    [['A list needs Query.|||Danh sách trong truy vấn cần Query.','Query(default_factory=list)','[]'],['Limit the duty names.|||Giới hạn tên nhiệm vụ.','list[Duty]','list[str]']],
    ['list[Duty]', 'list[Literal["watch", "repair"]]'],
    'Declare the list as a query parameter.|||Khai báo danh sách là tham số truy vấn.',
    'Query keeps repeated values in order. The date and boolean are converted before the handler runs.|||Query giữ thứ tự các giá trị lặp. Ngày và giá trị đúng sai được đổi kiểu trước khi vào hàm.',{kho:'MEDIUM',phut:18}),
  write('An empty shelf|||Kệ sách trống',
    'A volunteer types `flor` instead of `floor` and gets every book. Make the search reject unknown query keys.|||Tình nguyện viên gõ `flor` thay vì `floor` và nhận cả kho sách. Sửa để bộ lọc từ chối tên truy vấn lạ.',
    'Keep `shelf` for `GET /shelf`. The sole query `floor` is an optional integer from 1 to 3. Return 200 `{"floor":null}` when omitted or the supplied number. Reject unknown keys and invalid values with 422.|||Giữ `shelf` cho `GET /shelf`. Truy vấn chỉ có `floor`, số nguyên từ 1 đến 3, được bỏ qua. Trả 200 `{"floor":null}` nếu thiếu, có thì trả số đã gửi. Tên lạ hoặc giá trị sai nhận 422.',
    app + `from typing import Annotated
from fastapi import Query
from pydantic import BaseModel, Field, ConfigDict

class Filter(BaseModel):
    model_config = ConfigDict(extra="forbid")
    floor: int | None = Field(None, ge=1, le=3)

@app.get("/shelf")
def shelf(filters: Annotated[Filter, Query()]):
    return {"floor": filters.floor}
`,
    [['get("/shelf")',200,{floor:null}],['get("/shelf?floor=2")',200,{floor:2}],['get("/shelf?flor=2")',422,['query.flor']],['get("/shelf?floor=4")',422,['query.floor']]],
    [['Ignoring extra keys hides typos.|||Bỏ qua tên lạ sẽ che mất lỗi gõ.','"forbid"','"ignore"'],['None needs a default.|||Muốn bỏ qua thì cần mặc định.','Field(None,','Field(']],
    ['return {"floor": filters.floor}','return filters.model_dump()'],
    'Use a query model with extra forbidden.|||Dùng model cho truy vấn và cấm trường thừa.',
    'The query model sees all keys and rejects the typo before the search.|||Model truy vấn nhìn thấy mọi tên và chặn lỗi gõ trước khi tìm sách.',{fix:true}),
]);
