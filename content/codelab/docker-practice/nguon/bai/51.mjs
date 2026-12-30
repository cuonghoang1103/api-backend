export default [
{
  kind: "read",
  title: ["A newer timestamp","Giờ sửa mới hơn"],
  terms: ["cache"],
  answer: [
    ["Match the COPY job number to CACHED. The modification time alone does not change the key.","Ghép số việc COPY với CACHED. Chỉ đổi giờ sửa thì khoá giữ nguyên."],
    ["The file is still present. Two lines describe one job. The time change did not force a copy.","Tệp vẫn có mặt. Hai dòng mô tả một việc. Đổi giờ không ép chép lại."],
    ["Use plain output and include stderr when filtering build logs.","Hãy dùng log dạng chữ và thu cả stderr khi lọc."]
  ],
  hints: [
    ["Match the numbers after #.","Ghép các số sau dấu #."],
    ["Read the final status for that job.","Đọc trạng thái cuối của việc đó."]
  ],
  mistakes: [
    ["You count both lines. They share a job ID.","Bạn đếm hai lượt vì thấy hai dòng. Thật ra chúng cùng mã việc."],
    ["You use the FROM status. It is a separate job.","Bạn đọc trạng thái FROM vì thấy nó đứng đầu. Thật ra đó là việc riêng."]
  ],
  story: ["A translator touches a dictionary without editing it. The cache log is in plain mode and the team wants to know if the copy ran again.", "Người dịch dùng touch lên từ điển mà không sửa nội dung. Nhóm đọc log cache dạng chữ để biết bước chép có chạy lại không."],
  ask: ["What happened to COPY?","Bước COPY ra sao?"],
  options: [
    ["It reused the layer","Nó dùng lại tầng cũ"],
    ["It copied the file because the time changed","Nó chép lại vì giờ sửa đổi"],
    ["It skipped the file entirely","Nó bỏ hẳn tệp"],
    ["It ran twice because there are two lines","Nó chạy hai lần vì có hai dòng"]
  ],
  show: "c51a#doc",
},
{
  kind: "predict",
  title: ["A date nobody reads","Ngày dựng không ai đọc"],
  terms: ["cache","ARG"],
  answer: [
    ["RUN receives STAMP in its environment even without a reference in the command.","RUN nhận STAMP trong môi trường dù câu lệnh không nhắc tới biến."],
    ["The first COPY does not use STAMP. The last copy depends on the changed RUN, so it misses later.","COPY đầu không dùng STAMP. Lần chép cuối phụ thuộc RUN đã đổi nên trượt sau."],
    ["Declare changing release data just before the label that needs it.","Hãy khai dữ liệu phát hành hay đổi ngay trước nhãn cần dùng."]
  ],
  hints: [
    ["Which command gets an environment?","Lệnh nào nhận môi trường?"],
    ["Which copy follows the sort?","Lần chép nào sau bước sắp xếp?"]
  ],
  mistakes: [
    ["You blame the declaration. The first consumer matters.","Bạn đổ lỗi cho dòng khai báo vì thấy nó đứng sớm. Thật ra phải xét bước dùng giá trị."],
    ["You ignore the final copy. Its parent changed.","Bạn bỏ qua lần chép cuối vì tệp vẫn như cũ. Thật ra bước cha đã đổi."]
  ],
  story: ["A report build has a warm cache. Only the value passed to `STAMP` changes. No cached result exists for the new value.", "Bản dựng báo cáo có cache ấm. Chỉ giá trị truyền cho `STAMP` đổi. Cache chưa có kết quả nào với giá trị mới."],
  ask: ["Which instruction first misses the cache?","Chỉ thị nào trượt cache đầu tiên?"],
  options: [
    ["`RUN sort`","`RUN sort`"],
    ["`COPY list`","`COPY list`"],
    ["`COPY footer`","`COPY footer`"],
    ["None","Không bước nào"]
  ],
  after: "c51b#arg",
  show: "FROM alpine:3.20\nARG STAMP\nCOPY list /list\nRUN sort /list > /sorted\nCOPY footer /footer",
},
{
  kind: "order",
  title: ["An isolated refresh","Làm mới riêng một stage"],
  terms: ["cache","stage"],
  answer: [
    ["The filter names a stage. Its independent siblings can still reuse earlier results.","Bộ lọc gọi tên stage. Các stage độc lập vẫn dùng lại kết quả cũ."],
    ["A global cache bypass would rerun all steps. Pulling a new base could change the starting point.","Bỏ cache toàn bộ sẽ chạy lại mọi bước. Kéo nền mới có thể đổi điểm xuất phát."],
    ["A dependent stage may also need to run if the catalogue changes. A new base digest changes the starting point for all dependent steps.","Stage phụ thuộc có thể phải chạy lại nếu danh mục đổi. Digest nền mới đổi điểm xuất phát của mọi bước phụ thuộc nền đó."]
  ],
  hints: [
    ["Which command names vendor?","Lệnh nào gọi tên vendor?"],
    ["Which tag belongs to the second run?","Tag nào thuộc lượt thứ hai?"]
  ],
  mistakes: [
    ["You use --pull for freshness. It checks the base.","Bạn dùng --pull vì muốn lấy dữ liệu mới. Thật ra cờ này kiểm ảnh nền."],
    ["You clear shared cache. Other builds lose it.","Bạn xoá cache chung vì muốn thử riêng một stage. Thật ra các bản dựng khác cũng mất cache."]
  ],
  story: ["A vendor stage fetches a catalogue. The team wants to rerun just that stage without changing the base or clearing other cached steps.", "Stage vendor lấy danh mục. Nhóm cần chạy lại riêng stage này, giữ nguyên nền và cache các bước độc lập."],
  ask: ["Check cache size, run a baseline, refresh `vendor`, then inspect the final image history.","Xem dung lượng cache, dựng bản đối chiếu, làm mới `vendor` rồi xem lịch sử ảnh cuối."],
  steps: ["docker builder du","docker build --progress=plain -t book:old .","docker build --no-cache-filter=vendor --progress=plain -t book:new .","docker history book:new"],
},
{
  kind: "manual",
  title: ["A change of mode","Đổi quyền tệp"],
  terms: ["cache"],
  answer: [
    ["The key includes file mode, path and content. A timestamp alone is ignored.","Khoá gồm quyền, đường dẫn và nội dung tệp. Chỉ đổi giờ sửa thì không ảnh hưởng."],
    ["Changing text would mix two causes. Checking only the host would miss the stored mode.","Sửa chữ sẽ trộn hai nguyên nhân. Chỉ kiểm trên máy sẽ bỏ sót quyền đã lưu."],
    ["Use a fresh input if an older build already cached both variants.","Hãy dùng đầu vào mới nếu cả hai bản từng có trong cache."]
  ],
  hints: [
    ["What does touch change?","Touch đổi gì?"],
    ["Which test checks execution permission?","Phép kiểm nào xem quyền chạy?"]
  ],
  mistakes: [
    ["You edit text too. The cause is unclear.","Bạn sửa cả nội dung vì muốn chắc có thay đổi. Thật ra khó tách nguyên nhân."],
    ["You rebuild one tag only. The first result is lost.","Bạn chỉ dựng một tag vì muốn tiết kiệm. Thật ra mất bản để đối chiếu."]
  ],
  story: ["A publisher wants to know whether execute permission changes the copy cache key. The source text must stay unchanged.", "Nhóm xuất bản cần biết quyền chạy có làm đổi khoá cache của COPY hay không. Nội dung tệp phải giữ nguyên."],
  lab: "c51a",
  hide: true,
  steps: [
    ["Build `dkp-c51a:one, dkp-c51a:two` from ctx with label `dkp.lab=c51a` and `--progress=plain`.","Dựng `dkp-c51a:one, dkp-c51a:two` từ ctx với nhãn `dkp.lab=c51a` và `--progress=plain`."],
    ["Touch `ctx/list` and rebuild the first tag. Read the COPY status.","Dùng touch với `ctx/list` rồi dựng lại tag đầu. Đọc trạng thái COPY."],
    ["Change the mode to 755 and build the second tag. Compare permissions in both images.","Đổi quyền thành 755 và dựng tag thứ hai. So quyền trong hai ảnh."]
  ],
},
{
  kind: "manual",
  title: ["A late revision","Mã sửa đổi đặt cuối"],
  terms: ["ARG"],
  answer: [
    ["The sort no longer receives REV. Only the label needs it.","Bước sắp xếp không còn nhận REV. Chỉ nhãn cần biến này."],
    ["Moving only LABEL leaves the argument in RUN. An unchanged command can still have a new key.","Chỉ dời LABEL thì RUN vẫn nhận biến. Lệnh giữ nguyên vẫn có thể đổi khoá."],
    ["Inspect the final label as well as the cache log.","Hãy kiểm nhãn cuối cùng với cả log cache."]
  ],
  hints: [
    ["Where is REV first needed?","REV cần lần đầu ở đâu?"],
    ["Which step gets every declared argument?","Bước nào nhận mọi tham số đã khai?"]
  ],
  mistakes: [
    ["You move only the label. RUN still sees REV.","Bạn chỉ dời nhãn vì thấy nó dùng REV. Thật ra RUN vẫn nhận biến."],
    ["You hardcode 3. The next release fails.","Bạn ghi cứng số 3 vì muốn khớp lần này. Thật ra bản sau sẽ sai."]
  ],
  story: ["A cataloguer stamps every release. The date changes each time and the sorting step should stay reusable.", "Người quản lý danh mục đánh dấu mỗi bản phát hành. Ngày đổi mỗi lượt nhưng bước sắp xếp cần được dùng lại."],
  lab: "c51b",
  hide: true,
  steps: [
    ["Move `ARG REV` after the sort, immediately before LABEL.","Dời `ARG REV` xuống sau bước sắp xếp, ngay trước LABEL."],
    ["Build `dkp-c51b:ok` from ctx with label `dkp.lab=c51b` and `--build-arg REV=2`.","Dựng `dkp-c51b:ok` từ ctx với nhãn `dkp.lab=c51b` và `--build-arg REV=2`."],
    ["Repeat with REV=3 and inspect label `rev`.","Lặp lại với REV=3 rồi xem nhãn `rev`."]
  ],
},
{
  kind: "incident",
  title: ["A vanished package","Gói đã rời kho"],
  terms: ["cache"],
  answer: [
    ["A changed install list now changes the key of the whole RUN.","Danh sách cài đổi sẽ đổi khoá của cả RUN."],
    ["Updating later is too late. CMD and the result tag do not refresh the earlier index.","Cập nhật sau thì quá muộn. CMD và tag kết quả không làm mới danh mục trước đó."],
    ["Remove apt lists in that same step when they are not mounted.","Hãy dọn danh mục apt trong cùng bước nếu không dùng điểm gắn."]
  ],
  hints: [
    ["What stayed cached?","Bước nào còn dùng cache?"],
    ["Which command changed?","Lệnh nào đổi?"]
  ],
  mistakes: [
    ["You retry the same build. The index stays old.","Bạn thử lại vì nghĩ mạng chập chờn. Thật ra danh mục vẫn cũ."],
    ["You move update last. Installation already failed.","Bạn đưa update xuống cuối vì muốn có danh mục mới. Thật ra lệnh cài đã hỏng."]
  ],
  story: ["A maintainer adds a package to an install command. The update step comes from cache from last month and the mirror has removed the old version. The new install command now asks the mirror for a version that appears only in the old index. The team wants a durable fix in the recipe.", "Người bảo trì thêm gói vào lệnh cài. Bước cập nhật dùng cache tháng trước và kho đã bỏ phiên bản cũ. Lệnh cài mới hỏi kho gói về phiên bản chỉ còn trong danh mục cũ. Nhóm muốn sửa ngay trong Dockerfile để tránh lặp lại lỗi."],
  ask: ["Which change keeps the index fresh when the package list changes?","Cách nào làm mới danh mục mỗi khi danh sách gói đổi?"],
  options: [
    ["Combine update and install in one RUN","Gộp update và install trong một RUN"],
    ["Move update below install","Dời update xuống sau install"],
    ["Add a new CMD","Thêm CMD mới"],
    ["Change only the image tag","Chỉ đổi tag ảnh"]
  ],
  show: "RUN apt-get update~RUN apt-get install -y curl",
},
{
  kind: "interview",
  title: ["A cold teammate","Máy đồng nghiệp chưa có cache"],
  terms: [],
  answer: [
    ["I checked a case like this on a reporting job. We had identical files but used different builders. I compared the base digest and the build flags first, then read the plain log and checked the cache size on each builder. My machine had a warm cache from an earlier build. I repeated the test without cache to compare cold times. That took several extra minutes, but it helped us avoid changing a working recipe. We then tested a shared cache for fresh machines.","Em gặp chuyện này khi dựng công cụ báo cáo. Hai máy có cùng tệp nhưng dùng bộ dựng khác nhau. Em so digest nền và cờ dựng trước, rồi đọc log dạng chữ và xem dung lượng cache từng bộ dựng. Máy em có sẵn kết quả từ lượt trước. Em thử lại không dùng cache để so thời gian dựng nguội. Cách này tốn thêm vài phút nhưng giúp nhóm tránh sửa Dockerfile đang chạy tốt. Sau đó em thử chia sẻ cache cho máy mới."]
  ],
  hints: [
    ["Compare the machines first.","So hai máy trước."],
    ["What can survive a previous build?","Thứ gì còn từ lần dựng trước?"]
  ],
  mistakes: [
    ["You blame the folder name. Equal inputs can reuse results.","Bạn đổ cho tên thư mục vì thấy đường dẫn khác. Thật ra đầu vào giống nhau vẫn dùng lại được."],
    ["You compare only total time. It hides the slow step.","Bạn chỉ so tổng thời gian vì muốn nhanh. Thật ra khó thấy bước chậm."]
  ],
  ask: ["Why does a teammate rebuild every layer when your local build is fast?","Vì sao máy đồng nghiệp dựng lại mọi tầng trong khi máy bạn rất nhanh?"],
  rubric: [
    ["Checks base","Kiểm nền"],
    ["Checks builder","Kiểm bộ dựng"],
    ["Measures cold time","Đo lượt nguội"],
    ["Names the cost","Nêu chi phí"]
  ],
  follow: ["Does a new base digest matter?","Digest nền đổi có ảnh hưởng không?"],
  followAnswer: ["Yes. Steps depending on that base must be evaluated again.","Có. Các bước phụ thuộc nền đó phải được xét lại."],
},
]
