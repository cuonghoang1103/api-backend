import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const base = `samples = {
    "search": (100, 50, True),
    "save": (40, 40, True),
    "list": (60, 20, False),
}

@app.get("/report/{route}")
def report(route: str):
    if route not in samples:
        raise HTTPException(404, "missing")
    before, after, same = samples[route]
    return {
        "before": before,
        "after": after,
        "ratio": int(before / after) if before % after == 0 else before / after,
        "accepted": same and after < before,
    }
`;
const row = (route,before,after,accepted) => get("/report/"+route,{before,after,ratio:before/after,accepted});
export default lesson("fa-13-4-lab", "13.4 — Lab 13: before and after", [
  exercise("Báo cáo đo lại|Benchmark report", base, [row("search",100,50,true),row("save",40,40,false),row("list",60,20,false),[...row("search",90,30,true).slice(0,2),"samples['search']=(90,30,True)"],error("GET /report/x",404,"missing"),[...row("list",30,45,false).slice(0,2),"samples['list']=(30,45,True)"]], [["same and after < before","after < before"],["before / after","after / before"],["same and after < before","after < before and same"]], `
Hạnh vừa sửa ba API trong danh mục mẫu gạch. Trang danh sách mở nhanh gấp ba, nhưng khi thử đặt hàng, nhân viên nhận ra một số mẫu đã biến mất. Hạnh muốn báo cáo giữ lại số đo để điều tra và chỉ công nhận những cải tiến vẫn cho kết quả đúng.|A tile catalog loads its list three times as fast after Hanh's changes. A clerk tries to place an order and notices that several tiles have disappeared. Hanh wants to keep the timings for investigation while giving credit only for changes that preserve the results.
Từ điển \`samples\` lưu số đo theo tên API. Mỗi bộ gồm thời gian trước và sau tính bằng mili giây, đều dương, rồi đến cờ cho biết kết quả có giống bản cũ không. Ba mẫu là \`search\`, \`save\` và \`list\`.|The dictionary \`samples\` stores three readings for each of \`search\`, \`save\` and \`list\`. Each tuple holds two positive durations in milliseconds followed by a flag that says whether the output still matches.
Viết \`report\` cho \`GET /report/{route}\`, nhận tên API trong \`route\`. Nếu không có tên đó, trả 404 với \`{"detail": "missing"}\`.~Với tên đã có, trả 200 và giữ hai thời gian trong \`before\` và \`after\`. Tính \`ratio\` bằng thời gian trước chia cho thời gian sau, giữ phần lẻ nếu có.~Đặt \`accepted\` thành \`true\` khi kết quả vẫn đúng và thời gian giảm. Các trường hợp khác vẫn trả đủ số đo với \`accepted\` là \`false\`.|Write \`report\` for \`GET /report/{route}\`. If \`route\` is missing from the dictionary, return 404 with \`{"detail": "missing"}\`.~For known names, return 200 with the original times in \`before\` and \`after\`. Divide the old time by the new time for \`ratio\` and keep any fractional part.~Set \`accepted\` to \`true\` only for a faster run with matching output. Return all the timings even when the flag is \`false\`.
Trong bộ ba của \`list\`, số nào cho biết tốc độ và giá trị nào cho biết dữ liệu còn đủ?|Which parts of the \`list\` tuple tell you about speed and which tell you about correctness?
Nếu thời gian giảm từ 100 xuống 50 thì hệ số nhanh hơn phải bằng bao nhiêu?|What speedup should a drop from 100 to 50 produce?
Hàm kiểm tên trước khi lấy bộ ba từ \`samples\`. Với \`search\`, phép chia 100 cho 50 cho hệ số 2 và kết quả vẫn đúng nên báo cáo chấp nhận. Với \`list\`, hệ số là 3 nhưng cờ \`same\` sai, còn \`save\` giữ nguyên 40 mili giây nên cả hai đều bị loại.|The handler checks the name before reading \`samples\`. For \`search\`, 100 divided by 50 gives two and the output matches, so the report accepts it. The \`list\` ratio is three but \`same\` is false, while \`save\` still takes 40 ms. Neither qualifies.
Nhìn vào cột tốc độ, Hạnh dễ chọn \`list\` làm thành tích nổi bật nhất. Nhưng lần chạy đó bỏ sót mẫu gạch nên thực hiện ít việc hơn. Nếu phát hành dựa trên số đo ấy, nhân viên sẽ tiếp tục bỏ lỡ đơn hàng.|The highest ratio would make \`list\` look like the best improvement. That run did less work because it omitted tiles. Releasing it on timing alone would keep costing the desk orders.
Ở đây cờ đúng sai đã có sẵn. Khi làm thật, Hạnh cần chạy hai bản trên cùng dữ liệu và so cả nội dung lẫn số lượng mẫu trả về trước khi so tốc độ.|The flag is supplied here. Hanh would run both builds against the same catalog and compare the returned items as well as their count before comparing timings.
Bạn chia thời gian sau cho trước để biết còn bao nhiêu phần. Báo cáo cần hệ số nhanh hơn, nên 100 xuống 50 phải cho 2.|You divide the new time by the old to find the fraction remaining. The report needs a speedup of two for a drop from 100 to 50.
Bạn cho rằng thời gian bằng nhau cũng đạt vì bản mới không chậm hơn. \`accepted\` yêu cầu có cải thiện thật.|You accept equal times because the change did no harm. The flag requires an actual reduction.`, {groups:groups(2,2,2)})
]);
