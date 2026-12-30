// 9.5
export default [
  {
    kind: "read",
    title: ["A local override", "Ghi đè trên máy cá nhân"],
    terms: ["Compose"],
    story: ["A developer has `compose.yaml` and `compose.override.yaml`. She compares the automatic model with one that names only the base file. No Compose environment options are set.", "Lập trình viên có `compose.yaml` và `compose.override.yaml`. Bạn ấy so cấu hình tự động với lượt chỉ định riêng tệp nền. Không có tuỳ chọn Compose trong môi trường."],
    show: "c95a#doc",
    ask: ["Why does the first model show an extra port?", "Vì sao cấu hình đầu có thêm cổng?"],
    options: [
      ["Compose auto-loaded the override", "Compose tự nạp tệp ghi đè"],
      ["The image exposed the extra port", "Ảnh khai báo thêm cổng"],
      ["The first command started another service", "Lệnh đầu chạy thêm dịch vụ"],
      ["The second command removed a port on the host", "Lệnh sau gỡ cổng trên máy"],
    ],
    answer: [
      ["Without `-f` Compose loads the conventional override. Explicitly naming the base skips it.", "Thiếu `-f` thì Compose nạp tệp ghi đè theo quy ước. Chỉ định riêng tệp nền sẽ bỏ qua nó."],
      ["Image metadata cannot add that mapping. Both commands only render configuration and change no running service.", "Thông tin ảnh không thêm được ánh xạ đó. Hai lệnh chỉ hiện cấu hình và không sửa dịch vụ đang chạy."],
      ["Check `COMPOSE_FILE` too when a colleague sees different results. The port key includes host address, target, published port and protocol. Repeating the same mapping keeps one entry.", "Khi đồng nghiệp thấy kết quả khác, hãy kiểm cả `COMPOSE_FILE`. Khoá cổng gồm địa chỉ máy, đích, cổng công bố và giao thức. Lặp đúng ánh xạ chỉ giữ một mục."],
    ],
    hints: [
      ["Which command names a file?", "Lệnh nào chỉ định tệp?"],
      ["Compare published entries.", "So các dòng published."],
    ],
    mistakes: [
      ["You read only base. The override loads automatically.", "Bạn chỉ xem tệp nền vì nghĩ đủ thông tin. Thật ra tệp ghi đè tự nạp."],
      ["You trust config to change ports. Up has not run.", "Bạn tin config đã đổi cổng vì thấy danh sách khác. Thật ra chưa chạy up."],
    ],
  },
  {
    kind: "predict",
    title: ["A changed command", "Lệnh được thay"],
    terms: ["Compose"],
    story: ["A Compose worker has an environment map and a command in the base file. The later file changes one key and gives a new command. The lab uses two files with these settings.", "Tác vụ Compose có bảng biến và lệnh trong tệp nền. Tệp sau đổi một khoá và cấp lệnh mới. Lab dùng hai tệp với các thiết lập này."],
    show: "# base\ncommand: [\"echo\", \"old\"]\nenvironment: {MODE: a, LOG: info}\n# later\ncommand: [\"echo\", \"new\"]\nenvironment: {MODE: b}",
    after: "c95a#doan",
    ask: ["Which result should the reviewer expect?", "Người duyệt nên chờ kết quả nào?"],
    options: [
      ["New command, MODE b, LOG info", "Lệnh mới, MODE b, LOG info"],
      ["Both commands, MODE b, LOG info", "Cả hai lệnh, MODE b, LOG info"],
      ["New command, MODE b, no LOG", "Lệnh mới, MODE b, thiếu LOG"],
      ["Old command, MODE a, LOG info", "Lệnh cũ, MODE a, LOG info"],
    ],
    answer: [
      ["The later command replaces the earlier one. Environment keys merge separately.", "Lệnh sau thay lệnh trước. Các khoá môi trường gộp riêng từng khoá."],
      ["Commands do not append. LOG survives because the later file omits it. MODE is explicitly replaced.", "Lệnh không nối thêm. LOG còn vì tệp sau bỏ qua nó. MODE được thay rõ ràng."],
      ["The same replacement rule applies to entrypoint. Scalar values like `image` and `restart` also take the later setting.", "Quy tắc thay thế cũng áp dụng cho entrypoint. Các giá trị đơn như `image` và `restart` cũng lấy thiết lập sau."],
    ],
    hints: [
      ["Which key is absent in the second map?", "Khoá nào vắng trong bảng thứ hai?"],
      ["Is command a special case?", "Command có quy tắc riêng không?"],
    ],
    mistakes: [
      ["You append commands. Command is replaced.", "Bạn nối lệnh vì thấy dạng danh sách. Thật ra command được thay trọn."],
      ["You copy all values. Omitted keys survive.", "Bạn chép lại mọi biến vì sợ mất LOG. Thật ra khoá vắng được giữ."],
    ],
  },
  {
    kind: "order",
    title: ["A release review", "Duyệt cấu hình phát hành"],
    terms: ["Compose"],
    story: ["A release engineer layers `base.yaml`, `prod.yaml` and `region.yaml` in that order. She must check the base alone, then the intermediate model, then the final model before deployment. She wants to see which file changed the service address.", "Kỹ sư phát hành xếp `base.yaml`, `prod.yaml` rồi `region.yaml`. Bạn ấy cần kiểm riêng nền, cấu hình giữa và cấu hình cuối trước khi triển khai. Bạn ấy muốn biết tệp nào đổi địa chỉ dịch vụ."],
    ask: ["Order the checks and deployment.", "Xếp các lượt kiểm và triển khai."],
    steps: ["docker compose -f base.yaml config", "docker compose -f base.yaml -f prod.yaml config", "docker compose -f base.yaml -f prod.yaml -f region.yaml config", "docker compose -f base.yaml -f prod.yaml -f region.yaml up -d"],
    answer: [
      ["Each step adds one layer. The last command uses the exact file order reviewed.", "Mỗi bước thêm một lớp. Lệnh cuối dùng đúng thứ tự tệp đã duyệt."],
      ["Reversing files changes precedence. A plain up can pick up a local override.", "Đảo tệp làm đổi ưu tiên. Lệnh up thường có thể lấy tệp ghi đè cục bộ."],
      ["Relative paths in merged files normally use the first file's directory.", "Đường dẫn tương đối trong các tệp hợp nhất thường lấy thư mục tệp đầu làm gốc."],
    ],
    hints: [
      ["Find the last writer.", "Tìm tệp ghi sau cùng."],
      ["Match the final two file lists.", "So hai danh sách tệp cuối."],
    ],
    mistakes: [
      ["You reverse order. Precedence changes.", "Bạn đổi thứ tự lúc chạy vì nghĩ tệp giống nhau. Thật ra ưu tiên thay đổi."],
      ["You check prod alone. Inherited values are missing.", "Bạn chỉ kiểm prod vì muốn xem phần mới. Thật ra thiếu phần kế thừa."],
    ],
  },
  {
    kind: "manual",
    title: ["Only one port", "Chỉ giữ một cổng"],
    terms: ["Compose"],
    story: ["A reviewer wants just `127.0.0.1:28503:80` in a release model. Setup provides `compose.yaml` and `prod.yaml` with different host ports.", "Người duyệt chỉ muốn `127.0.0.1:28503:80` trong cấu hình phát hành. Script cung cấp `compose.yaml` và `prod.yaml` với cổng máy khác nhau."],
    lab: "c95a",
    steps: [
      ["Render both files together and count published ports.", "Kết hợp hai tệp rồi đếm cổng công bố."],
      ["Use `!override` in `prod.yaml` to replace the port list. Use Compose 2.24.4 or later.", "Dùng `!override` trong `prod.yaml` để thay danh sách cổng. Dùng Compose 2.24.4 trở lên."],
      ["Save the merged config to `review.yaml` without starting a service.", "Lưu cấu hình đã gộp vào `review.yaml` mà không chạy dịch vụ."],
    ],
    hide: true,
    answer: [
      ["The two mappings have distinct published ports. `!override` replaces the entire list.", "Hai ánh xạ có cổng máy khác nhau. `!override` thay cả danh sách."],
      ["A plain list keeps both. `!reset` would clear the mapping entirely.", "Danh sách thường giữ cả hai. `!reset` sẽ xoá hết ánh xạ."],
      ["Check both the host address and port in the final model.", "Kiểm cả địa chỉ máy lẫn cổng trong cấu hình cuối."],
    ],
    hints: [
      ["Find the published fields.", "Tìm các trường published."],
      ["Apply the tag to the list.", "Gắn thẻ vào danh sách."],
    ],
    mistakes: [
      ["You change the number alone. Both mappings remain.", "Bạn đổi mỗi số cổng vì nghĩ cổng cũ bị thay. Thật ra hai ánh xạ khác khoá."],
      ["You read prod only. The base has another port.", "Bạn chỉ đọc prod vì thấy đúng một cổng. Thật ra tệp nền còn cổng khác."],
    ],
  },
  {
    kind: "manual",
    title: ["Removing debug settings", "Gỡ cấu hình gỡ lỗi"],
    terms: ["Compose"],
    story: ["A team prepares a Compose release with no published ports or debug variables. Setup provides `base.yaml` with both and a minimal `prod.yaml`.", "Nhóm chuẩn bị bản phát hành Compose không có cổng công bố hay biến gỡ lỗi. Script cung cấp `base.yaml` chứa cả hai và `prod.yaml` tối giản."],
    lab: "c95b",
    steps: [
      ["Inspect the combined model for service `worker`.", "Xem cấu hình gộp của dịch vụ `worker`."],
      ["Use `!reset` in `prod.yaml` to clear both `ports` and `environment`. Keep the original command and image.", "Dùng `!reset` trong `prod.yaml` để xoá cả `ports` và `environment`. Giữ lệnh và ảnh gốc."],
      ["Save the combined result to `release.yaml`. Do not run any service.", "Lưu kết quả gộp vào `release.yaml`. Không chạy dịch vụ nào."],
    ],
    hide: true,
    answer: [
      ["The reset tag clears inherited values. Other keys still come from the base.", "Thẻ reset xoá giá trị kế thừa. Các khoá khác vẫn lấy từ tệp nền."],
      ["Empty lists or maps alone can leave inherited entries in place. Removing the service would lose its command.", "Chỉ ghi danh sách hay bảng rỗng có thể giữ các mục kế thừa. Xoá dịch vụ sẽ mất lệnh."],
      ["Review the merged result before using the same files on a server.", "Hãy duyệt kết quả gộp trước khi dùng cùng bộ tệp trên máy chủ."],
    ],
    hints: [
      ["Use an empty list and an empty map.", "Dùng danh sách rỗng và bảng rỗng."],
      ["Keep the service key.", "Giữ khoá dịch vụ."],
    ],
    mistakes: [
      ["You delete lines from prod. Base values remain.", "Bạn xoá dòng trong prod vì nghĩ thế là đủ. Thật ra giá trị nền vẫn còn."],
      ["You skip base. The service lacks its image.", "Bạn bỏ tệp nền vì muốn tránh kế thừa. Thật ra dịch vụ thiếu ảnh."],
    ],
  },
  {
    kind: "incident",
    title: ["A moved data directory", "Đổi thư mục dữ liệu"],
    terms: ["Compose"],
    story: ["A tester changes the source directory for `/data` in a later Compose file. The base also mounts `/logs`. She checks the merged targets and source folder names.", "Người kiểm thử đổi thư mục nguồn cho `/data` trong tệp Compose sau. Tệp nền còn gắn `/logs`. Bạn ấy xem các đích và tên thư mục nguồn sau khi gộp."],
    show: "c95b#loi",
    ask: ["Which rule explains the result?", "Quy tắc nào giải thích kết quả?"],
    options: [
      ["Mounts merge by target", "Gộp phép gắn theo đích"],
      ["Every mount from the base disappears", "Mọi phép gắn của tệp nền biến mất"],
      ["Mounts merge by source folder", "Phép gắn gộp theo thư mục nguồn"],
      ["The two data folders are combined", "Hai thư mục dữ liệu được trộn"],
    ],
    answer: [
      ["The later source wins for `/data`. The separate target `/logs` remains.", "Nguồn sau thắng ở `/data`. Đích riêng `/logs` vẫn còn."],
      ["A full replacement would lose logs. Source matching would keep both data entries. No file contents are merged.", "Thay cả danh sách sẽ mất logs. So nguồn sẽ giữ cả hai mục dữ liệu. Không có bước trộn nội dung tệp."],
      ["Check the absolute source in config when files live in different directories.", "Hãy kiểm nguồn tuyệt đối trong config khi các tệp nằm ở thư mục khác nhau."],
    ],
    hints: [
      ["Which path repeats?", "Đường dẫn nào lặp lại?"],
      ["Which target appears only once?", "Đích nào chỉ có ở một tệp?"],
    ],
    mistakes: [
      ["You compare sources. Compose checks targets.", "Bạn so tên nguồn vì thấy hai tên khác nhau. Thật ra Compose xét đích."],
      ["You expect migration. Contents stay separate.", "Bạn chờ dữ liệu tự chuyển vì thấy đích cũ. Thật ra nội dung vẫn ở nguồn riêng."],
    ],
  },
  {
    kind: "interview",
    title: ["Sharing configuration", "Dùng chung cấu hình"],
    terms: ["Compose"],
    ask: ["When would you use include or extends in a Compose project?", "Khi nào bạn dùng include hoặc extends trong dự án Compose?"],
    follow: ["What about a service dependency in the template?", "Phụ thuộc dịch vụ trong mẫu thì sao?"],
    followAnswer: ["I check the rendered dependency and declare its target in the project. Extending a service does not import every related resource.", "Em kiểm phụ thuộc sau khi gộp rồi khai báo đích trong dự án. Kế thừa dịch vụ không tự nhập mọi tài nguyên liên quan."],
    rubric: [
      ["Distinguishes file and service reuse", "Phân biệt dùng lại tệp và dịch vụ"],
      ["Checks paths", "Kiểm đường dẫn"],
      ["Validates the model", "Xác minh cấu hình"],
    ],
    answer: [
      ["I included a monitoring file so the team could maintain its services and networks together. Its relative paths used its own project directory. For two workers I extended one service template and changed the log level for just one worker. The downside was that the final settings were spread across several files. I rendered the exact deployment model in review and checked names, paths and dependencies. That caught a missing network declaration before the first release. We fixed the template before deploying.", "Em từng dùng include cho tệp giám sát để nhóm quản lý các dịch vụ và mạng của họ cùng nhau. Đường dẫn tương đối lấy thư mục dự án riêng của tệp đó. Với hai tác vụ, em dùng extends từ một mẫu dịch vụ rồi đổi mức log cho một bên. Điểm trừ là thiết lập nằm rải rác ở nhiều tệp. Khi duyệt em xuất đúng cấu hình triển khai rồi kiểm tên, đường dẫn và phụ thuộc. Nhờ vậy em phát hiện thiếu khai báo mạng trước lần phát hành đầu."],
    ],
    hints: [
      ["Which method brings a whole model?", "Cách nào nhập cả cấu hình?"],
      ["Where are relative paths resolved?", "Đường dẫn tương đối lấy gốc ở đâu?"],
    ],
    mistakes: [
      ["You extend the whole stack. It copies one service.", "Bạn dùng extends cho cả hệ vì muốn đỡ chép. Thật ra nó lấy từng dịch vụ."],
      ["You read the template alone. Overrides can change it.", "Bạn chỉ đọc mẫu vì nghĩ đủ. Thật ra cấu hình cuối có thể ghi đè."],
    ],
  },
]
