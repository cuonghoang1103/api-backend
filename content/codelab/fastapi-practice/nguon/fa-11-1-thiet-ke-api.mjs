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
Hoàng làm trợ lý hỏi đáp cho đội làm vườn. Tin mới vừa đến khi khách xem trang cũ. Anh cần biết mốc nào dùng để lật trang.|Hoang builds a gardening assistant. New messages arrive during paging. He needs the right boundary.
messages chứa mã tăng, chủ và nội dung. before là mã trước trang muốn xem.|messages holds increasing IDs, owners and text. before marks the page boundary.
Theo thứ tự đảo và điều kiện lọc của \`GET /history/{owner}.\` Ghi ba danh sách mã.|Trace reversed order and filters in \`GET /history/{owner}.\` Record three ID lists.
Chủ nào có hai tin?|Who owns two messages?
Tin bằng mốc có được gửi lại không?|Is the boundary repeated?
a nhận [3, 1] khi không có mốc. Trước 3 chỉ còn [1]. b trước 2 không còn tin nào.|a gets [3, 1] by default. Before 3 only [1] remains. b has no earlier message before 2.
Đếm vị trí để lật trang có vẻ đơn giản. Tin đến mới có thể đẩy trang cũ sang vị trí khác.|Offsets are simple. New messages can shift old pages.
Bài dùng danh sách giả. Cơ sở dữ liệu thật cần chỉ mục theo chủ và mã để đọc trang nhanh.|This uses a mock list. A database can index owner and ID for paging.
Bạn giữ mã 2 vì nó nằm giữa. Nó thuộc b.|You keep 2 because it lies between. It belongs to b.
Bạn trả tin theo thứ tự nhập. Hàm duyệt ngược.|You use insertion order. The handler reads backward.`),
  exercise("Lời của khách|Visitor text", prompt, [example("rose"),example("blue"),example("brief")], [['"role": "user"','"role": "system"'],['"content": text','"content": "rose"'],['"content": text','"content": str(text)']], `
Bích làm trợ lý chăm cây. Cô cần gửi hướng dẫn trả lời ngắn cùng câu hỏi của khách. Nếu trộn hai phần, hệ thống không biết ai đưa ra chỉ dẫn.|Bich builds a plant assistant. She needs a short-answer instruction and a visitor question. Mixing them hides who gave the instruction.
text là câu hỏi. Mô hình giả nhận danh sách tin có role và content.|text is a question. The mock model takes messages \`with\` role and content.
Viết \`GET /prompt\` nhận text dạng chuỗi.~Trả 200 với hai tin theo thứ tự. Tin đầu là \`{"role": "system", "content": "brief"}\`, tin sau có role là user và content bằng text.|Write \`GET /prompt\` for string text.~Return 200 \`with\` two messages in order. First use \`{"role": "system", "content": "brief"}\`, then role user \`with\` text as content.
Ai quyết định lời dặn?|Who sets the instruction?
Giữ câu hỏi trong một trường dữ liệu.|Keep the question in one data field.
Hàm tạo tin system cố định. Nó đặt rose vào content của tin user rồi trả cả hai.|The handler creates a fixed system message. It puts rose in user content and returns both.
Nối thành một chuỗi giúp dễ đọc. Mô hình sẽ mất ranh giới giữa lời dặn và câu hỏi.|Joining text is readable. The model loses the boundary between instruction and question.
Bài chỉ tạo gói dữ liệu. Dịch vụ thật cần lọc lịch sử theo phiên và giới hạn số token.|The lab builds a payload only. Real services filter history by session and limit tokens.
Bạn đặt cả hai vai là user vì cùng gửi đi. Hướng dẫn cần vai system.|You use user for both. The instruction needs system.
Bạn tách text thành nhiều tin vì có nhiều dòng. Đó vẫn là một câu hỏi.|You split multiline text into messages. It remains one question.`),
  fix("Hai câu trả lời|Two replies", active, [post("/start/b",{started:true}),error("POST /start/a",409,"busy"),error("POST /start/b",409,"busy","client.post('/start/b')")], [["busy.add(room)","pass"],["if room in busy:","if False:"],["busy.add(room)","busy.update([room])"]], `
Hùng mở trợ lý cho nhóm cứu hộ thú nuôi. Hai người cùng đặt câu hỏi trong một phòng. Hai câu trả lời xen vào nhau khiến người đọc nhầm.|Hung runs an animal rescue assistant. Two people ask at once in one room. Interleaved replies confuse readers.
busy chứa phòng a. start kiểm phòng nhưng chưa đánh dấu phòng mới.|busy contains room a. start checks rooms but does not mark new ones.
Sửa \`POST /start/{room}\` để nhận phòng chuỗi chưa bận và trả 200 với \`{"started": true}\`.~Đánh dấu phòng ngay. Nếu đã bận, trả 409 với \`{"detail": "busy"}\`.|Fix \`POST /start/{room}\` to accept a free room and return 200 \`with\` \`{"started": true}\`.~Mark it busy immediately. Return 409 \`with\` \`{"detail": "busy"}\` for occupied rooms.
Lượt tiếp theo nhìn vào đâu?|Where does the next call look?
Hãy ghi phòng vào tập trước khi trả.|Add the room before returning.
b chưa bận nên hàm ghi b và trả 200. Lượt sau thấy b trong tập nên trả 409.|b is free, so the handler records b and returns 200. A repeat finds b and gets 409.
Chỉ kiểm trạng thái có vẻ đủ vì a bị từ chối đúng. Phòng mới vẫn nhận hai lượt.|A check looks sufficient because a is rejected. New rooms still accept two calls.
Tập giả chỉ hoạt động trong một tiến trình. \`PostgreSQL\` có thể dùng chỉ mục duy nhất cho các dòng đang trả lời.|The mock set covers one process. \`PostgreSQL\` can enforce uniqueness among active replies.
Bạn chặn tất cả khi a bận. b vẫn có thể phục vụ.|You block every room when a is busy. b is available.
Bạn xóa b khi trả 200. Công việc mới bắt đầu.|You remove b at 200. The work has just begun.`)
]);
