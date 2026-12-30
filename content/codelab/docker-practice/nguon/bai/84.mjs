// 8.4
export default [
  {
    kind: "read",
    title: ["Two loopback addresses", "Hai địa chỉ loopback"],
    terms: ["loopback"],
    story: ["A developer sees two addresses for localhost in a container. The client tries IPv6 first and stops on the first error. She checks the listening socket as well.", "Lập trình viên thấy hai địa chỉ localhost trong container. Bên gọi thử IPv6 trước và dừng ngay khi gặp lỗi. Bạn ấy cũng xem cổng đang nghe."],
    show: "c84a#doc",
    ask: ["Which address should she try directly?", "Bạn ấy nên thử trực tiếp địa chỉ nào?"],
    options: ["127.0.0.1", "::1", "0.0.0.0", "127.0.0.11"],
    answer: [
      ["The listening socket uses IPv4 loopback. The IPv4 literal bypasses name selection.", "Cổng đang nghe dùng vòng lặp IPv4. Gõ thẳng địa chỉ IPv4 bỏ qua bước chọn theo tên."],
      ["`::1` is IPv6. The wildcard is a bind address, and `127.0.0.11` is Docker's resolver.", "`::1` thuộc IPv6. Địa chỉ toàn số không dùng để nghe, còn `127.0.0.11` là bộ phân giải Docker."],
      ["Check which address family the client actually tried.", "Hãy xem bên gọi thực sự thử họ địa chỉ nào."],
    ],
    hints: [
      ["Match the listening address.", "Đối chiếu địa chỉ nghe."],
      ["Which address contains colons?", "Địa chỉ nào có dấu hai chấm?"],
    ],
    mistakes: [
      ["change port. The family differs.", "Bạn đổi cổng vì thấy bị từ chối. Thật ra lỗi nằm ở họ địa chỉ."],
      ["call Docker DNS. It is a resolver.", "Bạn dùng DNS Docker vì thấy địa chỉ gần giống. Thật ra đó là bộ phân giải."],
    ],
  },
  {
    kind: "predict",
    title: ["A host entry", "Một dòng trong hosts"],
    terms: ["host-gateway"],
    story: ["A Linux worker needs a stable name for the host. The operator adds a mapping without changing the DNS server.", "Tác vụ trên Linux cần tên ổn định cho máy chủ. Người trực thêm ánh xạ mà không đổi máy chủ DNS."],
    show: "docker run --rm --label dkp.lab=c84a --name dkp-c84a-map --network dkp-c84a-net --add-host host.docker.internal:host-gateway alpine:3.20 grep -c host.docker.internal /etc/hosts",
    after: "c84a#doan",
    ask: ["Which file gets the entry?", "Tệp nào nhận dòng mới?"],
    options: ["/etc/hosts", "/etc/resolv.conf", "/etc/hostname", "/etc/services"],
    answer: [
      ["Docker substitutes a gateway address and adds a hosts entry.", "Docker thay bằng địa chỉ gateway rồi thêm dòng vào hosts."],
      ["Resolver settings and the container hostname are separate. The services file maps service names to ports.", "Cấu hình phân giải và tên máy container nằm riêng. Tệp services ánh xạ tên dịch vụ với cổng."],
      ["In Compose use `extra_hosts` for the same mapping. Desktop normally supplies the name already. Linux often needs the explicit entry.", "Trong Compose dùng `extra_hosts` cho ánh xạ đó. Desktop thường có sẵn tên này. Linux thường cần thêm dòng ánh xạ."],
    ],
    hints: [
      ["Read the option name.", "Đọc tên tuỳ chọn."],
      ["Which file maps names to addresses?", "Tệp nào ánh xạ tên sang địa chỉ?"],
    ],
    mistakes: [
      ["change DNS. The entry is in hosts.", "Bạn đổi DNS vì muốn thêm tên. Thật ra mục này nằm trong hosts."],
      ["hard-code the bridge. It can vary.", "Bạn ghi cứng IP cầu vì thấy dễ nhớ. Thật ra địa chỉ có thể khác trên máy khác."],
    ],
  },
  {
    kind: "order",
    title: ["A shared view", "Cùng góc nhìn"],
    terms: ["loopback"],
    story: ["A diagnostic tool must see a running app’s private loopback. Start the app first, then the helper, test the socket and remove only the helper. Both images provide the required commands and the app serves a page on port 9000.", "Công cụ chẩn đoán cần thấy loopback riêng của ứng dụng. Hãy chạy ứng dụng, chạy công cụ phụ, thử cổng rồi chỉ xoá công cụ phụ. Cả hai ảnh có đủ các lệnh cần dùng và ứng dụng phục vụ trang ở cổng 9000."],
    ask: ["Order the commands so that the app continues serving after the diagnostic test.", "Xếp lệnh để ứng dụng tiếp tục phục vụ sau khi kết thúc phép thử từ container phụ."],
    steps: ["docker run -d --name app alpine:3.20 httpd -f -p 127.0.0.1:9000", "docker run -d --name helper --network container:app alpine:3.20 sleep 1d", "docker exec helper wget -O- http://127.0.0.1:9000/", "docker rm -f helper"],
    answer: [
      ["The helper joins the app's network namespace. Both see the same loopback.", "Công cụ phụ vào chung không gian mạng của ứng dụng. Cả hai thấy cùng loopback."],
      ["A separate bridge peer has its own loopback. Removing the app would end the test.", "Bên khác trên bridge có loopback riêng. Xoá ứng dụng sẽ kết thúc phép thử."],
      ["This lets you inspect a minimal app without installing tools in it.", "Cách này cho phép kiểm tra ứng dụng tối giản mà không cài công cụ vào đó."],
    ],
    hints: [
      ["Look for container:app.", "Tìm container:app."],
      ["Which container must survive?", "Container nào phải còn lại?"],
    ],
    mistakes: [
      ["start helper first. The namespace is missing.", "Bạn chạy helper trước vì muốn chờ sẵn. Thật ra không gian mạng chưa có."],
      ["publish a port. Both share networking.", "Bạn công bố cổng vì muốn gọi nội bộ. Thật ra hai bên đã dùng chung mạng."],
    ],
  },
  {
    kind: "manual",
    title: ["A feed on loopback", "Luồng số liệu trên loopback"],
    terms: ["loopback"],
    story: ["A metrics agent serves a private page in `dkp-c84a-agent`. The collector needs that page without exposing it on the host.", "Tác vụ số liệu phục vụ trang riêng trong `dkp-c84a-agent`. Bên thu cần trang đó mà không mở cổng trên máy."],
    lab: "c84a",
    steps: [
      ["Start `dkp-c84a-side` with `alpine:3.20 sleep 1d` and label `dkp.lab=c84a` sharing the agent's network.", "Chạy `dkp-c84a-side` với `alpine:3.20 sleep 1d` và nhãn `dkp.lab=c84a`, dùng chung mạng của agent."],
      ["Check listeners from the side container.", "Xem các cổng nghe từ container phụ."],
      ["Fetch `http://127.0.0.1:9000/` from it and save the response to `metrics.txt` on the host.", "Tải `http://127.0.0.1:9000/` từ đó rồi lưu phản hồi vào `metrics.txt` trên máy."],
    ],
    hide: true,
    answer: [
      ["The shared namespace exposes the same sockets to both processes.", "Không gian mạng chung cho cả hai tiến trình thấy cùng các cổng."],
      ["A separate container on the bridge cannot use that loopback. Sharing networking does not share the agent's files.", "Container riêng trên bridge không dùng được loopback đó. Dùng chung mạng không chia sẻ tệp của agent."],
      ["A collector must be recreated if the agent gets a new network namespace.", "Cần tạo lại bên thu nếu agent có không gian mạng mới."],
    ],
    hints: [
      ["Inspect NetworkMode.", "Xem NetworkMode."],
      ["Redirect on the host.", "Chuyển hướng trên máy."],
    ],
    mistakes: [
      ["join the bridge. Loopback stays private.", "Bạn gắn cùng bridge vì nghĩ loopback dùng chung. Thật ra nó vẫn riêng."],
      ["copy the file. Test HTTP instead.", "Bạn chép tệp vì muốn có nội dung. Thật ra bạn cần thử đường HTTP."],
    ],
  },
  {
    kind: "manual",
    title: ["A host name without a request", "Đặt tên máy mà chưa gửi yêu cầu"],
    terms: ["host-gateway"],
    story: ["A developer prepares an offline Linux client for a host service. She needs evidence of the mapping without contacting the service.", "Lập trình viên chuẩn bị bên gọi trên Linux khi đang ngoại tuyến. Bạn ấy cần chứng minh có ánh xạ mà chưa liên hệ dịch vụ."],
    lab: "c84b",
    steps: [
      ["Start `dkp-c84b-client` with `alpine:3.20 sleep 1d` and label `dkp.lab=c84b` on `dkp-c84b-net`.", "Chạy `dkp-c84b-client` với `alpine:3.20 sleep 1d` và nhãn `dkp.lab=c84b` trên `dkp-c84b-net`."],
      ["Add `dkp-c84b-host` using `host-gateway` at creation.", "Thêm `dkp-c84b-host` bằng `host-gateway` lúc tạo."],
      ["Save the matching lines from `/etc/hosts` to `mapping.txt`.", "Lưu các dòng khớp từ `/etc/hosts` vào `mapping.txt`."],
    ],
    hide: true,
    answer: [
      ["The mapping identifies the host as seen by the container. No request is needed.", "Ánh xạ nhận diện máy chủ từ phía container. Không cần gửi yêu cầu."],
      ["A literal IP is less portable. A DNS query alone can miss static entries.", "IP viết sẵn khó dùng trên máy khác. Truy vấn DNS riêng có thể bỏ sót dòng tĩnh."],
      ["A hosts entry confirms naming only. The listener still needs a reachable address. On a standard Engine 29 bridge, enabling IPv6 normally adds it alongside IPv4.", "Dòng trong hosts chỉ xác nhận tên. Tiến trình vẫn phải nghe ở địa chỉ truy cập được. Trên bridge thông thường của Engine 29, bật IPv6 thường cấp thêm địa chỉ bên cạnh IPv4."],
    ],
    hints: [
      ["Use --add-host.", "Dùng --add-host."],
      ["Read the file inside the container.", "Đọc tệp bên trong container."],
    ],
    mistakes: [
      ["edit host file. Containers have their own.", "Bạn sửa hosts trên máy vì muốn dùng chung. Thật ra container có tệp riêng."],
      ["call the service. Check naming first.", "Bạn gọi dịch vụ vì muốn kiểm ngay. Thật ra bài này chỉ cần xác minh tên."],
    ],
  },
  {
    kind: "incident",
    title: ["The wrong localhost", "Nhầm localhost"],
    terms: ["loopback"],
    story: ["A support tool runs on a separate bridge from a local-only service. The tool calls its own localhost. The operator compares both network modes and listeners.", "Công cụ hỗ trợ chạy trên bridge riêng với dịch vụ chỉ nhận kết nối cục bộ. Công cụ gọi localhost của mình. Người trực so chế độ mạng và cổng nghe hai bên."],
    show: "c84b#loi",
    ask: ["Why does the call fail?", "Vì sao cuộc gọi thất bại?"],
    options: [
      ["The tool has a separate loopback", "Công cụ có loopback riêng"],
      ["The service listens on every interface", "Dịch vụ nghe trên mọi giao diện"],
      ["The tool shares the host network", "Công cụ dùng chung mạng máy chủ"],
      ["Both containers share a network namespace", "Hai container dùng chung không gian mạng"],
    ],
    answer: [
      ["The two network modes differ. Only the service has a listener on that loopback.", "Hai chế độ mạng khác nhau. Chỉ dịch vụ có tiến trình nghe trên loopback của nó."],
      ["The listener is local, and neither mode is host or a shared container namespace.", "Tiến trình chỉ nghe cục bộ. Cả hai bên đều không dùng chế độ host hay chung không gian mạng."],
      ["On native Linux a host service bound to loopback can also refuse bridge traffic. Desktop may forward it.", "Trên Linux trực tiếp, dịch vụ máy chủ chỉ nghe loopback cũng có thể từ chối lưu lượng qua cầu. Desktop có thể chuyển tiếp được."],
    ],
    hints: [
      ["Whose socket is listed?", "Cổng được liệt kê thuộc về ai?"],
      ["Compare the network names.", "So tên mạng."],
    ],
    mistakes: [
      ["switch to IPv4. It still calls itself.", "Bạn đổi localhost sang 127.0.0.1 vì nghi IPv6. Thật ra vẫn gọi chính mình."],
      ["add a bridge. The listener stays local.", "Bạn chỉ nối thêm bridge vì muốn thông mạng. Thật ra dịch vụ vẫn nghe cục bộ."],
    ],
  },
  {
    kind: "interview",
    title: ["Host mode on Linux", "Mạng host trên Linux"],
    terms: [],
    ask: ["When would you choose host networking for a Linux monitoring agent?", "Khi nào bạn chọn mạng host cho tác vụ giám sát Linux?"],
    follow: ["Does it work the same on Desktop?", "Trên Desktop có giống vậy không?"],
    followAnswer: ["I check the Desktop version and optional host networking setting. Its support is limited to TCP and UDP, unlike direct access to Linux interfaces.", "Em kiểm phiên bản Desktop và tuỳ chọn mạng host. Chế độ này chỉ hỗ trợ TCP và UDP, khác với truy cập trực tiếp giao diện Linux."],
    rubric: [
      ["Explains shared networking", "Giải thích mạng chung"],
      ["Checks conflicts", "Kiểm xung đột cổng"],
      ["Limits use", "Giới hạn phạm vi dùng"],
    ],
    answer: [
      ["I used host mode for a trusted agent that needed to observe real interfaces on Linux. I checked its listening port first because it shared the host network and a second copy could collide. Port publishing was ignored. I accepted the loss of network isolation only for that agent and kept the other services on bridges. When a client later showed slow connections, I checked its IPv6 routes and DNS answers before changing the network mode again. I tested both address families separately.", "Em từng dùng chế độ host cho tác vụ đáng tin cần quan sát giao diện thật trên Linux. Em kiểm cổng nghe trước vì nó dùng chung mạng máy chủ nên chạy thêm bản nữa dễ đụng cổng. Ánh xạ cổng bị bỏ qua. Em chỉ chấp nhận mất cách ly mạng cho tác vụ đó và giữ các dịch vụ khác trên bridge. Khi bên gọi kết nối chậm, em kiểm tra tuyến IPv6 và kết quả DNS trước khi đổi chế độ mạng lần nữa."],
    ],
    hints: [
      ["Who owns the port?", "Ai giữ cổng?"],
      ["Which interfaces does the agent need?", "Tác vụ cần thấy giao diện nào?"],
    ],
    mistakes: [
      ["use host for every error. Isolation is lost.", "Bạn dùng host cho mọi lỗi vì muốn hết lỗi nhanh. Thật ra bạn mất cách ly."],
      ["keep -p. Host mode ignores it.", "Bạn giữ -p vì muốn đổi cổng ngoài. Thật ra host bỏ qua ánh xạ."],
    ],
  },
]
