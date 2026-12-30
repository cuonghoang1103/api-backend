import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const layers = `@app.get("/rebuild")
def rebuild(changed: str):
    return ["deps", "app"] if changed == "lock" else ["app"]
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
  read("Lớp phải dựng lại|Rebuild layers", layers, [number("/rebuild?changed=lock",["deps","app"]),number("/rebuild?changed=code",["app"]),number("/rebuild?changed=style",["app"])], `
Duy thay một dòng giao diện cho máy bán kem. Lần dựng sau mất nhiều phút. Anh muốn biết lớp nào cần dựng lại.|Duy changes a screen on an ice cream kiosk. The build takes minutes. He wants to identify affected layers.
Mô hình có lớp gói deps rồi mã app. lock tượng trưng cho thay đổi \`uv.lock\`.|The model has dependency layer deps then app. lock means \`uv.lock\` changed.
Theo changed rồi ghi ba danh sách từ \`GET /rebuild\`.|Trace changed and record the three \`GET /rebuild\` lists.
Lớp nào đứng trước?|Which layer comes first?
Thay mã có đổi gói không?|Does code change packages?
lock làm cả hai lớp đổi. code chỉ đổi app. style cũng chỉ đổi app.|lock changes both layers. code changes app alone. style also changes app alone.
Dựng lại hết có vẻ an toàn. Duy sẽ chờ cài lại gói dù chỉ đổi chữ.|Rebuilding all seems safe. Duy waits for dependencies after a text edit.
\`Docker\` còn xét lệnh và dữ liệu đầu vào. Bài chỉ mô phỏng hai lớp.|\`Docker\` checks instructions and inputs too. This model has only two layers.
Bạn chọn deps cho mọi lượt vì nó đứng đầu. Mã đổi ở lớp sau.|You choose deps first for every change. Code is in a later layer.
Bạn bỏ app khi đổi lock. Lớp sau phụ thuộc lớp trước.|You skip app when lock changes. Later layers depend on earlier ones.`),
  exercise("Thứ tự đóng gói|Build order", docker, [image("3.14"),image("3.13"),image("3.12")], [["COPY main.py .","COPY . ."],["USER 1000","USER root"],["f\"FROM python:{tag}\"","'FROM python:' + tag"]], `
Hà chuẩn bị ảnh chạy cho máy đo độ ẩm. Mỗi lần sửa mã đều cài lại gói. Cô muốn tách hai bước để dùng lại lớp gói.|Ha builds an image for a humidity monitor. Every edit reinstalls packages. She wants to reuse the dependency layer.
Máy dựng giả đọc từng dòng. tag là phiên bản Python.|A mock builder reads lines. tag names the Python version.
Viết \`GET /image\` nhận tag dạng chuỗi và trả 200 với lines gồm đúng năm dòng.~Theo thứ tự, dùng FROM python:{tag}, COPY \`uv.lock\` pyproject.toml ./, RUN uv sync --locked, COPY main.py . và USER 1000.|Write \`GET /image\` for a string tag and return 200 \`with\` five lines.~In order use FROM python:{tag}, COPY \`uv.lock\` pyproject.toml ./, RUN uv sync --locked, COPY main.py . and USER 1000.
Dòng nào phụ thuộc mã?|Which line depends on code?
Đặt bản khóa trước phần cài đặt.|Put the lockfile before installation.
Với tag 3.14, hàm chọn ảnh Python tương ứng. Nó đặt bước cài gói trước lúc chép mã.|For tag 3.14 the handler chooses the Python image. It places dependency installation before copying code.
Chép mọi thứ từ đầu giúp ít lệnh hơn. Mỗi chỉnh sửa sẽ làm Hà mất lớp gói đã dựng.|Copying everything first saves instructions. Each edit invalidates Ha's dependency layer.
Đây là đoạn cấu hình, giả định uv đã có. Ảnh thật cần tầng dựng, thư mục làm việc và quyền đọc cho người chạy.|This fragment assumes uv is available. A real image needs build stages, a work directory and readable files.
Bạn dùng latest cho tiện. Máy dựng cần đúng tag.|You use latest for convenience. The builder needs the requested tag.
Bạn chạy bằng root để khỏi lỗi quyền. Cấu hình yêu cầu UID 1000.|You use root to avoid permission errors. The required UID is 1000.`),
  fix("Lệnh khởi động|Entry command", cmd, [get("/entry?module=main",{cmd:["uvicorn","main:app"]}),get("/entry?module=api",{cmd:["uvicorn","api:app"]}),get("/entry?module=server",{cmd:["uvicorn","server:app"]})], [["[\"uvicorn\", module + \":app\"]","'uvicorn ' + module + ':app'"],["module +","'main' +"],["module + \":app\"","f'{module}:app'"]], `
Nghi đổi tên tệp chạy cho máy điều hòa. Bộ dựng nhận lệnh dưới dạng một chuỗi. Khi tắt máy, tín hiệu có thể không tới tiến trình chính.|Nghi renames a controller module. The builder gets a single command string. Shutdown signals may miss the main process.
entry đang trả chuỗi lệnh. module là tên tệp không có đuôi.|entry returns command text. module is the filename without extension.
Sửa \`GET /entry\` nhận module dạng chuỗi để trả 200 với \`{"cmd": ["uvicorn", "api:app"]}\` cho api.|Fix \`GET /entry\` for a string module to return 200 \`with\` \`{"cmd": ["uvicorn", "api:app"]}\` for api.
Lệnh gồm bao nhiêu phần?|How many arguments are there?
Dùng dạng danh sách của CMD.|Use the list form of CMD.
Hàm ghép api với :app. Nó trả hai phần tử riêng cho máy dựng.|The handler appends :app to api. It returns two distinct arguments.
Chuỗi quen thuộc khi dùng terminal. Qua shell trung gian, Nghi có thể gặp lỗi dừng tiến trình.|A string is familiar in a terminal. A shell wrapper may complicate shutdown.
Bài chỉ trả dữ liệu. \`Docker\` thật cần CMD dạng exec để chạy trực tiếp tiến trình.|The lab returns data only. \`Docker\` uses exec-form CMD to run the process directly.
Bạn giữ main vì đó là tên cũ. Tệp đã đổi.|You keep main from the old setup. The module changed.
Bạn chia tại dấu hai chấm vì thấy hai tên. \`Uvicorn\` cần một đối số api:app.|You split at the colon. \`Uvicorn\` needs one api:app argument.`)
]);
