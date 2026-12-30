import { modun, app, read, write } from './_fa.mjs';

export default modun('fa-3-3-auth-dep', '3.3 Access checks', [

  read('The studio pass|||Thẻ vào phòng thu',
    'The studio checks identity before role. Predict the status for three visitors.|||Phòng thu kiểm danh tính trước vai trò. Đoán mã HTTP của ba người đến.',
    app + `from typing import Annotated
from fastapi import Header, Depends, HTTPException

def person(x_pass: str | None = Header(None)):
    if x_pass not in ("A", "B"):
        raise HTTPException(401)
    return x_pass

@app.get("/mix")
def mix(who: Annotated[str, Depends(person)]):
    if who != "B":
        raise HTTPException(403)
    return {"ready": True}
`,
    [['get("/mix")',401],['get("/mix", headers={"X-Pass":"A"})',403],['get("/mix", headers={"X-Pass":"B"})',200]],
    [['An unknown visitor has no identity.|||Người lạ chưa có danh tính.',[403,403,200]],['A known visitor can still lack permission.|||Người đã nhận diện vẫn có thể thiếu quyền.',[401,200,200]]],
    'Trace the dependency first.|||Theo dấu dependency trước.',
    'The first check stops an unknown caller. The second check denies a known caller without the right pass.|||Phép kiểm đầu chặn người lạ. Phép kiểm sau từ chối người đã nhận diện nhưng không có quyền.'),
  write('A staff badge|||Thẻ nhân viên',
    'A library desk shows the name on a staff badge. A made-up badge must get the same reply as a missing one.|||Quầy thư viện hiện tên trên thẻ nhân viên. Thẻ bịa và thẻ thiếu phải nhận cùng câu trả lời.',
    'Use `person` with Depends in `me` at `GET /me`. Read `X-Card`. A maps to Hoa, B to Kim. Return 200 `{"name":…}` or 401 `{"detail":"unknown"}`.|||Dùng `person` qua Depends trong `me` ở `GET /me`. Đọc `X-Card`. A là Hoa, B là Kim. Trả 200 `{"name":…}` hoặc 401 `{"detail":"unknown"}`.',
    app + `from typing import Annotated
from fastapi import Depends, Header, HTTPException

cards = {"A": "Hoa", "B": "Kim"}

def person(x_card: str | None = Header(None)):
    if x_card not in cards:
        raise HTTPException(401, "unknown")
    return cards[x_card]

@app.get("/me")
def me(name: Annotated[str, Depends(person)]):
    return {"name": name}
`,
    [['get("/me", headers={"X-Card":"A"})',200,{name:'Hoa'}],['get("/me", headers={"X-Card":"B"})',200,{name:'Kim'}],
     ['get("/me")',401,{detail:'unknown'}],['get("/me", headers={"X-Card":"C"})',401,{detail:'unknown'}],
     ['get("/me")',200,{name:'Le'},'app.dependency_overrides[person] = lambda: "Le"']],
    [['Missing cards need 401.|||Thiếu thẻ cần trả 401.','Header(None)','Header()'],['Look up the actual card.|||Tra đúng thẻ.','cards[x_card]','cards["A"]']],
    ['return cards[x_card]','return cards.get(x_card)'],
    'Let a missing header reach the dependency.|||Cho phép header thiếu đi vào dependency.',
    'A header is enough for this exercise. In a real service the identity must come from a verified credential.|||Bài này dùng thẻ giả qua header. Dịch vụ thật cần xác minh thông tin xác thực trước khi tin danh tính.',
    {dau:app+'from typing import Annotated\nfrom fastapi import Depends, Header, HTTPException\ncards = {"A": "Hoa", "B": "Kim"}\n',thu:'send `GET /me` with `X-Card: A` for 200 `{"name":"Hoa"}`.|||gửi `GET /me` với `X-Card: A` để thấy 200 `{"name":"Hoa"}`.'}),
  write('The kitchen roster|||Lịch trực bếp',
    'A kitchen assistant can read the roster. Only the chef may publish it.|||Phụ bếp được xem lịch trực. Chỉ bếp trưởng được công bố lịch.',
    'Write `allow(*roles)` returning a dependency that uses `role`. Protect `view` at `GET /roster` for both roles and `publish` at `POST /roster` for chef only. Return 200 `{"role":…}`, 401 `{"detail":"unknown"}` for an unknown badge, 403 `{"detail":"denied"}` for a wrong role.|||Viết `allow(*roles)` trả về dependency dùng `role`. Bảo vệ `view` ở `GET /roster` cho cả hai vai, `publish` ở `POST /roster` chỉ cho chef. Trả 200 `{"role":…}`, thẻ lạ nhận 401 `{"detail":"unknown"}`, sai vai nhận 403 `{"detail":"denied"}`.',
    app + `from typing import Annotated
from fastapi import Depends, Header, HTTPException

def role(x_badge: str | None = Header(None)):
    if x_badge not in ("chef", "helper"):
        raise HTTPException(401, "unknown")
    return x_badge

def allow(*roles):
    def check(who: Annotated[str, Depends(role)]):
        if who not in roles:
            raise HTTPException(403, "denied")
        return who
    return check

@app.get("/roster")
def view(who: Annotated[str, Depends(allow("chef", "helper"))]):
    return {"role": who}

@app.post("/roster")
def publish(who: Annotated[str, Depends(allow("chef"))]):
    return {"role": who}
`,
    [['get("/roster", headers={"X-Badge":"helper"})',200,{role:'helper'}],['post("/roster", headers={"X-Badge":"chef"})',200,{role:'chef'}],
     ['post("/roster", headers={"X-Badge":"helper"})',403,{detail:'denied'}],['post("/roster")',401,{detail:'unknown'}],
     ['get("/roster")',200,{role:'chef'},'app.dependency_overrides[role] = lambda: "chef"']],
    [['Use the allowed roles for each operation.|||Dùng đúng tập vai cho từng thao tác.','if who not in roles:','if False:'],['Keep both roles for reading.|||Giữ cả hai vai khi đọc.','"chef", "helper"', '"chef"']],
    ['if who not in roles:', 'if not any(who == r for r in roles):'],
    'Return the inner check function.|||Trả về hàm kiểm bên trong.',
    'Calling allow configures a check once. FastAPI calls the returned function for each request.|||Gọi allow để cấu hình phép kiểm một lần. FastAPI gọi hàm được trả về cho từng yêu cầu.',
    {kho:'MEDIUM',dau:app+'from typing import Annotated\nfrom fastapi import Depends, Header, HTTPException\n\ndef role(x_badge: str | None = Header(None)):\n    if x_badge not in ("chef", "helper"):\n        raise HTTPException(401, "unknown")\n    return x_badge\n',
     thu:'send `GET /roster` with `X-Badge: helper` for 200 `{"role":"helper"}`.|||gửi `GET /roster` với `X-Badge: helper` để thấy 200 `{"role":"helper"}`.'}),
  write('A private recording|||Bản thu riêng',
    'A singer can read another singer’s recording by changing the number. Fix the ownership check.|||Ca sĩ đổi số trên đường dẫn là xem được bản thu của người khác. Sửa phép kiểm chủ sở hữu.',
    'Keep `track` at `GET /tracks/{n}`. Read `X-User`. Only A and B are known. Unknown users get 401 `{"detail":"unknown"}`. Missing and foreign tracks both get 404 `{"detail":"missing"}`. Owners get 200 `{"title":…}`. Bad n gets 422 for known users.|||Giữ `track` ở `GET /tracks/{n}`. Đọc `X-User`. Chỉ A và B là người đã biết. Người lạ nhận 401 `{"detail":"unknown"}`. Bản thu thiếu hoặc của người khác đều nhận 404 `{"detail":"missing"}`. Chủ bản thu nhận 200 `{"title":…}`. Sai kiểu n nhận 422 với người đã biết.',
    app + `from typing import Annotated
from fastapi import Depends, Header, HTTPException

tracks = {1: ("A", "Rain"), 2: ("B", "Wind")}

def user(x_user: str | None = Header(None)):
    if x_user not in ("A", "B"):
        raise HTTPException(401, "unknown")
    return x_user

@app.get("/tracks/{n}")
def track(n: int, who: Annotated[str, Depends(user)]):
    if n not in tracks or tracks[n][0] != who:
        raise HTTPException(404, "missing")
    return {"title": tracks[n][1]}
`,
    [['get("/tracks/1", headers={"X-User":"A"})',200,{title:'Rain'}],['get("/tracks/2", headers={"X-User":"B"})',200,{title:'Wind'}],
     ['get("/tracks/2", headers={"X-User":"A"})',404,{detail:'missing'}],['get("/tracks/3", headers={"X-User":"A"})',404,{detail:'missing'}],
     ['get("/tracks/1")',401,{detail:'unknown'}],['get("/tracks/x", headers={"X-User":"B"})',422,['path.n']]],
    [['Check the owner as well as existence.|||Kiểm chủ sở hữu cùng với sự tồn tại.',' or tracks[n][0] != who',''],['Keep both refusals identical.|||Giữ hai lời từ chối giống hệt nhau.','404, "missing"','403, "missing"']],
    ['if n not in tracks or tracks[n][0] != who:', 'if tracks.get(n, (None,))[0] != who:'],
    'Compare the owner with the injected identity.|||So chủ sở hữu với danh tính được truyền vào.',
    'The same 404 keeps the existence of private tracks hidden.|||Cùng một mã 404 giúp giữ kín việc bản thu riêng có tồn tại hay không.',
    {fix:true,thu:'send `GET /tracks/1` with `X-User: A` for 200 `{"title":"Rain"}`.|||gửi `GET /tracks/1` với `X-User: A` để thấy 200 `{"title":"Rain"}`.'}),
]);
