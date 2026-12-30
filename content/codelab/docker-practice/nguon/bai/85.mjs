// 8.5
export default [
  {
    kind: "read",
    title: ["An empty listener list", "Danh sách cổng nghe trống"],
    terms: ["DNS"],
    story: ["A developer checks a worker that should serve TCP port 8123. She tests from a client after checking sockets inside the worker.", "Lập trình viên kiểm tra tác vụ đáng lẽ phục vụ TCP 8123. Bạn ấy thử từ bên gọi sau khi xem cổng nghe trong tác vụ."],
    show: "c85a#doc",
    ask: ["What should she inspect first?", "Bạn ấy nên xem gì trước?"],
    options: [
      ["The worker command and logs", "Lệnh chạy và log của tác vụ"],
      ["The client's DNS search suffix", "Hậu tố tìm kiếm DNS của bên gọi"],
      ["The host firewall rules", "Luật tường lửa máy chủ"],
      ["The host port mapping", "Ánh xạ cổng máy"],
    ],
    answer: [
      ["The worker has no listener on 8123 even though the name resolves. Check why the process never opened it.", "Tác vụ không nghe cổng 8123 dù tên phân giải được. Hãy tìm lý do tiến trình chưa mở cổng."],
      ["DNS already works. Neither firewall rules nor host mappings create a listener inside the worker.", "DNS đã hoạt động. Luật tường lửa và ánh xạ máy đều không tạo tiến trình nghe bên trong."],
      ["Use `ss -lntp` where available to identify the process as well.", "Nếu có `ss -lntp` thì dùng để xác định cả tiến trình."],
    ],
    hints: [
      ["Look for LISTEN.", "Tìm LISTEN."],
      ["Which test rules out a missing name?", "Phép thử nào loại trừ thiếu tên?"],
    ],
    mistakes: [
      ["change DNS. Resolution worked.", "Bạn sửa DNS vì thấy kết nối lỗi. Thật ra tên đã phân giải."],
      ["publish a port. The process must listen.", "Bạn thêm cổng máy vì nghĩ ứng dụng sẽ nghe. Thật ra cần sửa tiến trình."],
    ],
  },
  {
    kind: "predict",
    title: ["A deadline", "Hết thời gian chờ"],
    terms: ["TCP"],
    story: ["A client waits three seconds for a reply. A silent endpoint drops the TCP request without a response. The lab shows a closed port for comparison.", "Bên gọi chờ ba giây. Đích im lặng bỏ gói TCP mà không trả lời. Lab minh hoạ cổng đóng để bạn đối chiếu."],
    show: "time nc -w 3 target 8123",
    after: "c85a#doan",
    ask: ["What distinguishes the silent endpoint?", "Dấu hiệu nào nhận ra đích im lặng?"],
    options: [
      ["The client waits until its deadline", "Bên gọi chờ đến hạn"],
      ["It receives a reset immediately", "Bên gọi nhận gói đặt lại ngay"],
      ["The name fails to resolve", "Tên không phân giải được"],
      ["It receives an HTTP response", "Bên gọi nhận phản hồi HTTP"],
    ],
    answer: [
      ["The client waits for a reply until the timeout. A closed port can return a reset immediately.", "Bên gọi chờ phản hồi tới khi hết hạn. Cổng đóng có thể trả gói đặt lại ngay."],
      ["DNS failure happens earlier. HTTP requires a connection first.", "Lỗi DNS xảy ra trước đó. HTTP cần kết nối thành công trước."],
      ["On a local subnet, unanswered ARP can also cause a timeout before any TCP packet leaves.", "Trong mạng con, truy vấn ARP không được đáp cũng có thể gây hết hạn trước khi gửi gói TCP."],
    ],
    hints: [
      ["Which side sends a reply?", "Bên nào có phản hồi?"],
      ["Compare the elapsed time.", "So thời gian chờ."],
    ],
    mistakes: [
      ["blame firewall. The route may be missing.", "Bạn kết luận tường lửa vì thấy chờ lâu. Thật ra có thể thiếu đường tới đích."],
      ["read status alone. Both may fail alike.", "Bạn đọc mỗi mã thoát vì thấy lỗi. Thật ra cả hai có thể trả cùng mã."],
    ],
  },
  {
    kind: "order",
    title: ["Four checks", "Bốn phép kiểm"],
    terms: ["DNS"],
    story: ["The client and app already share a custom bridge. The app should listen on port 8080 and return a status page. A support engineer must check the listener and its address first. Then she checks the name from the caller before testing TCP and finally HTTP.", "Hai container đã chung bridge tự tạo. Ứng dụng phải nghe cổng 8080 và trả về trang trạng thái. Kỹ sư hỗ trợ cần xem tiến trình nghe và địa chỉ trước. Sau đó bạn ấy tra tên từ bên gọi, thử TCP rồi cuối cùng thử HTTP."],
    ask: ["Order these probes.", "Xếp các phép thử từ lúc xem cổng nghe đến khi tải trang trạng thái."],
    steps: ["docker exec app netstat -lnt", "docker exec client getent hosts app", "docker exec client nc -z -w 3 app 8080", "docker exec client wget -O- http://app:8080/"],
    answer: [
      ["The socket list answers both listener questions. The caller then tests naming, transport and HTTP.", "Danh sách cổng trả lời cả hai câu hỏi về tiến trình nghe. Bên gọi tiếp tục thử tên, kết nối và HTTP."],
      ["Testing HTTP first combines all failure modes. A lookup from the app would test the wrong view.", "Thử HTTP trước sẽ gộp mọi khả năng lỗi. Tra tên từ ứng dụng sẽ sai góc nhìn."],
      ["Use a bounded timeout for each network probe in an automated check. With a tool image that has curl, `curl -v --max-time 5` shows the connection and HTTP steps.", "Đặt giới hạn chờ cho mỗi phép thử mạng khi tự động hoá. Nếu ảnh công cụ có curl, `curl -v --max-time 5` cho thấy bước kết nối và trao đổi HTTP."],
    ],
    hints: [
      ["Which command sees local sockets?", "Lệnh nào thấy cổng cục bộ?"],
      ["Which test needs a working connection?", "Phép thử nào cần kết nối thành công?"],
    ],
    mistakes: [
      ["test from host. The caller has another network.", "Bạn thử từ máy chủ vì muốn tiện. Thật ra bên gọi có mạng khác."],
      ["start with HTTP. It mixes failure modes.", "Bạn dùng HTTP ngay vì muốn nhanh. Thật ra khó phân biệt tầng lỗi."],
    ],
  },
  {
    kind: "manual",
    title: ["A socket inventory", "Danh sách cổng nghe"],
    terms: ["TCP"],
    story: ["An operator needs a record of a private service's TCP listeners. Setup created `dkp-c85a-svc` without publishing ports.", "Người trực cần bản ghi các cổng TCP đang nghe của dịch vụ riêng. Script tạo `dkp-c85a-svc` mà không công bố cổng."],
    lab: "c85a",
    steps: [
      ["Start `dkp-c85a-view` with `alpine:3.20 sleep 1d` and label `dkp.lab=c85a` in the service's network namespace.", "Chạy `dkp-c85a-view` với `alpine:3.20 sleep 1d` và nhãn `dkp.lab=c85a` trong không gian mạng của dịch vụ."],
      ["Save the line for port 8123 from `netstat -lnt` in `socket.txt`.", "Lưu dòng cổng 8123 từ `netstat -lnt` vào `socket.txt`."],
      ["Check whether a peer could reach that address.", "Xem bên cùng mạng có thể gọi địa chỉ đó không."],
    ],
    hide: true,
    answer: [
      ["The helper sees the app's sockets. A wildcard IPv4 listener accepts traffic on the bridge interface.", "Container phụ thấy các cổng của ứng dụng. Tiến trình nghe trên mọi địa chỉ IPv4 nhận được lưu lượng qua giao diện cầu."],
      ["A host socket list misses private listeners. A loopback listener would exclude peers.", "Danh sách cổng máy bỏ sót cổng riêng. Nếu chỉ nghe loopback thì bên khác không gọi được."],
      ["For minimal images this avoids changing the app just to inspect it. On a Linux host an authorised operator can also use `nsenter` to inspect a process network namespace.", "Với ảnh tối giản, cách này tránh sửa ứng dụng chỉ để kiểm tra. Trên máy chủ Linux, người có quyền cũng có thể dùng `nsenter` để xem không gian mạng của tiến trình."],
    ],
    hints: [
      ["Use container: with the service name.", "Dùng container: kèm tên dịch vụ."],
      ["Read the local address column.", "Đọc cột địa chỉ cục bộ."],
    ],
    mistakes: [
      ["check docker port. Private listeners can exist.", "Bạn chỉ xem docker port vì thấy trống. Thật ra cổng riêng vẫn có thể nghe."],
      ["filter by PID. Only networking is shared.", "Bạn lọc theo PID vì nghĩ bên phụ thấy mọi tiến trình. Thật ra chỉ mạng được chia sẻ."],
    ],
  },
  {
    kind: "manual",
    title: ["A broken route to a page", "Đường tới trang bị lỗi"],
    terms: ["DNS"],
    story: ["A client `dkp-c85b-call` cannot read `http://dkp-c85b-web:8080/`. Setup created both containers on `dkp-c85b-net`. You may replace only the server.", "Bên gọi `dkp-c85b-call` không đọc được `http://dkp-c85b-web:8080/`. Script tạo cả hai trên `dkp-c85b-net`. Bạn chỉ được thay máy chủ."],
    lab: "c85b",
    steps: [
      ["Check sockets, local address, name and TCP from the proper sides. Save the initial listener line for 8080 in `before.txt`.", "Kiểm cổng nghe, địa chỉ, tên và TCP từ đúng phía. Lưu dòng nghe ban đầu của 8080 vào `before.txt`."],
      ["Recreate `dkp-c85b-web` with label `dkp.lab=c85b`, `alpine:3.20` and the same network. Serve `index.html` containing `green` with `httpd -f -p 0.0.0.0:8080`.", "Tạo lại `dkp-c85b-web` với nhãn `dkp.lab=c85b`, `alpine:3.20` và mạng cũ. Dùng `httpd -f -p 0.0.0.0:8080` để phục vụ `index.html` chứa `green`."],
      ["Fetch the page from the client and save it to `page.txt`.", "Tải trang từ bên gọi rồi lưu vào `page.txt`."],
    ],
    hide: true,
    answer: [
      ["The original listener only accepted loopback traffic. The new address includes the bridge interface.", "Tiến trình ban đầu chỉ nhận lưu lượng loopback. Địa chỉ mới bao gồm giao diện cầu."],
      ["A name lookup alone cannot test the listener. Port publishing would leave the original problem in place.", "Chỉ tra tên không thử được cổng nghe. Công bố cổng vẫn để nguyên lỗi ban đầu."],
      ["Record the failure before changing anything so the next person can reproduce it.", "Ghi lại lỗi trước khi sửa để người sau tái hiện được."],
    ],
    hints: [
      ["Compare 127.0.0.1 with 0.0.0.0.", "So 127.0.0.1 với 0.0.0.0."],
      ["Test the final page from call.", "Thử trang cuối từ call."],
    ],
    mistakes: [
      ["rename the client. The bind address is wrong.", "Bạn đổi tên bên gọi vì nghi DNS. Thật ra vấn đề ở địa chỉ nghe."],
      ["test locally. The caller path is untested.", "Bạn thử từ web vì thấy trang lên. Thật ra chưa thử đường từ bên gọi."],
    ],
  },
  {
    kind: "incident",
    title: ["A name with no answer", "Tên không có lời đáp"],
    terms: ["DNS"],
    story: ["A worker cannot find a queue. Both containers are running. The operator checks the search result and their networks.", "Tác vụ không tìm thấy hàng đợi. Cả hai container đang chạy. Người trực xem kết quả tra tên và mạng của chúng."],
    show: "c85b#loi",
    ask: ["What should be fixed first?", "Cần sửa gì trước?"],
    options: [
      ["Share a custom network", "Dùng chung mạng tự tạo"],
      ["Raise the connection timeout", "Tăng thời gian chờ kết nối"],
      ["Change the queue's TCP port", "Đổi cổng TCP của hàng đợi"],
      ["Publish the worker port", "Công bố cổng của tác vụ"],
    ],
    answer: [
      ["The lookup failed and the network names differ. A shared bridge offers a common DNS scope.", "Tra tên thất bại và tên mạng khác nhau. Bridge chung cho cả hai cùng phạm vi DNS."],
      ["Timeout and port settings matter after resolution. Publishing the caller cannot add a DNS record.", "Thời gian chờ và cổng có ý nghĩa sau khi phân giải. Công bố bên gọi không thêm bản ghi DNS."],
      ["Check for spelling errors too when networks already match.", "Nếu mạng đã khớp, hãy kiểm cả chính tả."],
    ],
    hints: [
      ["Find the failed step.", "Tìm bước thất bại."],
      ["Compare the network names.", "So tên mạng."],
    ],
    mistakes: [
      ["increase timeout. The name is missing.", "Bạn tăng thời gian chờ vì nghĩ mạng chậm. Thật ra tên chưa phân giải."],
      ["change port. Connection has not begun.", "Bạn đổi cổng vì thấy lỗi gọi hàng đợi. Thật ra chưa tới bước kết nối."],
    ],
  },
  {
    kind: "interview",
    title: ["The first packet", "Gói tin đầu tiên"],
    terms: ["TCP"],
    ask: ["How do you tell a refused TCP connection from a timeout?", "Bạn phân biệt kết nối TCP bị từ chối với hết thời gian chờ thế nào?"],
    follow: ["What if you cannot capture packets?", "Nếu không được phép bắt gói thì sao?"],
    followAnswer: ["I compare the elapsed time and error from the caller with listeners and network membership on both sides.", "Em so thời gian và lỗi từ bên gọi với cổng nghe và mạng của hai bên."],
    rubric: [
      ["Checks timing", "Kiểm thời gian"],
      ["Interprets a reset", "Giải thích gói đặt lại"],
      ["Tests from the caller", "Thử từ bên gọi"],
    ],
    answer: [
      ["I tested two failing calls from a worker with a short deadline. One returned immediately and the other waited for the full timeout. I checked listeners on the destination and asked the network team for a filtered capture. A reset after the first SYN explained the refusal. The silent case needed a route and firewall check. Capture takes permission and can expose traffic, so I limited the filter and used a small test request. I then verified HTTP separately. I used a known page for that check.", "Em từng thử hai cuộc gọi lỗi từ một tác vụ với thời hạn ngắn. Một lần bị từ chối ngay, lần kia chờ hết hạn. Em kiểm tra cổng nghe ở đích rồi nhờ nhóm mạng bắt vài gói có lọc. Gói đặt lại sau SYN đầu giải thích lỗi từ chối. Trường hợp im lặng cần xem tuyến và tường lửa. Bắt gói cần quyền và có thể lộ lưu lượng nên em giới hạn bộ lọc, dùng yêu cầu thử nhỏ rồi kiểm HTTP riêng."],
    ],
    hints: [
      ["Who sent the reset?", "Ai gửi gói đặt lại?"],
      ["What happens before HTTP?", "Điều gì xảy ra trước HTTP?"],
    ],
    mistakes: [
      ["read logs only. Packets may be dropped earlier.", "Bạn chỉ xem log ứng dụng vì nghĩ mọi gói tới nơi. Thật ra gói có thể bị bỏ trước đó."],
      ["capture everything. Traffic may be sensitive.", "Bạn bắt mọi gói vì muốn đủ dữ liệu. Thật ra có thể thu cả dữ liệu nhạy cảm."],
    ],
  },
]
