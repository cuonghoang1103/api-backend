/**
 * TRIỆU CHỨNG ⇒ TÊN GỌI TRONG BÀI HỌC (24/12/2026). Người đang vướng tả thứ họ thấy ("bấm hai lần trừ tiền hai lần"), còn tên bài ghi tên khái niệm
 * ("idempotency"). Bảng này nối hai phía để `khoaTheoChuDe.ts` tìm ra bài. Mẫu so trên câu đã bỏ dấu, viết thường; `tim` là các cụm có trong tên bài.
 * Chỉ ghi điều tên bài không tự khớp được. Thêm dòng thì thêm câu vào `trieuChung.test.ts`.
 */
import { boDauThuong } from './bm25.js';

export const TRIEU_CHUNG: ReadonlyArray<{ re: RegExp; tim: string[]; ten: string }> = [
  // ─── Máy, cổng, tiến trình ───
  { re: /\b(cong|port) ?\d{0,5} ?(\w+ ){0,2}(bi |dang (bi )?|da )?(dung|chiem|ban|su dung|ket)\b|\beaddrinuse\b|\bport\b.{0,25}\b(in use|taken|busy|occupied)\b|\baddress already in use\b/, tim: ['eaddrinuse', 'lsof ss'], ten: 'cổng đang bị tiến trình khác giữ (EADDRINUSE)' },
  { re: /\b(day|het|can) (o )?(dia|dung luong)\b|\bno space left\b|\bdisk (is )?full\b/, tim: ['day dia', 'disk full'], ten: 'đầy đĩa' },
  { re: /\b(exit|ma thoat|code) ?137\b|\boom ?kill\w*|\b(bi kill|tu chet|chet) .{0,25}\b(ram|bo nho)\b|\b(het|tran|day) (ram|bo nho)\b|\bout of memory\b|\bheap out\b/, tim: ['137', 'oom', 'memory leaks', 'ro ri bo nho'], ten: 'hết bộ nhớ, mã thoát 137' },
  { re: /\b(ram|bo nho|memory)\b.{0,30}\b(tang (dan|mai|lien tuc)|phinh|khong giam|keeps growing|grows)\b|\bmemory leaks?\b/, tim: ['memory leaks', 'ro ri bo nho'], ten: 'rò rỉ bộ nhớ' },
  { re: /\bpermission denied\b|\bkhong (co|du) quyen .{0,20}\b(chay|ghi|doc|mo|file|tep)\b|\beacces\b/, tim: ['permissions', 'permission', 'quyen'], ten: 'thiếu quyền trên tệp' },
  // ─── Docker, Kubernetes, máy chủ ───
  { re: /\bcontainer\b.{0,40}\b(exit|thoat|tat|chet|dung|restart|khoi dong lai|tu tat|stops?|dies|crash\w*)\b|\brestart(ing)? (loop|lien tuc)\b/, tim: ['chan doan container', 'diagnosing containers', 'container restarting', 'chinh sach restart', 'restart policies'], ten: 'container thoát hoặc khởi động lại liên tục' },
  { re: /\b(image|anh docker|docker image)\b.{0,30}\b(nang|to|lon|vai gb|\d+ ?(gb|mb)|huge|big|large)\b/, tim: ['small safe images', 'anh nho', 'multi stage', 'nhieu tang'], ten: 'image quá nặng' },
  { re: /\bbuild\b.{0,30}\b(cham|lau|slow)\b|\bdocker\b.{0,25}\b(cai lai|tai lai)\b/, tim: ['cache builds', 'cache luc dung', 'build cache'], ten: 'build chậm vì mất cache' },
  { re: /\b(mat|bay|khong con) (het )?(du lieu|data)\b.{0,40}\b(container|docker|compose)\b|\b(container|docker|compose)\b.{0,50}\b(mat|bay) (het |sach )?(du lieu|data)\b/, tim: ['volumes', 'volume', 'container quen'], ten: 'xoá container là mất dữ liệu' },
  { re: /\bcrash ?loop ?back ?off\b|\bpods?\b.{0,30}\b(pending|chet|restart|khong (len|chay)|crash\w*|not start\w*)\b/, tim: ['crashloopbackoff', 'pod debug', 'troubleshooting pods', 'chan doan pod', 'pods'], ten: 'pod không chạy được' },
  { re: /\b50[234]\b|\bbad gateway\b|\bgateway timeout\b/, tim: ['502', '504', 'bad gateway', 'upstream'], ten: 'máy chủ trước báo 502, 504' },
  { re: /\bssh\b.{0,40}\b(khong (vao|ket noi)|timeout|refused|denied|tu choi)\b|\bpublickey\b/, tim: ['ssh key', 'ssh'], ten: 'không vào được bằng SSH' },
  { re: /\b(https?|ssl|tls|chung chi)\b.{0,40}\b(het han|loi|khong (an toan|bao mat)|expired|not secure|invalid)\b|\b(khong an toan|not secure)\b/, tim: ['certbot', 'tls', 'https', 'chung chi'], ten: 'lỗi HTTPS, chứng chỉ' },
  { re: /\b(ten mien|domain)\b.{0,40}\b(khong (vao|chay|tro|nhan)|chua (an|nhan|cap nhat)|not (working|resolving))\b|\bdns_probe\w*/, tim: ['dns'], ten: 'tên miền chưa trỏ đúng' },
  { re: /\b(deploy|cap nhat|len ban moi|update)\b.{0,40}\b(web (chet|sap)|gian doan|downtime|ngung|bi ngat)\b|\bzero downtime\b/, tim: ['zero downtime', 'rolling', 'khong gian doan', 'blue green'], ten: 'cập nhật mà web bị gián đoạn' },
  { re: /\b(chay (o|tren) (may|local)|works on my machine|tren may (em|minh|toi) (thi )?chay)\b/, tim: ['may toi chay', 'works on my machine', 'environment parity', 'moi truong', 'docker solves'], ten: 'máy mình chạy, máy khác không' },
  // ─── Cơ sở dữ liệu ───
  { re: /\bquery\b.{0,40}\b(nhan len|lap lai|hang tram|100 lan|n lan)\b|\b(goi|chay) (database|db|sql|query|api) (\d{2,}|hang (chuc|tram)|rat nhieu|qua nhieu) (lan|cau)\b|\bn ?\+ ?1\b|\b(too many|hundreds of) queries\b/, tim: ['n 1 problem', 'n 1'], ten: 'bẫy N+1' },
  { re: /\b(query|truy van|cau (lenh )?sql|select|database|db|csdl|bang)\b.{0,40}\b(cham|lau|ri|slow|(vai|hang chuc|\d+) (giay|s|phut|seconds?))\b|\bslow quer(y|ies)\b/, tim: ['explain', 'index', 'indexes', 'query plan'], ten: 'truy vấn chậm' },
  { re: /\b(hai|2|nhieu) (nguoi|user|khach)\b.{0,50}\b(cung (luc|mua|dat|sua)|dat trung|mua trung|de len)\b|\bdouble book\w*|\b(ban|dat) (lo|trung|vuot)\b|\bam (kho|so luong)\b|\boversell\w*/, tim: ['race', 'transaction isolation', 'optimistic', 'locking', 'dat trung', 'double booking'], ten: 'hai người cùng sửa một dữ liệu (race condition, khoá)' },
  { re: /\b(bam|click|gui|nhan|submit|bi)\b.{0,40}\b(hai|2|nhieu|double) lan\b.{0,60}\b(tru|tao|gui|don|tien|hai|2|trung|insert)\b|\btru tien (hai|2) lan\b|\b(charged|sent|created|submitted) twice\b|\btrung (don|giao dich|ban ghi)\b/, tim: ['idempotency', 'idempotent', 'idempotency keys'], ten: 'cùng một yêu cầu chạy hai lần (idempotency)' },
  { re: /\b(deadlock|cho nhau mai|khoa cheo|treo vi khoa)\b/, tim: ['deadlock', 'deadlocks'], ten: 'deadlock' },
  { re: /\b(lo|nham)\b.{0,25}\b(xoa|drop|delete|update)\b.{0,25}\b(bang|table|du lieu|database|db|het)\b|\b(mat|cuu|khoi phuc) (du lieu|database|db|csdl)\b/, tim: ['backup', 'restore', 'sao luu', 'point in time'], ten: 'xoá nhầm dữ liệu, sao lưu và khôi phục' },
  { re: /\b(het|qua nhieu|too many) (ket noi|connections?|clients)\b|\bconnection pool\b/, tim: ['connection pool', 'pooling', 'pool ket noi', 'connections'], ten: 'hết kết nối tới cơ sở dữ liệu' },
  // ─── Git ───
  { re: /\b(xoa|mat|lo xoa|deleted?|lost)\b.{0,30}\b(branch|nhanh|commits?)\b|\breset --?hard\b|\b(cuu|lay lai|khoi phuc|recover)\b.{0,25}\b(commits?|branch|nhanh|code)\b/, tim: ['reflog', 'cuu ho', 'disaster recovery'], ten: 'cứu commit hoặc nhánh đã mất' },
  { re: /\b(push|commit|up|dua)\b.{0,40}\b(mat khau|password|api key|\.?env|khoa|secret|token)\b.{0,30}\b(github|repo|git|len)\b|\b(lo|leak\w*)\b.{0,12}\b(api key|secret|khoa bi mat|\.env)\b/, tim: ['leaked secret', 'leaked secrets', 'lo khoa', 'secret'], ten: 'lỡ đẩy khoá bí mật lên GitHub' },
  { re: /\b(lo|nham|accident\w*)\b.{0,30}\b(commit|push)\w*\b|\b(sua|bo|huy|undo|hoan tac)\b.{0,20}\b(commit|merge|push)\b/, tim: ['hoan tac', 'undo', 'reset revert', 'amend'], ten: 'hoàn tác commit' },
  { re: /\b(merge|pull|gop|git)\b.{0,40}\b(conflict|xung dot|dau <+|danh nhau)\b|<{4,}/, tim: ['conflict', 'conflicts', 'xung dot'], ten: 'xung đột khi gộp nhánh' },
  // ─── Frontend ───
  { re: /\b(f5|tai lai|refresh|reload|load lai)\b.{0,40}\b(mat|bay|thoat|out|van(g|ng) ra|logs? ?out|logged out|dang nhap lai)\b|\b(cu|bi) (vang|van|out|dang xuat)\b/, tim: ['refresh token', 'refresh tokens', 'session', 'localstorage', 'luu token'], ten: 'tải lại trang là mất đăng nhập' },
  { re: /\b(re-?render|render lai|useeffect)\b.{0,40}\b(lien tuc|mai|vo (han|tan)|nhieu lan|loop|infinite|forever|hai lan|2 lan|twice)\b|\btoo many re-?renders\b|\bmaximum update depth\b/, tim: ['useeffect', 're render', 'infinite loop', 'vong lap vo han'], ten: 'component vẽ lại vô hạn' },
  { re: /\b(blocked by )?cors\b|\baccess-control-allow-origin\b/, tim: ['cors'], ten: 'CORS chặn' },
  { re: /\bcss\b.{0,30}\b(khong (an|nhan|chay|doi)|bi de|not (working|applied))\b|\bstyle\b.{0,20}\bkhong (an|nhan)\b/, tim: ['specificity', 'cascade', 'do uu tien'], ten: 'CSS không ăn' },
  { re: /\b(dien thoai|mobile|man hinh nho)\b.{0,40}\b(vo|lech|tran|xau|broken)\b|\b(vo|be) (giao dien|layout)\b/, tim: ['responsive', 'mobile first', 'media queries'], ten: 'giao diện vỡ trên màn hình nhỏ' },
  { re: /\bhydration\b|\bdid not match\b.{0,20}\bserver\b/, tim: ['hydration'], ten: 'lệch HTML server và trình duyệt (hydration)' },
  { re: /\b(web|trang|site|page)\b.{0,25}\b(load|tai|mo|chay)?\b.{0,10}\b(cham|lau|ri|slow)\b|\blighthouse\b.{0,15}\bthap\b|\bcore web vitals\b/, tim: ['core web vitals', 'web performance', 'hieu nang', 'lcp', 'caching'], ten: 'trang tải chậm' },
  { re: /\b(go|nhap|search|tim kiem)\b.{0,40}\b(goi api|request)\b.{0,30}\b(lien tuc|moi (chu|phim)|nhieu lan)\b/, tim: ['debounce', 'debouncing'], ten: 'gõ phím nào gọi API phím đó (debounce)' },
  { re: /\b(sua|update|doi) state\b.{0,40}\b(khong (cap nhat|doi|render)|van cu|gia tri cu)\b|\bstale closure\b/, tim: ['state immutab', 'bat bien', 'stale closure', 'usestate', 'state snapshot'], ten: 'đổi state mà màn hình không đổi' },
  // ─── Backend, bảo mật ───
  { re: /\b(cache|redis|du lieu)\b.{0,40}\b(van (con |hien |ra |thay |tra |hien thi )?(\w+ ){0,2}cu|khong cap nhat|cu mem|cu roi|stale)\b|\b(sua|doi|cap nhat)\b.{0,30}\b(du lieu|gia|so|noi dung)\b.{0,30}\bvan\b.{0,20}\bcu\b/, tim: ['invalidation', 'stale', 'day khoa cu', 'vo hieu cache'], ten: 'cache giữ dữ liệu cũ' },
  { re: /\b(bi|dang bi)\b.{0,20}\b(spam|do mat khau|brute ?force|goi lien tuc|ddos)\b|\bbrute ?force\b/, tim: ['rate limiting', 'rate limit', 'gioi han tan suat', 'brute force'], ten: 'bị dội yêu cầu, dò mật khẩu' },
  { re: /\bwebhook\b.{0,40}\b(khong (nhan|toi|ve)|trung|mat|hai lan|duplicate|missing)\b/, tim: ['webhook', 'webhooks'], ten: 'webhook mất hoặc tới hai lần' },
  { re: /\bgui (email|mail)\b.{0,40}\b(spam|khong (toi|nhan|den))\b|\bmail\b.{0,20}\b(vao|roi vao) (hom thu )?(spam|rac)\b/, tim: ['spf', 'dkim', 'deliverability', 'email'], ten: 'thư rơi vào spam' },
  { re: /\b(api|request|server)\b.{0,30}\b(treo|cho mai|timeout|khong (tra|phan hoi)|bi dung)\b|\b(viec nang|xu ly lau|gui mail|xuat file)\b.{0,40}\b(treo|cho|cham)\b/, tim: ['timeout', 'timeouts', 'background jobs', 'queue'], ten: 'yêu cầu treo hoặc xử lý quá lâu' },
  // ─── Ngôn ngữ, gỡ lỗi ───
  { re: /\b0[.,]1 ?\+ ?0[.,]2\b|\b(cong|tinh) tien\b.{0,30}\b(le|sai|lech)\b|\blam tron\b.{0,20}\bsai\b/, tim: ['floating point', 'float', 'dau phay dong', 'money', 'decimal'], ten: 'số thực tính lệch' },
  { re: /\b(null ?pointer\w*|npe|cannot read propert\w*|undefined is not|of (undefined|null))\b/, tim: ['null', 'npe', 'optional', 'undefined', 'stack trace'], ten: 'gọi vào giá trị rỗng' },
  { re: /\b(chu|tieng viet|font)\b.{0,30}\b(loi|bien thanh|o vuong|dau hoi|ky tu la|mojibake)\b|\bmojibake\b/, tim: ['utf 8', 'encoding', 'unicode', 'collation'], ten: 'chữ tiếng Việt bị lỗi mã hoá' },
  { re: /\b(gio|ngay|thoi gian|time)\b.{0,30}\b(lech|sai|nhanh|cham) (\d+ |bay |may )?(gio|tieng|ngay|hours?|mui gio)\b|\blech mui gio\b/, tim: ['time zone', 'time zones', 'mui gio', 'timezone'], ten: 'giờ bị lệch múi' },
  { re: /\b(tests?|kiem thu)\b.{0,40}\b(luc (xanh|do|qua|pass|duoc|dau|rot|fail)|chap chon|khi (duoc|qua|dau|rot|pass)|random\w*|flaky|sometimes)\b|\bflaky\b/, tim: ['flaky', 'chap chon'], ten: 'test lúc xanh lúc đỏ' },
  { re: /\b(khong biet|chang biet|don t know|ko biet)\b.{0,30}\b(loi (o|nam|cho)|bug|sua (tu )?dau|debug)\b|\b(log|loi)\b.{0,20}\b(dai|do lom|khong hieu|doc sao)\b|\bstack ?trace\b/, tim: ['stack trace', 'doc loi', 'reading errors', 'debugging', 'go loi'], ten: 'đọc thông báo lỗi và gỡ lỗi có phương pháp' },
  // ─── Bổ sung 24/12/2026: người mới tả bằng lời thường ───
  { re: /\b(undefined|promise ?(pending|<pending>)|\[object promise\])\b.{0,50}\b(await|fetch|api|console|log|then)\b|\bdu lieu\b.{0,20}\b(chua (ve|kip)|ve (cham|sau))\b.{0,30}\b(chay|in|render)\b/, tim: ['async await', 'promises', 'promise', 'bat dong bo'], ten: 'chưa chờ kết quả bất đồng bộ' },
  { re: /\beresolve\b|\bpeer dep\w*|\bnpm (install|i|ci)\b.{0,30}\b(loi|error|do|fail\w*)\b|\bnode_modules\b.{0,30}\b(loi|xoa|nang)\b/, tim: ['lockfile', 'npm', 'package json', 'semver', 'dependencies'], ten: 'gói phụ thuộc xung khắc' },
  { re: /\bvong (lap|for)\b.{0,50}\b(settimeout|timeout)\b|\b(settimeout|callback)\b.{0,40}\b(in ra|toan|cung)\b.{0,20}\b(so|gia tri) (cuoi|giong)\b/, tim: ['closure', 'closures', 'var let const'], ten: 'closure giữ biến của vòng lặp' },
  { re: /\b(copy|sao chep|gan)\b.{0,40}\b(object|mang|array|list|doi tuong)\b.{0,50}\b(goc|cu|kia|ban dau)\b.{0,20}\b(cung )?(doi|thay doi|bi sua)\b|\bsua\b.{0,20}\b(ban sao|copy)\b.{0,30}\bgoc\b/, tim: ['tham chieu', 'bat bien', 'immutab'], ten: 'hai biến cùng trỏ một đối tượng' },
  { re: /\b(so sanh|compare)\b.{0,30}\b(chuoi|string)\b.{0,40}(==|\bfalse\b|\bsai\b)|\bstring\b.{0,30}\bgiong (het )?nhau\b.{0,20}\bfalse\b/, tim: ['string pool', 'equals', 'equals hashcode', 'string'], ten: 'so sánh chuỗi bằng ==' },
  { re: /\bconcurrentmodification\w*|\b(xoa|sua|remove)\b.{0,30}\b(list|phan tu|mang)\b.{0,30}\b(trong|khi|dang|luc)\b.{0,15}\b(vong lap|lap|for|duyet)\b/, tim: ['iterator', 'collections', 'concurrentmodificationexception'], ten: 'sửa danh sách lúc đang duyệt' },
  { re: /\b(401|unauthorized|403|forbidden)\b/, tim: ['401 403', 'authentication', 'authorization', 'jwt', 'xac thuc'], ten: 'bị từ chối vì chưa xác thực hoặc thiếu quyền' },
  { re: /\b(doi|sua|thay)\b.{0,15}\bid\b.{0,30}\b(url|link|duong dan|request)\b.{0,50}\b(nguoi khac|cua ai|don|thay|xem duoc)\b|\bxem (duoc )?(don|du lieu|ho so) (cua )?nguoi khac\b/, tim: ['idor', 'access control', 'broken access control'], ten: 'xem được dữ liệu người khác' },
  { re: /\b(dau nhay|nhay don|quote)\b.{0,50}\b(loi|error|sql|query|tim kiem|o nhap)\b|\b' ?or ?1\b/, tim: ['sql injection', 'injection'], ten: 'chèn lệnh SQL qua ô nhập' },
  { re: /<script|\b(binh luan|comment|o nhap)\b.{0,40}\b(alert|chay (duoc )?(js|script|ma))\b/, tim: ['xss', 'cross site scripting'], ten: 'mã lạ chạy trong trang' },
  { re: /\bcpu\b.{0,20}\b(100|99|\d{2} ?%|full|cao|tang vot|kich tran|spike\w*)\b/, tim: ['profiling', 'event loop'], ten: 'CPU chạm trần' },
  { re: /\b(mot|1) (service|dich vu|may|con) ?(chet|sap|cham)\b.{0,40}\b(keo|ca (he thong|dam)|theo|lan)\b|\bcascading failure\b/, tim: ['circuit breaker', 'ngat mach', 'cau dao', 'timeouts retries'], ten: 'một chỗ chết kéo cả hệ' },
  { re: /\b(train|huan luyen)\b.{0,40}\b(dung|cao|tot|99|high)\b.{0,50}\b(test|thuc te|that|du lieu moi)\b.{0,20}\b(sai|thap|te|kem|low|bad)\b/, tim: ['overfitting', 'qua khop', 'hoc vet', 'regularization'], ten: 'model học vẹt (overfitting)' },
  { re: /\b(ai|chatbot|bot|llm|model|tro ly)\b.{0,30}\b(bia|tra loi bay|che ra|noi xao|hallucinat\w*|makes? (things|stuff) up)\b/, tim: ['hallucination', 'hallucinations', 'grounding', 'rag'], ten: 'AI bịa câu trả lời' },
  { re: /\b(submit|bam (gui|nut)|gui form)\b.{0,40}\b(tai lai|reload|load lai|refresh)\b.{0,10}\b(trang|page)?\b/, tim: ['forms', 'form', 'preventdefault', 'events'], ten: 'gửi form làm tải lại trang' },
  { re: /\b(mo|chay) (port|cong)\b.{0,50}\b(ngoai|may khac|internet)\b.{0,20}\bkhong (vao|thay|truy cap)\b|\b(localhost|tren may chu) (thi )?(vao|chay) duoc\b.{0,40}\b(ngoai|may khac|ip)\b/, tim: ['firewall', 'security group', 'ufw', 'port binding', 'ports'], ten: 'bên ngoài không vào được cổng' },
  { re: /\bstate\b.{0,20}\b(lock\w*|khoa|bi khoa)\b|\bterraform\b.{0,40}\b(lock\w*|khoa|dung do|cung luc)\b/, tim: ['state locking', 'remote state', 'state'], ten: 'khoá state của Terraform' },
  { re: /\b(pipeline|ci|build tu dong|github actions)\b.{0,30}\b(cham|lau|\d+ ?(phut|minutes?)|slow)\b/, tim: ['caching', 'pipeline', 'parallel', 'cache'], ten: 'pipeline chạy lâu' },
  { re: /\b(sua|doi|fix)\b.{0,20}\b(mot|1|cho nay|cho no)\b.{0,30}\b(hong|loi|chet|vo|hu)\b.{0,20}\b(cho khac|cho kia|noi khac|tinh nang khac)\b|\bfix one\b.{0,20}\bbreaks?\b/, tim: ['regression', 'unit test', 'unit tests', 'refactoring'], ten: 'sửa chỗ này hỏng chỗ kia' },
  { re: /\b(ham|file|class|tep)\b.{0,20}\b(dai|to)\b.{0,20}\b(dong|line)\b|\bcode\b.{0,20}\b(roi|spaghetti|khong ai dam|kho sua|bay nhay)\b/, tim: ['code smells', 'refactoring', 'refactor', 'clean code', 'legacy'], ten: 'mã rối, khó sửa' },
  { re: /\bstack ?overflow(error)?\b.{0,30}\b(loi|error|de quy|ham)\b|\bmaximum call stack\b|\bde quy\b.{0,30}\b(mai|vo tan|khong dung|treo)\b/, tim: ['recursion', 'de quy', 'base case', 'call stack'], ten: 'đệ quy không dừng' },
  { re: /\b(list|danh sach|bang)\b.{0,30}\b(\d+ ?(nghin|ngan|trieu|k|000)|dai|nhieu dong)\b.{0,30}\b(giat|lag|cham|treo|do)\b/, tim: ['pagination', 'phan trang', 'virtualization'], ten: 'danh sách dài làm trang giật' },
  { re: /\b(process\.env|bien moi truong|\.env|env)\b.{0,40}\b(undefined|khong (nhan|doc|thay|an)|trong)\b/, tim: ['environment variables', 'bien moi truong', 'dotenv', 'env'], ten: 'biến môi trường không nhận' },
  { re: /\b(luc|khi) (duoc|vao duoc|chay)\b.{0,20}\b(luc|khi) (khong|loi|chet)\b.{0,60}\b(hai|2|nhieu|\d) (server|may|con|ban|instance|cai)\b|\b(hai|2|nhieu) (server|may chu|instance)\b.{0,60}\b(luc|khi) (duoc|vao duoc)\b/, tim: ['load balancing', 'health checks', 'sticky sessions', 'can bang tai'], ten: 'một trong nhiều máy chủ đang hỏng' },
  { re: /\b(tin nhan|message|event|kafka|queue|hang doi)\b.{0,40}\b(lap|trung|hai lan|2 lan|duplicate\w*|mat|that lac|lost)\b/, tim: ['idempotent consumer', 'exactly once', 'delivery guarantees', 'at least once', 'idempotency'], ten: 'tin nhắn lặp hoặc mất' },
];

/** THUẦN: các triệu chứng nhận ra trong câu (tối đa 2). */
export function trieuChung(cau: string): Array<{ tim: string[]; ten: string }> {
  const t = boDauThuong(cau.slice(0, 500)).replace(/[^\p{L}\p{N}+.<\/_-]+/gu, ' ').replace(/\s+/g, ' ');
  return TRIEU_CHUNG.filter((x) => x.re.test(t)).slice(0, 2).map(({ tim, ten }) => ({ tim, ten }));
}
