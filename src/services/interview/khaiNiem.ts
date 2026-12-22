/**
 * Bảng khái niệm Anh ⇄ Việt dùng chung cho máy chấm phỏng vấn (WEB-24, 22/12/2026).
 *
 * Mỗi dòng = MỘT khái niệm, các cách gọi ngăn bằng "|". Máy chấm coi mọi cách gọi trong dòng là như nhau, cho MỌI câu
 * hỏi: câu có khoá `non-deterministic` tự nhận "không đoán trước được" mà không phải khai đồng nghĩa ở từng câu.
 *
 * Khi thêm: chỉ gộp những cách gọi THẬT SỰ cùng nghĩa trong ngữ cảnh lập trình. Từ quá chung ("dữ liệu", "chạy",
 * "tốt") làm câu sai được điểm ⇒ đừng thêm trần, hãy thêm cả cụm. Không cần viết biến thể hoa/thường, gạch nối, số
 * nhiều, -ing/-ed: `khopY.ts` tự lo.
 * Dấu "!" đầu dòng = khái niệm TIÊU CỰC (sự cố, cái phải tránh): "không có dirty read", "không phải quét toàn bảng"
 * là câu đúng, không phải phủ nhận khái niệm.
 */
const BANG = `
event loop | vòng lặp sự kiện | vòng sự kiện
phase | giai đoạn | pha
poll phase | pha poll | giai đoạn poll | pha chờ vào ra
check phase | pha check | giai đoạn check
timers | hẹn giờ | bộ hẹn giờ
non-blocking | không chặn | không block | not block | never block | không nghẽn | không làm nghẽn | without blocking
! blocking | block | chặn | nghẽn | tắc nghẽn | chặn luồng | đứng lại
single thread | single-threaded | one thread | một luồng | đơn luồng | luồng duy nhất
multi-threaded | multithreading | đa luồng | nhiều luồng
thread pool | nhóm luồng | bể luồng
worker thread | worker | luồng phụ
child process | tiến trình con
event loop lag | loop delay | độ trễ vòng lặp | trễ event loop
microtask | micro task queue | vi tác vụ | hàng đợi vi mô
macrotask | macro task queue | task queue | tác vụ lớn | tác vụ vĩ mô
drain | flush | rút cạn | chạy hết | chạy hết sạch | xử lý hết
! starvation | starve | bỏ đói | chết đói
asynchronous | async | bất đồng bộ | không đồng bộ
synchronous | sync | đồng bộ
I/O | input output | vào ra | vào/ra | nhập xuất
suspend | pause | tạm dừng | tạm ngưng
syntactic sugar | đường cú pháp | cách viết khác | cách viết gọn
non-deterministic | nondeterministic | unpredictable | not deterministic | không xác định | không tất định | không đoán trước | không thể đoán | không cố định | order not guaranteed | không đảm bảo thứ tự
deterministic | predictable | tất định | xác định trước
callback nesting | nested callback | nest callback | inside callback | lồng callback | callback lồng nhau | trong callback | bên trong callback
parallel | concurrent | concurrently | simultaneously | song song | đồng thời | cùng lúc
concurrency | tính đồng thời | xử lý đồng thời | số việc chạy cùng lúc
sequential | sequentially | one after another | one by one | tuần tự | lần lượt | nối tiếp
fail-fast | thất bại sớm | hỏng một là hỏng hết | hỏng ngay
partial result | kết quả một phần | kết quả từng phần
backpressure | áp lực ngược | điều tiết luồng
buffer | bộ đệm | vùng đệm
stream | luồng dữ liệu | dòng dữ liệu
race condition | tranh chấp | tương tranh | chạy đua
! deadlock | khoá chết | bế tắc | tắc khoá
lock | locking | khoá | khoá bản ghi
mutex | mutual exclusion | loại trừ lẫn nhau
semaphore | đèn báo
! memory leak | rò rỉ bộ nhớ | rò bộ nhớ | leak memory
garbage collection | garbage collector | gc | thu gom rác | dọn rác
heap | vùng nhớ heap
min-heap | min heap | đống nhỏ nhất | đống min | heap nhỏ nhất | heap min | cây đống nhỏ nhất
max-heap | max heap | đống lớn nhất | đống max | heap lớn nhất | heap max | cây đống lớn nhất
stack | call stack | ngăn xếp
queue | hàng đợi
closure | bao đóng
scope | phạm vi
hoisting | kéo khai báo lên đầu
immutable | immutability | bất biến | không đổi được
mutable | thay đổi được
pure function | hàm thuần
side effect | tác dụng phụ | hiệu ứng phụ
higher-order function | hàm bậc cao
prototype | nguyên mẫu
inheritance | inherit | kế thừa
encapsulation | encapsulate | đóng gói | che giấu dữ liệu
abstraction | trừu tượng | trừu tượng hoá
polymorphism | đa hình
composition | hợp thành | kết hợp đối tượng
interface | giao diện lập trình
dependency injection | tiêm phụ thuộc
inversion of control | đảo ngược điều khiển
single responsibility | một trách nhiệm | trách nhiệm duy nhất | đơn trách nhiệm
loose coupling | loosely coupled | liên kết lỏng | ít phụ thuộc
tight coupling | tightly coupled | phụ thuộc chặt
design pattern | mẫu thiết kế
exception | ngoại lệ
error handling | handle error | xử lý lỗi | bắt lỗi
type safety | type safe | an toàn kiểu
generic | kiểu tổng quát
overload | nạp chồng
override | ghi đè
recursion | recursive | đệ quy
time complexity | độ phức tạp thời gian
space complexity | độ phức tạp bộ nhớ | độ phức tạp không gian
hash table | hash map | bảng băm
linked list | danh sách liên kết
binary search | tìm kiếm nhị phân
sort | sorted order | sorted | sắp xếp | đã sắp xếp | giữ thứ tự | theo thứ tự
b-tree | btree | cây b | cây cân bằng
index | chỉ mục
! full scan | full table scan | sequential scan | seq scan | scan the whole table | quét toàn bảng | quét toàn bộ bảng | quét cả bảng | đọc hết bảng
selectivity | selective | độ chọn lọc | chọn lọc
cardinality | số giá trị khác nhau | ít giá trị khác nhau
leftmost prefix | left prefix | tiền tố trái | tiền tố trái nhất | cột đầu bên trái | cột trái nhất
column order | order of columns | thứ tự cột | thứ tự các cột | trật tự các cột | trật tự cột
composite index | multi-column index | index nhiều cột | index tổng hợp | chỉ mục kết hợp
covering index | index bao phủ
range query | range | truy vấn khoảng | cột khoảng | theo khoảng
equality | so sánh bằng | điều kiện bằng
wildcard | ký tự đại diện | dấu %
execution plan | query plan | explain | kế hoạch thực thi
write | ghi | ghi dữ liệu | thao tác ghi
insert | chèn | thêm dòng
update | cập nhật
delete | xoá
read | đọc | thao tác đọc
disk space | storage | dung lượng | ổ đĩa | chỗ lưu | dung lượng đĩa
join | nối bảng | phép nối | ghép bảng
primary key | khoá chính
foreign key | khoá ngoại
unique constraint | ràng buộc duy nhất
constraint | ràng buộc
normalization | normalize | chuẩn hoá
denormalization | denormalize | phi chuẩn hoá
transaction | giao dịch
commit | committed | đã commit | xác nhận giao dịch
rollback | roll back | hoàn tác | quay lui
atomicity | atomic | nguyên tử | tính nguyên tử | tất cả hoặc không
consistency | consistent | nhất quán | tính nhất quán
isolation | cô lập | mức cô lập
durability | durable | bền vững | tính bền vững
eventual consistency | eventually consistent | nhất quán cuối | nhất quán sau cùng
strong consistency | nhất quán mạnh
! dirty read | đọc bẩn | đọc dữ liệu chưa commit | read uncommitted data
! non-repeatable read | nonrepeatable read | non-repeatable | đọc không lặp lại | đọc lại ra khác | đọc lại ra giá trị khác | hai lần đọc khác nhau | hai lần đọc không giống nhau
! phantom read | phantom | đọc ma | dòng ma | bóng ma
snapshot | ảnh chụp dữ liệu | bản chụp
optimistic locking | optimistic lock | khoá lạc quan
pessimistic locking | pessimistic lock | khoá bi quan
! n+1 | n plus one | n cộng 1 | one more query for every row | mỗi dòng một truy vấn | mỗi dòng lại chạy một câu
eager loading | eager | tải sẵn | tải sớm | nạp sẵn | nạp trước
lazy loading | lazy | tải lười | nạp lười | tải khi cần
batch | batching | gom lô | theo lô | gom nhóm | gom id
! cartesian product | cartesian | tích đề các | nhân bản dòng
loop | vòng lặp | trong vòng lặp | lặp qua
connection pool | connection pooling | bể kết nối | nhóm kết nối
migration | di trú dữ liệu | chuyển đổi lược đồ
schema | lược đồ
replication | replica | sao chép dữ liệu | bản sao
sharding | shard | phân mảnh
partitioning | partition | phân vùng
cache | caching | bộ nhớ đệm | lưu đệm
cache invalidation | invalidate cache | làm mới cache | xoá cache | huỷ cache
time to live | ttl | expiration | expire | hết hạn | thời gian sống
latency | độ trễ
throughput | thông lượng
load balancer | load balancing | cân bằng tải
horizontal scaling | scale out | mở rộng ngang | thêm máy
vertical scaling | scale up | mở rộng dọc | nâng cấu hình
scalability | scalable | khả năng mở rộng
availability | available | highly available | tính sẵn sàng | sẵn sàng cao
fault tolerance | fault tolerant | chịu lỗi
! single point of failure | điểm chết duy nhất | điểm lỗi đơn
! bottleneck | nút thắt | thắt cổ chai | nút cổ chai
redundancy | redundant | dự phòng
failover | chuyển sang dự phòng
idempotent | idempotency | luỹ đẳng | gọi nhiều lần vẫn vậy | gọi lại không đổi kết quả
retry | retries | thử lại
timeout | hết giờ chờ | quá thời gian
circuit breaker | ngắt mạch | cầu dao
rate limiting | rate limit | giới hạn tần suất | giới hạn số request | giới hạn tốc độ
message queue | hàng đợi thông điệp | hàng đợi tin nhắn
publish subscribe | pub/sub | xuất bản đăng ký
event-driven | hướng sự kiện
microservices | microservice | vi dịch vụ
monolith | monolithic | nguyên khối | khối đơn
stateless | phi trạng thái | không lưu trạng thái | không giữ trạng thái
stateful | có trạng thái | lưu trạng thái
request | yêu cầu
response | phản hồi
status code | mã trạng thái
header | tiêu đề http
pagination | paginate | phân trang
versioning | đánh phiên bản
authentication | authenticate | xác thực
authorization | authorize | phân quyền | uỷ quyền | cấp quyền
session | phiên đăng nhập | phiên làm việc
token | mã thông báo
encryption | encrypt | mã hoá
hashing | hash | băm
salt | chuỗi muối | thêm muối
signature | sign | chữ ký | ký số
certificate | chứng chỉ
least privilege | quyền tối thiểu | đặc quyền tối thiểu
input validation | validate input | kiểm tra đầu vào | kiểm đầu vào
sanitize | escape | làm sạch dữ liệu
! sql injection | chèn mã sql | tiêm sql
parameterized query | prepared statement | parameterized | tham số hoá | truy vấn tham số
! cross-site scripting | xss | chèn script
! cross-site request forgery | csrf | giả mạo yêu cầu
same-origin | cùng nguồn gốc
container | bộ chứa
image layer | lớp image
virtual machine | máy ảo
kernel | nhân hệ điều hành | chung nhân
process | tiến trình
thread | luồng
port | cổng
network | mạng
rolling update | rolling deployment | cập nhật cuốn chiếu | cập nhật dần
health check | kiểm tra sức khoẻ
continuous integration | tích hợp liên tục
continuous deployment | continuous delivery | triển khai liên tục
deploy | deployment | triển khai
logging | log | nhật ký
monitoring | monitor | giám sát | theo dõi hệ thống
metric | metrics | chỉ số
alert | cảnh báo
handshake | three-way handshake | bắt tay | bắt tay ba bước
packet loss | mất gói | mất gói tin
reliable | reliability | tin cậy | đáng tin cậy
connection-oriented | hướng kết nối
subnet | mạng con
routing | route | định tuyến
domain name resolution | dns resolution | phân giải tên miền
unit test | kiểm thử đơn vị
integration test | kiểm thử tích hợp
end-to-end test | e2e | kiểm thử đầu cuối
regression | hồi quy | kiểm thử hồi quy
test coverage | code coverage | độ phủ
mock | giả lập | đối tượng giả
edge case | corner case | trường hợp biên | ca biên | ngoại biên
boundary value | giá trị biên
equivalence partitioning | phân vùng tương đương | lớp tương đương
requirement | requirements | yêu cầu nghiệp vụ
stakeholder | bên liên quan
acceptance criteria | tiêu chí chấp nhận | tiêu chí nghiệm thu
backlog | danh sách việc tồn
trade-off | tradeoff | đánh đổi | đổi lại | cân nhắc được mất
root cause | nguyên nhân gốc | gốc rễ | nguyên nhân sâu xa
performance | hiệu năng | hiệu suất
readability | readable | dễ đọc
maintainability | maintainable | dễ bảo trì
reusable | reuse | reusability | tái sử dụng | dùng lại
refactor | refactoring | cải tổ mã | viết lại cho gọn
technical debt | nợ kỹ thuật
component | thành phần
state | trạng thái
re-render | rerender | vẽ lại | render lại
virtual dom | dom ảo
reconciliation | đối chiếu cây
memoization | memoize | ghi nhớ kết quả
dependency array | mảng phụ thuộc
cleanup function | cleanup | hàm dọn dẹp
lifecycle | life cycle | vòng đời
one-way data flow | unidirectional data flow | luồng dữ liệu một chiều
server-side rendering | ssr | render phía máy chủ | dựng ở máy chủ
client-side rendering | csr | render phía client | dựng ở trình duyệt
lazy load image | tải ảnh lười
responsive | co giãn theo màn hình
accessibility | a11y | trợ năng | khả năng tiếp cận
! overfitting | overfit | quá khớp | học vẹt
! underfitting | underfit | chưa khớp
regularization | điều chuẩn | chính quy hoá
training data | training set | dữ liệu huấn luyện | tập huấn luyện
test set | tập kiểm tra | tập kiểm thử
cross-validation | kiểm định chéo
gradient descent | hạ gradient | xuống dốc gradient
learning rate | tốc độ học
bias | độ chệch | thiên lệch
variance | phương sai
precision | độ chính xác dương
recall | độ bao phủ dương | độ nhạy
embedding | vector nhúng
! hallucination | hallucinate | ảo giác | bịa
situation | context | bối cảnh | tình huống | hoàn cảnh
action | what i did | hành động | việc tôi làm | tôi đã làm
result | outcome | kết quả | kết cục
lesson learned | lesson | learned | bài học | điều học được | rút ra
responsibility | ownership | took ownership | trách nhiệm | nhận trách nhiệm | nhận lỗi
proactive | proactively | chủ động | tự đứng ra
listen | lắng nghe
consensus | agreement | đồng thuận | nhất trí
data-driven | dùng số liệu | dựa trên số liệu | dựa trên dữ liệu
event | sự kiện
listener | event listener | trình lắng nghe | lắng nghe sự kiện
message | thông điệp | tin nhắn
message passing | pass message | send message | exchange message | gửi thông điệp | truyền thông điệp | trao đổi thông điệp | gửi message | truyền message | gửi tin nhắn
shared memory | bộ nhớ dùng chung | bộ nhớ chia sẻ | vùng nhớ chung | dùng chung bộ nhớ
structured clone | sao chép có cấu trúc | bản sao dữ liệu | sao chép dữ liệu
serialize | serialization | tuần tự hoá | chuyển thành chuỗi
deserialize | deserialization | giải tuần tự | dựng lại đối tượng
fifo | first in first out | first in, first out | vào trước ra trước | đến trước phục vụ trước
lifo | last in first out | vào sau ra trước
insertion order | registration order | order of registration | order they are registered | order they were added | order they were registered | thứ tự đăng ký | thứ tự thêm vào | thứ tự chèn | thứ tự khai báo | đăng ký trước thì chạy trước | thêm trước thì chạy trước | khai báo trước thì chạy trước
execution order | order of execution | thứ tự thực thi | thứ tự chạy
priority | độ ưu tiên | ưu tiên
callback | hàm gọi lại
middleware | phần mềm trung gian | tầng trung gian
error handler | error middleware | error-handling middleware | middleware xử lý lỗi | middleware lỗi | bộ xử lý lỗi
persistent connection | keep connection open | connection stays open | connection open | giữ kết nối | giữ mở kết nối | kết nối được giữ | kết nối lâu dài
connection | kết nối
connectionless | không cần kết nối | không thiết lập kết nối | không cần thiết lập kết nối | không cần bắt tay
ordering | in order | ordered delivery | thứ tự gói | đúng thứ tự | theo đúng thứ tự
retransmission | retransmit | resend | gửi lại | truyền lại
streaming | live stream | phát trực tiếp | truyền trực tuyến
collision | va chạm | đụng độ | trùng ô | cùng một ô | same bucket
chaining | separate chaining | nối chuỗi | nối thành danh sách | danh sách ở ô
open addressing | probing | dò ô | dò tuyến tính
load factor | hệ số tải
resize | rehash | mở rộng bảng | cấp lại bảng
o(1) | constant time | thời gian hằng | thời gian không đổi
o(n) | linear time | thời gian tuyến tính
o(log n) | logarithmic | log n | thời gian logarit
mount | được gắn vào | gắn vào dom
unmount | bị gỡ | gỡ khỏi màn hình | gỡ component | rời khỏi màn hình
subscription | subscribe | đăng ký nhận | huỷ đăng ký
unsubscribe | huỷ đăng ký | ngừng nhận
revoke | revocation | invalidate token | thu hồi | huỷ token
refresh token | token làm mới | làm mới token
cookie | tệp cookie
payload | nội dung token | phần dữ liệu
tampering | tamper | bị sửa | giả mạo
secret | secret key | khoá bí mật
public key | khoá công khai
private key | khoá riêng
image | docker image | khuôn mẫu
layer | lớp
read-only | read only | chỉ đọc
read-only layer | lớp chỉ đọc | lớp read-only
writable layer | lớp ghi được | lớp ghi
shared kernel | share host kernel | sharing the host kernel | dùng chung nhân | chung nhân | chung kernel
volume | ổ gắn ngoài | dữ liệu gắn ngoài
orchestration | điều phối container
self-healing | tự khôi phục | tự phục hồi | tự dựng lại
referential integrity | toàn vẹn tham chiếu
cascade | cascading | xoá theo | xoá luôn con | xoá lan | lan theo
orphan | orphaned | orphan row | mồ côi | dòng con không cha
restrict | refuse | không cho xoá | chặn xoá
set null | đặt về null | gán null
open state | breaker opens | cầu dao mở | trạng thái mở | mở mạch
half-open | half open | nửa mở | mở một nửa
closed state | trạng thái đóng | cầu dao đóng
! cascading failure | cascading failures | hỏng dây chuyền | lỗi dây chuyền | sập dây chuyền | lỗi lan
fallback | phương án dự phòng | giá trị thay thế
threshold | ngưỡng
exponential backoff | backoff | giãn cách tăng dần | chờ tăng dần
merge commit | commit gộp | commit hợp nhất
linear history | lịch sử thẳng | lịch sử tuyến tính
rewrite history | rewrite commit | viết lại lịch sử | viết lại commit | viết lại các commit | sửa lịch sử
shared branch | public branch | nhánh chung | nhánh dùng chung | nhiều người dùng chung
conflict | merge conflict | xung đột
runtime | at runtime | lúc chạy | khi chạy | thời điểm chạy
compile time | compile-time | lúc biên dịch | khi biên dịch
compiler | trình biên dịch
dynamic dispatch | late binding | dynamic binding | đối tượng thật | liên kết động | chọn phương thức lúc chạy
subclass | child class | lớp con
superclass | parent class | base class | lớp cha
constructor | hàm khởi tạo | hàm dựng
reference | tham chiếu
pointer | con trỏ
pass by value | truyền giá trị | truyền theo giá trị
pass by reference | truyền tham chiếu | truyền theo tham chiếu
shallow copy | sao chép nông | bản sao nông
deep copy | sao chép sâu | bản sao sâu
cache hit | trúng cache | có trong cache | có sẵn trong cache
cache miss | on a miss | miss | trượt cache | không có trong cache | cache không có
read from database | query the database | đọc từ cơ sở dữ liệu | lấy từ cơ sở dữ liệu | truy vấn cơ sở dữ liệu
invalidate | invalidation | evict | làm mất hiệu lực | xoá khoá trong cache | xoá cache
! stale data | stale | outdated data | dữ liệu cũ | dữ liệu lỗi thời
write-through | ghi xuyên qua cache
eviction | evict | loại bỏ khỏi cache | đẩy ra khỏi cache
database | cơ sở dữ liệu | csdl
three-way merge | trộn ba chiều
version control | quản lý phiên bản
branch | nhánh
code review | xem lại mã | duyệt mã
blue-green deployment | blue green | triển khai xanh lam
canary | canary release | phát hành dần cho một phần
rollout | phát hành
environment variable | biến môi trường
reverse proxy | proxy ngược
firewall | tường lửa
domain name | tên miền
bandwidth | băng thông
packet | gói tin
unicast | đơn hướng
broadcast | quảng bá
throttle | throttling | giới hạn nhịp
debounce | debouncing | chờ ngừng gõ
rendering | render | vẽ giao diện
props | thuộc tính truyền vào
controlled component | thành phần có kiểm soát
key prop | khoá định danh
context switching | context switch | chuyển ngữ cảnh
preemptive | chiếm quyền | giành quyền
virtual memory | bộ nhớ ảo
paging | phân trang bộ nhớ
system call | syscall | lời gọi hệ thống
interrupt | ngắt
instance | thể hiện | bản thể
static | tĩnh
singleton | duy nhất một thể hiện
factory | nhà máy đối tượng
observer | người quan sát
annotation | chú thích mã
checked exception | ngoại lệ bắt buộc
null pointer | tham chiếu null
primary replica | chính phụ
read replica | bản sao chỉ đọc
hot spot | hotspot | điểm nóng
cap theorem | định lý cap
network partition | chia cắt mạng
quorum | đa số phiếu
leader election | bầu chọn dẫn đầu
exactly once | đúng một lần
at least once | ít nhất một lần
at most once | nhiều nhất một lần
dead letter queue | hàng đợi thư chết
consumer | bên nhận | bên tiêu thụ
producer | bên gửi | bên sinh dữ liệu
black-box testing | black box | hộp đen
white-box testing | white box | hộp trắng
smoke test | kiểm thử khói
user acceptance test | uat | kiểm thử chấp nhận
functional requirement | yêu cầu chức năng
non-functional requirement | yêu cầu phi chức năng
use case | ca sử dụng
sprint | chặng
retrospective | retro | họp nhìn lại
velocity | tốc độ nhóm
`;

export interface KhaiNiem { cachGoi: string[]; tieuCuc: boolean }

export const KHAI_NIEM: readonly KhaiNiem[] = BANG.split('\n').map((d) => d.trim()).filter(Boolean).map((d) => ({
  tieuCuc: d.startsWith('!'),
  cachGoi: d.replace(/^!\s*/, '').split('|').map((x) => x.trim()).filter(Boolean),
}));
