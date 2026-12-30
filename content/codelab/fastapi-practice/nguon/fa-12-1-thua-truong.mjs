import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const records = `from pydantic import BaseModel, ConfigDict

class Card(BaseModel):
    label: str

@app.get("/card", response_model=Card)
def card():
    return {"label": "lime", "cost": 5}
`;
const add = `from pydantic import BaseModel, ConfigDict

class Entry(BaseModel):
    model_config = ConfigDict(extra="forbid")
    label: str

@app.post("/entry")
def entry(form: Entry):
    return {"label": form.label}
`;
const publicCard = `from fastapi.responses import JSONResponse
row = {"name": "leaf", "price": 25}

@app.get("/item")
def item():
    return JSONResponse({"name": row["name"]})
`;
export default lesson("fa-12-1-thua-truong", "12.1 — Too many fields in, too many fields out", [
  read("Tấm thẻ công khai|Public card", records, [number("/card",{label:"lime"}),["client.get('/card').json().get('cost')",null],["len(client.get('/card').json())",1]], `
Vy in thẻ cho vườn cây giống. Hồ sơ của mỗi cây có giá mua mà khách không được xem. Khi đọc mã, cô thấy hàm trả cả giá nên muốn kiểm xem dữ liệu nào thực sự tới màn hình.|Vy prints public labels for nursery plants. The function returns a purchase cost alongside the name. She checks whether that cost actually reaches a visitor.
\`Card\` chỉ khai báo \`label\`. Hàm \`card\` trả thêm \`cost\` nhưng đường dẫn có \`response_model=Card\`.|The route declares \`Card\` as its response model. The model has one field, although the function returns an additional cost.
Theo dữ liệu từ dòng \`return\` tới phản hồi. Ghi lần lượt JSON, giá trị tra của \`cost\` và số trường trong JSON.|Trace the return value through response filtering. Record the body, the cost lookup and the number of fields.
FastAPI dùng mẫu nào trước khi gửi dữ liệu?|Which model filters the outgoing data?
\`get\` làm gì khi trường không có mặt?|What does \`get\` do when a field is absent?
FastAPI giữ \`label\` nên lượt đầu nhận \`{"label": "lime"}\`. Lượt hai tìm \`cost\` trong JSON đã lọc và nhận \`None\`. Lượt cuối chỉ đếm được một trường.|The response model keeps only the label, giving \`{"label": "lime"}\`. The next lookup finds no cost and returns \`None\`. The last call counts one field.
Nhìn dòng trả về dễ khiến Vy tưởng giá đã lộ. Nếu kiểm trực tiếp hàm Python, cô sẽ thấy dữ liệu nội bộ mà khách không nhận được.|Calling the Python function directly shows both fields. That shortcut would lead Vy to report a leak the HTTP response does not contain.
Đội nên kiểm cả phản hồi qua HTTP. Nếu đồng nghiệp thay từ điển bằng \`JSONResponse\` tự dựng, FastAPI sẽ chuyển nguyên phản hồi đó mà không lọc theo mẫu.|Test the HTTP boundary. If a developer returns a custom \`JSONResponse\`, FastAPI sends it directly without applying this model.
Bạn đếm hai trường vì hồ sơ gốc có hai. JSON công khai chỉ có một.|You count both original fields. The public object has one.
Bạn ghi 5 vì đó là giá mua. Phép tra diễn ra sau bước lọc.|You record the purchase price. The lookup happens after filtering.`),
  exercise("Phiếu nhập giống|Seed intake", add, [["POST /entry {\"label\":\"tea\"}",[200,{label:"tea"}]],["client.post('/entry',json={'label':'tea','cost':3}).status_code",422],["client.post('/entry',json={}).status_code",422]], [["extra=\"forbid\"","extra=\"ignore\""],["label: str","label: str = 'tea'"],["return {\"label\": form.label}","return form.model_dump()"]], `
Sáng tiếp nhận mẫu hạt giống từ các nhà vườn. Mẫu điện tử cũ vẫn gửi cả giá nhập, dù quầy chỉ cần tên hạt. Cô muốn báo lỗi để người gửi sửa biểu mẫu thay vì âm thầm bỏ qua dòng thừa.|A grower submits a seed sample with a price field left over from an old form. Sang needs only the label. She wants the sender to learn that the form must be updated.
Bạn có \`BaseModel\` và \`ConfigDict\` để khai báo mẫu nhận dữ liệu. Tên hạt nằm trong trường \`label\`.|The starter imports Pydantic's model and configuration classes. The incoming seed name belongs in \`label\`.
Khai báo \`Entry\` chỉ nhận \`label\` dạng chuỗi bắt buộc và từ chối trường thừa.~Viết \`POST /entry\` nhận JSON theo mẫu đó. Trả 200 với \`{"label": "tea"}\` cho tên \`tea\`.~Nếu thiếu tên hoặc gửi thêm trường, để FastAPI trả 422 với danh sách lỗi trong \`detail\`.|Define \`Entry\` with one required string \`label\` and forbid extra fields.~Implement \`POST /entry\` for that JSON body. Return 200 with \`{"label": "tea"}\` for \`tea\`.~Let FastAPI return 422 with validation errors in \`detail\` for missing or extra fields.
Pydantic mặc định làm gì với trường ngoài mẫu?|How does Pydantic handle extra fields by default?
Hãy đặt quy tắc về trường thừa ở mẫu đầu vào.|Configure extra fields on the input model.
Khi nhận tên hợp lệ, FastAPI tạo \`Entry\` rồi gọi hàm để trả nhãn. Khi có thêm \`cost\`, mẫu từ chối ngay trong bước kiểm nên hàm không chạy và khách nhận 422.|FastAPI validates the body and passes a valid \`Entry\` to the route. An unexpected cost fails validation first, so the client receives 422 before the handler runs.
Bỏ qua trường lạ giúp ứng dụng cũ tiếp tục chạy. Nhưng Sáng sẽ không biết các nhà vườn vẫn đang gửi dữ liệu giá mà quầy không cần thu thập.|Ignoring unknown fields keeps old forms working. Sang would never learn that growers still submit unnecessary pricing data.
Biểu mẫu nội bộ có thể cần giá mua. Nhóm nên dùng mẫu riêng cho khách để việc thêm trường nội bộ không vô tình mở rộng quyền ghi.|Internal forms may need purchase prices. Separate input models prevent an internal change from silently granting external write access.
Bạn đặt tên mặc định vì biết mẫu thử. Một phiếu thiếu tên cần bị từ chối.|You default to the sample label. Missing names must fail.
Bạn chỉ lọc phản hồi vì khách không cần giá. Trường thừa vẫn được chấp nhận ở đầu vào.|You filter only the reply. The unwanted input is still accepted.`, {start: `from pydantic import BaseModel, ConfigDict
`}),
  fix("Giá bên trong|Internal price", publicCard, [get("/item",{name:"leaf"}),get("/item",{name:"bud"},"row['name']='bud'"),get("/item",{name:"leaf"},"row['phone']='123'")], [["{\"name\": row[\"name\"]}","row"],["row[\"name\"]","'leaf'"],["row[\"name\"]","row.get('name')"]], `
Vũ làm danh mục mẫu giấy cho khách đặt in. Trang chỉ hiện tên nhưng tệp khách tải về chứa cả giá vốn. Anh cần giới hạn dữ liệu ngay tại nơi tạo phản hồi.|Vu's paper catalogue shows only names on screen. The downloaded JSON also contains wholesale prices. He needs the API itself to limit what leaves the service.
\`row\` có \`name\` và \`price\`. Hàm \`item\` đang đưa cả dòng vào \`JSONResponse\`.|The record holds a name and price. The route passes the entire record to a custom JSON response.
Sửa \`GET /item\` để trả 200 chỉ với trường \`name\`, ban đầu là \`{"name": "leaf"}\`.~Luôn đọc tên hiện tại và bỏ mọi trường khác kể cả khi dòng có thêm dữ liệu.|Fix \`GET /item\` to return 200 with only \`name\`, initially \`{"name": "leaf"}\`.~Read the current name and exclude all other fields, including later additions.
Khách cần trường nào để đặt in?|Which field does a customer need?
Hãy tạo đối tượng mới trước khi gọi \`JSONResponse\`.|Build a fresh object before creating the response.
Hàm lấy \`row["name"]\` rồi tạo một đối tượng chỉ chứa tên. Nếu Vũ đổi tên thành \`bud\`, lượt sau trả tên mới. Giá và số điện thoại thêm sau đó vẫn ở trong sổ.|The handler builds a new object from \`row["name"]\`. A rename to \`bud\` appears on the next read. Neither price nor a later phone field reaches the client.
Trả nguyên dòng tiết kiệm mã vì giao diện chỉ hiển thị tên. Nhưng người tải JSON vẫn đọc được toàn bộ giá vốn của cửa hàng.|Sending the full row looks harmless when the page only displays a name. Anyone reading the raw response can still see the cost.
Với phản hồi tự dựng, nhóm cần lọc trường trước khi gửi. Một ca kiểm so toàn bộ JSON sẽ phát hiện cả cột riêng tư chưa có lúc viết test.|Custom responses need explicit field selection. Comparing the whole public object catches private fields added after the test was written.
Bạn chỉ xóa \`price\` vì đó là trường đang lộ. Cột mới vẫn có thể lọt qua.|You remove price alone. Future fields can still leak.
Bạn ghi cứng \`leaf\` vì mẫu đầu đúng. Khách sẽ không thấy tên đã đổi.|You hard-code the sample name. Later edits disappear.`)
]);
