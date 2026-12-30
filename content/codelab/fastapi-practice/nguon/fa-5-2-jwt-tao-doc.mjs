import { lesson, make, init, get, post, error } from './_short.mjs';
const q=make('auth');
const base=`import lab_clock as caller
from fastapi import Depends
def clock():return caller.now()
tickets={"A":5,"B":10}
`;
const timed=base+`@app.get("/pass/{key}")
def valid(key:str,now=Depends(clock)):
    if key not in tickets or now>=tickets[key]:
        raise HTTPException(401,"invalid")
    return {"ok":True}
`;
const at=n=>'app.dependency_overrides[clock]=lambda:'+n;
const unknown=error("GET /pass/X",401,"invalid");
const allowed=get("/pass/A",{ok:true},at(4));
const expired=error("GET /pass/A",401,"invalid",at(5));
export default lesson('fa-5-2-jwt-tao-doc', '5.2 Expiry and verification', [

 q("Vé vào bể|Pool entry","Như kiểm vé bơi theo giờ. Chị cần biết vé còn dùng được ở đúng thời điểm hết hạn hay không.|Nhu checks timed pool passes. She needs the exact expiry boundary.",
 "Đọc clock rồi so với hạn vé. Ghi mã HTTP.|Read the clock and compare it with expiry. Record status.",
 timed,[4,5,6].map(n=>["client.get('/pass/A').status_code",n===4?200:401,at(n)]),null,
 "Dấu bằng nằm ở nhánh nào?|Where does equality fall?~Đọc hạn của A.|Read the expiry of A.",
 "Giờ 4 còn trước hạn nên nhận 200. Giờ 5 chạm hạn, giờ 6 đã quá hạn nên cả hai nhận 401.|At 4 the pass is valid and gets 200. Both 5 and 6 get 401.",
 "Bạn cho phép giờ 5 vì nghĩ hạn tính cả mốc cuối. Như sẽ nhận khách quá giờ.|You include the expiry instant. Nhu admits a late guest.~Bạn dùng giờ máy thật. Bài kiểm đã thay clock.|You use wall time. The test replaces clock.",
 "Đặt đồng hồ vào dependency để thử đúng ranh giới.|Inject a clock to test the boundary.",{sample:"GET /pass/A"}),
 q("Hạn thẻ xe|Parking deadline","Trâm quản lý bãi xe. Khách cần biết thẻ còn hiệu lực trước khi vào.|Tram manages parking. Drivers need to know if a pass is still valid.",
 "GET /pass/{key} nhận mã thẻ, dùng clock qua Depends. Trả 200 {ok:true} khi còn hạn, còn lại 401 detail invalid.|GET /pass/{key} uses clock through Depends. Return 200 {ok:true} before expiry or 401 detail invalid.",
 timed,[allowed,expired,unknown,get("/pass/B",{ok:true},at(8))],
 [[">=",">"],["key not in tickets or ",""],["now>=tickets[key]","tickets[key]<=now"]],
 "Mốc hết hạn thuộc phía nào?|Which side includes expiry?~Thẻ thiếu có thể tra bảng được không?|Can an absent key be looked up?",
 "FastAPI cấp giờ hiện tại cho valid. Hàm tra thẻ rồi từ chối nếu đã tới hạn.|FastAPI injects the current time. The handler checks the pass and refuses at expiry.",
 "Bạn dùng dấu lớn hơn để tính thêm một lượt. Trâm sẽ mở cổng lúc hết hạn.|You use strict greater-than. Tram opens the gate at expiry.~Bạn tra thẻ trước khi kiểm tồn tại. Khách lạ gặp 500.|You index before checking. Unknown keys get 500.",
 "Trong bài dùng giờ giả và thẻ tra bảng. JWT thật phải kiểm chữ ký, hạn và người nhận.|This lab uses a fake clock and lookup table. Verify signature, expiry and audience for real JWTs."),
 q("Vé một buổi|Session pass","Khoa cấp vé cho khách dự buổi nói chuyện. Vé phải có hạn và không được lặp lại giữa hai khách.|Khoa issues event passes. Each needs an expiry and a unique random value.",
 "POST /issue tạo vé ngẫu nhiên bằng secrets, lưu hạn clock()+5. Trả 200 {token} dạng chữ.|POST /issue creates a random token with secrets and stores clock()+5. Return 200 with string token.~GET /pass/{key} kiểm như thẻ có hạn, trả 200 {ok:true} hoặc 401 detail invalid.|GET /pass/{key} returns 200 {ok:true} or 401 detail invalid.",
 timed+`import secrets
@app.post("/issue")
def issue(now=Depends(clock)):
    token=secrets.token_urlsafe(16)
    tickets[token]=now+5
    return {"token":token}
`,
 [allowed,expired,unknown,["[client.post('/issue').status_code,client.get('/pass/'+client.post('/issue').json()['token']).status_code]",[200,200],at(1)],["client.post('/issue').json()['token'] != client.post('/issue').json()['token']",true]],
 [["secrets.token_urlsafe(16)","'fixed'"],["now+5","now"],["secrets.token_urlsafe(16)","secrets.token_hex(16)"]],
 "Khi nào cần sinh mã mới?|When should a token be generated?~Hãy thử hai lượt cấp liên tiếp.|Try two issues in a row.",
 "Issue sinh mã rồi lưu hạn. Lượt tra sau dùng mã vừa cấp để kiểm thời gian.|Issue creates a token and stores its deadline. The next lookup checks that deadline.",
 "Bạn dùng mã mẫu cho mọi khách. Khoa không thể phân biệt hai vé.|You reuse one sample token. Khoa cannot distinguish visitors.~Bạn lưu giờ cấp làm hạn. Vé vừa cấp đã hết.|You save the issue time as expiry. The pass is already expired.",
 "Khi lưu thật, chỉ giữ dấu băm của vé ngẫu nhiên.|In production store only a fingerprint of each random token.",{sample:"POST /issue",tryIt:"Trên máy mình, lưu main.py, chạy fastapi dev, mở /docs rồi gọi POST /issue để thấy 200 cùng token mới.|Save main.py, run fastapi dev, open /docs and call POST /issue for 200 with a fresh token."}),
 q("Thẻ thu hồi|Revoked passes","Hà khóa thẻ nhân viên nghỉ việc. Máy vẫn nhận vé chưa tới hạn nên Hà cần kiểm cả danh sách thu hồi.|Ha revokes a former employee's pass. The gate still accepts it before expiry.",
 "GET /pass/{key} chỉ trả 200 {ok:true} khi thẻ tồn tại, chưa hết hạn và không bị thu hồi.|GET /pass/{key} returns 200 {ok:true} only for a known, unexpired, active pass.~Còn lại trả 401 detail invalid. B đã bị thu hồi.|Otherwise return 401 detail invalid. B is revoked.",
 timed.replace("tickets={","revoked={'B'}\ntickets={").replace("if key not","if key in revoked or key not"),
 [allowed,error("GET /pass/B",401,"invalid",at(2)),expired,unknown],
 [["key in revoked or ",""],["now>=tickets[key]","False"],["key in revoked","key in set(revoked)"]],
 "Hạn còn có nghĩa là quyền còn không?|Does expiry alone prove access?~Hãy kiểm lại trạng thái hiện tại.|Check the current state.",
 "Hàm đối chiếu danh sách thu hồi trước khi chấp nhận. Thẻ B bị từ chối dù chưa hết hạn.|The handler checks revocation before accepting. B fails even before expiry.",
 "Bạn tin hạn là đủ. Hà vẫn thấy người đã nghỉ vào được.|You trust expiry alone. Ha sees a former employee admitted.~Bạn bỏ kiểm hạn khi đã có danh sách. Vé cũ vẫn dùng được.|You skip expiry. Old tickets still work.",
 "Nếu dùng JWT, cần quy định thời gian thu hồi có hiệu lực.|For JWTs define the revocation delay.",{fix:true}),
]);
