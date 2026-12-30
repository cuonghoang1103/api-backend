// 8.3
export default [
  {
    kind: "read",
    title: ["One name for two copies", "Một tên cho hai bản"],
    terms: ["DNS", "alias"],
    story: ["A tester gives two workers the same alias on one bridge. She counts answers from a third container and checks the resolver.", "Người kiểm thử đặt cùng alias cho hai tác vụ trên một bridge. Bạn ấy đếm câu trả lời từ container thứ ba rồi kiểm tra bộ phân giải."],
    show: "c83a#doc",
    ask: ["What explains the count?", "Vì sao có số lượng đó?"],
    options: [
      ["Both workers answer to that alias", "Cả hai tác vụ nhận alias đó"],
      ["The alias replaced the first worker", "Alias thay tác vụ đầu"],
      ["The host published two ports", "Máy chủ công bố hai cổng"],
      ["The resolver reports two gateways", "Bộ phân giải trả hai gateway"],
    ],
    answer: [
      ["Docker's embedded DNS at `127.0.0.11` returns addresses for both workers.", "DNS nhúng của Docker tại `127.0.0.11` trả địa chỉ của cả hai tác vụ."],
      ["An alias can be shared. Ports and gateways do not create these records.", "Alias dùng chung được. Cổng và gateway không tạo ra các bản ghi đó."],
      ["The order may rotate. Clients can cache answers, so this is crude balancing. On the course machine the DNS records had a 600-second TTL. A client can keep an old address until its cache expires.", "Thứ tự có thể xoay vòng. Bên gọi có thể lưu kết quả nên đây chỉ là cách chia tải đơn giản. Trên máy của bài giảng, bản ghi DNS có TTL 600 giây. Bên gọi có thể giữ địa chỉ cũ tới khi bộ nhớ đệm hết hạn."],
    ],
    hints: [
      ["Count distinct answers.", "Đếm câu trả lời khác nhau."],
      ["Which name is shared?", "Tên nào dùng chung?"],
    ],
    mistakes: [
      ["expect a fixed order. DNS can rotate.", "Bạn đòi thứ tự cố định vì muốn chọn bản đầu. Thật ra DNS có thể đổi thứ tự."],
      ["trust DNS for health. The app may not listen.", "Bạn dùng alias để kiểm sức khoẻ vì thấy tên trả lời. Thật ra tiến trình có thể chưa nghe."],
    ],
  },
  {
    kind: "predict",
    title: ["A private port", "Cổng phía trong"],
    terms: ["port mapping"],
    story: ["A web app listens on port 80 and publishes `127.0.0.1:28301:80`. The client shares its network and has no listener. The server is ready.", "Ứng dụng web nghe cổng 80 và công bố `127.0.0.1:28301:80`. Bên gọi chung mạng tự tạo và không có tiến trình nghe. Máy chủ đã sẵn sàng."],
    show: "docker exec dkp-c83a-client wget -qO- http://dkp-c83a-web:80/",
    after: "c83a#doan",
    ask: ["Which address works from the client?", "Địa chỉ nào dùng được từ bên gọi?"],
    options: ["dkp-c83a-web:80", "dkp-c83a-web:28301", "127.0.0.1:28301", "127.0.0.1:80"],
    answer: [
      ["The service name resolves to the container. Its listener uses port 80.", "Tên dịch vụ trỏ tới container. Tiến trình nghe cổng 80."],
      ["Port 28301 belongs to the host. Both loopback choices refer to the client itself.", "Cổng 28301 thuộc máy chủ. Cả hai lựa chọn loopback đều chỉ chính bên gọi."],
      ["Internal traffic needs no published port.", "Liên lạc nội bộ không cần công bố cổng."],
    ],
    hints: [
      ["Whose port is 28301?", "Cổng 28301 thuộc về ai?"],
      ["Where does loopback lead?", "Loopback trỏ tới đâu?"],
    ],
    mistakes: [
      ["use the host port. The client goes directly.", "Bạn dùng cổng máy vì thấy trong cấu hình. Thật ra bên gọi đi thẳng tới container."],
      ["use localhost. Each has its own loopback.", "Bạn dùng localhost vì thấy chung máy. Thật ra mỗi bên có mạng riêng."],
    ],
  },
  {
    kind: "order",
    title: ["Two sides of a relay", "Hai phía của trạm chuyển tiếp"],
    terms: ["bridge"],
    story: ["A relay already serves a public network. A new store needs a private bridge. Create it first, start the store, attach the relay and then test from the relay.", "Trạm chuyển tiếp đang phục vụ mạng phía ngoài. Kho mới cần bridge riêng. Hãy tạo mạng, chạy kho, nối trạm rồi thử từ trạm."],
    ask: ["Order the commands.", "Xếp lệnh đúng thứ tự."],
    steps: ["docker network create --internal back", "docker run -d --network back --name store alpine:3.20 sleep 1d", "docker network connect back relay", "docker exec relay getent hosts store"],
    answer: [
      ["The relay joins the store's network while keeping its first link.", "Trạm nối vào mạng của kho và giữ đường nối đầu tiên."],
      ["A lookup before joining cannot see the private name. Publishing a port would bypass the intended boundary.", "Tra tên trước khi nối sẽ không thấy tên riêng. Công bố cổng sẽ mở thêm đường qua máy chủ."],
      ["Keep the store off the public bridge.", "Hãy giữ kho ngoài mạng phía trước."],
    ],
    hints: [
      ["Where is the store name visible?", "Tên kho thấy được ở đâu?"],
      ["Which step adds a link?", "Bước nào thêm đường nối?"],
    ],
    mistakes: [
      ["join the public network. Peers can reach the store.", "Bạn nối kho vào mạng ngoài vì muốn dễ gọi. Thật ra mọi bên cùng mạng sẽ thấy kho."],
      ["look up on host. Test from relay.", "Bạn tra tên trên máy vì muốn thử nhanh. Thật ra cần thử từ trạm."],
    ],
  },
  {
    kind: "manual",
    title: ["A stable short name", "Tên ngắn ổn định"],
    terms: ["alias"],
    story: ["A report client needs a short name for a server whose container name changes each release. Setup made `dkp-c83a-net` and `dkp-c83a-client`.", "Bên lập báo cáo cần tên ngắn cho máy chủ đổi tên container mỗi lần phát hành. Script đã tạo `dkp-c83a-net` và `dkp-c83a-client`."],
    lab: "c83a",
    steps: [
      ["Run `dkp-c83a-v2` on that network with label `dkp.lab=c83a` and `alpine:3.20 sleep 1d`.", "Chạy `dkp-c83a-v2` trên mạng đó với nhãn `dkp.lab=c83a` và `alpine:3.20 sleep 1d`."],
      ["Give it network alias `dkp-c83a-report`.", "Đặt alias trên mạng là `dkp-c83a-report`."],
      ["Resolve both names from the client and compare addresses.", "Tra cả hai tên từ bên gọi rồi so địa chỉ."],
    ],
    hide: true,
    answer: [
      ["`--network-alias` adds another name on the chosen network.", "`--network-alias` thêm tên trên mạng đã chọn."],
      ["Renaming would lose the original name. A fixed IP would tie the client to one deployment.", "Đổi tên sẽ mất tên gốc. IP cố định buộc bên gọi phụ thuộc một lần triển khai."],
      ["Compose gives each service a similar alias automatically. Avoid the old link mechanism. It does not replace a shared custom network.", "Compose tự cấp alias tương tự cho từng dịch vụ. Hãy tránh cơ chế link cũ. Nó không thay được mạng tự tạo dùng chung."],
    ],
    hints: [
      ["Keep the container name.", "Giữ tên container."],
      ["Use getent hosts twice.", "Dùng getent hosts hai lần."],
    ],
    mistakes: [
      ["set hostname. Use a network alias.", "Bạn đặt hostname vì muốn thêm tên. Thật ra cần alias trên mạng."],
      ["save an address. It can change.", "Bạn ghi địa chỉ vào cấu hình vì muốn ổn định. Thật ra lần thay sau có thể đổi IP."],
    ],
  },
  {
    kind: "manual",
    title: ["A separated back end", "Tách mạng phía sau"],
    terms: ["bridge"],
    story: ["A gateway must reach a worker but never see the storage service by name. Setup created the bridge networks `dkp-c83b-front` and `dkp-c83b-back`, with back internal.", "Cổng trung gian cần gọi được tác vụ nhưng không được thấy tên dịch vụ lưu trữ. Script tạo hai mạng bridge `dkp-c83b-front` và `dkp-c83b-back`, trong đó back là mạng nội bộ."],
    lab: "c83b",
    steps: [
      ["Run `dkp-c83b-gate` on front and `dkp-c83b-store` on back. Use label `dkp.lab=c83b` and `alpine:3.20 sleep 1d` for all three containers.", "Chạy `dkp-c83b-gate` trên front và `dkp-c83b-store` trên back. Cả ba container dùng nhãn `dkp.lab=c83b` và `alpine:3.20 sleep 1d`."],
      ["Run `dkp-c83b-job` on front and add back.", "Chạy `dkp-c83b-job` trên front rồi nối thêm back."],
      ["Verify both allowed lookups and the failed lookup from gate to store.", "Kiểm hai lượt tra tên được phép và lượt thất bại từ gate tới store."],
    ],
    hide: true,
    answer: [
      ["Only the worker shares a network with both peers.", "Chỉ tác vụ có chung mạng với cả hai bên."],
      ["Putting all three on one network exposes the store name. Publishing a port is unnecessary.", "Đặt cả ba trên một mạng sẽ lộ tên kho. Không cần công bố cổng."],
      ["A dual-homed worker needs careful access control at the application layer.", "Tác vụ nối hai mạng cần kiểm soát truy cập kỹ ở tầng ứng dụng."],
    ],
    hints: [
      ["Draw two circles.", "Vẽ hai vòng mạng."],
      ["Which container belongs in both?", "Container nào thuộc cả hai?"],
    ],
    mistakes: [
      ["join gate to back. It will see storage.", "Bạn nối gate vào back vì muốn nhìn thấy job. Thật ra gate sẽ thấy cả kho."],
      ["test successes alone. Isolation is untested.", "Bạn chỉ thử lượt thành công vì thấy hệ thống chạy. Thật ra chưa chứng minh cách ly."],
    ],
  },
  {
    kind: "incident",
    title: ["A loopback listener", "Tiến trình chỉ nghe trên loopback"],
    terms: ["loopback"],
    story: ["A local search tool answers its own requests on port 9000. A peer on the same network fails. The tester checks name resolution and listening sockets.", "Công cụ tìm kiếm trả lời yêu cầu từ chính nó trên cổng 9000. Bên khác cùng mạng gọi thất bại. Người kiểm thử xem phân giải tên và các cổng đang nghe."],
    show: "c83b#loi",
    ask: ["What should change?", "Cần đổi gì?"],
    options: [
      ["Listen on `0.0.0.0:9000`", "Nghe trên `0.0.0.0:9000`"],
      ["Publish the same port on the host", "Công bố cổng đó trên máy"],
      ["Add a second alias", "Thêm alias thứ hai"],
      ["Change the client's DNS server", "Đổi máy chủ DNS của bên gọi"],
    ],
    answer: [
      ["The listener is on `127.0.0.1`. A peer reaches the network interface instead.", "Tiến trình nghe trên `127.0.0.1`. Bên gọi từ xa đi qua giao diện mạng."],
      ["The name already resolves. Neither an alias nor a new resolver changes the listener. Publishing cannot fix its address.", "Tên đã phân giải được. Alias, bộ phân giải khác hay công bố cổng đều không đổi địa chỉ nghe."],
      ["Retest from a peer after changing the bind address.", "Sau khi đổi địa chỉ nghe hãy thử lại từ bên khác."],
    ],
    hints: [
      ["Read the local address.", "Đọc địa chỉ cục bộ."],
      ["Which check already succeeded?", "Phép kiểm nào đã thành công?"],
    ],
    mistakes: [
      ["add -p. The address is wrong.", "Bạn thêm -p vì nghĩ thiếu cổng. Thật ra tiến trình nghe sai địa chỉ."],
      ["change DNS. The name resolved.", "Bạn đổi DNS vì thấy tên trong lỗi. Thật ra tên đã ra IP."],
    ],
  },
  {
    kind: "interview",
    title: ["A short refusal", "Lỗi từ chối thoáng qua"],
    terms: ["DNS"],
    ask: ["Why can a client get refused just after its dependency starts even if DNS works?", "Vì sao bên gọi bị từ chối ngay sau khi dịch vụ phụ thuộc khởi động dù DNS hoạt động?"],
    follow: ["Would a legacy link help?", "Cơ chế link cũ có giúp được không?"],
    followAnswer: ["I use a shared custom network and a service name. A link cannot make an app ready.", "Em dùng mạng tự tạo chung và tên dịch vụ. Link không làm ứng dụng sẵn sàng."],
    rubric: [
      ["Checks the name", "Kiểm tên"],
      ["Checks readiness", "Kiểm trạng thái sẵn sàng"],
      ["Bounds retries", "Giới hạn thử lại"],
    ],
    answer: [
      ["I saw a billing worker fail on the first connection after deployment. The name resolved correctly and a later request worked. I checked the server logs and found that it opened its port only after reading a large index. I added retries with a growing delay and a final deadline. The downside was that a wrong port took longer to report, so I logged each attempt and tested the permanent failure case as well as a slow startup. I checked the retry count in both cases.", "Em từng gặp tác vụ tính tiền thất bại ngay lần kết nối đầu sau khi triển khai. Tên phân giải đúng và lượt gọi sau lại được. Em xem log máy chủ thì thấy nó chỉ mở cổng sau khi đọc xong mục lục lớn. Em thêm cơ chế thử lại với thời gian chờ tăng dần và hạn cuối. Điểm trừ là nếu sai cổng thì lỗi báo chậm hơn. Em ghi log từng lần thử rồi kiểm cả trường hợp lỗi kéo dài lẫn trường hợp khởi động chậm."],
    ],
    hints: [
      ["When does the app listen?", "Ứng dụng nghe từ lúc nào?"],
      ["What if it never starts?", "Nếu nó không bao giờ lên thì sao?"],
    ],
    mistakes: [
      ["use fixed delay. Startup varies.", "Bạn chờ cố định vì thấy một lần đủ. Thật ra thời gian khởi động thay đổi."],
      ["retry forever. Configuration errors stay hidden.", "Bạn thử mãi vì muốn tự phục hồi. Thật ra lỗi cấu hình sẽ bị che."],
    ],
  },
]
