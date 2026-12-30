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
Hạnh tối ưu máy tra mẫu gạch. Cô đo ba đường trên cùng máy, nhưng đường danh sách trả ít dữ liệu hơn bản cũ. Nếu chỉ nhìn thời gian, cô sẽ công bố nhầm một cải tiến.|Hanh optimizes a tile catalog. She measures three routes on one machine, but the new list returns less data. Timing alone would suggest a \`false\` improvement.
samples ghép tên đường với bộ ba thời gian trước, thời gian sau và cờ cho biết kết quả còn đúng. Thời gian tính bằng mili giây và luôn dương.|samples maps routes to before and after times and a correctness flag. Times are positive milliseconds.
Viết \`GET /report/{route}\` nhận tên chuỗi. Tên lạ nhận 404 với \`{"detail": "missing"}\`.~Trả 200 với before, after và ratio bằng trước chia sau.~Đặt accepted đúng khi kết quả vẫn đúng và thời gian giảm. Với search, trả \`{"before": 100, "after": 50, "ratio": 2, "accepted": true}\`.|Write \`GET /report/{route}\` \`with\` a string name. Unknown names get 404 \`with\` \`{"detail": "missing"}\`.~Return 200 \`with\` before, after and ratio as before divided by after.~Set accepted \`true\` only for correct results and lower latency. For search return \`{"before": 100, "after": 50, "ratio": 2, "accepted": true}\`.
Đường nào nhanh hơn nhưng trả sai?|Which route gets faster but gives wrong results?
Hãy kiểm cờ đúng trước khi công nhận cải tiến.|Check correctness before accepting a speedup.
search giảm từ 100 xuống 50 nên tỷ lệ là 2 và được chấp nhận. list giảm từ 60 xuống 20 nhưng cờ đúng sai là \`false\` nên bị loại. save giữ nguyên thời gian nên cũng không được tính.|search drops from 100 to 50 for an accepted ratio of 2. list drops from 60 to 20 but fails correctness. save stays flat and is also rejected.
Chọn tỷ lệ lớn nhất trông thuyết phục. Hạnh sẽ quảng cáo mức nhanh gấp ba của một đường đã mất dữ liệu.|Picking the largest ratio looks persuasive. Hanh would advertise a threefold speedup for a route that lost data.
Bài dùng kết quả đo mẫu. Báo cáo thật cần đo nhiều lần trên cùng tải và so cả các đường không thay đổi để phát hiện ảnh hưởng phụ.|The lab uses sample measurements. A real report repeats identical loads and checks unchanged routes for regressions.
Bạn chia sau cho trước vì muốn xem phần còn lại. Báo cáo cần hệ số tăng tốc.|You divide after by before to see what remains. The report asks for speedup.
Bạn nhận cả lượt bằng nhau vì không chậm hơn. Cải tiến phải giảm thời gian.|You accept ties because they are no slower. An improvement requires a decrease.`, {groups:groups(2,2,2)})
]);
