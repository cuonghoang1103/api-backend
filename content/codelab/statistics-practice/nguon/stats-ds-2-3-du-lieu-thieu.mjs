import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-2-3-du-lieu-thieu',
doc('An empty reading|Ô đo bỏ trống',
    'A wind farm loses readings during storms. The technician compares two groups. Completely random loss is MCAR. Loss driven only by recorded weather is MAR. If the hidden speed itself still matters within each group, that is MNAR.|Trạm gió mất một số phép đo khi có bão. Kỹ thuật viên so hai nhóm để tìm nguyên nhân. Nếu mất số đo hoàn toàn ngẫu nhiên thì đó là MCAR. Nếu chỉ thời tiết đã ghi quyết định việc mất số đo thì đó là MAR. Nếu ngay trong từng nhóm, tốc độ gió bị che vẫn ảnh hưởng đến khả năng mất số đo thì đó là MNAR.',
    'storm = [None, 6, None, 8]\ncalm = [0, 3, 5, 4]',
    ['storm.count(None) / len(storm)','calm.count(None) / len(calm)','sum(x is not None for x in storm + calm)'],['0.5','0.0','6'],
    [['Using all hours halves the storm rate.|Chia cho mọi giờ làm giảm một nửa tỷ lệ trong bão.',0,'0.25'],['A calm zero is a reading.|Giá trị 0 lúc yên gió vẫn là số đo.',2,'5']],
    'Check each group’s denominator.|Bạn kiểm mẫu số của từng nhóm.',
    'Half the storm readings are missing. The operator can check the equipment in bad weather. This pattern alone cannot distinguish MAR from MNAR.|Có 50 % số đo trong bão bị thiếu. Người vận hành có thể kiểm thiết bị lúc thời tiết xấu. Chỉ nhìn mẫu này chưa đủ để phân biệt MAR và MNAR.'),
  viet('A donor in the same group|Điền theo nhóm',
    'A school kitchen measures leftover food on two menus. The cook wants to fill missing weights with the observed mean for the same menu and mark every blank.|Bếp ăn đo thức ăn thừa của hai thực đơn. Bếp trưởng muốn điền khối lượng thiếu bằng trung bình quan sát của cùng thực đơn và đánh dấu từng ô trống.',
    'Each pair is (text menu, grams as int or None). Return a list of (weight, was missing) tuples in original order. Use a float for each known or filled weight, None if the group has no readings, and a bool flag. Empty gives [].|Mỗi cặp trong `rows` gồm tên thực đơn dạng chuỗi và số gam nguyên hoặc None. Trả danh sách bộ (khối lượng, cờ thiếu ban đầu) theo thứ tự gốc. Khối lượng đã biết hoặc đã điền là float, dùng None nếu cả nhóm thiếu. Cờ là bool. Rỗng cho [].',
    'fill(rows)', `groups = {}
for menu, g in rows:
    if g is not None:
        groups.setdefault(menu, []).append(g)
means = {k: sum(v) / len(v) for k, v in groups.items()}
return [(means.get(k) if g is None else float(g), g is None) for k, g in rows]`,
    [["[('A', 0), ('B', 8), ('A', None), ('A', 4)]","[(0.0, False), (8.0, False), (2.0, True), (4.0, False)]"],["[('B', None)]","[(None, True)]"],['[]','[]']],
    [['Skipping zero raises the group mean.|Bỏ 0 làm tăng trung bình nhóm.','if g is not None','if g'],['Filling all blanks with zero invents readings.|Điền 0 cho mọi ô trống sẽ tạo số đo giả.','means.get(k)','0.0']],
    `from statistics import fmean
out = []
for name, value in rows:
    known = [x for k, x in rows if k == name and x is not None]
    if value is None:
        out.append((fmean(known) if known else None, True))
    else:
        out.append((float(value), False))
return out`,
    'Compute the reference values before filling any blanks.|Bạn tính các mốc tham chiếu trước khi điền ô trống.',
    'Menu A has observed weights 0 and 4 g, so the fill is 2 g. The cook can use it for a rough total. Repeated means would make the menu look more consistent than it is.|Thực đơn A có số đo 0 và 4 g nên giá trị điền là 2 g. Bếp trưởng có thể dùng số này để ước tính tổng. Điền nhiều lần bằng trung bình sẽ khiến khối lượng có vẻ ổn định hơn thực tế.'),
  viet('A hidden delay|Thời gian chờ bị giấu',
    'A call center suspects that long waits go unreported. The manager asks how the mean changes if every missing wait is longer than the observed mean by a given amount.|Tổng đài nghi những lượt chờ lâu hay bị bỏ trống. Quản lý muốn biết trung bình đổi ra sao nếu mỗi lượt thiếu dài hơn trung bình quan sát một khoảng cho trước.',
    'The list contains minutes as numbers or None. Extra is a nonnegative number of minutes. Return (observed mean, revised mean) as floats, or None if there is no observation.|Danh sách `waits` gồm số phút hoặc None. `extra` là số phút tăng thêm không âm. Trả tuple trung bình quan sát và trung bình sau khi điền theo giả định trên, kiểu float. Nếu chẳng có số đo nào, trả None.',
    'scenario(waits, extra)', 'xs = [x for x in waits if x is not None]\nif not xs:\n    return None\navg = sum(xs) / len(xs)\nmissing = len(waits) - len(xs)\nreturn avg, avg + extra * missing / len(waits)',
    [['[0, 6, None], 9','(3.0, 6.0)'],['[2, 6], 8','(4.0, 4.0)'],['[None], 5','None'],['[], 3','None']],
    [['Adding extra to every wait overstates the shift.|Cộng thêm cho mọi lượt sẽ phóng đại thay đổi.','extra * missing / len(waits)','extra'],['Counting blanks as zero lowers the baseline.|Coi ô trống là 0 sẽ hạ mốc ban đầu.','sum(xs) / len(xs)','sum(xs) / len(waits)']],
    'from statistics import fmean\nknown = [x for x in waits if x is not None]\nif not known:\n    return None\nm = fmean(known)\nreturn m, fmean(m + extra if x is None else x for x in waits)',
    'Only the missing share gets the extra minutes.|Bạn chỉ cộng thêm phút cho phần bị thiếu.',
    'The assumed wait is 12 minutes for one of three callers. The manager can see the mean rise from 3 to 6 minutes. A staffing decision may depend on checking that assumption.|Giả định một trong ba khách chờ 12 phút. Quản lý thấy trung bình tăng từ 3 lên 6 phút. Trước khi tăng nhân sự, chị cần kiểm tra giả định này.')
);
