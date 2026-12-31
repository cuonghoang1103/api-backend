import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-9-2-dag',
  doc('Only the flagged calls|Chỉ xem cuộc gọi bị đánh dấu',
    'A call center reviews a call if it used a script or ended in a complaint. Each combination occurs once. The supervisor compares complaint rates before and after selecting records by this common effect, a collider.|Tổng đài kiểm lại cuộc gọi nếu nhân viên dùng kịch bản hoặc khách khiếu nại. Mỗi tổ hợp xuất hiện 1 lần. Quản lý so tỷ lệ khiếu nại trước và sau khi lọc theo việc kiểm lại, một biến va chạm do cả hai yếu tố gây ra.',
    `calls = [(0,0),(0,1),(1,0),(1,1)]
reviewed = [(s,c) for s,c in calls if s or c]
def rate(data,script):
    flags = [c for s,c in data if s == script]
    return sum(flags)/len(flags)`,
    ['rate(calls,0)', 'rate(reviewed,0)', 'rate(reviewed,1)'],
    ['0.5','1.0','0.5'],
    [['Without a script only a complaint triggers review.|Khi thiếu kịch bản, chỉ khiếu nại mới khiến cuộc gọi được kiểm.',1,'0.5'],['Both scripted calls enter the review.|Cả hai cuộc gọi có kịch bản đều được kiểm.',2,'1.0']],
    'Cross out only the pair with neither trigger.|Bạn chỉ gạch cặp thiếu cả hai điều kiện kiểm.',
    'The rates start equal and differ by 50 points after selection. The supervisor should use the full call log for this comparison. A review-only report could make the script look protective.|Hai tỷ lệ ban đầu bằng nhau rồi lệch 50 điểm phần trăm sau khi lọc. Quản lý nên dùng toàn bộ nhật ký để so sánh. Báo cáo chỉ lấy cuộc gọi được kiểm có thể khiến kịch bản trông như giúp giảm khiếu nại.'),
  viet('Which arrows enter the switch?|Mũi tên nào đi vào công tắc?',
    'An engineer maps what determines a pump setting and water use. She wants a back-door adjustment set for the total effect of the setting.|Kỹ sư lập sơ đồ các yếu tố quyết định chế độ bơm và lượng nước dùng. Chị cần tập điều chỉnh cửa sau để đo hiệu ứng tổng của chế độ bơm.',
    'Graph maps each string node to a list of its direct children in a DAG. X and y are distinct node names. In this restricted family every parent of x also points to y, and these common causes are the only back-door paths. Other nodes can mediate the effect or receive arrows from both x and y. Return the sorted list of common parents of x and y, or [] for an empty graph.|graph ánh xạ mỗi tên biến kiểu str sang danh sách con trực tiếp trong đồ thị có hướng không chu trình. x và y là hai tên khác nhau. Trong họ đồ thị này, mọi cha của x cũng trỏ tới y và các nguyên nhân chung ấy tạo nên toàn bộ đường cửa sau. Biến khác có thể làm trung gian hoặc nhận mũi tên từ cả x và y. Trả danh sách tên cha chung của x và y xếp tăng dần, hoặc [] khi đồ thị rỗng.',
    'controls(graph, x, y)', 'return sorted(node for node,children in graph.items() if x in children and y in children)',
    [["{'heat':['mode','liters'],'mode':['flow','audit'],'flow':['liters'],'liters':['audit'],'audit':[]}, 'mode', 'liters'","['heat']"],["{'z':['a','b'],'a':['b'],'b':[],'c':['a','b']}, 'a', 'b'","['c', 'z']"],["{'x':['y'],'y':[]}, 'x', 'y'","[]"],["{}, 'x', 'y'","[]"]],
    [['A child of the setting can be a mediator.|Con của chế độ bơm có thể là biến trung gian.','x in children and y in children','y in children'],['A shared child is a collider.|Con chung là biến va chạm.','x in children and y in children','node in graph[x] and node in graph[y]']],
    `def parents(target):
    return {key for key in graph if target in graph[key]}
return sorted(parents(x) & parents(y))`,
    'Look for two outgoing arrows from the same node.|Bạn tìm hai mũi tên cùng xuất phát từ một biến.',
    'Heat is the only common parent in the first graph. The engineer can compare settings at equal heat under these assumptions. Holding flow fixed would remove part of the total effect.|Nhiệt độ là cha chung duy nhất trong đồ thị đầu. Theo giả định này, kỹ sư có thể so các chế độ ở cùng nhiệt độ. Giữ lưu lượng cố định sẽ loại một phần hiệu ứng tổng.'),
  viet('A missing comparison|Thiếu nhóm để so sánh',
    'A florist tests a protective wrap. Distance and flower type both affect wrap choice and damage. The owner checks whether each background group has both options before adjusting.|Tiệm hoa thử lớp bọc bảo vệ. Quãng đường và loại hoa đều ảnh hưởng đến việc chọn lớp bọc và mức hư hại. Chủ tiệm kiểm xem từng nhóm nền có đủ hai lựa chọn trước khi điều chỉnh.',
    'Rows lists (distance band, flower type, wrapped) with string labels and a 0/1 flag. For every observed pair of labels with only one wrap status, return (band, type, missing flag) in a lexicographically sorted list of tuples. Ignore repeats. Empty gives [].|rows gồm bộ ba nhóm quãng đường, loại hoa kiểu str và cờ bọc 0 hoặc 1. Với mỗi cặp nhãn đã gặp mà chỉ có một trạng thái bọc, trả tuple nhóm đường, loại hoa và cờ còn thiếu trong danh sách xếp theo thứ tự từ điển. Bỏ bản ghi lặp. Rỗng trả [].',
    'missing(rows)', `groups = {}
for band,kind,flag in rows:
    groups.setdefault((band,kind),set()).add(flag)
return sorted((b,k,1-next(iter(flags))) for (b,k),flags in groups.items() if len(flags)==1)`,
    [["[('near','rose',0),('near','rose',1),('far','rose',1),('far','lily',0),('far','lily',0)]","[('far', 'lily', 1), ('far', 'rose', 0)]"],["[('a','b',1)]","[('a', 'b', 0)]"],["[('a','b',0),('a','b',1)]","[]"],['[]','[]']],
    [['Check both background variables together.|Bạn kiểm đồng thời cả hai biến nền.','(band,kind),set()','(band, ""),set()'],['Report the missing choice.|Bạn báo lựa chọn còn thiếu.','1-next(iter(flags))','next(iter(flags))']],
    `seen = set(rows)
return sorted((b,k,1-f) for b,k,f in seen if (b,k,1-f) not in seen)`,
    'A repeated flag does not supply the other option.|Cờ lặp lại vẫn để thiếu lựa chọn kia.',
    'The long trips lack wrapped lilies and unwrapped roses. The owner should collect comparisons for both groups before estimating a full-population effect. Even complete observed cells cannot rule out unseen confounding.|Chuyến xa thiếu hoa ly có bọc và hoa hồng không bọc. Chủ tiệm cần bổ sung phép so ở cả hai nhóm trước khi ước lượng hiệu ứng toàn bộ. Ngay cả khi đủ ô quan sát, vẫn có thể còn yếu tố gây nhiễu chưa đo.')
);
