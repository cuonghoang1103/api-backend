// 10.2
export default [
{ kind:"read",
  title:["The second greeting","Lời chào thứ hai"],
  terms:["TCP"],
  story:["A warehouse imports its first table during Postgres setup. The log shows two readiness messages around the SQL file.","Kho hàng tạo bảng đầu tiên khi khởi tạo Postgres. Log có hai dòng báo sẵn sàng trước và sau tệp SQL."],
  ask:["Which point is safe for a TCP client?","Khi nào ứng dụng có thể kết nối qua TCP?"],
  answer:[
    ["The first server listens on a local socket. The final server starts after setup and accepts TCP.","Máy chủ tạm nghe qua socket cục bộ. Máy chủ chính lên sau khi khởi tạo xong và nhận TCP."],
    ["The first line and the start of SQL are both too early. The entry script already starts the final server.","Dòng đầu và lúc bắt đầu SQL đều quá sớm. Script khởi động đã tự bật máy chủ chính."],
    ["Use pg_isready with -h 127.0.0.1 to test TCP. Check schema separately.","Dùng pg_isready với -h 127.0.0.1 để thử TCP. Kiểm cấu trúc bảng riêng."]],
  hints:[
    ["Find the setup boundary.","Tìm mốc kết thúc khởi tạo."],
    ["Which server runs the SQL?","Máy chủ nào chạy SQL?"]],
  mistakes:[
    ["You count one greeting because it says ready. Setup is still running.","Bạn tin lời chào đầu vì thấy chữ ready. Thật ra vẫn đang khởi tạo."],
    ["You test a socket because it is local. Your client needs TCP.","Bạn thử socket vì tiện trên máy. Thật ra ứng dụng cần TCP."]],
  options:[
    ["After the final readiness line","Sau dòng báo sẵn sàng cuối cùng"],
    ["At the first readiness line","Ngay dòng báo sẵn sàng đầu tiên"],
    ["As soon as the SQL file starts","Ngay lúc tệp SQL bắt đầu chạy"],
    ["Only after a manual restart","Chỉ sau khi bật lại bằng tay"]],
  show:"c102a#ready" },
{ kind:"predict",
  title:["A second shift","Ca nhập hàng thứ hai"],
  terms:["PGDATA"],
  story:["A clerk adds a second SQL file to the init folder. She recreates Postgres with the same populated PGDATA volume and no other changes.","Bạn nhập hàng thêm tệp SQL thứ hai vào thư mục khởi tạo. Bạn ấy tạo lại Postgres với volume PGDATA đã có dữ liệu và giữ nguyên mọi thứ khác."],
  ask:["Which files run on this start?","Lần này tệp nào được chạy?"],
  answer:[
    ["The entry script checks for an existing database before reading the init folder.","Script khởi động kiểm tra cơ sở dữ liệu đã tồn tại trước khi đọc thư mục khởi tạo."],
    ["It keeps no list of new files. Name order and the first file matter only at initialization.","Nó không theo dõi tệp mới. Thứ tự tên và tệp đầu chỉ có ý nghĩa lúc khởi tạo."],
    ["Apply changes to live data through a tracked migration.","Với dữ liệu đang dùng, hãy áp dụng thay đổi bằng migration có lịch sử."]],
  hints:[
    ["Where does the first run leave its mark?","Lần đầu để lại dấu vết ở đâu?"],
    ["What survived recreation?","Thứ gì còn sau khi tạo lại?"]],
  mistakes:[
    ["You rename the file because it should run first. The whole folder is skipped.","Bạn đổi tên tệp vì muốn nó chạy đầu tiên. Thật ra cả thư mục bị bỏ qua."],
    ["You recreate the container because it is fresh. Its data is old.","Bạn tạo lại container vì muốn có bản mới. Thật ra dữ liệu vẫn là bản cũ."]],
  options:[
    ["Neither file","Không tệp nào"],
    ["Only the new file","Chỉ tệp mới"],
    ["Both in name order","Cả hai theo thứ tự tên"],
    ["Only the first file","Chỉ tệp đầu"]],
  after:"c102a#again" },
{ kind:"order",
  title:["A new login","Đổi mật khẩu quầy thu ngân"],
  terms:[],
  story:["The cash desk pauses writes for a password change. The operator has a local admin session and the app reads a settings file at creation. The team requires a database change before editing the file.","Quầy thu ngân tạm ngừng ghi để đổi mật khẩu. Người vận hành có phiên quản trị cục bộ và ứng dụng đọc tệp cấu hình lúc tạo container. Nhóm yêu cầu đổi ở cơ sở dữ liệu trước khi sửa tệp."],
  ask:["Order the change, file edit, replacement and login test.","Xếp bước đổi mật khẩu, sửa tệp, thay container và thử đăng nhập."],
  answer:[
    ["The SQL changes the stored verifier. The new app gets the updated variable.","SQL đổi thông tin xác thực đã lưu. Ứng dụng mới nhận biến cập nhật."],
    ["Testing early uses the old client. Editing only the file leaves the stored password unchanged.","Thử sớm thì vẫn dùng ứng dụng cũ. Chỉ sửa tệp thì mật khẩu đã lưu vẫn giữ nguyên."],
    ["Use a protected input channel for real passwords. The example uses a dummy value.","Với mật khẩu thật, hãy dùng kênh nhập được bảo vệ. Ví dụ chỉ dùng giá trị thử."]],
  hints:[
    ["Which step writes to Postgres?","Bước nào ghi vào Postgres?"],
    ["When does the app read the file?","Ứng dụng đọc tệp khi nào?"]],
  mistakes:[
    ["You edit the init variable because it created the role. It has no effect on existing roles.","Bạn sửa biến khởi tạo vì nó từng tạo tài khoản. Thật ra biến đó không đổi tài khoản đã có."],
    ["You test with an admin session because it works. The app has another login.","Bạn thử bằng phiên quản trị vì phiên đó dùng được. Thật ra ứng dụng đăng nhập bằng tài khoản khác."]],
  steps:["ALTER ROLE till PASSWORD 'demo2'","printf 'DB_PASS=demo2\\n' > app.vars","docker compose up -d --force-recreate app","docker compose exec app ./test-login"] },
{ kind:"manual",
  title:["A shelf that survives","Kệ hàng qua lần thay máy"],
  terms:["PGDATA","pg_isready"],
  story:["A warehouse needs durable Postgres storage. Setup creates init.sql and a compose.yaml with a temporary data path and a socket check.","Kho hàng cần Postgres giữ được dữ liệu. Setup tạo init.sql và compose.yaml với đường dẫn tạm cùng phép kiểm qua socket."],
  lab:"c102a",
  steps:[
    ["Mount the declared data volume at /var/lib/postgresql/data and put PGDATA in its main subfolder.","Gắn volume data đã khai báo vào /var/lib/postgresql/data và đặt PGDATA trong thư mục con main."],
    ["Use pg_isready over TCP on 127.0.0.1 and start db.","Dùng pg_isready qua TCP ở 127.0.0.1 rồi bật db."],
    ["Insert 42 into shelf(id), recreate db and check that it remains.","Thêm 42 vào shelf(id), tạo lại db rồi kiểm tra số đó còn."]],
  answer:[
    ["The subfolder keeps initdb away from stray files at the volume root. The probe targets the final TCP listener.","Thư mục con giúp initdb tránh tệp có sẵn ở gốc volume. Phép kiểm nhắm tới máy chủ chính nghe TCP."],
    ["A restart keeps the writable layer. Recreating the container tests the mount instead.","Bật lại vẫn giữ tầng ghi. Tạo lại container mới kiểm được chỗ gắn."],
    ["Use a known row to verify retention after a change.","Dùng một dòng đã biết để kiểm dữ liệu sau khi thay đổi."]],
  hints:[
    ["Read the volume target.","Đọc đích gắn volume."],
    ["Find the -h option.","Tìm tuỳ chọn -h."]],
  mistakes:[
    ["You use the root because it looks empty. Some drivers add lost+found.","Bạn dùng thư mục gốc vì trông có vẻ trống. Thật ra vài driver thêm lost+found."],
    ["You check the table because it exists. Init can make an empty table again.","Bạn chỉ kiểm bảng vì thấy nó tồn tại. Thật ra khởi tạo có thể tạo lại bảng rỗng."]],
  hide:true },
{ kind:"manual",
  title:["A queue with a budget","Hàng đợi có hạn mức"],
  terms:["AOF"],
  story:["A print queue uses Redis with a 128 MiB container limit. The operator wants AOF and a 32 MiB data budget. Reject writes rather than evict tickets.","Hàng đợi in dùng Redis trong container giới hạn 128 MiB. Người vận hành cần AOF và ngân sách dữ liệu 32 MiB. Khi đầy phải từ chối ghi để giữ phiếu cũ."],
  lab:"c102b",
  steps:[
    ["Edit the cache command in compose.yaml.","Sửa lệnh của cache trong compose.yaml."],
    ["Enable AOF and set maxmemory and noeviction.","Bật AOF, đặt maxmemory và chọn noeviction."],
    ["Start cache, push job 17 to jobs and recreate cache with the same volume.","Bật cache, đưa việc số 17 vào jobs rồi tạo lại cache với cùng volume."]],
  answer:[
    ["The append log records writes under /data. The policy rejects new writes at the limit.","Nhật ký ghi nối lưu thao tác dưới /data. Chính sách này từ chối ghi mới khi chạm trần."],
    ["Eviction can erase a ticket. The container limit alone lets the kernel kill Redis.","Đẩy khoá có thể làm mất phiếu. Chỉ đặt trần container thì nhân có thể giết Redis."],
    ["Watch rejected writes and leave room for buffers and persistence work.","Theo dõi lượt ghi bị từ chối và chừa RAM cho bộ đệm cùng công việc lưu dữ liệu."]],
  hints:[
    ["Read the redis-server options.","Đọc tuỳ chọn của redis-server."],
    ["Use redis-cli RPUSH.","Dùng redis-cli RPUSH."]],
  mistakes:[
    ["You set only the container limit because it caps RAM. Redis needs its own budget.","Bạn chỉ giới hạn container vì nó chặn mức RAM. Thật ra Redis cần ngân sách riêng."],
    ["You enable AOF alone because it writes to disk. A replacement needs the same storage.","Bạn chỉ bật AOF vì nó ghi xuống đĩa. Thật ra container mới cần dùng lại kho đó."]],
  hide:true },
{ kind:"incident",
  title:["A cache that refuses writes","Bộ nhớ đệm từ chối ghi"],
  terms:["eviction"],
  story:["A photo service can regenerate every cached thumbnail. Redis limits memory and clients report rejected writes. The team accepts eviction of old keys.","Dịch vụ ảnh tạo lại được mọi hình thu nhỏ trong bộ nhớ đệm. Redis có trần bộ nhớ và ứng dụng báo bị từ chối ghi. Nhóm chấp nhận chính sách đẩy khoá cũ."],
  ask:["Which change lets Redis make room?","Thay đổi nào cho phép Redis tự nhường chỗ?"],
  answer:[
    ["The policy shown is noeviction. Allkeys-lru can remove keys that have seen little recent use.","Chính sách đang dùng là noeviction. Allkeys-lru có thể bỏ khoá lâu chưa dùng."],
    ["AOF and snapshots save data. Raising the outer limit leaves maxmemory unchanged.","AOF và ảnh chụp lưu dữ liệu. Tăng trần bên ngoài vẫn giữ nguyên maxmemory."],
    ["Measure cache misses after switching. Regeneration costs CPU.","Đo số lần hụt cache sau khi đổi. Tạo lại ảnh tốn CPU."]],
  hints:[
    ["Read maxmemory-policy.","Đọc maxmemory-policy."],
    ["Can a lost key be rebuilt?","Khoá mất có tạo lại được không?"]],
  mistakes:[
    ["You add disk space because writes fail. The limit is in memory.","Bạn thêm đĩa vì ghi bị lỗi. Thật ra trần nằm ở bộ nhớ."],
    ["You reuse the queue policy because it protects jobs. It also rejects new keys.","Bạn dùng chính sách hàng đợi vì nó giữ công việc. Thật ra nó cũng từ chối khoá mới."]],
  options:[
    ["Use allkeys-lru","Dùng allkeys-lru"],
    ["Enable AOF","Bật AOF"],
    ["Raise only the container limit","Chỉ tăng trần container"],
    ["Take more frequent snapshots","Chụp dữ liệu thường xuyên hơn"]],
  show:"c102b#policy" },
{ kind:"interview",
  title:["A recovery target","Mục tiêu phục hồi"],
  terms:["AOF","RDB"],
  ask:["When would you choose RDB or AOF for Redis?","Khi nào bạn chọn RDB hoặc AOF cho Redis?"],
  answer:[
    ["I asked the team how much work we could lose. For a product cache we could rebuild every key, so I used periodic RDB snapshots to warm it after a restart. For an order queue I used AOF with a sync each second and kept a separate record of orders in Postgres. That choice cost extra disk writes and could still lose recent work in a crash. We tested recovery on a fresh container and compared the pending orders with the database before opening the queue.","Em hỏi nhóm chấp nhận mất bao nhiêu công việc. Với cache sản phẩm, em dùng RDB định kỳ để có sẵn dữ liệu sau khi bật lại vì mọi khoá đều tạo lại được. Với hàng đợi đơn hàng, em dùng AOF đồng bộ mỗi giây và lưu đơn riêng trong Postgres. Cách này tốn thêm lượt ghi đĩa và vẫn có thể mất việc vừa nhận khi máy sập. Em thử phục hồi trên container mới rồi đối chiếu đơn chờ với cơ sở dữ liệu."]],
  rubric:[
    ["Sets a loss budget","Nêu mức mất chấp nhận được"],
    ["Explains persistence","Giải thích cách lưu"],
    ["Tests recovery","Thử phục hồi"]],
  follow:["Would a volume alone save the latest write?","Chỉ có volume thì giữ được lần ghi mới nhất không?"],
  followAnswer:["Only if the write reached durable storage. A volume cannot save a memory-only change.","Chỉ khi dữ liệu đã xuống kho bền vững. Volume không giữ được thay đổi còn trong RAM."],
  hints:[
    ["Compare two workloads.","So hai loại công việc."],
    ["Name a crash window.","Nêu khoảng có thể mất dữ liệu."]],
  mistakes:[
    ["You promise zero loss because AOF logs writes. Sync can lag.","Bạn hứa không mất dữ liệu vì AOF ghi nhật ký. Thật ra đồng bộ có thể trễ."],
    ["You count files because backups exist. Recovery needs a working restore.","Bạn đếm tệp vì thấy có bản sao. Thật ra còn phải thử phục hồi."]] },
]
