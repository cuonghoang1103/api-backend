/** Giảng theo slide — bài 2.5 (deck nst-02-5, 19 slide). EN giải thích rõ ràng; VI tự nhiên cho người mới. */
import { walkNst } from '../_slides.mjs';

export default walkNst(
  'nst-02-5',
  'Dynamic modules: forRoot, forFeature, register & Builder',
  'Dynamic module: forRoot, forFeature, register và ConfigurableModuleBuilder',
  [
    [
      1,
      'Dynamic modules: forRoot, forFeature, register & Builder',
      `<p>Lesson 2.5 demystifies one of the first patterns every NestJS developer runs into: calling methods like <code>ConfigModule.forRoot()</code> or <code>JwtModule.registerAsync()</code>. They look like framework magic until you build one by hand and see it is just a static method returning a plain object. Then we let Nest generate the boilerplate for us.</p>`,
      `<p>Bài 2.5 giải mã một trong những mẫu đầu tiên mà người học NestJS nào cũng gặp: gọi những dòng như <code>ConfigModule.forRoot()</code> hay <code>JwtModule.registerAsync()</code>. Chúng trông như phép màu cho tới khi bạn tự viết một cái bằng tay và thấy đó chỉ là một phương thức tĩnh trả về object thường. Sau đó ta để Nest tự sinh phần lặp lại giúp mình.</p>`,
    ],
    [
      2,
      'What you will get from this lesson',
      `<p>Five milestones for this lesson: demystifying dynamic modules, writing <code>register()</code> by hand, decoding the naming conventions used across the ecosystem, using <code>ConfigurableModuleBuilder</code> with fail-fast <code>forRootAsync</code>, and building the <code>forRoot</code> + <code>forFeature</code> pair.</p><p>If you come from Spring Boot, think of the typed options object passed to <code>forRoot(options)</code> like <code>@ConfigurationProperties</code>: strongly typed settings checked at startup.</p>`,
      `<p>Năm mục tiêu của bài: hiểu bản chất <strong>dynamic module</strong> (module nhận tham số lúc chạy), tự viết <code>register()</code> bằng tay, đọc hiểu quy ước đặt tên trong mọi thư viện NestJS, dùng <code>ConfigurableModuleBuilder</code> cùng <code>forRootAsync</code> báo lỗi sớm, và tự dựng cặp <code>forRoot</code> + <code>forFeature</code>.</p><p>Nếu bạn chuyển từ Spring Boot sang, hãy liên hệ object tuỳ chọn có kiểu truyền vào <code>forRoot(options)</code> với <code>@ConfigurationProperties</code>: cấu hình có kiểu rõ ràng và kiểm tra ngay lúc khởi động.</p>`,
    ],
    [
      3,
      'Everyday example first: one blueprint, two setups',
      `<p>Think of a dynamic module as one reusable blueprint with adjustment knobs — here, a folder path (<code>thuMuc</code>) and a file-size cap (<code>toiDaMB</code>). Turn the knobs one way and <code>AvatarModule</code> gets a small 2 MB locker; turn them another way and <code>ReportModule</code> gets a 50 MB vault.</p><p>A static <code>@Module({...})</code> locks its providers at compile time, whereas a dynamic module accepts arguments so the same code adapts to each caller.</p>`,
      `<p>Hãy hình dung một dynamic module như một bản vẽ tủ đồ dùng chung có sẵn các núm chỉnh — ở đây là thư mục lưu (<code>thuMuc</code>) và giới hạn dung lượng (<code>toiDaMB</code>). Vặn núm một kiểu thì <code>AvatarModule</code> có tủ nhỏ 2 MB; vặn kiểu khác thì <code>ReportModule</code> có kho lớn 50 MB.</p><p><code>@Module({...})</code> tĩnh chốt cứng mọi provider ngay khi viết mã, còn dynamic module nhận tham số để cùng một lớp mã phục vụ được nhiều bối cảnh khác nhau.</p>`,
    ],
    [
      4,
      'The secret: a DynamicModule is a plain object',
      `<p>This diagram holds the entire secret: a static method returns a plain JavaScript object containing <code>module</code>, <code>providers</code>, <code>exports</code>, and optionally <code>imports</code> or <code>global</code> — the exact same fields you put in <code>@Module()</code>. At runtime, Nest merges this returned object with the static <code>@Module({})</code> metadata and registers everything in the DI container.</p><p>Notice how the options object enters DI as a <code>useValue</code> provider under a <code>Symbol</code> token, reusing the custom-provider recipe from lesson 2.2.</p>`,
      `<p>Sơ đồ này gói gọn toàn bộ bí mật: phương thức tĩnh chỉ trả về một object JavaScript bình thường gồm <code>module</code>, <code>providers</code>, <code>exports</code> (và tuỳ chọn <code>imports</code>, <code>global</code>) — đúng hệt các trường trong <code>@Module()</code>. Lúc chạy, Nest gộp object này với metadata tĩnh của <code>@Module({})</code> rồi nạp vào bộ chứa <strong>DI (Dependency Injection — tiêm phụ thuộc)</strong>.</p><p>Chú ý cách object tuỳ chọn đi vào DI dưới dạng provider <code>useValue</code> gắn với một <code>Symbol</code> token — đúng lại công thức bài 2.2.</p>`,
    ],
    [
      5,
      'Experiment 1 (1/2): register() by hand',
      `<p>Here we write <code>StorageModule.register(o)</code> by hand in fourteen lines. <code>STORAGE_OPTIONS</code> is a <code>Symbol</code> token so it can never collide with another module's string token, and <code>StorageService</code> injects it via <code>@Inject(STORAGE_OPTIONS)</code>.</p><p>Inside <code>register()</code>, we return <code>{ module: StorageModule, providers: [...], exports: [StorageService] }</code>. Every dynamic module you will ever encounter works on this exact foundation.</p>`,
      `<p>Ở đây ta tự viết <code>StorageModule.register(o)</code> bằng tay trong mười bốn dòng. <code>STORAGE_OPTIONS</code> là một <strong>Symbol token</strong> để không bao giờ đụng tên với module khác, còn <code>StorageService</code> nhận cấu hình qua <code>@Inject(STORAGE_OPTIONS)</code>.</p><p>Bên trong <code>register()</code>, ta chỉ trả về <code>{ module: StorageModule, providers: [...], exports: [StorageService] }</code>. Mọi dynamic module bạn gặp về sau đều xây trên đúng nền tảng này.</p>`,
    ],
    [
      6,
      'Experiment 1 (2/2): two configs, two instances',
      `<p>Now two feature modules import the same <code>StorageModule</code> with different options: 2 MB for <code>AvatarModule</code> and 50 MB for <code>ReportModule</code>. The real output proves it: a 9 MB file is rejected by Avatar but accepted by Report, and <code>a.s !== r.s</code> prints <code>true</code>.</p><p>Look at the last output line too: printing the return value of <code>register()</code> confirms a <code>DynamicModule</code> really is just a plain object.</p>`,
      `<p>Giờ hai module tính năng cùng import một <code>StorageModule</code> với cấu hình khác nhau: 2 MB cho <code>AvatarModule</code> và 50 MB cho <code>ReportModule</code>. Output chạy thật chứng minh điều đó: tệp 9 MB bị Avatar từ chối nhưng Report chấp nhận, và <code>a.s !== r.s</code> in ra <code>true</code>.</p><p>Hãy nhìn cả dòng cuối của output: in giá trị trả về của <code>register()</code> cho thấy <code>DynamicModule</code> đúng là một object thường, không hề có phép thuật ẩn nào.</p>`,
    ],
    [
      7,
      'How Nest isolates two register() calls',
      `<p>Why did <code>a.s !== r.s</code> evaluate to <code>true</code>? Because calling <code>StorageModule.register()</code> with different arguments creates two distinct dynamic module records inside Nest's container.</p><p>Each importing feature module gets its own <code>STORAGE_OPTIONS</code> value and its own <code>StorageService</code> instance, so Avatar's strict 2 MB cap can never accidentally overwrite Report's 50 MB cap.</p>`,
      `<p>Vì sao <code>a.s !== r.s</code> lại là <code>true</code>? Bởi vì mỗi lần gọi <code>StorageModule.register()</code> với tham số khác nhau, Nest coi đó là hai bản ghi module riêng biệt trong DI container.</p><p>Nhờ vậy mỗi module tính năng có riêng giá trị <code>STORAGE_OPTIONS</code> và một thực thể <code>StorageService</code> độc lập — giới hạn 2 MB của Avatar không bao giờ làm hỏng giới hạn 50 MB của Report.</p>`,
    ],
    [
      8,
      'Naming conventions: read any NestJS library',
      `<p>Once you learn these four names, you can read the setup line of almost any NestJS package. <code>register</code> gives each importer its own config; <code>forRoot</code> configures something once at the app root (often <code>global: true</code>); <code>forFeature</code> lets a feature module request its own slice; and <code>…Async</code> computes options from another provider like <code>ConfigService</code>.</p><p>Remember that these are community conventions, not special TypeScript keywords — Nest treats every static method returning a <code>DynamicModule</code> the same way.</p>`,
      `<p>Chỉ cần thuộc bốn cái tên này, bạn đọc được dòng cài đặt của gần như mọi thư viện NestJS. <code>register</code> tạo cấu hình riêng cho mỗi lần import; <code>forRoot</code> cấu hình một lần ở gốc ứng dụng (thường bật <code>global: true</code>); <code>forFeature</code> để module tính năng xin phần riêng của mình; còn <code>…Async</code> tính cấu hình từ provider khác như <code>ConfigService</code>.</p><p>Lưu ý đây là quy ước đặt tên cho con người dễ hiểu, không phải từ khoá đặc biệt của trình biên dịch — với Nest, mọi phương thức tĩnh trả về <code>DynamicModule</code> đều như nhau.</p>`,
    ],
    [
      9,
      'Choosing the right pattern',
      `<p>Use this three-branch decision tree when designing your own module. Different limits or timeouts per caller? Pick <code>register</code>. One app-wide connection or mailer? Pick <code>forRoot</code>. One shared root resource plus per-feature slices (like database repositories or message queues)? Pair <code>forRoot</code> with <code>forFeature</code>.</p><p>Then ask one follow-up question: do the options come from environment variables or another service? If yes, add the <code>…Async</code> variant.</p>`,
      `<p>Dùng cây quyết định ba nhánh này mỗi khi tự thiết kế module. Mỗi nơi gọi cần giới hạn hay timeout khác nhau? Chọn <code>register</code>. Một cấu hình dùng chung toàn ứng dụng như gửi thư hay biến môi trường? Chọn <code>forRoot</code>. Một hạ tầng gốc kèm phần cắt riêng cho từng tính năng (như repository theo bảng hay hàng đợi)? Kết hợp <code>forRoot</code> với <code>forFeature</code>.</p><p>Rồi hỏi thêm một câu: cấu hình có cần đọc từ biến môi trường hoặc service khác không? Có thì thêm bản <code>…Async</code>.</p>`,
    ],
    [
      10,
      'Let ConfigurableModuleBuilder write it for you',
      `<p>Writing <code>register</code> by hand is short, but writing <code>forRootAsync</code> by hand — supporting <code>useFactory</code>, <code>inject</code>, <code>imports</code>, and strict TypeScript types — quickly turns into dozens of lines of boilerplate.</p><p>Nest ships <code>ConfigurableModuleBuilder</code> to generate all five pieces automatically: the sync method, the async method, the injection token, the option types, and extra module-level flags via <code>setExtras()</code>.</p>`,
      `<p>Tự viết <code>register</code> thì ngắn, nhưng tự viết <code>forRootAsync</code> — hỗ trợ đủ <code>useFactory</code>, <code>inject</code>, <code>imports</code> và kiểu TypeScript chặt — sẽ tốn hàng chục dòng mã lặp lại.</p><p>Nest cung cấp sẵn <strong>ConfigurableModuleBuilder</strong> để tự động sinh cả năm mảnh ghép: phương thức đồng bộ, phương thức bất đồng bộ, token tiêm tuỳ chọn, kiểu dữ liệu, và các cờ cấp module như <code>isGlobal</code> qua <code>setExtras()</code>.</p>`,
    ],
    [
      11,
      'Experiment 2 (1/2): MailModule with the builder',
      `<p>Look how concise <code>MailModule</code> becomes with <code>ConfigurableModuleBuilder&lt;MailOptions&gt;</code>. Calling <code>.setClassMethodName('forRoot')</code> switches the generated method name from the default <code>register</code> to <code>forRoot</code> and <code>forRootAsync</code>.</p><p><code>.setExtras({ isGlobal: false }, ...)</code> adds an <code>isGlobal</code> option that does not belong inside <code>MailOptions</code> itself, and maps it onto the returned module's <code>global</code> property. Finally, <code>MailModule extends ConfigurableModuleClass</code> with zero hand-written static methods.</p>`,
      `<p>Hãy xem <code>MailModule</code> gọn tới mức nào khi dùng <code>ConfigurableModuleBuilder&lt;MailOptions&gt;</code>. Gọi <code>.setClassMethodName('forRoot')</code> đổi tên phương thức sinh ra từ mặc định <code>register</code> sang <code>forRoot</code> và <code>forRootAsync</code>.</p><p><code>.setExtras({ isGlobal: false }, ...)</code> thêm tuỳ chọn <code>isGlobal</code> nằm ngoài <code>MailOptions</code> và gắn thẳng vào thuộc tính <code>global</code> của module. Cuối cùng, <code>MailModule extends ConfigurableModuleClass</code> mà bạn không phải tự viết một phương thức tĩnh nào.</p>`,
    ],
    [
      12,
      'Experiment 2 (2/2): forRootAsync & fail-fast boot',
      `<p>In <code>AppModule</code>, we wire <code>MailModule.forRootAsync</code> with <code>isGlobal: true</code>, <code>imports: [EnvModule]</code>, and <code>inject: [EnvService]</code>. Notice that <code>SignupModule</code> never imports <code>MailModule</code>, yet <code>SignupService</code> still receives <code>MailService</code> because of <code>isGlobal: true</code>.</p><p>Check both real runs: with <code>SMTP_HOST</code> and <code>SMTP_PORT</code> set, the email sends and we see the generated methods <code>['forRoot', 'forRootAsync']</code>; when either variable is missing, the factory throws and refuses to boot.</p>`,
      `<p>Trong <code>AppModule</code>, ta gọi <code>MailModule.forRootAsync</code> với <code>isGlobal: true</code>, <code>imports: [EnvModule]</code> và <code>inject: [EnvService]</code>. Chú ý <code>SignupModule</code> không hề import <code>MailModule</code> nhưng <code>SignupService</code> vẫn tiêm được <code>MailService</code> nhờ <code>isGlobal: true</code>.</p><p>Xem hai lần chạy thật: khi có đủ <code>SMTP_HOST</code> và <code>SMTP_PORT</code>, thư gửi thành công và danh sách phương thức sinh ra là <code>['forRoot', 'forRootAsync']</code>; còn khi thiếu biến môi trường, factory ném lỗi và chặn ứng dụng khởi động ngay.</p>`,
    ],
    [
      13,
      'How forRootAsync wires options at boot',
      `<p>Follow the boot-time chain left to right: <code>imports: [EnvModule]</code> makes <code>EnvService</code> visible, <code>inject: [EnvService]</code> passes it into <code>useFactory</code>, and the returned <code>MailOptions</code> is stored under <code>MODULE_OPTIONS_TOKEN</code> for <code>MailService</code>.</p><p>Look at the red downward branch: if config is missing, throwing stops the deployment in seconds. That is far better than silently booting and getting a "password reset emails never arrive" bug ticket two days later.</p>`,
      `<p>Hãy lần theo chuỗi khởi động từ trái sang phải: <code>imports: [EnvModule]</code> đưa <code>EnvService</code> vào tầm nhìn, <code>inject: [EnvService]</code> truyền nó vào <code>useFactory</code>, rồi đối tượng <code>MailOptions</code> trả về được nạp vào <code>MODULE_OPTIONS_TOKEN</code> để cấp cho <code>MailService</code>.</p><p>Nhìn nhánh đỏ đi xuống: thiếu cấu hình thì ném lỗi làm quá trình triển khai dừng ngay trong vài giây — tốt hơn rất nhiều so với việc ứng dụng vẫn chạy rồi hai ngày sau mới có phiếu báo lỗi "email đặt lại mật khẩu không bao giờ tới".</p>`,
    ],
    [
      14,
      'Common traps with dynamic modules',
      `<p>Two classic mistakes trip beginners up with <code>forRootAsync</code>. First, listing <code>inject: [EnvService]</code> while forgetting <code>imports: [EnvModule]</code> — Nest throws a DI error because the dynamic module cannot see <code>EnvService</code>. Second, using <code>?? ''</code> or <code>|| 0</code> to hide missing environment variables, which turns a startup error into a silent production outage.</p><p>When writing a <code>DynamicModule</code> manually, also keep the three-field checklist handy: always include <code>module</code>, <code>providers</code>, and <code>exports</code>.</p>`,
      `<p>Có hai cái bẫy kinh điển khi dùng <code>forRootAsync</code>. Thứ nhất là ghi <code>inject: [EnvService]</code> nhưng quên <code>imports: [EnvModule]</code> — Nest sẽ báo lỗi DI vì module động không nhìn thấy <code>EnvService</code>. Thứ hai là dùng <code>?? ''</code> hay <code>|| 0</code> để che biến môi trường bị thiếu, biến một lỗi dễ phát hiện lúc khởi động thành sự cố âm thầm trên production.</p><p>Khi tự viết <code>DynamicModule</code> bằng tay, cũng nhớ kiểm đủ ba trường: <code>module</code>, <code>providers</code> và <code>exports</code>.</p>`,
    ],
    [
      15,
      'Practice: forRoot + forFeature on StorageModule',
      `<p>Time to practice combining <code>forRoot</code> and <code>forFeature</code>. The goal: call <code>StorageModule.forRoot({ goc: '/data', toiDaMB: 20 })</code> once in <code>AppModule</code> as a global module, then let each feature call <code>StorageModule.forFeature('avatar')</code> or <code>forFeature('bao-cao')</code> to get a scoped <code>Kho</code> under its own token.</p><p>Pause and study the diagram: this is the exact architecture behind <code>TypeOrmModule</code> — one global root setup, one token per feature slice.</p>`,
      `<p>Tới phần thực hành kết hợp <code>forRoot</code> và <code>forFeature</code>. Đề bài: gọi <code>StorageModule.forRoot({ goc: '/data', toiDaMB: 20 })</code> một lần ở <code>AppModule</code> với <code>global: true</code>, rồi mỗi module tính năng gọi <code>StorageModule.forFeature('avatar')</code> hay <code>forFeature('bao-cao')</code> để nhận một <code>Kho</code> riêng dưới token riêng.</p><p>Hãy dừng lại nhìn sơ đồ: đây đúng hệt kiến trúc của <code>TypeOrmModule</code> — một thiết lập gốc dùng chung toàn cục, mỗi tính năng một token riêng.</p>`,
    ],
    [
      16,
      'Practice solution & real output',
      `<p>Here is the clean solution and its real output. <code>forRoot</code> sets <code>global: true</code> and exports only the shared root options under the symbol <code>GOC</code>.</p><p>Each <code>forFeature(ten)</code> builds a factory provider under <code>tokenKho(ten)</code> that injects <code>GOC</code> and constructs <code>new Kho(\`\${g.goc}/\${ten}\`, g.toiDaMB)</code>. In the output, Avatar gets <code>/data/avatar</code> and Report gets <code>/data/bao-cao</code>, both inheriting the 20 MB root limit.</p>`,
      `<p>Đây là lời giải gọn gàng cùng kết quả chạy thật. <code>forRoot</code> bật <code>global: true</code> và chỉ export tuỳ chọn gốc qua symbol <code>GOC</code>.</p><p>Mỗi lệnh <code>forFeature(ten)</code> dựng một factory provider gắn với <code>tokenKho(ten)</code>, tiêm <code>GOC</code> vào rồi tạo <code>new Kho(\`\${g.goc}/\${ten}\`, g.toiDaMB)</code>. Trong output, Avatar nhận <code>/data/avatar</code> còn Report nhận <code>/data/bao-cao</code>, cả hai đều thừa hưởng giới hạn gốc 20 MB.</p>`,
    ],
    [
      17,
      'Key terms & on the job',
      `<p>Review the four core terms from this lesson: <code>DynamicModule</code>, <code>forRoot / forFeature</code>, <code>…Async</code>, and <code>MODULE_OPTIONS_TOKEN</code>.</p><p>On the job, custom dynamic modules usually live in a company's shared monorepo libraries — an internal HTTP client, a mail module, or an S3 wrapper shared across services. The library author needs every detail in this lesson; app developers only need to read <code>forRootAsync</code> in <code>AppModule</code> and know which factory raised a boot error.</p>`,
      `<p>Cùng ôn nhanh bốn thuật ngữ cốt lõi của bài: <code>DynamicModule</code>, <code>forRoot / forFeature</code>, <code>…Async</code> và <code>MODULE_OPTIONS_TOKEN</code>.</p><p>Khi đi làm thật, dynamic module tự viết thường nằm trong thư viện dùng chung của công ty trong monorepo — như client gọi dịch vụ nội bộ, module gửi thư hay module lưu S3 cho nhiều dịch vụ cùng xài. Người viết thư viện cần trọn vẹn bài này; người dùng nó chỉ cần đọc được dòng <code>forRootAsync</code> ở <code>AppModule</code> và lần ra lỗi khởi động đến từ factory nào.</p>`,
    ],
    [
      18,
      'Check yourself',
      `<p>Three quick self-check questions before wrapping up: why two <code>register()</code> calls created two different <code>StorageService</code> instances, how <code>register</code> / <code>forRoot</code> / <code>forFeature</code> / <code>…Async</code> differ, and why throwing on missing env vars in <code>forRootAsync</code> beats using fallback defaults.</p><p>Pause and answer each one in your own words before reading the green box.</p>`,
      `<p>Ba câu tự kiểm nhanh trước khi khép lại bài: vì sao hai lần gọi <code>register()</code> tạo ra hai thực thể <code>StorageService</code> khác nhau, bốn kiểu <code>register</code> / <code>forRoot</code> / <code>forFeature</code> / <code>…Async</code> khác nhau chỗ nào, và vì sao nên ném lỗi khi thiếu biến môi trường trong <code>forRootAsync</code> thay vì gán giá trị mặc định.</p><p>Hãy dừng lại tự trả lời bằng lời của mình rồi mới đối chiếu hộp màu xanh.</p>`,
    ],
    [
      19,
      'Summary',
      `<p>To sum up: a dynamic module is just a static method returning the same fields as <code>@Module</code>. Follow the naming conventions (<code>register</code>, <code>forRoot</code>, <code>forFeature</code>, <code>…Async</code>), let <code>ConfigurableModuleBuilder</code> generate the boilerplate, and always throw in your options factory to fail fast on bad config.</p><p>In Chapter 5, you will put this straight to work with schema-validated <code>ConfigModule.forRoot()</code>.</p>`,
      `<p>Tóm gọn lại: dynamic module chỉ là một phương thức tĩnh trả về đúng các trường của <code>@Module</code>. Hãy nắm quy ước <code>register</code>, <code>forRoot</code>, <code>forFeature</code>, <code>…Async</code>, để <code>ConfigurableModuleBuilder</code> sinh giúp phần lặp lại, và luôn ném lỗi trong options factory để chặn cấu hình sai ngay lúc khởi động.</p><p>Tới Chương 5, bạn sẽ áp dụng thẳng kiến thức này với <code>ConfigModule.forRoot()</code> kèm schema kiểm tra biến môi trường.</p>`,
    ],
  ],
);
