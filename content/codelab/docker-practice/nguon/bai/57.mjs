export default [
{
  kind: "manual",
  title: ["Three builds for a catalogue","Ba lượt dựng danh mục"],
  terms: ["cache"],
  answer: [
    ["The first build forces a miss. Both later runs can reuse the sort because the changed file comes after it.","Lượt đầu buộc chạy lại. Hai lượt sau dùng lại được bước sắp vì tệp đổi nằm sau nó."],
    ["Counting all CACHED lines mixes unrelated jobs. A fast repeat alone does not prove the edit path.","Đếm mọi dòng CACHED sẽ lẫn việc khác. Chỉ thấy lượt lặp nhanh chưa chứng minh lần sửa cũng nhanh."],
    ["Check the output after each optimization. A missing copy can look fast too.","Hãy kiểm kết quả sau mỗi lần tối ưu. Bỏ sót lần chép cũng có thể khiến lượt dựng nhanh."]
  ],
  hints: [
    ["Which job number belongs to sort?","Mã việc nào thuộc sort?"],
    ["Which log must show a miss?","Log nào phải có lần trượt?"]
  ],
  mistakes: [
    ["You count any hit. It may be a different job.","Bạn đếm mọi lần trúng vì muốn so nhanh. Thật ra có thể đó là việc khác."],
    ["You forget stderr. The saved log can be empty.","Bạn quên thu stderr vì thấy lệnh có output. Thật ra log lưu lại có thể rỗng."]
  ],
  story: ["A store rebuilds a catalogue for every change to a short description. The team wants evidence that the expensive sorting step is reusable and the latest description still ships.", "Cửa hàng dựng lại danh mục mỗi khi sửa mô tả ngắn. Nhóm cần bằng chứng bước sắp xếp tốn thời gian được dùng lại mà bản mới vẫn có mô tả vừa sửa."],
  lab: "c57a",
  hide: true,
  steps: [
    ["Read `ctx/Dockerfile` and move the description copy after sorting. Keep `prices` as the only input to sort.","Đọc `ctx/Dockerfile` rồi dời bước chép mô tả xuống sau bước sắp xếp. Chỉ dùng `prices` làm đầu vào của sort."],
    ["Build `dkp-c57a:ok` with label `dkp.lab=c57a` and `--progress=plain --no-cache`. Save stdout and stderr in `cold.log`.","Dựng `dkp-c57a:ok` với nhãn `dkp.lab=c57a` và `--progress=plain --no-cache`. Lưu stdout và stderr vào `cold.log`."],
    ["Repeat without `--no-cache` and save `warm.log`. Change `ctx/description` to `winter` and save the third build in `edit.log`.","Lặp lại bỏ `--no-cache` rồi lưu `warm.log`. Đổi `ctx/description` thành `winter` và lưu lượt dựng thứ ba vào `edit.log`."],
    ["Match the job numbers for RUN sort to their final statuses. Run the image to check the price order and description.","Ghép mã việc RUN sort với trạng thái cuối. Chạy ảnh để kiểm thứ tự giá và mô tả."]
  ],
},
{
  kind: "manual",
  title: ["A reusable lookup","Dùng lại bảng tra"],
  terms: ["cache mount","ARG"],
  answer: [
    ["The job label changes after lookup. The dictionary copy invalidates the lookup when its content changes.","Nhãn công việc đổi sau bước tra. Lần chép từ điển làm trượt bước tra khi nội dung đổi."],
    ["A cache that only checks existence can return stale data. Writing the result under the mount loses it.","Cache chỉ kiểm tệp tồn tại có thể trả dữ liệu cũ. Ghi kết quả dưới điểm gắn sẽ mất tệp."],
    ["Keep cached data optional and verify it against the current input.","Hãy để cache là phần tuỳ chọn và đối chiếu với đầu vào hiện tại."]
  ],
  hints: [
    ["How can you compare two files?","Có thể so hai tệp bằng cách nào?"],
    ["Which variable changes on each job?","Biến nào đổi theo công việc?"]
  ],
  mistakes: [
    ["You reuse every existing file. A changed dictionary can be stale.","Bạn dùng lại mọi tệp có sẵn vì muốn nhanh. Thật ra từ điển có thể đã cũ."],
    ["You declare JOB at the top. RUN sees it.","Bạn khai JOB ở đầu vì muốn gom biến. Thật ra RUN nhận giá trị đó."]
  ],
  story: ["A worker keeps a dictionary in a cache mount between builds. The dictionary is a small file in the context, so the build can recover when the cache is empty. A changing job name must not invalidate the lookup.", "Tiến trình giữ từ điển trong cache mount giữa các lượt dựng. Từ điển là tệp nhỏ trong ngữ cảnh nên vẫn dựng được khi cache rỗng. Tên việc hay đổi không được làm trượt bước tra."],
  lab: "c57b",
  hide: true,
  steps: [
    ["Read `ctx/dict` and `ctx/Dockerfile`. Use cache ID `dkp-c57b` at `/store` and keep `/out` outside the mount.","Đọc `ctx/dict` và `ctx/Dockerfile`. Dùng ID cache `dkp-c57b` tại `/store` và giữ `/out` ngoài điểm gắn."],
    ["In RUN, fill `/store/word` from `/dict` when missing or different. Copy the cached word to `/out`.","Trong RUN, lấy `/dict` để ghi `/store/word` nếu tệp thiếu hoặc khác. Chép từ đã lưu sang `/out`."],
    ["Move `ARG JOB` just above `LABEL job=$JOB`. Build `dkp-c57b:ok` from ctx with label `dkp.lab=c57b` and `--build-arg JOB=one`.","Dời `ARG JOB` ngay trước `LABEL job=$JOB`. Dựng `dkp-c57b:ok` từ ctx với nhãn `dkp.lab=c57b` và `--build-arg JOB=one`."],
    ["Change the job to `two` and inspect the build log. Then change `ctx/dict` to `green`, rebuild with job two and run the image.","Đổi việc thành `two` rồi xem log. Sau đó đổi `ctx/dict` thành `green`, dựng lại với việc two và chạy ảnh."]
  ],
},
]
