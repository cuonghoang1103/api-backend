// 10.4
export default [
{ kind:"read",
  title:["A stubborn address","Địa chỉ khó đổi"],
  terms:["NEXT_PUBLIC"],
  story:["A frontend developer overrides NEXT_PUBLIC_API_URL at runtime. She compares the environment with a browser bundle built using the same replacement rule as Next.js.","Bạn làm frontend đổi NEXT_PUBLIC_API_URL lúc chạy. Bạn ấy so môi trường với gói JS được dựng theo quy tắc thay biến của Next.js."],
  ask:["Which address will the browser use?","Trình duyệt sẽ dùng địa chỉ nào?"],
  answer:[
    ["The bundle contains the old literal. The browser executes that file.","Gói JS chứa nguyên chuỗi địa chỉ cũ. Trình duyệt chạy tệp đó."],
    ["The new value belongs to the process. Neither the internal name nor a relative path appears in the code.","Giá trị mới thuộc tiến trình. Mã không chứa tên nội bộ hay đường dẫn tương đối."],
    ["Search the served JS before changing proxy rules.","Tìm trong JS đang phục vụ trước khi sửa quy tắc proxy."]],
  hints:[
    ["Read the final line.","Đọc dòng cuối."],
    ["Which file reaches the user?","Tệp nào tới người dùng?"]],
  mistakes:[
    ["You restart because the variable changed. The bundle stays fixed.","Bạn bật lại vì biến đã đổi. Thật ra gói JS vẫn y nguyên."],
    ["You test from the server because it sees the new value. The browser runs other code.","Bạn thử từ máy chủ vì nó thấy giá trị mới. Thật ra trình duyệt chạy mã khác."]],
  options:["https://old.example","https://new.example","http://api:3000","/api"],
  show:"c104a#bundle" },
{ kind:"predict",
  title:["Two callers","Hai bên gọi"],
  terms:["SSR"],
  story:["A page uses SSR in web and then loads more items in the browser. Web reaches api:3000 on its network. The browser only reaches nginx, which forwards /api unchanged.","Trang dùng SSR trong web rồi tải thêm mục ở trình duyệt. Web gọi được api:3000 trong mạng nội bộ. Trình duyệt chỉ tới nginx và nginx chuyển nguyên /api."],
  ask:["Which pair works for SSR and then the browser?","Cặp nào dùng được cho SSR rồi tới trình duyệt?"],
  answer:[
    ["SSR runs in web and can use service DNS. The browser resolves /api against the page origin.","SSR chạy trong web nên dùng được tên dịch vụ. Trình duyệt ghép /api với địa chỉ trang."],
    ["Swapping the pair or using api twice exposes an internal name to the browser. Localhost inside web reaches web itself.","Đảo cặp hoặc dùng api cả hai lần khiến trình duyệt phải tra tên nội bộ. Localhost trong web trỏ về chính web."],
    ["Relative paths let the same browser bundle work on several domains.","Đường dẫn tương đối cho phép dùng chung gói JS trên nhiều tên miền."]],
  hints:[
    ["Who resolves each name?","Ai tra từng tên?"],
    ["Where does localhost point?","Localhost trỏ tới đâu?"]],
  mistakes:[
    ["You reuse one URL because both call the same service. Their networks differ.","Bạn dùng chung URL vì hai bên gọi cùng dịch vụ. Thật ra chúng ở hai mạng khác nhau."],
    ["You use localhost because both ports are 3000. The containers are separate.","Bạn dùng localhost vì hai cổng đều là 3000. Thật ra hai container tách biệt."]],
  options:["http://api:3000/api · /api","/api · http://api:3000/api","http://localhost:3000/api · /api","http://api:3000/api · http://api:3000/api"] },
{ kind:"order",
  title:["A smaller shipment","Gói phát hành gọn hơn"],
  terms:["standalone"],
  story:["A team packages a Next.js standalone build. The build stage already has public and both .next folders. Their review order is server, generated assets, public files and startup.","Nhóm đóng gói bản Next.js standalone. Tầng build đã có public và hai thư mục con của .next. Nhóm duyệt theo thứ tự máy chủ, tài nguyên sinh ra, tệp công khai rồi lệnh chạy."],
  ask:["Order the lines under WORKDIR /app.","Xếp các dòng sau WORKDIR /app."],
  answer:[
    ["Standalone brings server.js and traced dependencies. Static assets and public files need separate copies.","Standalone mang theo server.js và các phụ thuộc đã truy vết. Tài nguyên tĩnh và tệp công khai cần chép riêng."],
    ["The copy order follows the review rule. The server alone can start while the browser misses CSS.","Thứ tự chép theo quy ước duyệt. Máy chủ vẫn có thể chạy khi trình duyệt thiếu CSS."],
    ["Check a page, a chunk and an icon in the final image.","Thử một trang, một gói JS và một biểu tượng trong ảnh cuối."]],
  hints:[
    ["Find server.js first.","Tìm nơi chứa server.js trước."],
    ["Which folder holds chunks?","Thư mục nào chứa gói JS?"]],
  mistakes:[
    ["You copy only standalone because it starts. Static files are separate.","Bạn chỉ chép standalone vì máy chủ lên được. Thật ra tệp tĩnh nằm riêng."],
    ["You copy node_modules because the server needs packages. The traced set already ships.","Bạn chép node_modules vì máy chủ cần gói. Thật ra bộ phụ thuộc đã được đóng gói."]],
  steps:["COPY --from=build /app/.next/standalone ./","COPY --from=build /app/.next/static ./.next/static","COPY --from=build /app/public ./public","CMD [\"node\",\"server.js\"]"] },
{ kind:"manual",
  title:["A bundle for a new site","Gói JS cho trang mới"],
  terms:["NEXT_PUBLIC"],
  story:["The marketing page uses a tiny Node build script to model NEXT_PUBLIC replacement. The old image contains an obsolete URL and a runtime override has failed.","Trang giới thiệu dùng script Node nhỏ mô phỏng cách thay NEXT_PUBLIC. Ảnh cũ chứa URL hết hạn và ghi đè lúc chạy không đổi được trang."],
  lab:"c104a",
  steps:[
    ["Read build.js and the Dockerfile.","Đọc build.js và Dockerfile."],
    ["Build dkp-c104a:new with NEXT_PUBLIC_API_URL=https://new.example and label dkp.lab=c104a.","Dựng dkp-c104a:new với NEXT_PUBLIC_API_URL=https://new.example và nhãn dkp.lab=c104a."],
    ["Run the new image with a different runtime value and compare the bundle.","Chạy ảnh mới với giá trị khác lúc chạy rồi so gói JS."]],
  answer:[
    ["The build argument reaches the script during RUN. The script writes a string into a file.","Đối số dựng tới script trong bước RUN. Script ghi chuỗi vào tệp."],
    ["A runtime variable can change process settings but cannot rewrite that file by itself.","Biến lúc chạy có thể đổi cấu hình tiến trình nhưng tự nó không sửa được tệp."],
    ["Check the actual bundle when a release uses environment-specific URLs.","Kiểm gói JS thật khi bản phát hành dùng URL riêng theo môi trường."]],
  hints:[
    ["Look for ARG.","Tìm ARG."],
    ["Use --build-arg.","Dùng --build-arg."]],
  mistakes:[
    ["You set -e because the variable is public. The script has finished.","Bạn đặt -e vì biến công khai. Thật ra script đã chạy xong từ trước."],
    ["You retag because the name changed. The file is identical.","Bạn đổi tag vì muốn có tên mới. Thật ra tệp vẫn giống hệt."]],
  hide:true },
{ kind:"manual",
  title:["A listener for local checks","Địa chỉ nghe cho phép kiểm"],
  terms:["hostname"],
  story:["A small Node server follows the standalone hostname rule. Its Compose service web uses HOSTNAME=web and the local probe cannot connect.","Máy chủ Node nhỏ dùng quy tắc hostname của bản standalone. Dịch vụ web đặt HOSTNAME=web và phép kiểm cục bộ không kết nối được."],
  lab:"c104b",
  steps:[
    ["Read server.js and inspect the listener.","Đọc server.js rồi xem địa chỉ nghe."],
    ["Set HOSTNAME to 0.0.0.0 in compose.yaml and recreate web.","Đặt HOSTNAME thành 0.0.0.0 trong compose.yaml rồi tạo lại web."],
    ["Fetch port 3000 via loopback inside web and via the service name from reader.","Gọi cổng 3000 qua loopback trong web và qua tên dịch vụ từ reader."]],
  answer:[
    ["The service name resolves to a network interface. A wildcard listener covers that interface and loopback.","Tên dịch vụ trỏ tới một giao diện mạng. Nghe trên mọi giao diện bao gồm cả giao diện đó và loopback."],
    ["Binding only to loopback blocks the peer. Publishing a port cannot change the listener.","Chỉ nghe loopback thì bên kia không gọi được. Công bố cổng không đổi địa chỉ nghe."],
    ["Check both paths when an internal healthcheck disagrees with the proxy.","Thử cả hai đường khi healthcheck nội bộ và proxy cho kết quả khác nhau."]],
  hints:[
    ["Which variable selects the bind address?","Biến nào chọn địa chỉ nghe?"],
    ["What covers both interfaces?","Giá trị nào bao cả hai giao diện?"]],
  mistakes:[
    ["You remove HOSTNAME because the code has a fallback. Docker can supply a hostname.","Bạn bỏ HOSTNAME vì mã có giá trị dự phòng. Thật ra Docker có thể tự cấp tên máy."],
    ["You bind to loopback because the probe works. The peer then fails.","Bạn nghe trên loopback vì phép kiểm chạy được. Thật ra bên gọi kia sẽ lỗi."]],
  hide:true },
{ kind:"incident",
  title:["The missing icon","Biểu tượng biến mất"],
  terms:["standalone"],
  story:["A frontend team gets HTML and CSS but the logo at /mark.svg returns 404. The build has public/mark.svg and the standalone server runs from /app.","Nhóm frontend nhận được HTML và CSS nhưng logo ở /mark.svg trả 404. Tầng dựng có public/mark.svg và máy chủ standalone chạy từ /app."],
  ask:["What is missing in the final image?","Ảnh cuối thiếu gì?"],
  answer:[
    ["The listing lacks public. The server expects the logo under /app/public.","Danh sách thiếu public. Máy chủ tìm logo dưới /app/public."],
    ["HTML proves the entry point works. CSS comes from static and the cache is for builds.","HTML cho thấy máy chủ chạy được. CSS đến từ static còn cache dùng lúc dựng."],
    ["Test a public asset after changing the packaging step.","Thử một tài nguyên công khai sau khi sửa cách đóng gói."]],
  hints:[
    ["Locate mark.svg in the source.","Tìm mark.svg trong mã nguồn."],
    ["Compare the final folders.","So các thư mục cuối."]],
  mistakes:[
    ["You add a proxy rule because the response is 404. The server lacks the file.","Bạn thêm quy tắc proxy vì thấy 404. Thật ra máy chủ thiếu tệp."],
    ["You copy the cache because assets are missing. The logo lives in public.","Bạn chép cache vì thiếu tài nguyên. Thật ra logo nằm trong public."]],
  options:[
    ["The public folder","Thư mục public"],
    ["The whole build cache","Toàn bộ cache dựng"],
    ["The server entry point","Tệp chạy máy chủ"],
    ["The generated static folder","Thư mục tĩnh do bản dựng sinh ra"]],
  show:"c104a#files" },
{ kind:"interview",
  title:["One image for two sites","Một ảnh cho hai trang"],
  terms:["NEXT_PUBLIC"],
  ask:["How can you use one image when NEXT_PUBLIC values differ by site?","Bạn dùng chung ảnh thế nào khi giá trị NEXT_PUBLIC khác nhau giữa các trang?"],
  answer:[
    ["During a release I removed the public host from a store page and used a relative path for browser requests. The proxy on each site forwarded it to the local API. For a banner that really varied by site I served a small public settings document at runtime and checked its cache headers. That added one request and a possible failure during page load. I kept private settings on the server and tested both sites with the same image ID before release.","Em bỏ tên máy công khai khỏi trang bán hàng và dùng đường dẫn tương đối cho trình duyệt. Proxy mỗi trang chuyển yêu cầu tới API tại chỗ. Với biểu ngữ phải đổi theo từng trang, em phục vụ một tệp cấu hình công khai lúc chạy và kiểm header cache. Cách này thêm một lượt gọi và có thể lỗi khi tải trang. Em giữ cấu hình riêng ở máy chủ và thử cả hai trang bằng cùng mã ảnh trước khi phát hành."]],
  rubric:[
    ["Separates callers","Phân biệt bên gọi"],
    ["Keeps secrets private","Giữ kín bí mật"],
    ["Tests both sites","Thử cả hai trang"]],
  follow:["What if the settings stay old?","Nếu cấu hình vẫn cũ thì sao?"],
  followAnswer:["Check the response and cache policy at the browser and proxy.","Kiểm phản hồi và chính sách cache ở trình duyệt và proxy."],
  hints:[
    ["Give a concrete URL.","Nêu một URL cụ thể."],
    ["Consider the extra request.","Xét lượt gọi thêm."]],
  mistakes:[
    ["You put secrets in public settings because the file is small. Anyone can read it.","Bạn đưa bí mật vào cấu hình công khai vì tệp nhỏ. Thật ra ai cũng đọc được."],
    ["You change env because the bundle uses a variable. The build has replaced it.","Bạn đổi biến vì gói JS dùng biến đó. Thật ra lúc dựng đã thay nó bằng giá trị."]] },
]
