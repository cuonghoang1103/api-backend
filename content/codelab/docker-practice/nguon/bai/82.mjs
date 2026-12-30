// 8.2
export default [
  {
    kind: "read",
    title: ["A port in the image", "Cổng ghi trong ảnh"],
    terms: ["port mapping"],
    story: ["A reviewer sees port 80 in the image metadata. She starts nginx without a mapping and checks the actual bindings.", "Người duyệt thấy cổng 80 trong thông tin ảnh. Bạn ấy chạy nginx không đặt ánh xạ rồi kiểm tra cổng thực tế."],
    show: "c82a#doc",
    ask: ["What can she conclude?", "Bạn ấy kết luận được gì?"],
    options: [
      ["No host port was published", "Chưa công bố cổng trên máy"],
      ["The host listens on port 80", "Máy đang nghe cổng 80"],
      ["Docker chose a high host port", "Docker chọn cổng cao trên máy"],
      ["Nginx has no port metadata", "Nginx không có thông tin cổng"],
    ],
    answer: [
      ["The exposed port is metadata. The host bindings are empty.", "Cổng khai báo chỉ là thông tin của ảnh. Danh sách ánh xạ ra máy trống."],
      ["Neither 80 nor a random host port was requested. The first command shows the metadata.", "Bạn ấy chưa yêu cầu cổng 80 hay cổng ngẫu nhiên trên máy. Lệnh đầu cho thấy thông tin cổng."],
      ["`-P` publishes all exposed ports. Use explicit loopback bindings for local tests. Publishing just the container port asks Docker to select a free host port.", "`-P` công bố mọi cổng khai báo. Khi thử cục bộ hãy ghi rõ địa chỉ loopback. Nếu chỉ ghi cổng container khi công bố, Docker sẽ chọn cổng trống trên máy."],
    ],
    hints: [
      ["Compare the two fields.", "So hai trường."],
      ["Which field describes the host?", "Trường nào mô tả máy chủ?"],
    ],
    mistakes: [
      ["trust EXPOSE. Publishing is separate.", "Bạn tin EXPOSE vì thấy cổng 80. Thật ra vẫn cần công bố."],
      ["use -P. It may expose several ports.", "Bạn dùng -P vì muốn nhanh. Thật ra nó có thể mở nhiều cổng."],
    ],
  },
  {
    kind: "predict",
    title: ["A missing protocol", "Giao thức bị bỏ quên"],
    terms: ["port mapping"],
    story: ["A tester prepares a mapping for a UDP receiver. She leaves the protocol off the mapping and uses a sleeping container to check the binding before starting the real app.", "Người kiểm thử chuẩn bị ánh xạ cho bộ nhận UDP. Bạn ấy bỏ trống giao thức rồi dùng container chờ để kiểm tra ánh xạ trước khi chạy ứng dụng thật."],
    show: "docker run -d --label dkp.lab=c82a --name dkp-c82a-wire -p 127.0.0.1:28201:9000 alpine:3.20 sleep 1d\ndocker port dkp-c82a-wire",
    after: "c82a#doan",
    ask: ["Which protocol is published?", "Giao thức nào được công bố?"],
    options: [
      ["TCP only", "Chỉ TCP"],
      ["UDP only", "Chỉ UDP"],
      ["Both protocols", "Cả hai giao thức"],
      ["Neither protocol", "Không giao thức nào"],
    ],
    answer: [
      ["The default mapping uses TCP. Docker does not infer the protocol from the app.", "Ánh xạ mặc định dùng TCP. Docker không đoán giao thức từ ứng dụng."],
      ["UDP requires `/udp`. Publishing both takes two mappings, and the existing mapping is valid.", "UDP cần `/udp`. Công bố cả hai cần hai ánh xạ, còn ánh xạ hiện tại vẫn hợp lệ."],
      ["A published port does not prove that a process listens inside.", "Cổng đã công bố chưa chứng minh có tiến trình nghe bên trong."],
    ],
    hints: [
      ["Check the suffix after the container port.", "Xem hậu tố sau cổng container."],
      ["What does Docker default to?", "Docker mặc định dùng gì?"],
    ],
    mistakes: [
      ["check numbers alone. Protocol matters.", "Bạn chỉ so số cổng vì thấy trùng. Thật ra giao thức cũng phải khớp."],
      ["change host port. TCP remains.", "Bạn đổi cổng máy vì nghi đụng cổng. Thật ra vẫn đang dùng TCP."],
    ],
  },
  {
    kind: "order",
    title: ["A local preview", "Xem trước trên máy"],
    terms: ["loopback"],
    story: ["A designer wants a loopback preview on port 28203. She must read the mapping before fetching the page and then close the preview.", "Người thiết kế muốn xem thử qua loopback ở cổng 28203. Bạn ấy phải đọc ánh xạ trước khi tải trang rồi đóng bản xem thử."],
    ask: ["Order the commands.", "Xếp lệnh theo trình tự đó."],
    steps: ["docker run -d --name preview -p 127.0.0.1:28203:80 nginx:1.27-alpine", "docker port preview 80", "curl -f http://127.0.0.1:28203/", "docker rm -f preview"],
    answer: [
      ["`docker port` checks the mapping. The request then tests the service through it.", "`docker port` kiểm tra ánh xạ. Yêu cầu sau đó thử dịch vụ qua ánh xạ này."],
      ["The container port alone is wrong for this host request. Removing first would close the path.", "Dùng riêng cổng container sẽ sai khi gọi từ máy. Xoá trước sẽ đóng đường vào."],
      ["Allow a moment for the process to start before testing HTTP.", "Hãy chờ tiến trình sẵn sàng trước khi thử HTTP."],
    ],
    hints: [
      ["Find the host port.", "Tìm cổng trên máy."],
      ["Which step ends the preview?", "Bước nào đóng bản xem thử?"],
    ],
    mistakes: [
      ["call 80. The host uses 28203.", "Bạn gọi cổng 80 vì thấy nginx nghe ở đó. Thật ra máy dùng 28203."],
      ["check mapping only. Test HTTP too.", "Bạn chỉ đọc ánh xạ vì thấy đúng số. Thật ra cần thử cả HTTP."],
    ],
  },
  {
    kind: "manual",
    title: ["A loopback status page", "Trang trạng thái trên loopback"],
    terms: ["loopback"],
    story: ["A support engineer needs a local page on port 28204 for a screen recording. Setup created `site/index.html` with a test message.", "Kỹ sư hỗ trợ cần trang cục bộ ở cổng 28204 để quay màn hình. Script đã tạo `site/index.html` với nội dung thử."],
    lab: "c82a",
    steps: [
      ["Start `dkp-c82a-web` with `nginx:1.27-alpine` and label `dkp.lab=c82a`. Mount `site` read-only at `/usr/share/nginx/html`.", "Chạy `dkp-c82a-web` với `nginx:1.27-alpine` và nhãn `dkp.lab=c82a`. Gắn `site` chỉ đọc vào `/usr/share/nginx/html`."],
      ["Publish port 80 on `127.0.0.1:28204` only.", "Chỉ công bố cổng 80 tại `127.0.0.1:28204`."],
      ["Read the mapping and fetch the page with curl.", "Đọc ánh xạ rồi tải trang bằng curl."],
    ],
    hide: true,
    answer: [
      ["The first address limits host access to loopback. The right side reaches nginx on 80.", "Địa chỉ đầu giới hạn truy cập trên máy ở loopback. Vế phải trỏ đến nginx tại cổng 80."],
      ["Leaving out the address can expose the page on other interfaces. A bind mount alone only supplies files.", "Bỏ địa chỉ có thể mở trang trên giao diện khác. Bind mount chỉ cung cấp tệp."],
      ["Check the body to avoid mistaking another server for yours.", "Hãy kiểm tra nội dung để khỏi nhầm với máy chủ khác."],
    ],
    hints: [
      ["Use three fields with -p.", "Dùng ba trường với -p."],
      ["Compare the page to the file.", "So trang với tệp."],
    ],
    mistakes: [
      ["omit the address. Other machines may reach it.", "Bạn bỏ địa chỉ vì thấy máy cá nhân. Thật ra cổng có thể mở ra mạng."],
      ["swap ports. The left side is the host.", "Bạn đảo cổng vì đọc từ ứng dụng ra ngoài. Thật ra vế trái thuộc máy."],
    ],
  },
  {
    kind: "manual",
    title: ["Two bindings", "Hai ánh xạ cùng số"],
    terms: ["port mapping"],
    story: ["A game tester needs both transports for a future server. The lab uses a sleeping container so she can check the bindings separately from the game.", "Người thử trò chơi cần cả hai giao thức cho máy chủ sắp chạy. Lab dùng container chờ để kiểm tra ánh xạ riêng với trò chơi."],
    lab: "c82b",
    steps: [
      ["Run `dkp-c82b-game` with `alpine:3.20 sleep 1d` and label `dkp.lab=c82b`.", "Chạy `dkp-c82b-game` bằng `alpine:3.20 sleep 1d` với nhãn `dkp.lab=c82b`."],
      ["Publish container port 7000 over TCP and UDP at `127.0.0.1:28205`.", "Công bố cổng container 7000 qua TCP và UDP tại `127.0.0.1:28205`."],
      ["Save both lines from `docker port` to `ports.txt`.", "Lưu cả hai dòng từ `docker port` vào `ports.txt`."],
    ],
    hide: true,
    answer: [
      ["The protocol is part of a binding. TCP and UDP can use the same number.", "Giao thức là một phần của ánh xạ. TCP và UDP có thể dùng cùng số."],
      ["Repeating the TCP mapping does not add UDP. A single UDP mapping leaves TCP out.", "Lặp ánh xạ TCP không thêm UDP. Chỉ đặt UDP thì thiếu TCP."],
      ["Check the actual receiver separately when deploying the game.", "Khi triển khai trò chơi hãy kiểm tra riêng tiến trình nhận."],
    ],
    hints: [
      ["Repeat -p.", "Lặp lại -p."],
      ["Find both suffixes.", "Tìm cả hai hậu tố."],
    ],
    mistakes: [
      ["use UDP only. TCP needs a mapping.", "Bạn chỉ ghi UDP vì nghĩ TCP tự có. Thật ra giao thức phải khai riêng."],
      ["test HTTP. The container sleeps.", "Bạn thử HTTP vì thấy có cổng. Thật ra container đang chờ."],
    ],
  },
  {
    kind: "incident",
    title: ["A port reservation", "Cổng đã có người giữ"],
    terms: ["port mapping"],
    story: ["A tester starts a second service on the same host address and TCP port. She lists the lab containers after the failure. The first service must keep running.", "Người kiểm thử chạy dịch vụ thứ hai trên cùng địa chỉ và cổng TCP của máy. Bạn ấy liệt kê container của lab sau khi gặp lỗi. Dịch vụ đầu phải tiếp tục chạy."],
    show: "c82b#loi",
    ask: ["What should she change?", "Bạn ấy nên đổi gì?"],
    options: [
      ["The second host port", "Cổng máy của bên thứ hai"],
      ["The second container port only", "Chỉ cổng trong container thứ hai"],
      ["The image tag of the first service", "Tag ảnh của dịch vụ đầu"],
      ["The name of the first service", "Tên dịch vụ đầu"],
    ],
    answer: [
      ["The running container holds the requested host endpoint. Recreate the failed one with a free host port.", "Container đang chạy giữ địa chỉ và cổng máy được yêu cầu. Hãy tạo lại bên lỗi với cổng máy còn trống."],
      ["Changing only the target leaves the conflict. Tags and names do not release ports.", "Chỉ đổi đích vẫn đụng cổng. Tag và tên không giải phóng cổng."],
      ["If no container holds it, check host listeners with `ss -lntp` on Linux. A Docker allocation conflict often mentions an allocated port. A host process can cause an address-in-use error.", "Nếu không có container nào giữ, hãy kiểm tra tiến trình nghe bằng `ss -lntp` trên Linux. Tranh cổng giữa container thường có chữ allocated. Tiến trình ngoài Docker có thể gây lỗi address already in use."],
    ],
    hints: [
      ["Look for a published address.", "Tìm địa chỉ đã công bố."],
      ["Which side must be unique?", "Phía nào cần duy nhất?"],
    ],
    mistakes: [
      ["restart the failure. Its binding remains.", "Bạn bật lại container lỗi vì nghĩ lỗi tạm thời. Thật ra cấu hình cổng vẫn cũ."],
      ["rename. The names already differ.", "Bạn đổi tên vì nghi trùng tên. Thật ra hai tên đã khác nhau."],
    ],
  },
  {
    kind: "interview",
    title: ["A firewall surprise", "Cổng lọt qua tường lửa"],
    terms: ["port mapping"],
    ask: ["Why might a published database port bypass a Linux UFW rule?", "Vì sao cổng cơ sở dữ liệu đã công bố có thể vượt qua luật UFW trên Linux?"],
    follow: ["What if an outside client really needs access?", "Nếu máy ngoài thật sự cần truy cập thì sao?"],
    followAnswer: ["I would use a controlled tunnel or ask the network team to filter forwarded traffic for the active firewall backend.", "Em dùng đường hầm có kiểm soát hoặc nhờ nhóm mạng lọc lưu lượng chuyển tiếp theo cơ chế tường lửa đang dùng."],
    rubric: [
      ["Explains DNAT", "Giải thích DNAT"],
      ["Checks actual exposure", "Kiểm tra phạm vi truy cập"],
      ["Narrows access", "Thu hẹp quyền truy cập"],
    ],
    answer: [
      ["I checked a test database after a colleague could reach it from another machine. With Docker using iptables, destination translation happened before the usual input rules. The packet went through forwarding instead. I removed the public mapping and let the app use the private network. For maintenance I used a loopback binding and a tunnel. That added a step for operators, but the database stayed private. I tested from outside again and checked the published addresses on the host. I recorded the result for the next review.", "Em từng kiểm tra cơ sở dữ liệu thử khi đồng nghiệp gọi được từ máy khác. Với Docker dùng iptables, đích gói tin đã đổi trước khi tới luật đầu vào thông thường. Gói đi qua nhánh chuyển tiếp. Em bỏ ánh xạ công khai để ứng dụng gọi qua mạng riêng. Khi bảo trì em gắn vào loopback rồi dùng đường hầm. Người trực phải làm thêm một bước nhưng cơ sở dữ liệu vẫn kín. Em thử lại từ máy ngoài rồi kiểm tra các địa chỉ công bố trên máy chủ."],
    ],
    hints: [
      ["Which chain handles forwarded traffic?", "Chuỗi nào xử lý gói chuyển tiếp?"],
      ["Where does the database client run?", "Bên gọi cơ sở dữ liệu chạy ở đâu?"],
    ],
    mistakes: [
      ["check UFW alone. Packets can be forwarded.", "Bạn chỉ xem UFW vì thấy đã chặn. Thật ra gói có thể đi qua FORWARD."],
      ["omit the address. All interfaces may be exposed.", "Bạn bỏ địa chỉ vì muốn tiện truy cập. Thật ra Docker có thể mở trên mọi card."],
    ],
  },
]
