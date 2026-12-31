import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-1-1-loai-cau-hoi',
doc('A late signal|Tín hiệu đến muộn',
    'A train dispatcher predicts delays at noon. Each feature has the hour when it becomes available. A feature can be used at noon if it is ready by then.|Điều độ viên dự báo tàu trễ lúc 12 giờ. Mỗi biến có giờ xuất hiện, nên anh chỉ dùng được những biến đã có tới thời điểm dự báo.',
    "ready = {'rain': 9, 'load': 12, 'delay': 15}",
    ['ready["delay"] <= 12','ready["load"] <= 12','sum(t <= 12 for t in ready.values())'],['False','True','2'],
    [['Using the outcome leaks future data.|Dùng kết quả sẽ làm lộ dữ liệu tương lai.',0,'True'],['Excluding noon loses a valid input.|Bỏ mốc 12 giờ sẽ mất đầu vào hợp lệ.',1,'False']],
    'Compare each time with the decision time.|Bạn so giờ ghi nhận với giờ quyết định.',
    'Rain and load arrive by noon. The dispatcher can use both to predict delays. He can save the later delay for checking accuracy.|Mưa và lượng khách đều có số liệu trước hoặc đúng 12 giờ. Điều độ viên có thể dùng cả hai để dự báo. Anh sẽ giữ số phút trễ ghi sau đó để kiểm độ chính xác.'),
  viet('Six requests|Sáu yêu cầu của quản lý',
    'A theatre manager sends six requests about ticket sales. The team tags each one so it can ask for the right evidence.|Quản lý rạp gửi sáu yêu cầu về vé. Đội phân tích gắn nhãn từng yêu cầu để biết cần tìm bằng chứng gì.',
    'Map a list of requests to a list of strings in order. Use `describe` for totals in the file, `explore` for finding odd patterns, `infer` for estimating all visitors from a sample, `predict` for tomorrow, `cause` for the effect of changing prices, `mechanism` for how price affects choices. Inputs are only `total, odd, population, tomorrow, effect, how` respectively. Empty gives [].|Trả danh sách chuỗi theo thứ tự yêu cầu trong `tasks`. Với `total` (tổng trong tệp) dùng `describe`, `odd` (tìm mẫu lạ) dùng `explore`, `population` (ước lượng toàn bộ khách từ mẫu) dùng `infer`, `tomorrow` (dự báo ngày mai) dùng `predict`, `effect` (tác động của đổi giá) dùng `cause`, `how` (giá tác động qua con đường nào) dùng `mechanism`. Đầu vào chỉ gồm các mã này, rỗng cho [].',
    'classify(tasks)', `labels = dict(total="describe", odd="explore", population="infer",
              tomorrow="predict", effect="cause", how="mechanism")
return [labels[t] for t in tasks]`,
    [["['total', 'odd', 'population']","['describe', 'explore', 'infer']"],["['tomorrow', 'how', 'effect']","['predict', 'mechanism', 'cause']"],['[]','[]']],
    [['A sample estimate goes beyond the file.|Ước lượng từ mẫu mở rộng ra ngoài tệp.','population="infer"','population="describe"'],['An effect and its path are different questions.|Độ lớn tác động và con đường tác động là hai câu hỏi riêng.','how="mechanism"','how="cause"']],
    `keys = "total odd population tomorrow effect how".split()
values = "describe explore infer predict cause mechanism".split()
return [values[keys.index(task)] for task in tasks]`,
    'Ask whether the request goes beyond recorded sales.|Bạn xem yêu cầu có vượt ra ngoài số vé đã ghi không.',
    'The last request in the first call asks about all visitors. The manager needs a sampling plan for that estimate. To test a price change she could randomly assign offers.|Yêu cầu cuối trong ví dụ đầu nhắm đến toàn bộ khách. Quản lý cần kế hoạch lấy mẫu để ước lượng cho nhóm này. Để thử tác động của giá, chị có thể phân ngẫu nhiên các mức ưu đãi.'),
  viet('An uneven route mix|Lệch cơ cấu tuyến giao',
    'A courier compares two teams. Each route has a different workload, so the supervisor wants a gap at a common mix of routes.|Đội giao hàng so thời gian của hai nhóm trên các tuyến có tải khác nhau. Trưởng đội muốn biết chênh lệch nếu hai nhóm cùng chạy theo một cơ cấu tuyến.',
    'Each tuple holds (number of trips, A mean, B mean) for a route. Counts are positive ints and means are minutes. Return the float gap A minus B weighted by each route’s share of trips. Empty gives None.|Mỗi bộ trong `routes` gồm số chuyến nguyên dương và thời gian trung bình của A, B theo phút trên một tuyến. Trả chênh lệch A trừ B kiểu float theo phút, lấy tỷ trọng chuyến của từng tuyến làm trọng số. Rỗng cho None.',
    'gap(routes)', 'n = sum(r[0] for r in routes)\nreturn sum(k * (a - b) for k, a, b in routes) / n if n else None',
    [['[(3, 8, 6), (1, 12, 14)]','1.0'],['[(2, 4, 9)]','-5.0'],['[]','None']],
    [['Equal weights ignore workload.|Chia trọng số đều sẽ bỏ qua tải từng tuyến.','k * (a - b)','n / len(routes) * (a - b)'],['B minus A reverses the gap.|Lấy B trừ A sẽ đảo dấu.','a - b','b - a']],
    'if not routes:\n    return None\nreturn sum(sum(r[0] * r[i] for r in routes) * sign for i, sign in [(1, 1), (2, -1)]) / sum(r[0] for r in routes)',
    'Multiply each gap by its trip count.|Bạn nhân chênh lệch từng tuyến với số chuyến tương ứng.',
    'The weighted gap is (3·2 − 2)/4 = 1 minute. The supervisor can compare teams at this mix. Other differences such as cargo weight may still explain the gap.|Chênh lệch có trọng số là (3·2 − 2)/4 = 1 phút. Trưởng đội có thể so hai nhóm ở cơ cấu này. Khối lượng hàng vẫn có thể góp phần tạo ra chênh lệch.')
);
