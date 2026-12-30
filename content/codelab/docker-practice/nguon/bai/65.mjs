export default [
{
  kind: "read",
  title: ["Who owns the package?","Gói thuộc nhóm nào?"],
  terms: [],
  answer: [
    ["The inventory path ties one copy to the service.","Đường dẫn trong danh mục gắn một bản với dịch vụ."],
    ["The other belongs to the tool. Repeated names do not merge ownership or remove the need to review the app.","Bản kia thuộc công cụ. Tên trùng không gộp quyền quản lý hay bỏ qua việc duyệt ứng dụng."],
    ["Check package paths in scanner JSON before assigning a fix.","Hãy xem đường dẫn gói trong JSON của máy quét trước khi giao việc sửa."]
  ],
  hints: [
    ["Compare the paths.","So hai đường dẫn."],
    ["Which tree does the app load?","Ứng dụng nạp cây nào?"]
  ],
  mistakes: [
    ["You group by name alone. Paths differ.","Bạn gom theo tên vì thấy cùng gói. Thật ra đường dẫn khác nhau."],
    ["You ignore bundled tools. They still need review.","Bạn bỏ qua công cụ đi kèm vì ứng dụng không gọi. Thật ra vẫn cần xem xét chúng."]
  ],
  story: ["A reviewer reads a training inventory with two copies of a package. The runtime service loads packages under `/app`, while the bundled CLI lives under `/tools`.", "Người duyệt đọc danh mục thực hành có hai bản của một gói. Dịch vụ nạp gói dưới `/app`, còn công cụ dòng lệnh đi kèm nằm dưới `/tools`."],
  ask: ["Which copy should the app team trace in its lockfile?","Nhóm ứng dụng cần truy bản nào trong tệp khoá?"],
  options: [
    ["The copy under `/app`","Bản dưới `/app`"],
    ["The copy under `/tools`","Bản dưới `/tools`"],
    ["Both because their names match","Cả hai vì trùng tên"],
    ["Neither because the names match","Không bản nào vì trùng tên"]
  ],
  show: "c65a#doc",
},
{
  kind: "predict",
  title: ["The release gate","Chốt phát hành"],
  terms: ["Trivy"],
  answer: [
    ["The severity filter excludes MEDIUM. The fix filter excludes the unfixed HIGH.","Bộ lọc mức độ loại MEDIUM. Bộ lọc bản vá loại HIGH chưa có cách vá."],
    ["Neither issue meets both conditions, so the exit code remains zero.","Cả hai đều không đủ hai điều kiện nên mã thoát vẫn bằng 0."],
    ["Keep a separate list of risks without fixes. Compare findings by package and scanner database when Scout, Grype and Trivy disagree.","Hãy giữ danh sách riêng cho rủi ro chưa vá được. Khi Scout, Grype và Trivy báo khác nhau, hãy so từng gói và cơ sở dữ liệu của máy quét."]
  ],
  hints: [
    ["Which levels qualify?","Mức nào được xét?"],
    ["Which issue has a fix?","Lỗi nào có bản vá?"]
  ],
  mistakes: [
    ["You count all HIGH findings. The filter excludes unfixed ones.","Bạn đếm mọi lỗi HIGH vì thấy mức cao. Thật ra bộ lọc loại lỗi chưa vá được."],
    ["You assume a pass means safety. Some findings were filtered.","Bạn coi qua là an toàn vì thấy mã 0. Thật ra một số phát hiện đã bị lọc."]
  ],
  story: ["A scan finds one HIGH issue without a fix and one MEDIUM issue with a fix. The scanner works normally and there are no other findings.", "Lượt quét thấy một lỗi HIGH chưa có bản vá và một lỗi MEDIUM đã có bản vá. Máy quét chạy bình thường và không có phát hiện khác."],
  ask: ["What does this gate do?","Chốt này xử lý thế nào?"],
  options: [
    ["Passes with no matching findings","Cho qua vì không có phát hiện khớp"],
    ["Blocks on the HIGH issue","Chặn vì lỗi HIGH"],
    ["Blocks on the fixed MEDIUM issue","Chặn vì lỗi MEDIUM có bản vá"],
    ["Blocks on both issues","Chặn vì cả hai lỗi"]
  ],
  show: "trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 app:1",
},
{
  kind: "order",
  title: ["Evidence for deployment","Bằng chứng khi triển khai"],
  terms: ["digest"],
  answer: [
    ["Sign and verify the same immutable reference. Use the expected workflow and issuer.","Hãy ký và xác minh cùng tham chiếu bất biến. Dùng đúng quy trình và nhà phát hành danh tính dự kiến."],
    ["A tag alone can move. An inventory lists components and provenance describes the build, but neither proves a trusted signature.","Chỉ dùng tag thì nó có thể đổi. Danh mục liệt kê thành phần và xuất xứ mô tả lượt dựng, nhưng cả hai chưa chứng minh chữ ký đáng tin."],
    ["Set DIGEST from the published index before signing. The workflow and issuer must already be approved.","Hãy đặt DIGEST từ chỉ mục đã công bố trước khi ký. Quy trình và bên cấp danh tính phải được duyệt sẵn."]
  ],
  hints: [
    ["Which reference stays fixed?","Tham chiếu nào cố định?"],
    ["Who must be trusted?","Cần tin ai?"]
  ],
  mistakes: [
    ["You sign a moving tag. It can point elsewhere.","Bạn ký theo tag di động vì thấy tên quen. Thật ra tag có thể trỏ nơi khác."],
    ["You skip verification. The deployment trusts anything.","Bạn bỏ xác minh vì thấy đã ký. Thật ra lượt triển khai sẽ tin mọi ảnh."]
  ],
  story: ["A release team has a trusted signing workflow and a registry. The deployment must verify the exact image before using it.", "Nhóm phát hành có quy trình ký đáng tin và kho ảnh. Lượt triển khai phải xác minh đúng ảnh trước khi dùng."],
  ask: ["Assume WORKFLOW and ISSUER are set. Publish with inventory and provenance, inspect the digest and set DIGEST, sign it, then verify the signer.","Giả sử đã đặt WORKFLOW và ISSUER. Phát hành kèm danh mục và xuất xứ, xem digest để đặt DIGEST, ký rồi xác minh người ký."],
  steps: ["docker buildx build --sbom=true --provenance=mode=max --push -t team/api:1 .","docker buildx imagetools inspect team/api:1","cosign sign team/api@\"$DIGEST\"","cosign verify --certificate-identity \"$WORKFLOW\" --certificate-oidc-issuer \"$ISSUER\" team/api@\"$DIGEST\""],
},
{
  kind: "manual",
  title: ["An inventory lookup","Tra danh mục thành phần"],
  terms: ["SBOM"],
  answer: [
    ["The second field is the package name. An exact comparison keeps both copies.","Trường hai là tên gói. So chính xác sẽ giữ cả hai bản."],
    ["A substring search also matches tiny-tools. Selecting a single path loses one record.","Tìm chuỗi con sẽ khớp cả tiny-tools. Chọn một đường dẫn sẽ mất một dòng."],
    ["Use the real SBOM and check affected versions when a bulletin arrives.","Khi có bản tin, hãy tra SBOM thật và kiểm phiên bản bị ảnh hưởng."]
  ],
  hints: [
    ["Which field is the name?","Trường nào là tên?"],
    ["Which other package contains the same letters?","Gói nào khác chứa cùng chuỗi chữ?"]
  ],
  mistakes: [
    ["You grep a substring. It includes tiny-tools.","Bạn tìm chuỗi con vì muốn nhanh. Thật ra kết quả gồm cả tiny-tools."],
    ["You filter only app files. A bundled copy is lost.","Bạn chỉ lọc tệp ứng dụng vì nghĩ đã đủ. Thật ra bỏ sót bản đi kèm."]
  ],
  story: ["An operations team needs to locate a package across two releases. The training file is a simplified SBOM with one line per component.", "Nhóm vận hành cần tìm một gói trong hai bản phát hành. Tệp thực hành là SBOM rút gọn, mỗi dòng một thành phần, do nhóm tự lập."],
  lab: "c65a",
  hide: true,
  steps: [
    ["Read `ctx/list`. Each line has release, package, version and path.","Đọc `ctx/list`. Mỗi dòng ghi bản giao, gói, phiên bản và đường dẫn."],
    ["Set CMD to print only records whose package is exactly `tiny`. Keep both paths and the original order.","Đặt CMD để chỉ in dòng có tên gói đúng bằng `tiny`. Giữ cả hai đường dẫn và thứ tự gốc."],
    ["Build `dkp-c65a:ok` with label `dkp.lab=c65a` from `ctx`.","Dựng `dkp-c65a:ok` từ `ctx` với nhãn `dkp.lab=c65a`."],
    ["Run the default command and compare the result.","Chạy lệnh mặc định rồi đối chiếu kết quả."]
  ],
},
{
  kind: "manual",
  title: ["The gate logic","Điều kiện chặn bản giao"],
  terms: [],
  answer: [
    ["The gate needs both a severe level and a patch. It stops on the first match.","Cổng chặn cần cả mức nghiêm trọng lẫn bản vá. Nó dừng khi thấy dòng đầu khớp."],
    ["Checking severity alone blocks unfixed cases. Checking patches alone blocks minor cases.","Chỉ kiểm mức độ sẽ chặn cả lỗi chưa có bản vá. Chỉ kiểm bản vá sẽ chặn lỗi nhẹ."],
    ["Track unfixed risks separately and distinguish scanner failures from findings.","Hãy theo dõi riêng rủi ro chưa vá và phân biệt lỗi máy quét với phát hiện."]
  ],
  hints: [
    ["Which two tests must both pass?","Hai điều kiện nào phải cùng đúng?"],
    ["What if the match is on the second line?","Nếu dòng thứ hai mới khớp thì sao?"]
  ],
  mistakes: [
    ["You test the first record only. Later matches matter.","Bạn chỉ kiểm dòng đầu vì muốn nhanh. Thật ra dòng sau vẫn có thể khớp."],
    ["You treat every patch as urgent. Severity matters too.","Bạn coi mọi bản vá là khẩn cấp vì muốn chặt. Thật ra còn phải xét mức độ."]
  ],
  story: ["A team rehearses its gate using invented policy inputs. Each record contains severity and `fixed` or `open`. The exercise uses no scanner.", "Nhóm tập thử cổng chặn bằng dữ liệu tự đặt. Mỗi dòng có mức độ và chữ `fixed` hoặc `open`. Bài này không cần máy quét."],
  lab: "c65b",
  hide: true,
  steps: [
    ["Read `ctx/gate`. Treat `fixed` as having a patch available.","Đọc `ctx/gate`. Quy ước `fixed` là đã có bản vá."],
    ["Make the script return 1 for any HIGH or CRITICAL record with a patch. Return 0 otherwise. Read records from stdin.","Sửa script để trả 1 nếu có dòng HIGH hoặc CRITICAL đã có bản vá. Còn lại trả 0. Đọc dữ liệu từ stdin."],
    ["Build `dkp-c65b:ok` with label `dkp.lab=c65b` from `ctx`.","Dựng `dkp-c65b:ok` từ `ctx` với nhãn `dkp.lab=c65b`."],
    ["Run the default command and compare the result.","Chạy lệnh mặc định rồi đối chiếu kết quả."]
  ],
},
{
  kind: "incident",
  title: ["An old exception","Ngoại lệ cũ"],
  terms: ["Trivy"],
  answer: [
    ["Trivy can read the local ignore file without an explicit flag.","Trivy có thể tự đọc tệp bỏ qua tại chỗ mà không cần cờ riêng."],
    ["The image and database are identical. CPU and build cache do not explain this directory-specific difference.","Ảnh và cơ sở dữ liệu giống hệt nhau. CPU và cache dựng không giải thích được khác biệt theo thư mục."],
    ["Review exceptions with a reason and expiry date.","Hãy duyệt ngoại lệ kèm lý do và ngày hết hạn."]
  ],
  hints: [
    ["What differs by directory?","Thứ gì đổi theo thư mục?"],
    ["Which entry names the missing finding?","Mục nào gọi tên phát hiện bị thiếu?"]
  ],
  mistakes: [
    ["You trust the clean scan. The file may hide a finding.","Bạn tin lượt quét sạch vì thấy không còn cảnh báo. Thật ra tệp có thể che phát hiện."],
    ["You rebuild immediately. The exception still applies.","Bạn dựng lại ngay vì nghĩ ảnh lỗi. Thật ra ngoại lệ vẫn áp dụng."]
  ],
  story: ["Two engineers scan the same image with the same Trivy database and flags. Only the repository root has an old `.trivyignore` entry for the finding that disappears there. The scan from a clean folder still reports the issue. The release reviewer wants to understand the difference before changing any packages.", "Hai kỹ sư quét cùng ảnh với cùng cơ sở dữ liệu Trivy và cùng cờ. Chỉ thư mục gốc kho mã có mục `.trivyignore` cũ ứng với phát hiện biến mất tại đó. Lượt quét từ thư mục sạch vẫn báo lỗi. Người duyệt cần hiểu sự khác biệt trước khi thay đổi gói nào trong ảnh."],
  ask: ["What should they check first?","Họ nên kiểm gì trước?"],
  options: [
    ["The automatic ignore file","Tệp bỏ qua được đọc tự động"],
    ["The base digest again","Digest nền lần nữa"],
    ["The CPU architecture","Kiến trúc CPU"],
    ["The build cache size","Dung lượng cache dựng"]
  ],
  show: "trivy image --scanners vuln app:1",
},
{
  kind: "interview",
  title: ["A new advisory","Bản tin lỗ hổng mới"],
  terms: [],
  answer: [
    ["I looked up the affected versions in inventories for the images actually running. For one service I found the library inside a bundled tool and checked whether the application ever called it. I compared the paths with our lockfile and assigned the base update to the platform team. I kept one scanner for the release gate because databases can disagree. The cost was time spent checking reachability. I recorded a review date and scheduled a new scan after updating the base.","Em tra phiên bản bị ảnh hưởng trong danh mục của ảnh đang chạy thật. Ở một dịch vụ, em thấy thư viện nằm trong công cụ đi kèm rồi kiểm ứng dụng có gọi tới không. Em so đường dẫn với tệp khoá và giao nhóm nền tảng cập nhật ảnh nền. Em dùng một máy quét cho cổng chặn vì các cơ sở dữ liệu có thể khác nhau. Điểm trừ là tốn thời gian kiểm đường gọi. Em ghi ngày xem lại và hẹn quét sau khi cập nhật nền."]
  ],
  hints: [
    ["Which images are live?","Ảnh nào đang chạy?"],
    ["Which process uses the library?","Tiến trình nào dùng thư viện?"]
  ],
  mistakes: [
    ["You count findings alone. Exposure varies.","Bạn chỉ đếm phát hiện vì muốn xếp nhanh. Thật ra mức ảnh hưởng khác nhau."],
    ["You scan only new builds. Older releases may still run.","Bạn chỉ quét bản mới vì thấy vừa phát hành. Thật ra bản cũ có thể vẫn chạy."]
  ],
  ask: ["A new advisory names a library. How do you decide what to fix first?","Bản tin mới gọi tên một thư viện. Bạn quyết định sửa gì trước thế nào?"],
  rubric: [
    ["Checks live versions","Kiểm phiên bản đang chạy"],
    ["Traces ownership","Tìm nhóm phụ trách"],
    ["Checks reachability","Kiểm đường gọi"],
    ["Records follow-up","Ghi việc theo dõi"]
  ],
  follow: ["How do you control a remote file used by a build?","Bạn kiểm soát tệp tải từ xa lúc dựng thế nào?"],
  followAnswer: ["Pin the checksum and reject different bytes. Use an update bot to propose new base digests for review.","Ghim mã kiểm tổng và từ chối dữ liệu khác. Với nền, hãy dùng bot đề xuất digest mới để nhóm duyệt."],
},
]
