// 13.2
export default [
{ kind:"read",
  title:["The hidden package","Gói bị che"],
  terms:["bind mount"],
  story:["A developer mounts a project over the global package folder. The first listing is from the image and the second uses the bind mount. The host has no dependencies.","Bạn lập trình gắn dự án đè lên thư mục gói dùng chung. Lượt đầu xem ảnh, lượt sau dùng bind mount. Máy bạn ấy chưa cài thư viện."],
  ask:["Where did the package go?","Gói thư viện đi đâu?"],
  answer:[
    ["The mount hides the global packages under /usr/local/lib/node_modules.","Phép gắn che các gói dùng chung trong /usr/local/lib/node_modules."],
    ["It copies nothing to the host, creates no volume and leaves the image intact.","Nó không chép về máy, không tạo volume và không sửa ảnh."],
    ["Use a separate volume at /app/node_modules for Linux packages.","Dùng volume riêng ở /app/node_modules cho gói Linux."]],
  hints:[
    ["Compare paths","So đường dẫn"],
    ["Check the source","Xem nguồn gắn"]],
  mistakes:[
    ["You rebuild but the mount still wins.","Bạn dựng lại vì thiếu gói. Thật ra chỗ gắn vẫn che nó."],
    ["You install on Mac. Native code may fail.","Bạn cài trên Mac vì tiện. Thật ra mã biên dịch có thể hỏng trên Linux."]],
  options:[
    ["Under the mount","Nằm dưới chỗ gắn"],
    ["Into the host folder","Vào thư mục trên máy"],
    ["Into a new volume","Sang volume mới"],
    ["It was deleted from the image","Bị xoá khỏi ảnh"]],
  show:"c132a#doc" },
{ kind:"predict",
  title:["Old dependencies","Thư viện cũ"],
  terms:["volume"],
  story:["A new image adds a parser under /app/node_modules. The team recreates the container with the same nonempty volume at that path. The developer expects the new package to work without running another install.","Ảnh mới thêm bộ phân tích vào /app/node_modules. Nhóm tạo lại container với volume cũ đã có dữ liệu ở đó. Bạn lập trình mong dùng ngay gói mới mà không cần chạy thêm lệnh cài."],
  ask:["What will Node see?","Node thấy gì?"],
  answer:[
    ["Docker seeds an empty volume once. Here it already has files.","Docker chép vào volume trống lúc đầu. Ở đây đã có tệp."],
    ["The image stays hidden. Docker neither merges nor empties existing data.","Ảnh vẫn bị che. Docker không trộn hay xoá dữ liệu cũ."],
    ["Refresh just the dev dependencies in the container.","Hãy cập nhật riêng thư viện dev trong container."]],
  hints:[
    ["Is it empty?","Nó còn trống không?"],
    ["Who owns the path?","Đường dẫn thuộc về ai?"]],
  mistakes:[
    ["You rebuild for fresh packages. The copy remains.","Bạn dựng lại vì muốn có gói mới. Thật ra bản chép vẫn còn."],
    ["You drop every volume. Data may go too.","Bạn xoá mọi volume vì muốn sạch. Thật ra dữ liệu khác cũng có thể mất."]],
  options:[
    ["Only the old packages","Chỉ gói cũ"],
    ["Only the new tree","Chỉ cây mới"],
    ["Both trees merged","Hai cây trộn lại"],
    ["An empty folder","Thư mục trống"]] },
{ kind:"order",
  title:["Three edits","Ba lần sửa"],
  terms:["watch"],
  story:["A team uses Compose watch. Source reloads inside, settings load only on startup, and the lock file controls installation during build.","Nhóm dùng Compose watch. Mã tự nạp lại, cấu hình chỉ đọc lúc bật, còn tệp khoá quyết định bản cài khi dựng."],
  ask:["Order the actions for source, settings, lock file and ignored logs.","Xếp thao tác cho mã, cấu hình, tệp khoá rồi log cần bỏ qua."],
  answer:[
    ["Sync sends just the edit. Settings also need a restart. The lock file needs a build.","Sync gửi phần sửa. Cấu hình cần bật lại. Tệp khoá cần dựng lại."],
    ["Sync alone cannot install packages. Ignore excludes matches relative to path.","Chỉ sync thì không cài gói. Ignore bỏ qua mẫu tính từ path."],
    ["Check write access to target and stat, mkdir and rmdir in the dev image.","Kiểm quyền ghi vào target cùng stat, mkdir và rmdir trong ảnh dev."]],
  hints:[
    ["Who reloads?","Ai nạp lại mã?"],
    ["When are packages installed?","Gói được cài lúc nào?"]],
  mistakes:[
    ["You sync the lock file. No install runs.","Bạn đồng bộ tệp khoá vì nó đã đổi. Thật ra chưa có bước cài."],
    ["You rebuild for logs. It wastes time.","Bạn dựng lại vì log đổi liên tục. Thật ra chỉ cần bỏ qua log."]],
  steps:["action: sync","action: sync+restart","action: rebuild","ignore: [\"*.log\"]"] },
{ kind:"manual",
  title:["A live price","Giá mới sau khi lưu"],
  terms:[],
  story:["A price script reads a file at startup. Make the running container see a new price and restart the script without replacing the container.","Script giá đọc tệp lúc khởi động. Hãy cho container đang chạy thấy giá mới và nạp lại script mà không thay container."],
  answer:[
    ["The bind exposes the edit. Restart makes the script read it again.","Bind đưa phần sửa vào. Bật lại giúp script đọc lần nữa."],
    ["Changing a file alone leaves the old value in memory.","Chỉ đổi tệp thì giá cũ vẫn nằm trong bộ nhớ."],
    ["Use a directory watcher to automate this loop.","Dùng trình theo dõi thư mục để tự động hoá vòng này."]],
  hints:[
    ["Read the script","Đọc script"],
    ["Check the last line","Xem dòng cuối"]],
  mistakes:[
    ["You edit the image. The bind wins.","Bạn sửa ảnh vì giá sai. Thật ra bind vẫn che ảnh."],
    ["You expect a live update. The script reads once.","Bạn chờ giá tự đổi vì tệp mới đã tới. Thật ra script chỉ đọc lúc bật."]],
  lab:"c132a",
  hide:true,
  steps:[
    ["Read `docker logs dkp-c132a-price`.","Đọc `docker logs dkp-c132a-price`."],
    ["Write 42 into `src/price.txt`.","Ghi 42 vào `src/price.txt`."],
    ["Restart that container and check the last line.","Bật lại container đó và kiểm dòng cuối."]] },
{ kind:"manual",
  title:["A local breakpoint","Điểm dừng trên máy"],
  terms:["inspector"],
  story:["A developer needs a Node inspector for a local session. Edit the Compose file only, with no open port on the network.","Bạn lập trình cần Node inspector cho phiên gỡ lỗi tại chỗ. Chỉ sửa Compose và giữ cổng riêng trên máy."],
  answer:[
    ["Docker forwards to the container interface. Only the laptop should reach the published port.","Docker chuyển tới giao diện mạng của container. Chỉ laptop được gọi cổng công bố."],
    ["Inner loopback blocks forwarding. A public host binding exposes code execution.","Loopback bên trong chặn chuyển tiếp. Mở trên mọi giao diện máy sẽ lộ quyền chạy mã."],
    ["Match localRoot to remoteRoot for breakpoints.","Ghép localRoot với remoteRoot để đặt điểm dừng."]],
  hints:[
    ["Find both addresses","Tìm hai địa chỉ"],
    ["Read the port order","Đọc thứ tự cổng"]],
  mistakes:[
    ["You bind both to loopback. The inner address blocks access.","Bạn dùng loopback cả hai phía vì muốn kín. Thật ra phía trong sẽ chặn kết nối."],
    ["You publish widely. Anyone could run code.","Bạn mở rộng cổng vì muốn đồng đội thử. Thật ra người khác có thể chạy mã."]],
  lab:"c132b",
  hide:true,
  steps:[
    ["Listen at `0.0.0.0:9229` inside.","Nghe ở `0.0.0.0:9229` bên trong."],
    ["Publish `127.0.0.1:28132:9229`.","Công bố `127.0.0.1:28132:9229`."],
    ["Keep `server.js` as the script and validate Compose.","Giữ script `server.js` rồi kiểm Compose."]] },
{ kind:"incident",
  title:["Only the first save","Chỉ lần lưu đầu"],
  terms:[],
  story:["A Node 22 watcher tracks a single file. Compose sync replaces it by rename. The second edit is visible in the container but the response is stale. A colleague checked the file with cat and confirmed that the latest version was there before trying the same request again.","Node 22 theo dõi một tệp. Compose sync thay tệp bằng thao tác đổi tên. Lần sửa thứ hai đã vào container nhưng phản hồi vẫn cũ. Đồng đội dùng cat ngay trong container đang phục vụ để xác nhận tệp đã có bản mới nhất rồi mới gửi lại yêu cầu như trước."],
  ask:["Which change would help the app reload on each save?","Bạn đổi gì để ứng dụng nạp lại mã sau mỗi lần lưu?"],
  answer:[
    ["The watcher can lose the old file after replacement. The directory still gets events.","Trình theo dõi có thể mất dấu tệp sau khi thay. Thư mục vẫn nhận sự kiện."],
    ["A larger image, more copies and a longer wait leave the watcher unchanged.","Ảnh lớn hơn, chép thêm hay chờ lâu đều giữ nguyên cách theo dõi."],
    ["Compare file content with the served response before changing sync rules.","So tệp với phản hồi trước khi sửa luật đồng bộ."]],
  hints:[
    ["Which step worked?","Bước nào đã chạy?"],
    ["What survived rename?","Thứ gì còn sau khi đổi tên?"]],
  mistakes:[
    ["You blame sync. The edit arrived.","Bạn đổ cho sync vì phản hồi cũ. Thật ra tệp mới đã tới."],
    ["You wait longer. No event arrives.","Bạn chờ thêm vì nghĩ mạng chậm. Thật ra trình theo dõi đã mất dấu."]],
  options:[
    ["Watch the directory with nodemon","Dùng nodemon theo dõi thư mục"],
    ["Build a larger image","Dựng ảnh lớn hơn"],
    ["Sync the same file twice","Đồng bộ tệp hai lần"],
    ["Increase the HTTP timeout","Tăng thời gian chờ HTTP"]] },
{ kind:"incident",
  title:["A rejected sync","Đồng bộ bị từ chối"],
  terms:[],
  story:["A team enables Compose watch on a service with build configured. The container has stat, mkdir and rmdir. Its user cannot write to the target, which belongs to root and is read-only for everyone else. The first sync fails before the application can reload any code.","Nhóm bật Compose watch cho dịch vụ đã khai build. Container có stat, mkdir và rmdir. User của dịch vụ không ghi được vào target do root sở hữu và chỉ cho người khác đọc. Lượt đồng bộ đầu hỏng trước khi ứng dụng kịp nạp lại mã."],
  ask:["What would fix sync while keeping the app unprivileged?","Cách nào sửa đồng bộ mà vẫn giữ ứng dụng chạy bằng user thường?"],
  options:[
    ["Give the dev user write access to the target","Cho user dev quyền ghi vào target"],
    ["Add another watch rule for the same path","Thêm luật theo dõi cùng đường dẫn"],
    ["Make the host source writable by everyone","Cho mọi người ghi mã nguồn trên máy"],
    ["Change the container port","Đổi cổng container"]],
  answer:[
    ["The copy needs permission at the destination. A dev stage can give that directory to the app user.","Lượt chép cần quyền ở đích. Stage dev có thể giao thư mục đó cho user ứng dụng."],
    ["Another rule repeats the failure. Host permissions and ports do not change the container directory.","Thêm luật chỉ lặp lỗi. Quyền trên máy và cổng không đổi thư mục trong container."],
    ["Keep runtime code read-only when the release needs no updates.","Giữ mã runtime chỉ đọc khi bản phát hành không cần cập nhật tại chỗ."]],
  hints:[
    ["Find the writer","Tìm bên ghi"],
    ["Check target ownership","Kiểm chủ sở hữu target"]],
  mistakes:[
    ["You widen source permissions. The block is inside.","Bạn mở quyền mã nguồn vì nghĩ thiếu quyền đọc. Thật ra chỗ bị chặn nằm bên trong."],
    ["You run as root. The app gains more privileges.","Bạn chạy root vì dễ hết lỗi. Thật ra ứng dụng có thêm quyền thừa."]] },
{ kind:"interview",
  title:["A slow save","Lưu mã phải đợi"],
  terms:[],
  ask:["The response still shows an old price after a save. How would you shorten a slow dev loop?","Phản hồi vẫn hiện giá cũ sau khi lưu. Bạn rút ngắn vòng sửa mã chậm bằng cách nào?"],
  answer:[
    ["I timed five edits to our price service from save to the first new response. A bind mount made the file visible immediately, but the process still needed to reload. I used a directory watcher for code and kept dependencies in a volume. That took work to refresh when the lock file changed. For settings I tried sync plus restart and saw a long stop delay. I enabled init and timed it again. I would keep the faster option only if all five edits work.","Em từng đo năm lần sửa dịch vụ tính giá, từ khi lưu tới lúc nhận phản hồi mới. Bind mount đưa tệp vào ngay nhưng tiến trình vẫn phải nạp lại. Em theo dõi thư mục mã và giữ thư viện trong volume. Cách này hơi phiền khi đổi tệp khoá vì phải cập nhật thư viện riêng. Với cấu hình em thử sync rồi bật lại và thấy dừng rất lâu. Em bật init, đo lại và chỉ chọn cách nhanh hơn nếu cả năm lần đều thành công."]],
  hints:[
    ["Time the whole loop","Đo cả vòng"],
    ["Name a tradeoff","Nêu điểm phải đánh đổi"]],
  mistakes:[
    ["You time copying only. Reload takes time.","Bạn chỉ đo lúc chép vì dễ đo. Thật ra nạp lại cũng tốn thời gian."],
    ["You promise instant stops. Signal handling varies.","Bạn hứa dừng ngay vì có init. Thật ra còn tuỳ cách xử lý tín hiệu."]],
  follow:["Why can init help a restart?","Vì sao init có thể giúp bật lại nhanh hơn?"],
  followAnswer:["It forwards signals to the child. Test whether the child handles them promptly.","Nó chuyển tín hiệu cho tiến trình con. Em sẽ kiểm xem tiến trình con xử lý có nhanh không."],
  rubric:[
    ["Measures response","Đo phản hồi"],
    ["Separates reload","Tách bước nạp lại"],
    ["Notes cost","Nêu cái giá"]] },
]
