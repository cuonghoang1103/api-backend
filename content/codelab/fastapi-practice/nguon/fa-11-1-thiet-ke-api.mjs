import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const data = `messages = [
    (1, "a", "hello"),
    (2, "b", "private"),
    (3, "a", "bye"),
]
`;
const history = data + `@app.get("/history/{owner}")
def history(owner: str, before: int = 100):
    return [
        key for key, user, text in reversed(messages)
        if user == owner and key < before
    ][:2]
`;
const prompt = `@app.get("/prompt")
def prompt(text: str):
    return [{"role": "system", "content": "brief"}, {"role": "user", "content": text}]
`;
const example = text => get("/prompt?text="+text,[{role:"system",content:"brief"},{role:"user",content:text}]);
const active = `busy = {"a"}

@app.post("/start/{room}")
def start(room: str):
    if room in busy:
        raise HTTPException(409, "busy")
    busy.add(room)
    return {"started": True}
`;
export default lesson("fa-11-1-thiet-ke-api", "11.1 — Designing the API: chat endpoint + history", [
  read("Trang tin cũ|Earlier messages", history, [number("/history/a",[3,1]),number("/history/a?before=3",[1]),number("/history/b?before=2",[])], `
Hoàng làm trợ lý cho đội làm vườn. Khi khách lật sang trang cũ, một tin mới vừa đến khiến màn hình lặp lại tin đã đọc. Anh muốn kiểm cách dùng mã tin làm mốc thay cho số trang.|A gardening assistant receives a new message while a visitor browses history. The next page repeats an item. Hoang checks how an ID boundary changes the result.
\`messages\` lưu từng tin theo thứ tự gửi. Mỗi tin có mã tăng dần, tên người gửi và nội dung. Hàm \`history\` đọc từ cuối danh sách, dùng \`before\` mặc định 100 và lấy tối đa hai mã.|Each entry contains an increasing ID, an owner and text. The history route reads newest first, defaults \`before\` to 100 and returns at most two IDs.
Đọc tên người gửi trong đường dẫn rồi chỉ giữ các tin của người đó có mã nhỏ hơn mốc. Ghi danh sách mã trả về từ mỗi lượt \`GET /history/{owner}\`.|Filter by owner and compare IDs with the boundary. Record the list returned by each history request.
Tin số 2 thuộc về ai?|Who owns message 2?
Hàm có giữ lại tin đúng bằng \`before\` không?|Is the boundary ID included?
Hàm duyệt ngược nên với người gửi \`a\`, nó gặp tin 3 trước, bỏ qua tin 2 của \`b\` rồi lấy tin 1. Khi đặt mốc 3, điều kiện nhỏ hơn loại chính tin 3, vì vậy chỉ còn \`[1]\`. Người gửi \`b\` chỉ có tin 2 nên hỏi trước mốc 2 sẽ nhận \`[]\`.|The reverse scan finds message 3 for \`a\`, skips message 2 from \`b\` and takes message 1. With a cutoff of three, the strict comparison excludes message 3 and leaves only \`[1]\`. The only message from \`b\` is number two, so the last call returns an empty list.
Dùng vị trí dòng để lật trang dễ viết. Nhưng khi tin mới chen vào đầu, vị trí mọi tin cũ thay đổi và khách có thể thấy cùng một tin hai lần.|Offsets make paging easy to express. A new entry shifts every older row, so the next page can repeat a message.
Danh sách giả đã có thứ tự. Một bảng thật cần truy vấn theo chủ, sắp theo mã giảm dần và có chỉ mục phù hợp để không quét cả lịch sử.|This list is already ordered. A database query should filter by owner, sort by descending ID and use a suitable index to avoid scanning all history.
Bạn giữ mã 2 vì nằm giữa hai tin. Chủ của tin đó là B.|You keep ID 2 because it lies between the others. It belongs to B.
Bạn đọc theo thứ tự nhập vì mã tăng dần. Hàm dùng \`reversed\` nên tin mới hơn đứng trước.|You follow insertion order. The handler reads backwards.`),
  exercise("Lời của khách|Visitor text", prompt, [example("rose"),example("blue"),example("brief")], [['"role": "user"','"role": "system"'],['"content": text','"content": "rose"'],['"content": text','"content": str(text)']], `
Bích làm trợ lý chăm cây cho khách mới. Cô muốn câu trả lời ngắn, nhưng khi ghép lời dặn với câu hỏi thì hệ thống không còn biết phần nào do khách viết. Bích cần chuyển riêng từng tin theo đúng vai trò.|Bich wants her plant assistant to reply briefly. A single text block mixes her instructions with the visitor's question. She needs a message list that keeps the roles clear.
\`text\` chứa câu hỏi dạng chuỗi. Mô hình giả đọc từng đối tượng có \`role\` và \`content\`.|The mock model reads a list of messages. Each message has a role and content, and the visitor supplies one string.
Viết \`GET /prompt\` nhận query \`text\` kiểu chuỗi.~Trả 200 với danh sách hai tin. Tin đầu là \`{"role": "system", "content": "brief"}\`, tin sau có \`role\` là \`user\` và \`content\` bằng nguyên văn \`text\`.|Implement \`GET /prompt\` for a string \`text\`.~Return 200 with two messages. Start with \`{"role": "system", "content": "brief"}\` and follow it with a \`user\` message containing the exact input.
Ai quyết định lời dặn trả lời ngắn?|Who controls the instruction?
Nếu khách gửi đúng chữ \`brief\`, hai tin khác nhau ở đâu?|What distinguishes the messages if the visitor also sends \`brief\`?
Hàm tạo tin hướng dẫn cố định rồi đặt câu hỏi vào trường \`content\` của tin thứ hai. Với \`rose\`, mô hình nhận lời dặn và câu hỏi ở hai vai riêng biệt.|The handler creates the fixed instruction first. It puts \`rose\` into the second message as user content. The model receives two distinct roles.
Nối hai phần giúp đọc nhanh trong nhật ký. Nhưng khi câu hỏi có nhiều dòng, phần gốc của khách có thể bị hiểu nhầm là lời dặn của hệ thống.|Concatenating the text makes a readable log entry. A multiline question can then blur the boundary between user text and instructions.
Bài chỉ tạo gói dữ liệu. Ứng dụng thật còn cần chọn đúng lịch sử của phiên và giới hạn độ dài trước khi gửi cho mô hình.|The lab prepares a payload without calling a model. A real service must also select the correct history and enforce input limits.
Bạn gán cả hai vai là \`user\` vì cùng gửi đi. Tin đầu cần vai \`system\`.|You label both messages as user input. The first carries system instructions.
Bạn tách câu hỏi thành nhiều tin theo dòng. Khách chỉ gửi một nội dung.|You split a multiline question. It belongs in one message.`),
  fix("Hai câu trả lời|Two replies", active, [post("/start/b",{started:true}),error("POST /start/a",409,"busy"),error("POST /start/b",409,"busy","client.post('/start/b')")], [["busy.add(room)","busy.add(room.upper())"],["if room in busy:","if False:"],["busy.add(room)","busy.update([room])"]], `
Hùng mở trợ lý cho nhóm cứu hộ thú nuôi. Hai tình nguyện viên gửi câu hỏi trong cùng phòng khi câu đầu còn đang trả lời. Các đoạn hướng dẫn xen vào nhau khiến người đọc làm theo nhầm trường hợp.|Two volunteers ask a rescue assistant for advice in one room. Their answers arrive interleaved. Hung needs to stop a second reply from starting before the first finishes.
Tập \`busy\` ban đầu chứa phòng \`a\`. \`start\` kiểm tên phòng viết thường nhưng lại thêm tên viết hoa vào tập.|The set \`busy\` starts with room \`a\`. The current route checks the original room name but stores its uppercase form.
Sửa \`POST /start/{room}\` nhận tên chuỗi. Nếu phòng còn trống, thêm vào \`busy\` và trả 200 với \`{"started": true}\`.~Nếu phòng đã bận, trả 409 với \`{"detail": "busy"}\`.|Fix \`POST /start/{room}\` for a string room name. Add a free room to \`busy\` and return 200 with \`{"started": true}\`.~For an occupied room return 409 with \`{"detail": "busy"}\`.
Sau khi nhận phòng \`b\`, lượt sau phải thấy gì?|What should the next request see after accepting room \`b\`?
Hãy kiểm xem tập thay đổi trước khi trả về chưa.|Check whether the set changes before the return.
Phòng \`b\` chưa có trong tập nên hàm thêm nó và trả 200. Lần gọi lại thấy \`b\` đã bận nên dừng ở 409. Phòng \`a\` đã bận từ đầu nên cũng bị từ chối.|Room \`b\` is initially free, so the handler adds it and returns 200. A repeat finds it busy and gets 409. Room \`a\` is already occupied at startup.
Chỉ kiểm sự có mặt trong tập trông đúng khi thử phòng \`a\`. Bản cũ thêm \`B\` vào tập khi nhận phòng \`b\`. Lần gọi tiếp theo vẫn không tìm thấy \`b\` nên Hùng thấy hai câu trả lời chồng lên nhau.|Checking membership alone works for the seeded room. A new room remains unmarked, allowing two replies to overlap.
Tập này mô phỏng trạng thái một tiến trình. PostgreSQL có thể dùng chỉ mục duy nhất trên các lượt đang chạy để bảo vệ cùng quy tắc khi nhiều máy cùng ghi.|A set models one process. PostgreSQL can enforce one active reply per room with a partial unique index across workers.
Bạn chặn mọi phòng khi tập có phần tử. Phòng \`b\` vẫn có thể nhận khách.|You block every room when the set is nonempty. Other rooms can still be free.
Bạn xóa tên khi trả 200 vì tưởng đã xong. Lượt trả lời mới bắt đầu.|You remove the room after confirmation. Generation has only just begun.`)
]);
