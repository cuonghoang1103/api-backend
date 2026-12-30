import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const layers = `@app.get("/rebuild")
def rebuild(changed: str):
    steps = ["base", "lock", "deps", "app"]
    first = {"python": 0, "lock": 1, "code": 3}
    return steps[first.get(changed, len(steps)) :]
`;
const docker = `@app.get("/image")
def image(tag: str):
    return {"lines": [
        f"FROM python:{tag}",
        "COPY uv.lock pyproject.toml ./",
        "RUN uv sync --locked",
        "COPY main.py .",
        "USER 1000",
    ]}
`;
const image = tag => get("/image?tag="+tag,{lines:["FROM python:"+tag,"COPY uv.lock pyproject.toml ./","RUN uv sync --locked","COPY main.py .","USER 1000"]});
const cmd = `@app.get("/entry")
def entry(module: str):
    return {"cmd": ["uvicorn", module + ":app"]}
`;
export default lesson("fa-10-2-dockerfile-fastapi", "10.2 — A production Dockerfile for FastAPI", [
  read("Lớp phải dựng lại|Rebuild layers", layers, [number("/rebuild?changed=lock",["lock","deps","app"]),number("/rebuild?changed=code",["app"]),number("/rebuild?changed=python",["base","lock","deps","app"])], `
Duy sửa một dòng chữ trên máy bán kem. Lần dựng ảnh sau đó vẫn cài lại toàn bộ thư viện, làm quầy phải đợi thêm vài phút. Anh dùng mô hình nhỏ để xem những lớp nào đáng lẽ có thể dùng lại.|A one-line edit to an ice cream kiosk triggers a full dependency install. Duy wants to know which image layers a build could reuse. He compares three kinds of changes.
\`steps\` liệt kê ảnh nền, tệp khóa, gói và mã ứng dụng. \`first\` cho biết vị trí lớp đầu tiên bị ảnh hưởng, tính từ 0.|The list \`steps\` orders the base image, lockfile, dependencies and application. The mapping \`first\` gives the first affected index, starting at zero.
Tra \`changed\` rồi đọc lát cắt của \`steps\`. Ghi danh sách lớp phải dựng lại cho mỗi lượt \`GET /rebuild\`.|Look up \`changed\` and follow the slice of \`steps\`. Record the layers rebuilt by each call.
Lát cắt bắt đầu ở đâu khi tệp khóa đổi?|Where does the slice start for a lockfile change?
Lớp nào đứng sau bước chép mã?|What comes after the application layer?
Đổi \`lock\` bắt đầu từ vị trí 1 nên dựng lại \`lock\`, \`deps\` và \`app\`. Đổi \`code\` chỉ lấy lớp cuối. Đổi \`python\` bắt đầu từ 0 nên cả bốn lớp phải dựng lại.|The lockfile starts a rebuild at index one, including dependencies and app code. A code edit affects only the last layer. A Python change starts at index zero and rebuilds all four.
Chép mã trước khi cài gói giúp gom bước sao chép. Nhưng mỗi lần sửa giao diện, lớp chứa mã thay đổi và lớp cài gói phía sau cũng mất bản lưu.|Copying all files together saves a line. It also invalidates the later dependency layer whenever Duy edits the screen.
Mô hình này chỉ có một chuỗi lớp. Docker thật còn xét lệnh, dữ liệu đầu vào và các tầng dựng độc lập, nên Duy cần xem nhật ký dựng để biết lớp nào dùng lại được.|This model has one chain of layers. Docker also considers commands, inputs and independent build stages. The actual build log shows cache reuse.
Bạn bỏ \`lock\` vì chỉ quan tâm gói. Tệp khóa cũng là một lớp trong danh sách.|You skip the lockfile to focus on packages. It has its own layer here.
Bạn chỉ lấy một phần tử vì đã có chỉ số. Hàm trả cả phần còn lại.|You take one item at the index. The slice includes everything after it.`),
  exercise("Thứ tự đóng gói|Build order", docker, [image("3.14"),image("3.13"),image("3.12")], [["COPY main.py .","COPY . ."],["USER 1000","USER root"],["f\"FROM python:{tag}\"","'FROM python:' + tag"]], `
Hà đóng gói ứng dụng đo độ ẩm nhà kính thành một Docker image để mang sang máy khác. Người trực thường sửa ngưỡng báo động nhưng mỗi lần đổi mã lại phải đợi cài thư viện. Hà muốn tách bước cài gói để Docker dùng lại lớp đã dựng.|Ha's greenhouse monitor needs frequent threshold updates. Reinstalling every package for a small edit delays the next shift. She wants the dependency layer to survive changes to the application.
Bạn chỉ cần tạo năm dòng cho Dockerfile, tức tệp hướng dẫn Docker đóng gói ứng dụng. Giả sử đã có \`uv\` và thư mục làm việc, còn \`tag\` là phiên bản Python cần chọn.|The API returns five lines of a Dockerfile, the recipe for building an image. Assume \`uv\` and a working directory are already available. The requested Python version comes from \`tag\`.
Viết \`GET /image\` nhận query \`tag\` dạng chuỗi và trả 200 với \`lines\` gồm năm dòng.~Dùng \`FROM python:{tag}\` với phiên bản thật, rồi \`COPY uv.lock pyproject.toml ./\` và \`RUN uv sync --locked\`.~Cuối cùng dùng \`COPY main.py .\` rồi \`USER 1000\`.|Implement \`GET /image\` with a string \`tag\`. Return 200 with five instructions in \`lines\`.~Use the supplied tag in \`FROM python:{tag}\`, followed by \`COPY uv.lock pyproject.toml ./\` and \`RUN uv sync --locked\`.~Finish with \`COPY main.py .\` and \`USER 1000\`.
Dữ liệu nào cần có trước lúc cài gói?|Which files does installation need?
Hãy đặt tệp thường xuyên thay đổi sau lớp phụ thuộc.|Put the frequently edited file after the dependency layer.
Với \`3.14\`, hàm tạo dòng chọn ảnh Python tương ứng. Nó chép hai tệp mô tả gói rồi cài theo bản khóa. Docker chỉ chép mã ứng dụng sau bước cài gói. Dòng cuối đặt tài khoản chạy ứng dụng có mã 1000.|The handler selects the Python 3.14 base. It copies the dependency files and installs the locked packages. Only then does it copy the app and set the runtime user.
Chép tất cả ngay đầu giúp viết ít dòng hơn. Khi Hà sửa \`main.py\`, Docker sẽ phải chạy lại cả bước cài gói dù bản khóa không đổi.|An early copy of the whole project looks simpler. Every edit to \`main.py\` then invalidates dependency installation even when the lockfile is unchanged.
Bài chỉ tạo đoạn cấu hình. Một Dockerfile hoàn chỉnh cần chuẩn bị \`uv\`, đặt thư mục làm việc và bảo đảm người chạy đọc được các tệp cần thiết.|This is a fragment. A full Dockerfile must provide \`uv\`, set a working directory and make the application readable by its runtime user.
Bạn dùng \`latest\` để luôn có bản mới. Hà cần dựng lại đúng phiên bản đã thử.|You use \`latest\` for updates. Ha needs the tested version.
Bạn chạy bằng \`root\` để tránh lỗi quyền. Bản chạy yêu cầu người dùng 1000.|You run as root to avoid permissions issues. The runtime must use UID 1000.`),
  fix("Lệnh khởi động|Entry command", cmd, [get("/entry?module=main",{cmd:["uvicorn","main:app"]}),get("/entry?module=api",{cmd:["uvicorn","api:app"]}),get("/entry?module=server",{cmd:["uvicorn","server:app"]})], [["[\"uvicorn\", module + \":app\"]","'uvicorn ' + module + ':app'"],["module +","'main' +"],["module + \":app\"","f'{module}:app'"]], `
Nghi đổi tên tệp điều khiển máy lạnh từ \`main.py\` sang \`api.py\`. Bộ dựng nhận lệnh dưới dạng một chuỗi và phải chạy qua shell. Khi tắt dịch vụ, Nghi muốn tín hiệu đến thẳng tiến trình Uvicorn.|Nghi has moved a cooling controller into \`api.py\`. Its build tool still emits a shell command. She wants a direct startup command so shutdown signals reach the service.
\`entry\` nhận \`module\` là tên tệp bỏ đuôi. Bản hiện tại trả một chuỗi duy nhất trong trường \`cmd\`.|The query supplies a module name without its extension. The current \`cmd\` value is one string.
Sửa \`GET /entry\` nhận \`module\` dạng chuỗi.~Trả 200 với \`cmd\` là danh sách hai chuỗi. Với \`api\`, kết quả phải là \`{"cmd": ["uvicorn", "api:app"]}\`.|Fix \`GET /entry\` for a string \`module\`.~Return 200 with two strings in \`cmd\`. For \`api\` return \`{"cmd": ["uvicorn", "api:app"]}\`.
Uvicorn nhận tên mô-đun và ứng dụng dưới dạng mấy đối số?|How many arguments identify the application?
Hãy giữ dấu hai chấm trong đối số thứ hai.|Keep the colon inside the second argument.
Hàm nối \`api\` với \`:app\` rồi đặt chuỗi đó sau \`uvicorn\`. Bộ dựng nhận đúng hai phần tử và có thể dùng chúng làm lệnh chạy trực tiếp.|The handler appends \`:app\` to \`api\` and puts the result after \`uvicorn\`. The builder now has two arguments for a direct launch.
Một chuỗi trông giống lệnh đã chạy tốt trong terminal. Khi dùng shell trung gian, tiến trình con có thể không nhận được tín hiệu dừng mà Nghi gửi.|A single string looks like the command that worked in a terminal. A shell wrapper can keep the service from receiving the shutdown signal.
Bài chỉ tạo dữ liệu cho bước dựng. Trong Docker, dạng danh sách của \`CMD\` giúp chương trình chạy trực tiếp và xử lý tín hiệu kết thúc.|The exercise only builds command data. Docker's exec form of \`CMD\` lets the program handle termination signals directly.
Bạn giữ \`main\` vì đó là tên cũ. Mô-đun đã đổi.|You keep the previous module name. The file has moved.
Bạn tách tại dấu hai chấm vì có hai tên. Uvicorn cần một đối số \`api:app\`.|You split the two names at the colon. Uvicorn expects one argument.`)
]);
