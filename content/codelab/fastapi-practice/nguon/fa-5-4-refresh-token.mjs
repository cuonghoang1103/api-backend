import { lesson,pack,get,post,error,status,answer } from './_pack.mjs';
const base=`import secrets
active={"a":"A","b":"B"}
def get_owner(key):
    if key not in active:raise HTTPException(401,"invalid")
    return active[key]
@app.get("/me/{key}")
def me(key:str):
    return {"user":get_owner(key)}
`;
const revoke=base+`@app.post("/logout/{key}")
def logout(key:str):
    get_owner(key)
    del active[key]
    return {"closed":True}
`;
const exchange=base+`used={}
@app.post("/refresh/{key}")
def refresh(key:str):
    if key in used:
        owner=used[key]
        for token in list(active):
            if active[token]==owner:del active[token]
        raise HTTPException(401,"invalid")
    owner=get_owner(key)
    used[key]=owner
    del active[key]
    new=secrets.token_hex(16)
    active[new]=owner
    return {"token":new}
`;
const rotate='new=client.post("/refresh/a").json()["token"]';
const checks=[get("/me/a",{user:"A"}),error("GET /me/a",401,"invalid",rotate),["reply(client.get('/me/'+new))",[200,{user:"A"}],rotate],error("POST /refresh/a",401,"invalid",rotate),get("/me/b",{user:"B"},rotate)];
export default lesson('fa-5-4-refresh-token', '5.4 Refresh and logout', pack('auth', 
 {hints:"Theo dấu vé cũ qua từng lần đổi.|Trace the old pass through each exchange.~Hãy đọc lại trạng thái sau lần từ chối.|Read state again after refusal.",tip:"Vé làm mới chỉ dùng một lần. Hãy tách nó khỏi vé truy cập ngắn hạn khi triển khai.|A refresh pass is single-use. Keep it separate from short-lived access tokens in production."},[
 ["Lúc rời quầy|Leaving the desk","Huệ đăng xuất máy dùng chung. Chị cần biết vé nào vẫn mở được hồ sơ.|Hue signs out of a shared device. She wants to know which passes remain valid.",
 "Đọc trạng thái active sau mỗi lượt rồi ghi mã HTTP.|Trace active after each call and record status.",revoke,
 [status("/me/a",200),status("/me/a",401,'client.post("/logout/a")'),status("/me/b",200,'client.post("/logout/a")')],null,
 "A còn hoạt động nên nhận 200. Sau logout, A nhận 401 nhưng B vẫn nhận 200.|A starts with 200. Logout makes A fail with 401 while B still gets 200.",
 "Bạn tưởng đăng xuất chỉ đổi màn hình. Huệ đã xóa vé trong kho.|You expect a screen change only. Hue's pass is removed from storage.~Bạn xóa mọi vé vì dùng chung máy. B vẫn hoạt động.|You expect all passes to vanish. B stays valid."],
 ["Đóng phiên|Close a session","Tùng làm việc tại quầy xe. Anh muốn đăng xuất một thẻ mà đồng nghiệp vẫn tra được hồ sơ.|Tung works at a bike desk. One logout should leave his colleague signed in.",
 "POST /logout/{key} xóa đúng thẻ, trả 200 {closed:true} hoặc 401 detail invalid.|POST /logout/{key} removes one pass. Return 200 {closed:true} or 401 detail invalid.~GET /me/{key} trả 200 {user} nếu còn vé, nếu không trả 401 detail invalid.|GET /me/{key} gives 200 {user} or 401 detail invalid.",revoke,
 [post("/logout/a",{closed:true}),error("GET /me/a",401,"invalid",'client.post("/logout/a")'),get("/me/b",{user:"B"},'client.post("/logout/a")'),error("POST /logout/x",401,"invalid")],
 [["del active[key]","active.clear()"],["del active[key]","pass"],["del active[key]","active.pop(key)"]],
 "Hàm xác nhận vé rồi xóa nó. Lần tra sau chỉ còn những vé khác.|The handler verifies and deletes one pass. Later reads still find other passes.",
 "Bạn xóa cả bảng cho gọn. Đồng nghiệp của Tùng cũng bị ngắt.|You clear the table. Tung's colleague loses access.~Bạn chỉ trả closed. Vé vẫn dùng được.|You only report closed. The pass still works."],
 ["Đổi phiếu|Pass exchange","Oanh phục vụ khách thuê xe. Mỗi lần gia hạn phải đổi phiếu mới và hủy phiếu đã dùng.|Oanh handles bike rentals. Each renewal must replace the old pass.",
 "POST /refresh/{key} đổi vé một lần, trả 200 {token} mới ngẫu nhiên. Vé cũ hoặc lạ nhận 401 detail invalid.|POST /refresh/{key} exchanges a pass once for 200 with random {token}. Used or unknown passes get 401 detail invalid.~GET /me/{key} trả 200 {user} cho vé còn hiệu lực, còn lại 401 detail invalid.|GET /me/{key} returns 200 {user} for active passes or 401 detail invalid.",
 exchange,checks,
 [["del active[key]","pass"],["active[new]=owner","active[new]='B'"],["secrets.token_hex(16)","secrets.token_urlsafe(16)"]],
 "Hàm lấy chủ vé rồi đánh dấu đã dùng. Nó cấp mã mới cho cùng người và xóa mã cũ.|The handler marks the old pass used. It issues a new code to the same holder and deletes the old one.",
 "Bạn giữ vé cũ để tiện quay lại. Oanh sẽ có hai phiếu đang mở.|You retain the old pass. Oanh has two active passes.~Bạn đổi chủ khi cấp mới. Khách sẽ thấy hồ sơ khác.|You change ownership. The visitor sees another profile."],
 ["Phiếu đã dùng|Replayed pass","Trang quản lý thẻ tập. Khi một phiếu đã dùng xuất hiện lại, chị cần khóa các phiếu còn lại của cùng khách.|Trang manages gym passes. Reuse must invalidate that holder's remaining passes.",
 "POST /refresh/{key} đổi vé một lần và trả 200 {token} mới. Nếu dùng lại, thu hồi mọi vé của chủ cũ rồi trả 401 detail invalid.|POST /refresh/{key} rotates once and returns 200 {token}. Reuse revokes all passes for that holder and returns 401 detail invalid.~GET /me/{key} trả 200 {user} cho mã còn hiệu lực, mã lạ hoặc đã hủy nhận 401 detail invalid.|GET /me/{key} returns 200 {user} for active passes or 401 detail invalid.",
 exchange,[...checks,["client.get('/me/'+new).status_code",401,rotate+'\nclient.post("/refresh/a")'],get("/me/b",{user:"B"},rotate+'\nclient.post("/refresh/a")')],
 [["if active[token]==owner:del active[token]","pass"],["if active[token]==owner:del active[token]","del active[token]"],["for token in list(active):","for token in tuple(active):"]],
 "Hàm giữ dấu vết phiếu đã dùng. Khi phiếu quay lại, nó xóa các vé cùng chủ trước khi ném lỗi.|The handler remembers spent passes. A repeat clears the owner's active passes before raising.",
 "Bạn chỉ từ chối lượt lặp. Trang vẫn thấy phiếu mới hoạt động.|You reject only the replay. Trang's new pass remains active.~Bạn khóa cả bảng. Khách khác cũng bị đăng xuất.|You revoke every pass. Unrelated users lose access."] ]));
