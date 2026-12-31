import { modun, doc, viet, de } from './_ml.mjs';

export default modun('ml-0-1-cai-dat',
  doc('A notebook with an old total|Sổ tay còn giữ tổng cũ',
    'A candle maker runs notebook cells one at a time. She raises the price in the first cell but forgets to run the cell that computes the total again. The code below runs in the same order.|Thợ làm nến chạy sổ tay theo từng ô. Chị sửa giá ở ô đầu nhưng quên chạy lại ô tính tổng. Đoạn mã dưới đây chạy đúng theo thứ tự đó.',
    `price = 10
total = price*3
price = 12`,
    ['total','price*3','total == price*3'],['30','36','False'],
    [['The total was computed before the price changed.|Tổng đã được tính trước khi đổi giá.',0,'36'],['The two numbers disagree now.|Hai con số lúc này lệch nhau.',2,'True']],
    'Follow the lines from top to bottom.|Bạn đọc lần lượt từ trên xuống dưới.',
    'The notebook shows a new price beside an old total. Restart the kernel and run every cell in order before sharing any score. A result that appears only after a lucky order of clicks cannot be repeated by a teammate.|Sổ tay hiện giá mới nằm cạnh tổng cũ. Trước khi gửi điểm số cho ai, bạn khởi động lại kernel rồi chạy mọi ô theo thứ tự. Kết quả chỉ có khi bấm đúng một thứ tự may mắn thì đồng nghiệp không lặp lại được.'),
  viet('It worked on my bench|Máy tôi chạy được mà',
    'A clock repairer sends a project folder to a colleague. The lock file lists the package versions used in the shop, yet the colleague’s score is different. She compares both machines.|Thợ sửa đồng hồ gửi thư mục dự án cho đồng nghiệp. Tệp khoá ghi phiên bản các gói đã dùng ở tiệm, vậy mà điểm bên kia vẫn khác. Chị so hai máy với nhau.',
    `lock and installed are dicts mapping a package name to a version string. Compare names and versions exactly as written.
Return (missing, changed, ready). missing lists locked names that are not installed. changed lists names present in both with different versions. Both lists are in alphabetical order.
ready is True when both lists are empty. Extra packages in installed do not matter.|lock và installed là dict từ tên gói sang chuỗi phiên bản. Bạn so tên và phiên bản đúng như chữ đã ghi.
Trả tuple (thiếu, lệch, sẵn sàng). Danh sách thiếu gồm tên có trong lock mà chưa được cài. Danh sách lệch gồm tên có ở cả hai bên nhưng khác phiên bản. Hai danh sách xếp theo bảng chữ cái.
Cờ sẵn sàng là True khi cả hai danh sách đều rỗng. Gói cài thêm ngoài lock không ảnh hưởng.`,
    'compare_env(lock, installed)', `missing = sorted(set(lock)-set(installed))
changed = sorted(name for name in lock if name in installed and installed[name] != lock[name])
return missing, changed, not missing and not changed`,
    [["{'numpy':'2.4.6','pandas':'3.0.2','scipy':'1.18.0'}, {'numpy':'2.3.0','pandas':'3.0.2','rich':'14.0'}","(['scipy'], ['numpy'], False)"],["{'numpy':'2.4.6'}, {'numpy':'2.4.6','rich':'14.0'}",'([], [], True)'],["{'b':'1.10','a':'1.0'}, {'b':'1.1','a':'1.00'}","([], ['a', 'b'], False)"],["{'z':'1','m':'2'}, {}","(['m', 'z'], [], False)"],['{}, {}','([], [], True)']],
    [['An extra package is allowed.|Gói cài thêm vẫn được phép.','sorted(set(lock)-set(installed))','sorted(set(lock)^set(installed))'],['Having the same names is not enough.|Trùng tên thôi thì chưa đủ.','not missing and not changed','not missing'],['Versions are text, not decimal numbers.|Phiên bản là chữ, không phải số thập phân.','installed[name] != lock[name]',"float(installed[name][:4].rstrip('.')) != float(lock[name][:4].rstrip('.'))"]],
    `missing, changed = [], []
for name, version in sorted(lock.items()):
    found = installed.get(name)
    if found is None:
        missing.append(name)
    elif found != version:
        changed.append(name)
return missing, changed, len(missing)+len(changed) == 0`,
    'Walk through the lock file, not through everything installed.|Bạn đi theo tệp khoá, không đi theo mọi gói đã cài.',
    'One package is missing and numpy is older than the locked version. A fixed random seed cannot repair that. Install from the lock file and rerun before comparing model scores between two machines.|Máy bên kia thiếu 1 gói và numpy cũ hơn bản đã khoá. Cố định seed ngẫu nhiên không sửa được chuyện này. Bạn cài lại theo tệp khoá rồi chạy lại, sau đó mới so điểm mô hình giữa hai máy.',de)
);
