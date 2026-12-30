export default [
{
  kind: "manual",
  title: ["An audited price list","Bảng giá có bước kiểm tra"],
  terms: ["stage"],
  answer: [
    ["The final stage depends on a passed test and takes only the sorted file. Ownership is set during copy.","Stage cuối phụ thuộc phép kiểm đã qua và chỉ lấy tệp đã sắp. Chủ tệp được đặt lúc chép."],
    ["Deleting the fixture later leaves its layer. Copying directly from prep could skip the test.","Xoá dữ liệu thử sau vẫn giữ tầng chứa nó. Chép trực tiếp từ prep có thể bỏ qua test."],
    ["Compare history and runtime files before accepting a smaller image.","Hãy so lịch sử và tệp lúc chạy trước khi nhận bản ảnh nhẹ hơn."]
  ],
  hints: [
    ["Which source forces the test to run?","Nguồn nào buộc phép kiểm chạy?"],
    ["What should be visible in prod?","Prod cần thấy gì?"]
  ],
  mistakes: [
    ["You inherit the test stage. Its fixture remains.","Bạn cho prod kế thừa test vì thấy đã có kết quả. Thật ra dữ liệu thử vẫn còn."],
    ["You change ownership later. That can copy data up.","Bạn đổi chủ sau khi chép vì muốn tách bước. Thật ra có thể phát sinh thêm tầng dữ liệu."]
  ],
  story: ["A shop needs a sorted list in a small image. The build stage carries a large test file and the release must check the order before shipping.", "Cửa hàng cần bảng giá đã sắp trong ảnh nhỏ. Stage dựng chứa tệp thử lớn và bản giao phải kiểm thứ tự trước khi phát hành."],
  lab: "c67a",
  hide: true,
  steps: [
    ["Read `ctx/Dockerfile` and keep the sort in `prep`.","Đọc `ctx/Dockerfile` rồi giữ bước sắp xếp trong `prep`."],
    ["Create `test` from `prep` and compare `/out` with `ctx/expected` using `cmp`. Build `dkp-c67a:test` with label `dkp.lab=c67a` and `--target test`.","Tạo `test` từ `prep` rồi dùng `cmp` so `/out` với `ctx/expected`. Dựng `dkp-c67a:test` với nhãn `dkp.lab=c67a` và `--target test`."],
    ["Start a clean Alpine stage, copy only `/out` from test with owner `10001:10001`, set USER to that identity and make CMD print the list.","Mở stage Alpine sạch, chỉ chép `/out` từ test với chủ `10001:10001`, đặt USER tương ứng và cho CMD in danh sách."],
    ["Build `dkp-c67a:prod` with the same label. Compare both histories and run prod with read-only root and all capabilities dropped.","Dựng `dkp-c67a:prod` cùng nhãn. So hai lịch sử rồi chạy prod với gốc chỉ đọc và bỏ hết capability."]
  ],
},
{
  kind: "manual",
  title: ["An offline checker","Công cụ kiểm tra ngoại tuyến"],
  terms: ["scratch","loader"],
  answer: [
    ["Scratch needs the loader at its original path. The numeric user works without a password database.","Scratch cần trình nạp ở đường dẫn gốc. Số người dùng hoạt động được khi thiếu cơ sở dữ liệu tài khoản."],
    ["A component label is only a note. BusyBox itself can still provide shell applets.","Nhãn thành phần chỉ là ghi chú. Chính BusyBox vẫn có thể cấp tiện ích shell."],
    ["Use a real SBOM and a trusted build record for release evidence.","Hãy dùng SBOM thật và hồ sơ dựng đáng tin làm bằng chứng phát hành."]
  ],
  hints: [
    ["What path is encoded in the executable?","Đường dẫn nào được ghi trong tệp chạy?"],
    ["Which field identifies the image?","Trường nào nhận diện ảnh?"]
  ],
  mistakes: [
    ["You hardcode a loader name. Other architectures differ.","Bạn ghi cứng tên trình nạp vì thấy máy mình chạy. Thật ra kiến trúc khác dùng tên khác."],
    ["You treat the label as proof. Anyone building can set it.","Bạn coi nhãn là bằng chứng vì thấy có tên gói. Thật ra ai dựng ảnh cũng đặt được nhãn."]
  ],
  story: ["An operations team needs an offline BusyBox command for amd64 and arm64. The team wants a short component note and a repeatable check of the final image.", "Nhóm vận hành cần lệnh BusyBox ngoại tuyến cho amd64 và arm64. Nhóm cần ghi chú thành phần và phép kiểm lặp lại được cho ảnh cuối."],
  lab: "c67b",
  hide: true,
  steps: [
    ["Read the recipe and copy the matching musl loader from `tools` into scratch.","Đọc Dockerfile rồi chép trình nạp musl phù hợp từ `tools` sang scratch."],
    ["Set `USER 10001:10001` and CMD to `[\"/tool\",\"id\",\"-u\"]`. Add label `component=busybox`.","Đặt `USER 10001:10001` và CMD là `[\"/tool\",\"id\",\"-u\"]`. Thêm nhãn `component=busybox`."],
    ["Build `dkp-c67b:ok` with label `dkp.lab=c67b` from `ctx`.","Dựng `dkp-c67b:ok` từ `ctx` với nhãn `dkp.lab=c67b`."],
    ["Run with `--read-only --cap-drop=ALL --security-opt no-new-privileges`. Check the numeric result and list the loader using `/tool ls /lib`.","Chạy với `--read-only --cap-drop=ALL --security-opt no-new-privileges`. Kiểm số in ra rồi liệt kê trình nạp bằng `/tool ls /lib`."],
    ["Write `inventory.txt` with the image ID and component label on one line, separated by a space. Use `docker image inspect`.","Ghi `inventory.txt` gồm ID ảnh và nhãn thành phần trên một dòng, cách nhau bằng dấu cách. Dùng `docker image inspect`."]
  ],
},
]
