/**
 * Azure DevOps: đề PT3. Soạn 25/12/2026 từ bài học của khoá (chương 9 tới 12), mọi lời giải mẫu chạy thật, có lượt giải độc lập không thấy đáp án.
 * Đáp án đúng viết ĐẦU TIÊN, khoaExam() xáo theo nội dung. `sai` = bài làm sai mẫu phải ra output khác, `dung` = cách đúng khác phải ra output như lời giải.
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/AZURE-DEVOPS-PT3.mjs --apply
 */
import { khoaExam } from './_lib/khoa-exam-kit.mjs';

export default khoaExam({
 "slug": "azure-devops",
 "ten": [
  "Azure DevOps",
  "Azure DevOps"
 ],
 "ngon": "bash",
 "may": [
  "Bash with awk, sed, grep, sort, cut and tr; no cluster and no cloud account needed",
  "Bash cùng awk, sed, grep, sort, cut, tr; không cần cụm máy hay tài khoản đám mây"
 ],
 "duoi": ".sh",
 "lenh": "bash Q1.sh",
 "loai": "PT",
 "thuTu": 3,
 "ma": "PT3",
 "tu": 9,
 "den": 12,
 "tenEn": "Azure Pipelines, IaC, Career Readiness, and Operations",
 "tenVi": "Azure Pipelines, hạ tầng bằng mã, phỏng vấn và vận hành",
 "moTaEn": "This exam tests practical skills across Azure Pipelines, GitHub Actions OIDC, Bicep and Terraform IaC pipelines, career/portfolio evidence, and LabFlow operations. You will diagnose YAML, RBAC, and deployment scenarios and write two POSIX-compatible Bash audit functions.",
 "moTaVi": "Đề kiểm tra kỹ năng thực hành về Azure Pipelines, GitHub Actions OIDC, pipeline Bicep và Terraform, hồ sơ phỏng vấn và vận hành LabFlow. Bạn sẽ xử lý các tình huống YAML, phân quyền, triển khai và viết hai hàm Bash chuẩn POSIX để soát vận hành.",
 "cau": [
  {
   "ch": 9,
   "nguon": "azd-9-2-yaml",
   "en": "An Azure Pipelines YAML file contains the following snippet:<pre><code>variables:\n  - name: imgTag\n    value: draft\nsteps:\n  - bash: echo \"##vso[task.setvariable variable=imgTag]sha-9f3a\"\n  - script: |\n      echo \"A=${{ variables.imgTag }}\"\n      echo \"B=$(imgTag)\"</code></pre>What does the second step print, and why?",
   "vi": "Một tệp YAML của Azure Pipelines có đoạn sau:<pre><code>variables:\n  - name: imgTag\n    value: draft\nsteps:\n  - bash: echo \"##vso[task.setvariable variable=imgTag]sha-9f3a\"\n  - script: |\n      echo \"A=${{ variables.imgTag }}\"\n      echo \"B=$(imgTag)\"</code></pre>Bước thứ hai in ra gì, và vì sao?",
   "pa": [
    [
     "It prints <code>A=draft</code> and <code>B=sha-9f3a</code> because <code>${{ }}</code> expands at compile time before step 1 runs, while <code>$( )</code> expands right before step 2.",
     "Nó in <code>A=draft</code> và <code>B=sha-9f3a</code> vì <code>${{ }}</code> được thay lúc biên dịch trước khi bước 1 chạy, còn <code>$( )</code> thay ngay trước bước 2."
    ],
    [
     "It prints <code>A=sha-9f3a</code> and <code>B=sha-9f3a</code> because both template expressions and macro syntax read the latest value written by <code>task.setvariable</code>.",
     "Nó in <code>A=sha-9f3a</code> và <code>B=sha-9f3a</code> vì cả biểu thức template lẫn cú pháp macro đều đọc giá trị mới nhất do <code>task.setvariable</code> đặt."
    ],
    [
     "It prints <code>A=draft</code> and <code>B=draft</code> because <code>task.setvariable</code> without <code>isOutput=true</code> never updates a variable for later steps in the same job.",
     "Nó in <code>A=draft</code> và <code>B=draft</code> vì <code>task.setvariable</code> mà thiếu cờ <code>isOutput=true</code> sẽ không cập nhật biến cho các bước sau trong cùng job."
    ],
    [
     "It prints <code>A=</code> and <code>B=sha-9f3a</code> because <code>${{ variables.imgTag }}</code> cannot read variables declared in the list form under <code>variables:</code>.",
     "Nó in <code>A=</code> và <code>B=sha-9f3a</code> vì <code>${{ variables.imgTag }}</code> không đọc được biến khai báo theo dạng danh sách ở dưới khối <code>variables:</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Template expressions (<code>${{ }}</code>) are evaluated at compile time before any step runs, so <code>${{ variables.imgTag }}</code> stays <code>draft</code>. Macro syntax (<code>$(imgTag)</code>) expands right before each step executes and picks up the runtime update from <code>task.setvariable</code>. The third option confuses intra-job updates with cross-job outputs: <code>isOutput=true</code> is only required to pass a variable to a different job.",
   "gtVi": "Biểu thức template (<code>${{ }}</code>) được thay ngay lúc biên dịch trước khi bước nào chạy, nên <code>${{ variables.imgTag }}</code> giữ nguyên giá trị <code>draft</code>. Cú pháp macro (<code>$(imgTag)</code>) thay ngay trước mỗi bước nên nhận được giá trị mới từ <code>task.setvariable</code>. Phương án ba nhầm giữa cập nhật trong cùng job với truyền sang job khác: <code>isOutput=true</code> chỉ cần khi truyền biến sang job khác."
  },
  {
   "ch": 9,
   "nguon": "azd-9-3-agent",
   "en": "Your team installs <code>postgresql-client</code> on an already-running Linux self-hosted agent VM inside a private VNet so <code>MigrateDb</code> can reach a private PostgreSQL server. The pipeline specifies:<pre><code>pool:\n  name: labflow-vnet\n  demands:\n    - Agent.OS -equals Linux\n    - psql</code></pre>The job stays queued even though the agent is Online and idle. The network team also asks whether inbound port 443 must be opened on the subnet NSG so Azure DevOps can push jobs to the VM. What is the right diagnosis?",
   "vi": "Đội bạn cài thêm <code>postgresql-client</code> lên một VM agent tự host Linux đang chạy sẵn trong VNet riêng để job <code>MigrateDb</code> kết nối được tới PostgreSQL riêng tư. Pipeline khai báo:<pre><code>pool:\n  name: labflow-vnet\n  demands:\n    - Agent.OS -equals Linux\n    - psql</code></pre>Job vẫn nằm chờ dù agent đang Online và rảnh. Nhóm mạng cũng hỏi có cần mở cổng vào 443 trên NSG của subnet để Azure DevOps đẩy job xuống VM không. Chẩn đoán nào đúng?",
   "pa": [
    [
     "Add <code>psql</code> as a user capability in the pool UI (restarting only rescans built-in tools and env vars), and keep inbound port 443 closed because the agent polls outbound over HTTPS.",
     "Thêm user capability tên <code>psql</code> trong pool (khởi động lại chỉ quét biến môi trường và công cụ có sẵn), và giữ đóng cổng vào 443 vì agent chủ động gọi HTTPS ra ngoài."
    ],
    [
     "Open inbound HTTPS port 443 from Azure DevOps on the subnet NSG so the server can dispatch the queued job, and re-run <code>config.sh --replace</code> because capabilities never update on restart.",
     "Mở cổng vào HTTPS 443 từ Azure DevOps trên NSG của subnet để dịch vụ đẩy job đang chờ xuống, và chạy lại <code>config.sh --replace</code> vì khởi động lại không cập nhật capabilities."
    ],
    [
     "Change the demand from <code>psql</code> to <code>psql -equals true</code> because Azure Pipelines rejects exists-style demands, and attach a public IP to the agent VM so it can receive callbacks.",
     "Đổi demand từ <code>psql</code> sang <code>psql -equals true</code> vì Azure Pipelines không chấp nhận demand dạng kiểm tồn tại, và gắn IP công khai cho VM để nhận kết quả gọi ngược."
    ],
    [
     "Switch the job pool to <code>vmImage: ubuntu-24.04</code> and connect it to the VNet over VPN, because self-hosted Linux agents only evaluate <code>Agent.OS</code> demands and ignore custom tools.",
     "Chuyển pool của job sang <code>vmImage: ubuntu-24.04</code> rồi nối vào VNet qua VPN, vì agent Linux tự host chỉ kiểm demand <code>Agent.OS</code> chứ không kiểm công cụ cài thêm."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Self-hosted agents only scan capabilities at startup, and Linux agents only auto-detect environment variables plus a fixed set of built-in tools—not <code>psql</code>. Therefore, you must add a user capability named <code>psql</code> in the pool UI (or export an environment variable named <code>psql</code> and restart the agent) to satisfy the exists-style demand. No inbound ports are needed because the agent initiates outbound HTTPS connections to poll for jobs. Opening inbound port 443 misunderstands Azure DevOps's pull architecture and unnecessarily widens network exposure.",
   "gtVi": "Agent tự host chỉ quét capabilities lúc khởi động, và agent Linux chỉ tự phát hiện biến môi trường cùng một tập phần mềm định sẵn—không có <code>psql</code>. Vì vậy, cần thêm một user capability tên <code>psql</code> trong giao diện pool (hoặc khai biến môi trường <code>psql</code> rồi khởi động lại agent) để thoả demand dạng tồn tại. Không cần mở cổng vào vì agent luôn chủ động mở kết nối HTTPS ra ngoài để hỏi việc. Mở cổng vào 443 là hiểu sai cơ chế kéo (pull) và tự mở rộng bề mặt mạng không cần thiết."
  },
  {
   "ch": 9,
   "nguon": "azd-9-4-service-connection",
   "en": "Your team converts <code>sc-labflow-prod</code> from a client secret to workload identity federation. The backing managed identity still holds <code>Contributor</code> at the subscription scope, and \"Grant access permission to all pipelines\" remains checked. A teammate argues that removing the client secret makes production safe from rogue pipelines in the project. What is wrong with that claim?",
   "vi": "Đội bạn chuyển service connection <code>sc-labflow-prod</code> từ client secret sang workload identity federation. Managed identity đứng sau nó vẫn giữ role <code>Contributor</code> ở cả subscription, và ô \"Grant access permission to all pipelines\" vẫn đang bật. Một đồng đội cho rằng bỏ client secret xong là production đã an toàn trước các pipeline lạ trong project. Nhận định đó sai ở đâu?",
   "pa": [
    [
     "Federation removes stored secrets, but any project pipeline can still invoke <code>sc-labflow-prod</code> across every resource group; restrict pipeline permissions, add checks, and narrow RBAC to prod.",
     "Federation chỉ bỏ bí mật lưu lâu, còn mọi pipeline trong project vẫn gọi được <code>sc-labflow-prod</code> trên cả subscription; cần khoá từng pipeline, thêm check và thu hẹp RBAC về nhóm prod."
    ],
    [
     "Federation still stores a rotated client secret inside Azure DevOps for 100 days, so any pipeline user can read it from the Library page unless you convert the identity to an app registration with a certificate.",
     "Federation vẫn lưu một client secret tự xoay trong Azure DevOps suốt 100 ngày, nên mọi người dùng pipeline đều đọc được ở trang Library trừ khi bạn chuyển danh tính sang app registration dùng chứng chỉ."
    ],
    [
     "Subscription-level <code>Contributor</code> blocks federated token exchange in Entra ID because workload identity federation only works when RBAC is assigned directly on individual resources instead of parent scopes.",
     "Role <code>Contributor</code> ở cấp subscription sẽ chặn bước đổi token liên kết trên Entra ID vì workload identity federation chỉ hoạt động khi RBAC được gán trực tiếp lên từng tài nguyên thay vì scope cha."
    ],
    [
     "Removing the client secret disables Approvals and checks on the service connection, so you must move branch checks into the YAML <code>condition:</code> block to stop feature branches from deploying.",
     "Bỏ client secret sẽ vô hiệu hoá Approvals and checks trên service connection, nên bạn phải chuyển kiểm tra nhánh vào khối <code>condition:</code> của YAML để chặn các nhánh tính năng deploy."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Service connection security has three independent layers: who can use the connection in Azure DevOps (pipeline permissions and checks), what the identity can do in Azure (RBAC role and scope), and token validation in Entra ID. Federation fixes stored-secret risk, not overly broad access. Leaving open access enabled with subscription-wide Contributor still lets any test pipeline touch every environment.",
   "gtVi": "Bảo mật service connection gồm ba lớp độc lập: ai dùng được connection trong Azure DevOps (pipeline permissions và checks), danh tính làm được gì ở Azure (role và scope RBAC), và token có hợp lệ ở Entra ID không. Federation chỉ giải quyết rủi ro lưu bí mật sống lâu, không thu hẹp quyền dùng hay phạm vi tác động. Để mở cho mọi pipeline kèm Contributor cả subscription vẫn cho phép một pipeline thử nghiệm đụng mọi môi trường."
  },
  {
   "ch": 9,
   "nguon": "azd-9-5-environment",
   "en": "To prevent two production releases from overwriting each other when PRs merge back to back, a developer adds <code>lockBehavior: sequential</code> to stage <code>DeployProd</code> in <code>azure-pipelines.yml</code> without changing the <code>labflow-production</code> environment in the Azure DevOps UI. The next day, two runs still deploy to production simultaneously. Why did locking not happen?",
   "vi": "Để tránh hai bản phát hành production đè lên nhau khi hai PR gộp sát giờ, một lập trình viên thêm dòng <code>lockBehavior: sequential</code> vào stage <code>DeployProd</code> trong <code>azure-pipelines.yml</code> mà không chỉnh gì ở environment <code>labflow-production</code> trên giao diện Azure DevOps. Hôm sau, hai lượt chạy vẫn deploy lên production cùng lúc. Vì sao cơ chế khoá không chạy?",
   "pa": [
    [
     "<code>lockBehavior</code> in YAML only chooses queue behavior once locking is enabled; you must also add the <code>Exclusive lock</code> check on the <code>labflow-production</code> environment in Approvals and checks.",
     "<code>lockBehavior</code> trong YAML chỉ chọn cách xếp hàng khi khoá đã bật; bạn vẫn phải thêm check <code>Exclusive lock</code> cho environment <code>labflow-production</code> ở mục Approvals and checks."
    ],
    [
     "<code>lockBehavior: sequential</code> is only honored when declared at the top of the pipeline file; placing it on an individual stage makes Azure Pipelines fall back to unlimited parallel deployments.",
     "<code>lockBehavior: sequential</code> chỉ có tác dụng khi khai báo ở đầu tệp pipeline; đặt ở từng stage riêng lẻ sẽ khiến Azure Pipelines quay về chế độ cho deploy song song không giới hạn."
    ],
    [
     "<code>sequential</code> only queues runs from the same branch and ignores manual runs; switching to <code>lockBehavior: runLatest</code> in YAML enables mutual exclusion without touching environment settings.",
     "Giá trị <code>sequential</code> chỉ xếp hàng các lần chạy cùng nhánh và bỏ qua lần chạy tay; đổi sang <code>lockBehavior: runLatest</code> trong YAML sẽ tự bật khoá loại trừ mà không cần chỉnh environment."
    ],
    [
     "Exclusive locking is only supported for Kubernetes and VirtualMachine environments; App Service environments have no resources attached, so Azure Pipelines ignores all checks configured on them.",
     "Khoá loại trừ chỉ hỗ trợ environment có tài nguyên Kubernetes hoặc VirtualMachine; environment cho App Service không gắn tài nguyên nên Azure Pipelines bỏ qua toàn bộ check trên đó."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Exclusive locking consists of two parts in two places: adding the <code>Exclusive lock</code> check on the environment (or protected resource) in the UI, and optionally setting <code>lockBehavior</code> (<code>runLatest</code> by default, or <code>sequential</code>) at the pipeline or stage level in YAML. Setting <code>lockBehavior</code> alone does nothing until the check exists. App Service environments still enforce all approvals and checks even without attached VM or Kubernetes resources.",
   "gtVi": "Khoá loại trừ gồm hai nửa ở hai nơi: bật check <code>Exclusive lock</code> trên environment trong giao diện web, và khai <code>lockBehavior</code> (mặc định <code>runLatest</code>, hoặc <code>sequential</code>) ở cấp pipeline hoặc stage trong YAML. Chỉ ghi <code>lockBehavior</code> khi chưa bật check thì không có gì để khoá. Phương án bốn cũng sai vì environment dùng cho App Service vẫn áp đầy đủ approvals và checks dù không gắn tài nguyên VM hay Kubernetes."
  },
  {
   "ch": 9,
   "nguon": "azd-9-7-bao-mat-pipeline",
   "en": "A deployment job contains the steps below. The Key Vault stores <code>db-url</code> along with 20 other production secrets, and <code>migrate.sh</code> reads <code>$DB_URL</code>:<pre><code>steps:\n  - task: ThirdPartyScan@1\n  - task: AzureKeyVault@2\n    inputs:\n      azureSubscription: sc-labflow-prod\n      KeyVaultName: kv-labflow-prod\n      SecretsFilter: '*'\n      RunAsPreJob: true\n  - script: ./scripts/migrate.sh</code></pre>Which TWO changes fix both the missing variable at runtime and the secret over-exposure? (Choose TWO)",
   "vi": "Một deployment job gồm các bước sau. Key Vault chứa <code>db-url</code> cùng 20 bí mật production khác, còn <code>migrate.sh</code> đọc biến môi trường <code>$DB_URL</code>:<pre><code>steps:\n  - task: ThirdPartyScan@1\n  - task: AzureKeyVault@2\n    inputs:\n      azureSubscription: sc-labflow-prod\n      KeyVaultName: kv-labflow-prod\n      SecretsFilter: '*'\n      RunAsPreJob: true\n  - script: ./scripts/migrate.sh</code></pre>Chọn HAI thay đổi sửa được cả lỗi thiếu biến lúc chạy lẫn rủi ro lộ thừa bí mật? (Chọn HAI)",
   "pa": [
    [
     "Map <code>DB_URL: $(db-url)</code> in the <code>env:</code> block of the <code>./scripts/migrate.sh</code> step, because secret variables are not automatically exposed as script environment variables.",
     "Ánh xạ <code>DB_URL: $(db-url)</code> trong khối <code>env:</code> của bước <code>./scripts/migrate.sh</code>, vì biến bí mật không tự động đi vào biến môi trường của script."
    ],
    [
     "Set <code>SecretsFilter: 'db-url'</code> and remove <code>RunAsPreJob: true</code> so unrelated vault secrets are not downloaded and <code>ThirdPartyScan@1</code> cannot access them.",
     "Đặt <code>SecretsFilter: 'db-url'</code> và bỏ <code>RunAsPreJob: true</code> để không kéo thừa các bí mật khác và ngăn <code>ThirdPartyScan@1</code> chạm vào bí mật."
    ],
    [
     "Pass <code>$(db-url)</code> directly as a CLI argument <code>./scripts/migrate.sh \"$(db-url)\"</code> so it stays hidden from process listings and agent logs.",
     "Truyền thẳng <code>$(db-url)</code> làm tham số dòng lệnh <code>./scripts/migrate.sh \"$(db-url)\"</code> để nó không hiện trong danh sách tiến trình và nhật ký agent."
    ],
    [
     "Move the value of <code>db-url</code> into a top-level YAML <code>variables:</code> entry with <code>isSecret: true</code> so every step can read <code>$DB_URL</code> safely.",
     "Đưa giá trị <code>db-url</code> vào khối <code>variables:</code> ở đầu YAML kèm cờ <code>isSecret: true</code> để mọi bước trong job đều đọc được <code>$DB_URL</code> an toàn."
    ],
    [
     "Keep <code>RunAsPreJob: true</code> and print <code>echo \"$DB_URL\" | base64</code> before running the migration, relying on Azure Pipelines to mask transformed secret values.",
     "Giữ nguyên <code>RunAsPreJob: true</code> và in <code>echo \"$DB_URL\" | base64</code> trước khi migrate vì Azure Pipelines tự động che cả chuỗi bí mật đã biến đổi."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Unlike plain variables, secret variables (including those fetched by <code>AzureKeyVault@2</code>) must be explicitly mapped through <code>env:</code> on the step that needs them. Narrowing <code>SecretsFilter</code> to <code>'db-url'</code> and keeping <code>RunAsPreJob</code> false prevents fetching unrelated secrets and stops earlier tasks like <code>ThirdPartyScan@1</code> from reading them. Passing secrets on the command line or echoing base64-encoded secrets is unsafe because command arguments can leak and log masking is only best-effort for exact matches.",
   "gtVi": "Khác biến thường, biến bí mật (kể cả bí mật lấy bằng <code>AzureKeyVault@2</code>) không tự vào môi trường script mà phải map tường minh qua <code>env:</code> ở đúng bước cần. Thu hẹp <code>SecretsFilter</code> còn <code>'db-url'</code> và tắt <code>RunAsPreJob</code> giúp tránh kéo thừa 20 bí mật khác và chặn <code>ThirdPartyScan@1</code> tiếp cận chúng. Truyền bí mật trên dòng lệnh hay in dạng base64 đều nguy hiểm vì tham số dòng lệnh dễ lộ và che log chỉ cố gắng che chuỗi trùng nguyên văn."
  },
  {
   "ch": 9,
   "nguon": "azd-9-8-github-actions-azure",
   "en": "A team adds OIDC login to a private GitHub repository workflow:<pre><code>permissions:\n  contents: read\njobs:\n  deploy-staging:\n    runs-on: ubuntu-latest\n    environment: staging\n    permissions:\n      id-token: write\n    steps:\n      - uses: actions/checkout@v4\n      - uses: azure/login@v3\n        with:\n          client-id: ${{ secrets.AZURE_CLIENT_ID }}\n          tenant-id: ${{ secrets.AZURE_TENANT_ID }}\n          subscription-id: ${{ secrets.AZURE_SUBSCRIPTION_ID }}</code></pre>When the workflow runs, <code>actions/checkout@v4</code> fails with a repository permission error before <code>azure/login@v3</code> even starts. What caused this?",
   "vi": "Một đội thêm đăng nhập OIDC vào workflow của kho GitHub riêng tư:<pre><code>permissions:\n  contents: read\njobs:\n  deploy-staging:\n    runs-on: ubuntu-latest\n    environment: staging\n    permissions:\n      id-token: write\n    steps:\n      - uses: actions/checkout@v4\n      - uses: azure/login@v3\n        with:\n          client-id: ${{ secrets.AZURE_CLIENT_ID }}\n          tenant-id: ${{ secrets.AZURE_TENANT_ID }}\n          subscription-id: ${{ secrets.AZURE_SUBSCRIPTION_ID }}</code></pre>Khi workflow chạy, bước <code>actions/checkout@v4</code> lỗi thiếu quyền đọc kho trước cả khi <code>azure/login@v3</code> bắt đầu. Nguyên nhân là gì?",
   "pa": [
    [
     "Declaring <code>permissions:</code> on <code>deploy-staging</code> overrides the workflow block and resets every unlisted scope—including <code>contents</code>—to <code>none</code>; add <code>contents: read</code> inside the job.",
     "Khai báo khối <code>permissions:</code> ở job <code>deploy-staging</code> sẽ ghi đè khối cấp workflow và đưa mọi quyền không liệt kê—kể cả <code>contents</code>—về <code>none</code>; cần thêm <code>contents: read</code> vào trong job."
    ],
    [
     "Setting <code>id-token: write</code> disables <code>GITHUB_TOKEN</code> repository access on private repos, so you must store a personal access token in secrets and pass it to <code>actions/checkout@v4</code>.",
     "Bật <code>id-token: write</code> sẽ vô hiệu hoá quyền đọc kho của <code>GITHUB_TOKEN</code> trên kho riêng tư, nên bạn phải tạo personal access token lưu vào secrets rồi truyền cho <code>actions/checkout@v4</code>."
    ],
    [
     "<code>actions/checkout@v4</code> must run after <code>azure/login@v3</code> because OIDC authentication requires the Azure CLI context to initialize the workspace directory first.",
     "<code>actions/checkout@v4</code> phải đặt sau bước <code>azure/login@v3</code> vì xác thực OIDC cần ngữ cảnh của Azure CLI khởi tạo thư mục làm việc trước khi tải mã nguồn."
    ],
    [
     "Setting <code>environment: staging</code> removes <code>contents: read</code> unless you upgrade the repository to GitHub Enterprise and configure Required reviewers on the environment.",
     "Khai báo <code>environment: staging</code> sẽ gỡ quyền <code>contents: read</code> trừ khi bạn nâng kho lên gói GitHub Enterprise và cấu hình Required reviewers cho environment đó."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In GitHub Actions, specifying a job-level <code>permissions:</code> block replaces the workflow-level permissions instead of merging with them, setting all unlisted scopes to <code>none</code>. Adding <code>contents: read</code> alongside <code>id-token: write</code> restores checkout access without granting OIDC permissions to other jobs like <code>build</code>. GitHub Enterprise is only needed for environment protection rules like Required reviewers on private repos, not for <code>contents: read</code>.",
   "gtVi": "Trong GitHub Actions, khi một job tự khai khối <code>permissions:</code>, nó thay thế hoàn toàn khối ở cấp workflow và đặt mọi quyền không nêu tên về <code>none</code>. Thêm lại <code>contents: read</code> bên cạnh <code>id-token: write</code> trong job sẽ sửa lỗi mà vẫn giữ quyền OIDC hẹp ở đúng job deploy. Gói GitHub Enterprise chỉ liên quan đến luật bảo vệ environment như Required reviewers cho kho riêng tư, không liên quan đến quyền <code>contents: read</code>."
  },
  {
   "ch": 10,
   "nguon": "azd-10-1-bicep",
   "en": "A developer edits <code>main.bicep</code> for a live resource group: (1) they redeclare an existing production storage account with <code>tags: { costCenter: 'ops' }</code> while omitting its existing <code>owner</code> and <code>env</code> tags, assuming default <code>Incremental</code> mode merges properties; and (2) they delete a retired VM block from <code>main.bicep</code>, expecting <code>Incremental</code> mode to remove it. What happens when they deploy in <code>Incremental</code> mode?",
   "vi": "Một lập trình viên sửa <code>main.bicep</code> cho một resource group đang chạy: (1) khai báo lại storage account production với <code>tags: { costCenter: 'ops' }</code> nhưng bỏ qua hai tag <code>owner</code> và <code>env</code> đang có vì nghĩ chế độ <code>Incremental</code> mặc định chỉ gộp thuộc tính; và (2) xoá khối VM cũ khỏi <code>main.bicep</code> để chế độ <code>Incremental</code> tự xoá nó. Chuyện gì xảy ra khi triển khai ở chế độ <code>Incremental</code>?",
   "pa": [
    [
     "ARM replaces the storage account's tags—removing the omitted <code>owner</code> and <code>env</code> tags (Incremental is per-resource)—while the removed VM stays untouched.",
     "ARM thay thế toàn bộ tag của storage account—làm mất hai tag <code>owner</code>, <code>env</code> bị bỏ sót (Incremental theo tài nguyên)—còn VM bị bỏ khỏi mã vẫn nguyên."
    ],
    [
     "ARM merges <code>costCenter</code> onto the storage account while keeping <code>owner</code> and <code>env</code> intact, and deletes the retired VM because it no longer appears in <code>main.bicep</code>.",
     "ARM chỉ gộp thêm tag <code>costCenter</code> vào storage account mà giữ nguyên <code>owner</code> và <code>env</code>, đồng thời tự xoá VM cũ vì khối khai báo đó không còn trong <code>main.bicep</code>."
    ],
    [
     "ARM keeps both the existing <code>owner</code>/<code>env</code> tags and the retired VM untouched, because <code>Incremental</code> mode never removes either resources or existing properties.",
     "ARM giữ nguyên cả hai tag <code>owner</code>/<code>env</code> đang có lẫn VM cũ không đụng tới, vì chế độ <code>Incremental</code> không bao giờ xoá bất kỳ tài nguyên hay thuộc tính nào."
    ],
    [
     "Bicep compilation fails before ARM runs because <code>main.bicep</code> cannot modify an existing storage account unless the resource is marked with the <code>existing</code> keyword.",
     "Quá trình biên dịch Bicep báo lỗi trước khi gửi tới ARM vì <code>main.bicep</code> không thể sửa một storage account đã tồn tại trừ khi khai báo kèm từ khoá <code>existing</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Incremental mode is incremental at the resource level, not the property level: redeclaring an existing resource sends a full PUT definition, so declaring only <code>costCenter</code> replaces the storage account's <code>tags</code> map and drops the omitted <code>owner</code> and <code>env</code> tags, whereas omitting a separate VM resource block leaves that VM untouched in Azure. To manage lifecycle deletion safely without <code>--mode Complete</code>, use Azure deployment stacks. The <code>existing</code> keyword is only for referencing a resource read-only without redeploying it.",
   "gtVi": "Chế độ Incremental chỉ tăng dần ở mức tài nguyên chứ không phải mức thuộc tính: khai báo lại một tài nguyên đã có sẽ gửi toàn bộ định nghĩa PUT, nên chỉ ghi <code>costCenter</code> sẽ thay cả bảng <code>tags</code> của storage account và làm mất <code>owner</code>, <code>env</code> bị bỏ sót; trong khi bỏ hẳn khối VM khỏi tệp thì VM đó vẫn nằm nguyên trên Azure. Nếu muốn quản lý việc dọn tài nguyên bỏ khỏi mẫu an toàn thay cho <code>--mode Complete</code>, hãy dùng deployment stacks. Từ khoá <code>existing</code> chỉ để tham chiếu tài nguyên có sẵn mà không triển khai lại."
  },
  {
   "ch": 10,
   "nguon": "azd-10-1-bicep",
   "en": "To pass a database admin password into Bicep, a teammate declares <code>@secure() param dbPass string</code>, puts the real password in <code>prod.bicepparam</code> (committed to Git), and adds:<pre><code>output connInfo string = 'Host=pg;Password=${dbPass}'</code></pre>They say <code>@secure()</code> hides the secret everywhere. Why is this unsafe, and how should you fix it?",
   "vi": "Để truyền mật khẩu quản trị CSDL vào Bicep, một đồng đội khai <code>@secure() param dbPass string</code>, ghi mật khẩu thật vào tệp <code>prod.bicepparam</code> (commit lên Git), rồi thêm dòng:<pre><code>output connInfo string = 'Host=pg;Password=${dbPass}'</code></pre>Họ nói <code>@secure()</code> sẽ che bí mật ở mọi nơi. Cách này mất an toàn ở đâu, và sửa thế nào?",
   "pa": [
    [
     "<code>prod.bicepparam</code> is plaintext in Git and <code>@secure()</code> ignores derived strings and outputs; fetch via <code>az.getSecret(...)</code> and drop secret outputs.",
     "<code>prod.bicepparam</code> là chữ thường trong Git và <code>@secure()</code> không che chuỗi suy ra hay <code>output</code>; dùng <code>az.getSecret(...)</code> và bỏ bí mật khỏi <code>output</code>."
    ],
    [
     "<code>@secure()</code> only works with JSON <code>.parameters.json</code> files and is ignored by <code>.bicepparam</code>; converting <code>prod.bicepparam</code> back to JSON hides both the parameter file and the output string.",
     "<code>@secure()</code> chỉ hoạt động với tệp JSON <code>.parameters.json</code> và bị bỏ qua trên <code>.bicepparam</code>; đổi ngược <code>prod.bicepparam</code> sang JSON sẽ che được cả tệp tham số lẫn chuỗi đầu ra."
    ],
    [
     "Deployment outputs are encrypted automatically by ARM, so the only flaw is committing <code>prod.bicepparam</code>; adding <code>@secure()</code> onto the <code>output</code> line makes the whole setup safe.",
     "Các <code>output</code> triển khai đều được ARM tự động mã hoá, nên lỗi duy nhất là commit tệp <code>prod.bicepparam</code>; chỉ cần gắn thêm <code>@secure()</code> lên dòng <code>output</code> là toàn bộ cấu hình an toàn."
    ],
    [
     "<code>az.getSecret(...)</code> requires switching the Key Vault from Azure RBAC to access policies and committing the secret value as a fallback default inside <code>main.bicep</code>.",
     "Hàm <code>az.getSecret(...)</code> bắt buộc chuyển Key Vault từ Azure RBAC sang access policy và phải ghi sẵn giá trị mật khẩu làm mặc định dự phòng trong <code>main.bicep</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Parameter files (<code>.bicepparam</code> or JSON) store values in plain text, so committing passwords exposes them in Git history. Moreover, <code>@secure()</code> only prevents the exact parameter value from being logged—derived values such as concatenated strings and deployment outputs are still exposed (which Bicep's linter flags via <code>outputs-should-not-contain-secrets</code>). Reference Key Vault with <code>az.getSecret(...)</code> (with <code>enabledForTemplateDeployment</code> enabled) and never emit secrets in outputs.",
   "gtVi": "Tệp tham số (cả <code>.bicepparam</code> lẫn JSON) đều lưu giá trị dạng chữ thường nên commit mật khẩu là lộ vào lịch sử Git. Thêm nữa, <code>@secure()</code> chỉ che đúng giá trị tham số gốc chứ không che chuỗi suy ra khi nối chuỗi hay giá trị nằm trong <code>output</code> (linter Bicep cảnh báo qua luật <code>outputs-should-not-contain-secrets</code>). Cách đúng là tham chiếu Key Vault bằng <code>az.getSecret(...)</code> (bật <code>enabledForTemplateDeployment</code>) và tuyệt đối không đưa bí mật vào <code>output</code>."
  },
  {
   "ch": 10,
   "nguon": "azd-10-2-terraform-azurerm",
   "en": "A developer manages four live Azure resources with a local <code>terraform.tfstate</code> file, then adds <code>backend \"azurerm\" { use_azuread_auth = true }</code> and runs:<pre><code>terraform init -reconfigure -backend-config=backend-dev.hcl\nterraform plan</code></pre>Instead of reporting no changes, <code>terraform plan</code> proposes creating all four resources from scratch. What went wrong, and what should they have run?",
   "vi": "Một lập trình viên đang quản lý bốn tài nguyên Azure thật bằng tệp <code>terraform.tfstate</code> cục bộ, sau đó thêm khối <code>backend \"azurerm\" { use_azuread_auth = true }</code> rồi chạy:<pre><code>terraform init -reconfigure -backend-config=backend-dev.hcl\nterraform plan</code></pre>Thay vì báo không có thay đổi, <code>terraform plan</code> lại đòi tạo mới toàn bộ bốn tài nguyên từ đầu. Chuyện gì đã xảy ra, và lẽ ra nên chạy lệnh nào?",
   "pa": [
    [
     "<code>-reconfigure</code> points to the new backend without copying local state, so remote state starts empty; run <code>terraform init -migrate-state -backend-config=backend-dev.hcl</code> instead.",
     "<code>-reconfigure</code> đổi backend mà không chép state cục bộ lên nên state mới bị rỗng; lẽ ra phải dùng <code>terraform init -migrate-state -backend-config=backend-dev.hcl</code>."
    ],
    [
     "<code>-backend-config</code> cannot supply values when <code>use_azuread_auth = true</code> is set; they should have replaced <code>backend-dev.hcl</code> with Terraform <code>var.storage_account_name</code> references inside the backend block.",
     "<code>-backend-config</code> không truyền được tham số khi đã bật <code>use_azuread_auth = true</code>; lẽ ra phải bỏ <code>backend-dev.hcl</code> và dùng biến <code>var.storage_account_name</code> ngay trong khối backend."
    ],
    [
     "Azure Blob Storage failed to acquire a lease because <code>terraform init</code> did not pass <code>-lock=true</code>, causing Terraform to ignore the uploaded state file during <code>plan</code>.",
     "Azure Blob Storage không giữ được lease vì lệnh <code>terraform init</code> không truyền cờ <code>-lock=true</code>, làm Terraform bỏ qua tệp state đã tải lên trong lúc chạy <code>plan</code>."
    ],
    [
     "The <code>azurerm</code> 4.x provider wiped the local state automatically because <code>subscription_id</code> was passed via <code>ARM_SUBSCRIPTION_ID</code> instead of inside the <code>backend</code> block.",
     "Provider <code>azurerm</code> bản 4.x tự xoá state cục bộ vì <code>subscription_id</code> được truyền qua biến môi trường <code>ARM_SUBSCRIPTION_ID</code> thay vì khai trực tiếp trong khối <code>backend</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When moving an existing local state file to an Azure Blob backend, <code>-migrate-state</code> prompts to copy the current state into the remote backend, whereas <code>-reconfigure</code> discards the old backend link without copying state so Terraform sees an empty state. The second option is also invalid because Terraform forbids <code>var.*</code> expressions inside a <code>backend</code> block (which is why partial configuration via <code>-backend-config</code> exists).",
   "gtVi": "Khi chuyển state cục bộ sang backend Blob Storage, cờ <code>-migrate-state</code> sao chép state hiện có sang backend mới, còn <code>-reconfigure</code> chỉ trỏ lại backend mà không chép nên state trên Blob rỗng và Terraform đòi tạo lại từ đầu. Phương án hai cũng sai vì khối <code>backend</code> của Terraform không đọc được biến <code>var.*</code>—đó chính là lý do phải dùng cấu hình từng phần bằng <code>-backend-config</code>."
  },
  {
   "ch": 10,
   "nguon": "azd-10-2-terraform-azurerm",
   "en": "At <code>09:15:10 UTC</code>, a developer runs <code>terraform apply</code> for <code>dev</code> and sees:<pre><code>Error: Error acquiring the state lock\nError message: state blob is already locked\nLock Info:\n  ID:        9c4e2a10-7b1f-4d22-a910-1234567890ab\n  Path:      tfstate/labflow/terraform.tfstate\n  Operation: OperationTypeApply\n  Who:       ci-runner@agent-02\n  Created:   2026-12-10 09:14:02 UTC</code></pre>You also notice that both <code>backend-dev.hcl</code> and <code>backend-staging.hcl</code> use the exact same <code>key = \"labflow/terraform.tfstate\"</code>. What is the right immediate action and long-term fix?",
   "vi": "Lúc <code>09:15:10 UTC</code>, một lập trình viên chạy <code>terraform apply</code> cho môi trường <code>dev</code> và gặp lỗi:<pre><code>Error: Error acquiring the state lock\nError message: state blob is already locked\nLock Info:\n  ID:        9c4e2a10-7b1f-4d22-a910-1234567890ab\n  Path:      tfstate/labflow/terraform.tfstate\n  Operation: OperationTypeApply\n  Who:       ci-runner@agent-02\n  Created:   2026-12-10 09:14:02 UTC</code></pre>Bạn còn phát hiện cả <code>backend-dev.hcl</code> lẫn <code>backend-staging.hcl</code> đều ghi chung một <code>key = \"labflow/terraform.tfstate\"</code>. Cách xử lý đúng ngay lúc này và cách sửa lâu dài là gì?",
   "pa": [
    [
     "Wait and verify <code>ci-runner@agent-02</code> before any unlock, and give <code>dev</code> and <code>staging</code> separate <code>key</code> paths since Blob locking does not stop sequential cross-env overwrites.",
     "Chờ kiểm tra <code>ci-runner@agent-02</code> thay vì mở khoá vội, và tách <code>key</code> riêng cho <code>dev</code>/<code>staging</code> vì khoá Blob không chặn ghi đè nối tiếp giữa hai môi trường."
    ],
    [
     "Run <code>terraform force-unlock 9c4e2a10-7b1f-4d22-a910-1234567890ab</code> now to unblock <code>dev</code>, and keep one <code>key</code> since Blob leases isolate environments by workspace.",
     "Chạy ngay <code>terraform force-unlock 9c4e2a10-7b1f-4d22-a910-1234567890ab</code> để mở cho <code>dev</code>, và giữ chung <code>key</code> vì lease của Blob tự tách theo workspace."
    ],
    [
     "Re-run with <code>-lock=false</code> so both applies merge safely into the same blob, and turn on blob soft delete so <code>dev</code> and <code>staging</code> can share one state file.",
     "Chạy lại với <code>-lock=false</code> để hai lần apply tự gộp vào cùng blob, và bật blob soft delete để <code>dev</code> với <code>staging</code> dùng chung một tệp state."
    ],
    [
     "Add a separate Azure Table Storage table for locking because Blob leases expire after 60 seconds and cannot hold locks across a long <code>terraform apply</code>.",
     "Tạo thêm bảng Azure Table Storage riêng để giữ khoá vì lease của Blob hết hạn sau 60 giây nên không giữ được khoá trong lúc <code>terraform apply</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A lock created just over a minute ago by <code>ci-runner@agent-02</code> is almost certainly a live CI apply; running <code>force-unlock</code> or <code>-lock=false</code> risks corrupting the state file. Use <code>force-unlock</code> only after confirming the holder crashed. In addition, Blob lease locking only prevents simultaneous writes—using one shared <code>key</code> for <code>dev</code> and <code>staging</code> lets sequential runs overwrite each other's state.",
   "gtVi": "Khoá mới được <code>ci-runner@agent-02</code> giữ hơn một phút gần như chắc chắn là một lần apply đang chạy; bấm <code>force-unlock</code> hay <code>-lock=false</code> ngay lúc đó dễ làm hỏng state. Chỉ dùng <code>force-unlock</code> khi chắc chắn tiến trình giữ khoá đã chết. Ngoài ra, khoá lease trên Blob chỉ chặn hai lần ghi đồng thời chứ không chặn việc hai môi trường lần lượt ghi đè state của nhau khi dùng chung <code>key</code>."
  },
  {
   "ch": 10,
   "nguon": "azd-10-3-pipeline-iac",
   "en": "In an Azure Pipelines Terraform workflow, stage <code>Plan</code> runs on both PRs and <code>main</code> with these steps:<pre><code>- task: AzureCLI@2\n  name: plan\n  inputs:\n    azureSubscription: sc-labflow-plan\n    inlineScript: |\n      set -euo pipefail\n      terraform plan -input=false -detailed-exitcode -out=tfplan\n      echo \"##vso[task.setvariable variable=hasChanges;isOutput=true]true\"\n- publish: tfplan\n  artifact: tfplan</code></pre>What two design flaws exist in this stage?",
   "vi": "Trong một pipeline Terraform trên Azure Pipelines, stage <code>Plan</code> chạy cho cả PR lẫn <code>main</code> với các bước sau:<pre><code>- task: AzureCLI@2\n  name: plan\n  inputs:\n    azureSubscription: sc-labflow-plan\n    inlineScript: |\n      set -euo pipefail\n      terraform plan -input=false -detailed-exitcode -out=tfplan\n      echo \"##vso[task.setvariable variable=hasChanges;isOutput=true]true\"\n- publish: tfplan\n  artifact: tfplan</code></pre>Stage này có hai lỗi thiết kế nào?",
   "pa": [
    [
     "<code>-detailed-exitcode</code> exits 2 on changes so <code>set -euo pipefail</code> fails the step, and <code>publish: tfplan</code> lacks a non-PR guard so PRs can expose plaintext secrets.",
     "<code>-detailed-exitcode</code> thoát mã 2 khi có đổi nên <code>set -euo pipefail</code> làm bước lỗi, còn <code>publish: tfplan</code> thiếu điều kiện loại PR nên dễ lộ bí mật chữ thường."
    ],
    [
     "<code>-detailed-exitcode</code> always exits with code 1 whenever paired with <code>-out=tfplan</code>, and Azure Pipelines refuses to publish binary artifacts unless they are zipped first.",
     "<code>-detailed-exitcode</code> luôn thoát mã 1 mỗi khi đi cùng <code>-out=tfplan</code>, và Azure Pipelines từ chối publish artifact dạng nhị phân nếu bạn chưa nén thành tệp zip trước."
    ],
    [
     "<code>task.setvariable</code> fails without <code>issecret=true</code> when setting <code>hasChanges</code>, and <code>sc-labflow-plan</code> needs subscription Owner to save <code>tfplan</code> locally.",
     "<code>task.setvariable</code> lỗi vì thiếu cờ <code>issecret=true</code> khi đặt biến <code>hasChanges</code>, còn <code>sc-labflow-plan</code> cần quyền Owner toàn subscription mới lưu được <code>tfplan</code>."
    ],
    [
     "<code>terraform plan</code> exits 0 on non-destructive changes so <code>hasChanges</code> is never set, and publishing <code>tfplan</code> triggers <code>terraform apply</code> on PRs without approval.",
     "<code>terraform plan</code> thoát mã 0 khi thay đổi không xoá gì nên <code>hasChanges</code> sai, còn publish <code>tfplan</code> lại tự kích hoạt <code>terraform apply</code> trên PR không cần duyệt."
    ]
   ],
   "so_dung": 1,
   "gtEn": "There are two separate design flaws in this stage. First, with <code>-detailed-exitcode</code>, Terraform returns 0 for no changes, 1 for errors, and 2 when changes are present. Under <code>set -euo pipefail</code>, an unhandled exit code 2 immediately terminates the step (and skips subsequent steps)—you must capture the status in an <code>if ...; then code=0; else code=$?; fi</code> block and branch on 0/2. Second, saved plan files store sensitive values in plaintext, so leaving <code>publish: tfplan</code> without <code>condition: and(succeeded(), ne(variables['Build.Reason'], 'PullRequest'))</code> exposes plan artifacts on PR runs whenever the plan step succeeds (such as on no-change PRs or once exit code 2 is handled).",
   "gtVi": "Stage này mắc hai lỗi thiết kế riêng biệt. Thứ nhất, với <code>-detailed-exitcode</code>, Terraform trả 0 khi không đổi gì, 1 khi lỗi, và 2 khi có thay đổi; dưới <code>set -euo pipefail</code>, mã thoát 2 không được bắt sẽ làm bước dừng ngay và báo đỏ—cần bọc trong <code>if ...; then code=0; else code=$?; fi</code> rồi rẽ nhánh theo 0/2. Thứ hai, tệp <code>tfplan</code> lưu dữ liệu nhạy cảm dạng chữ thường, nên để <code>publish: tfplan</code> không có điều kiện loại PR (<code>and(succeeded(), ne(variables['Build.Reason'], 'PullRequest'))</code>) sẽ làm lộ artifact plan trên PR mỗi khi bước plan thành công (như PR không đổi hạ tầng hoặc sau khi sửa lỗi bắt mã 2)."
  },
  {
   "ch": 10,
   "nguon": "azd-10-3-pipeline-iac",
   "en": "Your team wants to enforce a required <code>owner</code> tag by adding <code>azurerm_policy_definition</code> and <code>azurerm_resource_group_policy_assignment</code> (with <code>effect: \"deny\"</code>) directly into the main LabFlow workload Terraform stack, deployed by <code>sc-labflow-apply</code> (which has <code>Contributor</code> on <code>rg-labflow-dev</code> and <code>Storage Blob Data Contributor</code> on the state container), and applying <code>deny</code> immediately across production. What are the two flaws with this plan?",
   "vi": "Đội bạn muốn ép tag <code>owner</code> bằng cách thêm trực tiếp <code>azurerm_policy_definition</code> và <code>azurerm_resource_group_policy_assignment</code> (với <code>effect: \"deny\"</code>) vào stack Terraform chính của LabFlow, chạy bằng <code>sc-labflow-apply</code> (đang có <code>Contributor</code> trên <code>rg-labflow-dev</code> và <code>Storage Blob Data Contributor</code> trên container state), rồi bật thẳng <code>deny</code> cho production. Kế hoạch này có hai lỗ hổng nào?",
   "pa": [
    [
     "<code>Contributor</code> cannot write Azure Policy (needs <code>Resource Policy Contributor</code> in a separate stack), and new rules should be tested in <code>audit</code> or <code>DoNotEnforce</code> before <code>deny</code>.",
     "<code>Contributor</code> không tạo/gán được Azure Policy (cần <code>Resource Policy Contributor</code> ở stack riêng), và nên thử luật mới ở chế độ <code>audit</code> hoặc <code>DoNotEnforce</code> trước khi bật <code>deny</code>."
    ],
    [
     "Azure Policy can only be created with Bicep or Azure CLI, not the Terraform <code>azurerm</code> provider, and <code>deny</code> rules only evaluate resources after 24 hours rather than at deployment time.",
     "Azure Policy chỉ tạo được bằng Bicep hoặc Azure CLI chứ provider <code>azurerm</code> của Terraform không hỗ trợ, và luật <code>deny</code> chỉ đánh giá tài nguyên sau 24 giờ thay vì chặn lúc triển khai."
    ],
    [
     "<code>Storage Blob Data Contributor</code> blocks Terraform from writing policy definitions into state, and you should first grant <code>sc-labflow-apply</code> subscription <code>Owner</code> so one pipeline manages both app resources and governance.",
     "Role <code>Storage Blob Data Contributor</code> chặn Terraform ghi định nghĩa policy vào state, nên cách đúng là nâng <code>sc-labflow-apply</code> lên <code>Owner</code> toàn subscription để một pipeline quản cả ứng dụng lẫn quản trị."
    ],
    [
     "Policy assignments at the resource group scope do not apply to storage accounts or web apps inside the group, so the policy must use <code>effect: \"disabled\"</code> first and then be attached to each individual resource.",
     "Policy gán ở cấp resource group không áp dụng xuống storage account hay web app bên trong nhóm, nên chính sách phải bật <code>effect: \"disabled\"</code> trước rồi mới gán riêng lên từng tài nguyên."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>Contributor</code> excludes <code>Microsoft.Authorization/*/write</code>, which covers both policy definitions and assignments; rather than inflating the app workload pipeline to Owner, keep policies in a dedicated pipeline/identity with <code>Resource Policy Contributor</code>. Rolling out a brand-new policy directly with <code>deny</code> risks breaking active workloads—test first with <code>audit</code> or <code>--enforcement-mode DoNotEnforce</code> to uncover non-compliant templates safely.",
   "gtVi": "Role <code>Contributor</code> loại trừ <code>Microsoft.Authorization/*/write</code>, vốn bao gồm cả định nghĩa và gán Azure Policy; thay vì nâng pipeline ứng dụng lên Owner, nên tách việc quản lý policy sang một danh tính/pipeline riêng dùng <code>Resource Policy Contributor</code>. Bật thẳng <code>deny</code> cho chính sách mới dễ chặn nhầm công việc đang chạy—cần thử trước với <code>audit</code> hoặc <code>--enforcement-mode DoNotEnforce</code>."
  },
  {
   "ch": 11,
   "nguon": "azd-11-1-chung-chi",
   "en": "In December 2026, a third-year student who builds Node.js apps reads a 2024 blog recommending AZ-204 (Azure Developer Associate) and buys a 2023 braindump PDF that still refers to \"Azure Active Directory\". Before they pay for an exam voucher, what should you warn them about?",
   "vi": "Tháng 12/2026, một sinh viên năm ba làm ứng dụng Node.js đọc một bài blog năm 2024 khuyên thi AZ-204 (Azure Developer Associate) và mua bộ đề lộ (braindump) từ năm 2023 vẫn gọi dịch vụ danh tính là \"Azure Active Directory\". Trước khi họ trả tiền đặt lịch thi, bạn nên cảnh báo điều gì?",
   "pa": [
    [
     "AZ-204 retired on July 31, 2026, braindumps break exam rules, and 2023 guides miss syllabus changes—check the official page, <code>Skills measured as of</code> date, and Retired Exams list.",
     "AZ-204 đã nghỉ từ 31/07/2026, đề lộ phạm quy chế thi, và tài liệu 2023 lệch đề cương—hãy kiểm trang chính thức, ngày <code>Skills measured as of</code> và trang mã thi đã nghỉ."
    ],
    [
     "AZ-204 is still active through 2028, so the only issue is updating \"Azure Active Directory\" to \"Microsoft Entra ID\" in the 2023 PDF and booking the exam after finishing two mock tests.",
     "AZ-204 vẫn còn hiệu lực tới hết năm 2028, nên việc duy nhất cần làm là tự đổi chữ \"Azure Active Directory\" thành \"Microsoft Entra ID\" trong tệp PDF năm 2023 rồi đặt lịch thi sau khi làm hai đề thử."
    ],
    [
     "AZ-204 was automatically converted into AZ-104 with the same Node.js coding syllabus, so studying the 2023 AZ-204 dump prepares you directly for the AZ-104 Administrator exam.",
     "AZ-204 đã được tự động chuyển đổi thành AZ-104 với cùng đề cương lập trình Node.js, nên ôn bộ đề AZ-204 năm 2023 sẽ chuẩn bị trực tiếp cho kỳ thi quản trị viên AZ-104."
    ],
    [
     "Microsoft allows braindumps for Fundamentals and Associate exams as long as you also complete the free Microsoft Learn path and verify the exam fee on the registration portal.",
     "Microsoft cho phép dùng bộ đề lộ ở bậc Fundamentals và Associate miễn là bạn học kèm lộ trình miễn phí trên Microsoft Learn và kiểm tra lại lệ phí trên cổng đăng ký thi."
    ]
   ],
   "so_dung": 1,
   "gtEn": "AZ-204 was retired on July 31, 2026 (with AI-200 introduced as a newer AI-focused developer certification), so planning around a 2024 blog wastes time and money. Using exam dumps also violates Microsoft's exam policies and trains on outdated terminology and objectives. Always verify current status, prerequisites, and the <code>Skills measured as of</code> date directly on Microsoft Learn.",
   "gtVi": "AZ-204 đã ngừng thi từ ngày 31/07/2026 (Microsoft ra chứng chỉ mới AI-200 nghiêng về AI), nên lên kế hoạch theo bài blog cũ năm 2024 sẽ tốn công vô ích. Dùng đề lộ còn vi phạm quy định thi của Microsoft và học lệch theo đề cương, thuật ngữ cũ. Luôn tự kiểm trực tiếp trang chứng chỉ chính thức, mục điều kiện tiên quyết, trang mã thi đã nghỉ và ngày <code>Skills measured as of</code> trên Microsoft Learn."
  },
  {
   "ch": 11,
   "nguon": "azd-11-1-chung-chi",
   "en": "A student preparing to apply for Intern DevOps roles runs a skill-coverage tracker and sees 11/16 labs completed across AZ-900/AZ-104 topics, 0/9 labs completed in Boards/Pipelines/IaC, and no public repository yet. Their upcoming OJT placement has not yet confirmed whether the client uses Azure or AWS. What is the highest-value next step?",
   "vi": "Một sinh viên chuẩn bị nộp đơn Intern DevOps chạy bảng đo độ phủ và thấy đã làm 11/16 lab thuộc mảng AZ-900/AZ-104, nhưng 0/9 lab ở mảng Boards/Pipelines/IaC và chưa có repo công khai nào. Đợt OJT sắp tới cũng chưa chốt khách hàng dùng Azure hay AWS. Bước đi đáng giá nhất lúc này là gì?",
   "pa": [
    [
     "Finish the Pipelines and IaC labs and publish a reproducible portfolio repo first; wait for OJT to confirm Azure (and fee support) before studying for AZ-104.",
     "Làm xong các lab Pipelines và IaC rồi công khai repo hồ sơ chạy lại được trước; đợi OJT xác nhận dùng Azure (và hỗ trợ lệ phí) rồi mới đầu tư thi AZ-104."
    ],
    [
     "Pause all labs now and spend 15 weeks memorizing AZ-104 PowerShell questions, because DevOps internships require AZ-104 before reviewing a repo.",
     "Dừng hết lab và dành 15 tuần học thuộc câu hỏi PowerShell của AZ-104, vì thực tập DevOps nào cũng đòi AZ-104 trước khi xem repo."
    ],
    [
     "Skip labs and exams and list \"watched Azure DevOps and Bicep video courses\" on the CV, since recruiters weight playlists equally with live repos.",
     "Bỏ qua cả lab lẫn thi và ghi vào CV \"đã xem khoá video Azure DevOps và Bicep\", vì nhà tuyển dụng đánh giá ngang với repo chạy được."
    ],
    [
     "Book both AZ-900 and AZ-104 this week, because two Azure certificates guarantee an Azure team even if the client uses AWS and Jenkins.",
     "Đặt thi cả AZ-900 và AZ-104 trong tuần này, vì hai chứng chỉ Azure sẽ đảm bảo bạn vào dự án Azure kể cả khi khách dùng AWS và Jenkins."
    ]
   ],
   "so_dung": 1,
   "gtEn": "For an Intern DevOps role, verifiable hands-on work (a working Bicep/Terraform repo, YAML pipeline, and real troubleshooting stories) carries more weight than a certificate alone, and the student's biggest gap is core DevOps practice (Pipelines and IaC). Deferring AZ-104 until OJT confirms Azure avoids spending weeks studying an administrator exam for a client that might use AWS—and lets them ask about employer exam sponsorship.",
   "gtVi": "Với vị trí Intern DevOps, bằng chứng tự làm kiểm chứng được (repo Bicep/Terraform chạy lại được, pipeline YAML, câu chuyện xử lý lỗi thật) nặng ký hơn chứng chỉ đơn thuần, và lỗ hổng lớn nhất hiện tại của bạn ấy chính là mảng nền DevOps (Pipelines và IaC). Chờ OJT chốt khách có dùng Azure không giúp tránh mất hàng chục giờ ôn thi quản trị viên cho một dự án dùng AWS, lại còn hỏi được chính sách hỗ trợ lệ phí của công ty."
  },
  {
   "ch": 11,
   "nguon": "azd-11-2-cau-hoi",
   "en": "In an interview, you must choose how two workloads authenticate to Azure: (1) a nightly backup script on an external Linux VPS outside Azure (with no OIDC issuer) writing files to Azure Blob Storage, and (2) an ad-hoc Azure CLI script you run on your laptop to list resource groups. A candidate proposes a Managed Identity for the VPS and a Service Principal with a client secret for the laptop. How should you fix this?",
   "vi": "Trong buổi phỏng vấn, bạn cần chọn cách xác thực tới Azure cho hai tác vụ: (1) script sao lưu hằng đêm chạy trên một VPS Linux ngoài Azure (không có bên phát hành OIDC) ghi tệp lên Azure Blob Storage, và (2) script Azure CLI bạn chạy thử trên laptop để liệt kê resource group. Một ứng viên đề xuất dùng Managed Identity cho VPS và tạo Service Principal có client secret cho laptop. Sửa lại thế nào cho đúng?",
   "pa": [
    [
     "Use a Service Principal (certificate over secret, rotated) for the external VPS since Managed Identity requires Azure resources, and use <code>az login</code> on your laptop.",
     "Dùng Service Principal (ưu tiên chứng chỉ, có xoay) cho VPS ngoài vì Managed Identity chỉ có trên tài nguyên Azure, còn trên laptop dùng phiên <code>az login</code> của bạn."
    ],
    [
     "Use a User-Assigned Managed Identity for the VPS by exporting its secret into <code>.env</code>, and a System-Assigned Managed Identity for the laptop.",
     "Dùng User-Assigned Managed Identity cho VPS bằng cách xuất secret ra <code>.env</code>, và gắn System-Assigned Managed Identity cho laptop."
    ],
    [
     "Create one shared Service Principal with a long-lived secret for both the VPS and the laptop so all logs appear under one identity.",
     "Tạo một Service Principal dùng chung kèm secret sống lâu cho cả VPS lẫn laptop để mọi nhật ký truy cập quy về một danh tính duy nhất."
    ],
    [
     "Use Workload Identity Federation on the VPS by putting its static IP in a credential, and use the storage account key on the laptop.",
     "Dùng Workload Identity Federation cho VPS bằng cách dán IP tĩnh vào credential, còn script trên laptop thì dùng shared key của storage."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Managed Identity is only available to supported Azure resources—an external VPS without an OIDC provider cannot receive one and needs a Service Principal (with a certificate preferred over a client secret, plus rotation). Conversely, running ad-hoc commands on your laptop should use your personal <code>az login</code> session rather than creating a long-lived Service Principal secret that becomes another credential to clean up.",
   "gtVi": "Managed Identity chỉ có trên các tài nguyên Azure được hỗ trợ—VPS nằm ngoài Azure và không có OIDC issuer không gắn được Managed Identity mà phải dùng Service Principal (ưu tiên chứng chỉ hơn client secret, có lịch xoay). Ngược lại, script chạy thử ở laptop nên dùng phiên đăng nhập <code>az login</code> của chính bạn thay vì tự tạo thêm Service Principal có bí mật sống lâu rồi quên dọn."
  },
  {
   "ch": 11,
   "nguon": "azd-11-2-cau-hoi",
   "en": "During a dev environment cost review, you find four items: (1) a B1 App Service plan <code>asp-dev</code> where the team runs <code>az webapp stop</code> for 12 hours every night expecting a 50% discount; (2) an S1 App Service plan <code>asp-legacy</code> hosting 0 apps; (3) an unattached managed disk with no <code>owner</code> tag; and (4) an unattached <code>Standard</code> static Public IP with no <code>owner</code> tag. Which assessment is right?",
   "vi": "Khi rà soát chi phí môi trường dev, bạn thấy bốn mục: (1) App Service plan bậc B1 <code>asp-dev</code> mà đội chạy <code>az webapp stop</code> 12 tiếng mỗi đêm với hy vọng giảm 50% tiền; (2) App Service plan bậc S1 <code>asp-legacy</code> có 0 app; (3) một managed disk không gắn máy nào và thiếu tag <code>owner</code>; (4) một Public IP tĩnh bậc <code>Standard</code> chưa gắn và thiếu tag <code>owner</code>. Đánh giá nào chính xác?",
   "pa": [
    [
     "Stopping the app on <code>asp-dev</code> saves nothing (plans bill while existing); delete empty <code>asp-legacy</code>, and confirm owners before deleting the untagged disk and Standard IP.",
     "Dừng app trên <code>asp-dev</code> không giảm tiền (plan vẫn tính phí); xoá plan trống <code>asp-legacy</code>, và hỏi chủ trước khi xoá disk lẫn IP Standard chưa gắn đang thiếu tag."
    ],
    [
     "Running <code>az webapp stop</code> cuts <code>asp-dev</code> billing by 50% as expected and unattached Public IPs are free, so you should only delete the unattached managed disk right away without waiting for an owner.",
     "Chạy <code>az webapp stop</code> đúng là cắt 50% hoá đơn của <code>asp-dev</code> còn Public IP chưa gắn thì miễn phí, nên bạn chỉ cần xoá ngay managed disk không gắn máy nào mà không phải đi hỏi chủ sở hữu."
    ],
    [
     "An App Service plan with 0 apps stops billing automatically, so <code>asp-legacy</code> costs nothing; focus instead on deleting <code>asp-dev</code> every evening and converting the Standard Public IP back to the Basic SKU.",
     "App Service plan có 0 app sẽ tự ngừng tính tiền nên <code>asp-legacy</code> không tốn phí; hãy tập trung xoá hẳn <code>asp-dev</code> mỗi tối và hạ Public IP bậc Standard xuống bậc Basic."
    ],
    [
     "Deleting all untagged resources immediately is the standard first step in Azure cost cutting, after which you can report the exact percentage saved in an interview without citing a billing source or date range.",
     "Xoá ngay lập tức mọi tài nguyên thiếu tag là bước đầu tiêu chuẩn khi cắt chi phí Azure, sau đó bạn có thể nêu phần trăm tiết kiệm trong phỏng vấn mà không cần dẫn nguồn đo hay khoảng thời gian."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Paid App Service plans bill for as long as the plan exists—stopping the web app inside it does not stop billing, and an empty plan with 0 apps still incurs full charges. Unattached Standard static Public IPs (the default since Basic retired in September 2025) and unattached disks also incur ongoing charges, and untagged items should have their owner confirmed before deletion so you do not destroy a teammate's work.",
   "gtVi": "App Service plan trả phí tính tiền suốt thời gian plan tồn tại—dừng web app bên trong không làm dừng hoá đơn, và một plan trống có 0 app vẫn tính đủ tiền. Cả đĩa không gắn máy lẫn Public IP tĩnh bậc Standard chưa gắn (mặc định từ khi Basic nghỉ 30/09/2025) đều tiếp tục tính tiền, và với tài nguyên thiếu tag thì phải tìm hỏi chủ trước khi xoá để tránh xoá nhầm dữ liệu đồng nghiệp."
  },
  {
   "ch": 11,
   "nguon": "azd-11-3-ho-so",
   "en": "To test that a portfolio repo rebuilds cleanly, a student runs <code>az group delete --name rg-labflow-portfolio --yes</code>, waits until it finishes, then 20 minutes later recreates <code>rg-labflow-portfolio</code> and triggers their Azure Pipeline. The Bicep template names the vault with <code>take('kvlabflowdemo${uniqueString(resourceGroup().id)}', 24)</code> and <code>softDeleteRetentionInDays: 7</code> (purge protection off). What two failures block the rebuild?",
   "vi": "Để kiểm tra repo hồ sơ có dựng lại sạch không, một sinh viên chạy <code>az group delete --name rg-labflow-portfolio --yes</code>, đợi xoá xong, rồi 20 phút sau tạo lại <code>rg-labflow-portfolio</code> và chạy lại Azure Pipeline. Tệp Bicep đặt tên vault bằng <code>take('kvlabflowdemo${uniqueString(resourceGroup().id)}', 24)</code> với <code>softDeleteRetentionInDays: 7</code> (không bật purge protection). Hai lỗi nào sẽ chặn lần dựng lại này?",
   "pa": [
    [
     "Deleting the group also deleted the pipeline's RG-scoped role assignments (must be re-granted), and the same <code>uniqueString</code> vault name collides until <code>az keyvault purge</code> runs.",
     "Xoá nhóm đã xoá luôn quyền gán ở phạm vi nhóm của pipeline (cần gán lại), và tên vault sinh từ <code>uniqueString</code> bị trùng với bản xoá mềm tới khi chạy <code>az keyvault purge</code>."
    ],
    [
     "Recreating the group changes its <code>uniqueString</code> hash every time, and deletes the Azure DevOps service connection and federated credential.",
     "Tạo lại nhóm làm hàm <code>uniqueString</code> đổi mã băm mỗi lần, đồng thời xoá luôn service connection bên Azure DevOps cùng federated credential."
    ],
    [
     "Deleted resource groups stay soft-deleted for 7 days so <code>az group create</code> fails, and <code>Incremental</code> mode rejects an empty group.",
     "Resource group bị xoá giữ trạng thái xoá mềm 7 ngày nên <code>az group create</code> lỗi, còn chế độ <code>Incremental</code> từ chối nhóm trống."
    ],
    [
     "Soft delete only locks names when purge protection is on, so the vault deploys fine, while <code>Standard_LRS</code> storage needs manual purging.",
     "Xoá mềm chỉ giữ tên khi bật purge protection nên vault dựng ổn, còn storage <code>Standard_LRS</code> mới bắt buộc phải chạy lệnh purge thủ công."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Role assignments scoped to a resource group disappear when that group is deleted, so the pipeline loses access until those roles are re-granted on the recreated group. Meanwhile, recreating the same group name in the same subscription produces the exact same <code>resourceGroup().id</code> and therefore the same Key Vault name—which remains reserved by the soft-deleted vault until purged with <code>az keyvault purge</code> (queried before deleting the group).",
   "gtVi": "Các role assignment gán ở phạm vi resource group sẽ mất theo khi nhóm bị xoá, nên pipeline mất quyền cho tới khi bạn gán lại trên nhóm vừa dựng. Đồng thời, tạo lại đúng tên nhóm trong cùng subscription cho ra y hệt <code>resourceGroup().id</code> nên sinh đúng tên Key Vault cũ—tên này vẫn bị vault xoá mềm giữ chỗ cho tới khi chạy <code>az keyvault purge</code> (lấy danh sách vault trước khi xoá nhóm)."
  },
  {
   "ch": 11,
   "nguon": "azd-11-3-ho-so",
   "en": "Before making a portfolio repo public, you run <code>gitleaks dir --redact --verbose .</code> and it reports one finding with rule <code>generic-api-key</code> on this line in <code>infra/modules/keyvault.bicep</code>:<pre><code>var kvSecretsUserRoleId = '4633458b-17de-408a-b874-0445c86b69e6'</code></pre>You also added a local <code>.git/hooks/pre-commit</code> script running <code>gitleaks</code> and assume anyone who clones the repo gets that hook automatically. What should you do?",
   "vi": "Trước khi công khai repo hồ sơ, bạn chạy <code>gitleaks dir --redact --verbose .</code> và thấy một phát hiện luật <code>generic-api-key</code> tại dòng sau trong <code>infra/modules/keyvault.bicep</code>:<pre><code>var kvSecretsUserRoleId = '4633458b-17de-408a-b874-0445c86b69e6'</code></pre>Bạn cũng vừa cài một script cục bộ <code>.git/hooks/pre-commit</code> chạy <code>gitleaks</code> và cho rằng ai clone repo về cũng tự có hook đó. Bạn nên làm gì?",
   "pa": [
    [
     "Add a documented <code>// gitleaks:allow</code> on that public built-in role ID line, and enforce CI <code>gitleaks</code> plus GitHub push protection since <code>.git/hooks/</code> is not committed.",
     "Gắn <code>// gitleaks:allow</code> kèm lý do cho dòng mã role công khai đó, và thêm bước <code>gitleaks</code> trong CI cùng push protection vì <code>.git/hooks/</code> không theo commit."
    ],
    [
     "Move <code>4633458b-17de-408a-b874-0445c86b69e6</code> into Key Vault as a tenant-private key, and commit <code>.git/hooks/pre-commit</code> for every clone.",
     "Đưa <code>4633458b-17de-408a-b874-0445c86b69e6</code> vào Key Vault như khoá riêng theo tenant, và commit <code>.git/hooks/pre-commit</code> cho mọi bản clone."
    ],
    [
     "Disable <code>generic-api-key</code> globally for the whole repo, and rely on <code>.git/hooks/pre-commit</code> since Git pushes local hooks automatically.",
     "Tắt hẳn luật <code>generic-api-key</code> cho cả repo, và chỉ dựa vào <code>.git/hooks/pre-commit</code> vì Git tự đồng bộ thư mục hooks khi push."
    ],
    [
     "Delete the line and rewrite Git history immediately, because any GUID flagged by <code>gitleaks</code> grants anonymous read access to the vault.",
     "Xoá dòng đó và viết lại lịch sử Git ngay, vì mọi GUID bị <code>gitleaks</code> gắn cờ đều cho phép người lạ đọc Key Vault trên kho công khai."
    ]
   ],
   "so_dung": 1,
   "gtEn": "The Key Vault Secrets User role ID is a public built-in Azure constant—<code>gitleaks</code> flags it as a false positive because the variable name contains \"Secrets\" next to a high-entropy GUID. Suppressing just that line with a documented <code>gitleaks:allow</code> comment keeps the scanner active for real leaks. Because <code>.git/hooks/</code> is local and never committed, you still need a CI scan and GitHub push protection as durable gates.",
   "gtVi": "Mã role Key Vault Secrets User là hằng số dựng sẵn công khai của Azure—<code>gitleaks</code> báo nhầm do tên biến có chữ \"Secrets\" đi cạnh chuỗi GUID. Gắn chú thích <code>gitleaks:allow</code> kèm lý do ở đúng dòng đó giúp tránh tắt cả công cụ quét. Ngoài ra, <code>.git/hooks/</code> chỉ nằm cục bộ trên từng máy chứ không được commit vào kho, nên vẫn cần bước quét trong CI và push protection của GitHub làm lớp chặn chắc chắn."
  },
  {
   "ch": 12,
   "nguon": "azd-12-1-ha-tang",
   "en": "A Node.js API on App Service connects to PostgreSQL Flexible Server with Entra-only authentication (<code>passwordAuth: 'Disabled'</code>) using a user-assigned managed identity:<pre><code>const token = (await credential.getToken(\n  'https://ossrdbms-aad.database.windows.net/.default'\n)).token;\nexport const pool = new pg.Pool({\n  host: PGHOST, user: PGUSER, database: PGDATABASE,\n  ssl: true, password: token\n});</code></pre>The API serves traffic fine for about a day, then new database connections begin failing with authentication errors. What is the cause and fix?",
   "vi": "Một API Node.js trên App Service kết nối tới PostgreSQL Flexible Server chỉ dùng xác thực Entra (<code>passwordAuth: 'Disabled'</code>) qua user-assigned managed identity:<pre><code>const token = (await credential.getToken(\n  'https://ossrdbms-aad.database.windows.net/.default'\n)).token;\nexport const pool = new pg.Pool({\n  host: PGHOST, user: PGUSER, database: PGDATABASE,\n  ssl: true, password: token\n});</code></pre>API chạy ổn khoảng một ngày đầu, sau đó các kết nối CSDL mới bắt đầu báo lỗi xác thực. Nguyên nhân và cách sửa là gì?",
   "pa": [
    [
     "Managed identity Entra tokens expire (up to ~24 hours), so a static token fetched at boot fails later; pass an <code>async</code> function to <code>pg.Pool</code>'s <code>password</code> option to fetch fresh tokens.",
     "Token Entra của managed identity có hạn (tối đa ~24 giờ) nên lấy tĩnh lúc khởi động sẽ hỏng sau đó; hãy truyền hàm <code>async</code> vào <code>password</code> của <code>pg.Pool</code> để tự lấy token mới."
    ],
    [
     "User-assigned managed identities rotate their client ID every day on App Service; switch to a system-assigned identity so the token fetched at startup stays valid until the web app restarts.",
     "User-assigned managed identity tự đổi client ID mỗi ngày trên App Service; hãy chuyển sang system-assigned identity để token lấy lúc khởi động giữ nguyên hiệu lực cho tới khi web app khởi động lại."
    ],
    [
     "The scope <code>https://ossrdbms-aad.database.windows.net/.default</code> is only for Key Vault; change it to <code>https://vault.azure.net/.default</code> and re-enable <code>passwordAuth: 'Enabled'</code> as a fallback.",
     "Phạm vi <code>https://ossrdbms-aad.database.windows.net/.default</code> chỉ dùng cho Key Vault; hãy đổi sang <code>https://vault.azure.net/.default</code> và bật lại <code>passwordAuth: 'Enabled'</code> để dự phòng."
    ],
    [
     "<code>pg.Pool</code> requires <code>ssl: false</code> when authenticating with Entra tokens, because TLS handshakes invalidate bearer tokens after roughly a day of idle pool connections.",
     "<code>pg.Pool</code> bắt buộc đặt <code>ssl: false</code> khi xác thực bằng token Entra, vì bắt tay TLS sẽ làm vô hiệu bearer token sau khoảng một ngày kết nối trong pool ở trạng thái nhàn rỗi."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Entra access tokens for PostgreSQL are time-limited (up to roughly 24 hours for managed identities, and shorter—up to 1 hour—for user tokens). Storing a single token string once at startup means any new connection opened by <code>pg.Pool</code> after the token expires fails authentication. Passing <code>password: async () =&gt; (await credential.getToken('https://ossrdbms-aad.database.windows.net/.default')).token</code> lets the driver fetch a fresh token per new connection while keeping passwords disabled.",
   "gtVi": "Token Entra cấp cho PostgreSQL đều có thời hạn (tối đa khoảng 24 giờ với managed identity, ngắn hơn—tối đa một giờ—với token người dùng). Lấy một chuỗi token cố định lúc ứng dụng khởi động khiến mọi kết nối mới mà <code>pg.Pool</code> mở sau khi token hết hạn đều lỗi xác thực. Truyền <code>password: async () =&gt; (await credential.getToken('https://ossrdbms-aad.database.windows.net/.default')).token</code> giúp thư viện tự lấy token mới cho từng kết nối mà vẫn giữ tắt mật khẩu."
  },
  {
   "ch": 12,
   "nguon": "azd-12-1-ha-tang",
   "en": "Review this Key Vault declaration in <code>infra/main.bicep</code>:<pre><code>resource kv 'Microsoft.KeyVault/vaults@2023-07-01' = {\n  name: take('kv-labflow-${env}-${uniqueString(resourceGroup().id)}', 24)\n  properties: {\n    tenantId: subscription().tenantId\n    enableRbacAuthorization: true\n    softDeleteRetentionInDays: 7\n    enablePurgeProtection: false\n  }\n}</code></pre>When a teammate deploys this template with <code>env = 'preproduction'</code>, what two problems arise?",
   "vi": "Xem khai báo Key Vault sau trong tệp <code>infra/main.bicep</code>:<pre><code>resource kv 'Microsoft.KeyVault/vaults@2023-07-01' = {\n  name: take('kv-labflow-${env}-${uniqueString(resourceGroup().id)}', 24)\n  properties: {\n    tenantId: subscription().tenantId\n    enableRbacAuthorization: true\n    softDeleteRetentionInDays: 7\n    enablePurgeProtection: false\n  }\n}</code></pre>Khi một đồng đội triển khai mẫu này với <code>env = 'preproduction'</code>, hai vấn đề nào sẽ nảy sinh?",
   "pa": [
    [
     "Key Vault rejects <code>enablePurgeProtection: false</code> (pass <code>null</code>/omit it), and the 25-char prefix makes <code>take(..., 24)</code> drop the entire unique suffix.",
     "Key Vault từ chối <code>enablePurgeProtection: false</code> (cần để <code>null</code>/bỏ trống), còn tiền tố 25 ký tự khiến <code>take(..., 24)</code> cắt mất sạch hậu tố duy nhất."
    ],
    [
     "<code>softDeleteRetentionInDays: 7</code> is below the 30-day minimum allowed by Key Vault, and <code>uniqueString(resourceGroup().id)</code> returns uppercase characters that are illegal in Key Vault names.",
     "Giá trị <code>softDeleteRetentionInDays: 7</code> thấp hơn mức tối thiểu 30 ngày của Key Vault, còn <code>uniqueString(resourceGroup().id)</code> trả về chữ hoa vốn bị cấm trong tên Key Vault."
    ],
    [
     "<code>enableRbacAuthorization: true</code> cannot be combined with <code>softDeleteRetentionInDays</code>, and <code>take(..., 24)</code> automatically throws a Bicep compile error whenever the input string exceeds 24 characters.",
     "<code>enableRbacAuthorization: true</code> không dùng chung được với <code>softDeleteRetentionInDays</code>, còn hàm <code>take(..., 24)</code> tự động báo lỗi biên dịch Bicep mỗi khi chuỗi đầu vào dài quá 24 ký tự."
    ],
    [
     "Key Vault names allow up to 60 characters so <code>take(..., 24)</code> truncates unnecessarily, and setting <code>enablePurgeProtection: false</code> permanently locks the vault against future purge calls.",
     "Tên Key Vault cho phép tới 60 ký tự nên dùng <code>take(..., 24)</code> là cắt thừa, còn đặt <code>enablePurgeProtection: false</code> sẽ khoá vĩnh viễn không cho chạy lệnh purge về sau."
    ]
   ],
   "so_dung": 1,
   "gtEn": "The Key Vault ARM API only accepts <code>true</code> for <code>enablePurgeProtection</code>—passing <code>false</code> causes a deployment error, so disabled environments must pass <code>null</code> (omitted). Second, Key Vault names are capped at 24 characters and <code>take(..., 24)</code> truncates silently; because <code>'kv-labflow-preproduction-'</code> is already 25 characters, the entire <code>uniqueString</code> suffix disappears, risking global name collisions. Note that 7 days is valid (allowed range is 7–90 days).",
   "gtVi": "API ARM của Key Vault chỉ nhận <code>true</code> cho <code>enablePurgeProtection</code>—truyền <code>false</code> sẽ gây lỗi triển khai nên khi không bật phải truyền <code>null</code> để bỏ trống. Thứ hai, tên Key Vault tối đa 24 ký tự và <code>take(..., 24)</code> cắt lặng lẽ; vì <code>'kv-labflow-preproduction-'</code> đã dài 25 ký tự nên toàn bộ hậu tố <code>uniqueString</code> bị cắt mất, dễ trùng tên toàn cầu. Lưu ý 7 ngày là hợp lệ (khoảng cho phép là 7–90 ngày)."
  },
  {
   "ch": 12,
   "nguon": "azd-12-2-pipeline",
   "en": "In stage <code>DeployProd</code>, job <code>swap</code> swaps staging to production, job <code>verify</code> runs the production smoke test, and job <code>rollback</code> is written as:<pre><code>- job: rollback\n  dependsOn:\n    - swap\n    - verify\n  condition: failed()\n  steps:\n    - task: AzureAppServiceManage@0\n      inputs:\n        Action: Swap Slots\n        SourceSlot: staging\n        SwapWithProduction: true</code></pre>During a release, <code>swap</code> fails during warm-up (so production was never swapped and is still healthy). What happens next, and how do you fix the condition?",
   "vi": "Trong stage <code>DeployProd</code>, job <code>swap</code> hoán đổi staging sang production, job <code>verify</code> chạy smoke test production, còn job <code>rollback</code> được viết là:<pre><code>- job: rollback\n  dependsOn:\n    - swap\n    - verify\n  condition: failed()\n  steps:\n    - task: AzureAppServiceManage@0\n      inputs:\n        Action: Swap Slots\n        SourceSlot: staging\n        SwapWithProduction: true</code></pre>Trong một lần phát hành, job <code>swap</code> bị lỗi ngay bước warm-up (nên production chưa hề bị đổi và vẫn khoẻ). Chuyện gì xảy ra tiếp theo, và sửa điều kiện thế nào?",
   "pa": [
    [
     "<code>failed()</code> fires rollback even though <code>swap</code> failed, risking pushing broken staging to prod; require <code>swap</code> Succeeded and <code>verify</code> Failed.",
     "<code>failed()</code> vẫn kích hoạt rollback dù <code>swap</code> lỗi, dễ đẩy nhầm staging lên prod; phải đòi <code>swap</code> Succeeded và <code>verify</code> Failed."
    ],
    [
     "Because <code>verify</code> was skipped rather than failed, <code>failed()</code> evaluates to false and <code>rollback</code> is skipped automatically; no change is needed unless you also add <code>succeededOrFailed()</code>.",
     "Vì <code>verify</code> chỉ bị Skipped chứ không Failed nên <code>failed()</code> trả về sai và <code>rollback</code> tự động bị bỏ qua; không cần sửa gì trừ khi bạn thêm <code>succeededOrFailed()</code>."
    ],
    [
     "<code>AzureAppServiceManage@0</code> tracks swap state internally and turns a second swap into a no-op if the first swap failed, so <code>condition: failed()</code> is safe as written.",
     "Task <code>AzureAppServiceManage@0</code> tự lưu trạng thái swap bên trong và biến lần swap thứ hai thành không làm gì nếu lần đầu lỗi, nên giữ <code>condition: failed()</code> là an toàn."
    ],
    [
     "Change <code>condition: failed()</code> to <code>condition: always()</code> and set <code>SourceSlot: production</code> so rollback only reverts when production differs from the previous build number.",
     "Đổi <code>condition: failed()</code> thành <code>condition: always()</code> và đặt <code>SourceSlot: production</code> để bước quay lui chỉ hoàn tác khi production khác số bản build trước."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>failed()</code> evaluates to true if any direct dependency failed—here <code>swap</code> failed, so <code>rollback</code> runs even though <code>verify</code> was skipped and production was never touched. Running another swap could swap the broken staging slot into production. Requiring both <code>dependencies.swap.result == 'Succeeded'</code> and <code>dependencies.verify.result == 'Failed'</code> ensures rollback fires only when a completed swap fails verification.",
   "gtVi": "<code>failed()</code> trả về đúng khi bất kỳ phụ thuộc trực tiếp nào thất bại—ở đây <code>swap</code> lỗi nên <code>rollback</code> vẫn chạy dù <code>verify</code> bị bỏ qua và production chưa hề bị đổi. Chạy swap lần nữa lúc đó có thể đẩy chính bản staging đang lỗi lên production. Điều kiện chuẩn phải đòi cả <code>dependencies.swap.result == 'Succeeded'</code> lẫn <code>dependencies.verify.result == 'Failed'</code> để chỉ quay lui khi swap đã xong mà bước kiểm chứng lại đỏ."
  },
  {
   "ch": 12,
   "nguon": "azd-12-2-pipeline",
   "en": "A team tests their new Azure Pipeline and hits two bugs: (1) a secret committed two commits ago and deleted in the latest commit is missed by <code>./gitleaks git --redact --exit-code 1</code>, which logs <code>1 commits scanned. no leaks found</code>; and (2) the staging smoke test checks only <code>/healthz</code> on a hardcoded URL <code>https://$(webAppName)-staging.azurewebsites.net</code>, which fails DNS resolution on a new App Service with unique default hostname enabled. Which TWO fixes address both issues properly? (Choose TWO)",
   "vi": "Một đội thử pipeline Azure Pipelines mới và gặp hai lỗi: (1) một bí mật được commit cách đây hai commit rồi xoá ở commit mới nhất bị lọt qua <code>./gitleaks git --redact --exit-code 1</code> với dòng log <code>1 commits scanned. no leaks found</code>; và (2) bước smoke test staging chỉ kiểm mỗi <code>/healthz</code> trên địa chỉ ghép cứng <code>https://$(webAppName)-staging.azurewebsites.net</code>, gây lỗi DNS trên App Service mới có bật unique default hostname. Chọn HAI cách sửa đúng cho cả hai vấn đề? (Chọn HAI)",
   "pa": [
    [
     "Add <code>- checkout: self</code> with <code>fetchDepth: 0</code> before running <code>gitleaks git</code> so the agent fetches full Git history instead of the default shallow depth of 1.",
     "Thêm <code>- checkout: self</code> với <code>fetchDepth: 0</code> trước bước <code>gitleaks git</code> để agent lấy đầy đủ lịch sử Git thay vì mặc định checkout nông 1 commit."
    ],
    [
     "Query <code>defaultHostName</code> via <code>az webapp show --slot staging</code>, and check <code>/version</code> (matching commit SHA) plus core GET routes in <code>smoke.sh</code>.",
     "Lấy <code>defaultHostName</code> bằng <code>az webapp show --slot staging</code>, và kiểm thêm <code>/version</code> khớp commit SHA cùng các route GET cốt lõi trong <code>smoke.sh</code>."
    ],
    [
     "Replace <code>gitleaks git</code> with <code>gitleaks dir</code> so the scanner inspects every historical commit automatically without changing the pipeline's checkout depth.",
     "Đổi từ <code>gitleaks git</code> sang <code>gitleaks dir</code> để công cụ tự quét toàn bộ lịch sử commit mà không cần chỉnh tham số độ sâu checkout của pipeline."
    ],
    [
     "Enable <code>SCM_DO_BUILD_DURING_DEPLOYMENT=true</code> on both slots so App Service rebuilds the Node package on the server and registers the short <code>-staging.azurewebsites.net</code> hostname.",
     "Bật <code>SCM_DO_BUILD_DURING_DEPLOYMENT=true</code> trên cả hai slot để App Service tự build lại gói Node phía máy chủ và tự đăng ký hostname ngắn dạng <code>-staging.azurewebsites.net</code>."
    ],
    [
     "Run a full production-scale load test against the staging slot URL during <code>DeployStaging</code> so you verify capacity before swapping slots.",
     "Chạy kiểm thử tải lớn bằng lưu lượng production ngay vào URL slot staging trong stage <code>DeployStaging</code> để kiểm tra sức chịu tải trước khi swap."
    ]
   ],
   "so_dung": 2,
   "gtEn": "New Azure Pipelines default to shallow checkout (<code>fetchDepth: 1</code>), so <code>gitleaks git</code> only sees the latest commit and produces a false green unless <code>fetchDepth: 0</code> is set. Meanwhile, App Service with unique default hostname embeds a region/hash suffix, so you must query <code>defaultHostName</code> from Azure; checking <code>/version</code> and key GET routes prevents stale images or unmounted routes from slipping past a green <code>/healthz</code>. Heavy load tests on staging are risky because staging shares the same App Service plan as production.",
   "gtVi": "Pipeline mới mặc định checkout nông (<code>fetchDepth: 1</code>), nên <code>gitleaks git</code> chỉ thấy mỗi commit cuối và tạo ra \"xanh giả\" trừ khi đặt <code>fetchDepth: 0</code>. Còn App Service bật unique default hostname có thêm hậu tố ngẫu nhiên và vùng nên phải hỏi <code>defaultHostName</code> từ Azure; đồng thời kiểm thêm <code>/version</code> và các route đọc cốt lõi để tránh ảnh cũ hoặc thiếu route lọt qua khi <code>/healthz</code> vẫn 200. Không nên bắn tải nặng vào staging vì nó dùng chung App Service plan với production."
  },
  {
   "ch": 12,
   "nguon": "azd-12-3-van-hanh",
   "en": "During a staging game day, your team injects a fault at <code>10:00</code>. The alert fires at <code>10:03</code>, the on-call engineer acknowledges at <code>10:05</code>, reverts using the runbook so <code>/healthz</code> returns 200 at <code>10:25</code>, and the alert auto-resolves at <code>10:28</code>. The client's contract requires <code>RTO = 15 minutes</code> and <code>RPO = 10 minutes</code>. How do you evaluate this drill?",
   "vi": "Trong buổi diễn tập sự cố ở staging, đội bạn gây lỗi lúc <code>10:00</code>. Cảnh báo kêu lúc <code>10:03</code>, người trực nhận việc lúc <code>10:05</code>, làm theo runbook hoàn tác để <code>/healthz</code> trả 200 lúc <code>10:25</code>, và cảnh báo tự tắt lúc <code>10:28</code>. Hợp đồng khách hàng đặt <code>RTO = 15 phút</code> và <code>RPO = 10 phút</code>. Bạn đánh giá buổi diễn tập này thế nào?",
   "pa": [
    [
     "Recovery took 25 min (over the 15-min RTO) while detect/ack were fast, so fix the runbook; RPO (10 min) was not tested and needs a database restore drill.",
     "Khôi phục mất 25 phút (vượt RTO 15 phút) dù phát hiện/nhận việc nhanh, nên sửa runbook; còn RPO 10 phút chưa được kiểm và cần buổi thử khôi phục CSDL."
    ],
    [
     "Both RTO and RPO passed because detection plus acknowledgement took only 5 minutes (under 10 and 15 minutes), and the remaining 20 minutes only reflect Azure Monitor's auto-resolve delay.",
     "Cả RTO lẫn RPO đều đạt vì tổng thời gian phát hiện và nhận việc chỉ mất 5 phút (thấp hơn 10 và 15 phút), còn 20 phút sau chỉ là độ trễ tự tắt cảnh báo của Azure Monitor."
    ],
    [
     "The main bottleneck is alert detection latency, so shorten the alert rule's evaluation window from 3 minutes to 10 seconds and consider the 10-minute RPO verified since no tables were dropped during the drill.",
     "Nút thắt chính là độ trễ phát hiện cảnh báo, nên cần giảm cửa sổ đánh giá cảnh báo từ 3 phút xuống 10 giây và coi như RPO 10 phút đã đạt vì không có bảng nào bị xoá trong buổi tập."
    ],
    [
     "Recovery time is measured from alert resolution back to acknowledgement (23 minutes), so disabling auto-resolve on the alert rule will bring MTTR below the 15-minute RTO target.",
     "Thời gian khôi phục được tính từ lúc cảnh báo tắt ngược về lúc nhận việc (23 phút), nên tắt chế độ tự giải quyết (auto-resolve) trên rule cảnh báo sẽ kéo MTTR xuống dưới mục tiêu RTO 15 phút."
    ]
   ],
   "so_dung": 1,
   "gtEn": "From fault injection (10:00) to service recovery (10:25) is 25 minutes—with 20 minutes spent after acknowledgement executing the runbook—which breaches the 15-minute RTO target, pointing directly to unclear runbook steps or missing permissions. Detection (3 min) and acknowledgement (2 min) are not the bottleneck. Finally, RPO measures acceptable data loss and can only be verified by an actual backup restore test, not an availability drill.",
   "gtVi": "Từ lúc gây lỗi (10:00) tới lúc hệ thống phục hồi (10:25) là 25 phút—trong đó mất tới 20 phút sau khi nhận việc để chạy runbook—vượt mục tiêu RTO 15 phút, cho thấy nút thắt nằm ở các bước hoàn tác hoặc quyền chạy trong runbook chứ không phải tốc độ phát hiện (3 phút). Ngoài ra, RPO đo lượng dữ liệu tối đa chấp nhận mất nên chỉ kiểm chứng được bằng buổi thử khôi phục bản sao lưu CSDL, không phải buổi diễn tập dừng/bật ứng dụng."
  },
  {
   "ch": 12,
   "nguon": "azd-12-3-van-hanh",
   "en": "Before handing over LabFlow to another team, an engineer runs <code>az role assignment list --all --include-inherited --output table</code>, removes one departed intern's direct role, and runs an automated YAML handover checker that passes 8/8 checks. They conclude: \"Access is fully audited—no account lacks MFA—and the handover docs are proven to work for rebuilding from scratch.\" What two blind spots remain?",
   "vi": "Trước khi bàn giao LabFlow cho đội khác, một kỹ sư chạy <code>az role assignment list --all --include-inherited --output table</code>, gỡ một quyền gán trực tiếp của thực tập sinh đã nghỉ, và chạy bộ kiểm YAML bàn giao đạt 8/8 quy tắc. Họ kết luận: \"Kiểm kê quyền xong xuôi—không còn tài khoản nào thiếu MFA—và tài liệu bàn giao đã được chứng minh là dựng lại được từ đầu.\" Hai điểm mù nào vẫn còn đó?",
   "pa": [
    [
     "RBAC lists cannot spot accounts missing MFA or old test accounts (needs an Entra ID inventory), and YAML checks only test consistency until another person rebuilds from scratch.",
     "Bản liệt kê RBAC không thấy tài khoản thiếu MFA hay tài khoản thử nghiệm cũ (cần kiểm kê Entra ID riêng), và bộ kiểm YAML chỉ kiểm khớp chéo cho tới khi người khác dựng thử từ đầu."
    ],
    [
     "<code>az role assignment list --all</code> skips inherited roles unless you also run it inside every subscription separately, and the automated handover checker cannot read <code>secrets.yml</code> unless you paste secret values into it for rotation validation.",
     "Lệnh <code>az role assignment list --all</code> bỏ qua quyền kế thừa trừ khi chạy riêng từng subscription, còn bộ kiểm máy không đọc được <code>secrets.yml</code> nếu bạn không dán giá trị bí mật vào để kiểm hạn xoay."
    ],
    [
     "Removing a direct role assignment takes 7 days to take effect in Azure RBAC, and handover bundles are only valid when published as a shared Azure Dashboard resource instead of YAML files in Git.",
     "Gỡ một gán quyền trực tiếp mất tới 7 ngày mới có hiệu lực trong Azure RBAC, còn gói bàn giao chỉ hợp lệ khi xuất bản thành tài nguyên Azure Dashboard chia sẻ thay vì lưu dạng tệp YAML trong Git."
    ],
    [
     "Entra ID automatically enables MFA on every account that appears in <code>az role assignment list</code>, so the only blind spot is forgetting to delete the <code>README.md</code> teardown instructions before sending the bundle.",
     "Entra ID tự động bật MFA cho mọi tài khoản xuất hiện trong <code>az role assignment list</code>, nên điểm mù duy nhất là quên xoá mục hướng dẫn gỡ bỏ trong <code>README.md</code> trước khi gửi gói bàn giao."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Azure RBAC role inventory and Entra ID account/MFA inventory answer two different questions: RBAC lists who has permissions on resources, while Entra ID (Conditional Access / authentication methods) shows whether user or forgotten test accounts actually have MFA enforced. Likewise, a handover linter verifies that alerts reference existing runbooks and panels, but only having another engineer execute the runbook and rebuild from a clean machine proves the documentation works.",
   "gtVi": "Bản kiểm kê role RBAC và bản kiểm kê tài khoản/MFA trong Entra ID trả lời hai câu khác nhau: RBAC cho biết ai có quyền ở đâu, còn Entra ID mới cho biết tài khoản người dùng hay tài khoản thử nghiệm cũ có bị bắt bật MFA/Conditional Access hay không. Tương tự, bộ kiểm máy chỉ đảm bảo các tệp YAML khớp chéo nhau, chỉ khi một người khác làm theo từ máy trắng mới chứng minh tài liệu thật sự chạy được."
  }
 ],
 "lap_trinh": [
  {
   "id": "PT3-A",
   "points": 4,
   "en": "<p>Write a POSIX-compatible Bash function <code>audit_pipeline_security</code> (must work on both bash 3.2 and bash 5, using only built-in shell commands plus POSIX <code>awk</code>, <code>sed</code>, <code>grep</code>, <code>sort</code>, <code>uniq</code>, <code>cut</code>, <code>tr</code>, <code>head</code>, <code>tail</code>, <code>wc</code>, <code>printf</code>) that reads Azure Pipelines deployment audit records from <code>stdin</code> and flags protected-resource and OIDC security violations.</p><p><b>Input format:</b> Pipe-delimited lines with 8 fields:<br><code>run_id | env | branch | auth_type | open_access | scope_level | has_approval | source_origin</code></p><ul><li>Trim leading and trailing spaces, tabs, and carriage returns (<code>\\r</code>) around each field.</li><li>Ignore blank/whitespace-only lines, comment lines starting with <code>#</code> (after trimming), header lines whose first field (case-insensitive) is <code>run_id</code>, and malformed lines that do not have exactly 8 fields or have an empty <code>run_id</code>.</li><li>Normalize <code>env</code>, <code>auth_type</code>, <code>open_access</code>, <code>scope_level</code>, <code>has_approval</code>, and <code>source_origin</code> to lowercase. Keep <code>run_id</code> and <code>branch</code> case-sensitive. Accept any <code>env</code> value (do not filter out values outside <code>dev</code>/<code>staging</code>/<code>prod</code>) and print it lowercased as-is.</li></ul><p><b>Security rules:</b> Check all 6 rules for each valid row and collect violated codes in exact ASCII alphabetical order (<code>CLIENT_SECRET</code>, <code>FORK_TARGET</code>, <code>OPEN_ACCESS</code>, <code>PROD_NON_MAIN</code>, <code>PROD_NO_APPROVAL</code>, <code>WIDE_SCOPE</code>):</p><ul><li><code>CLIENT_SECRET</code>: <code>auth_type</code> is not <code>wif</code>.</li><li><code>FORK_TARGET</code>: <code>source_origin</code> is <code>fork</code> and <code>env</code> is <code>staging</code> or <code>prod</code>.</li><li><code>OPEN_ACCESS</code>: <code>open_access</code> is <code>true</code>.</li><li><code>PROD_NON_MAIN</code>: <code>env</code> is <code>prod</code> and <code>branch</code> is not exactly <code>refs/heads/main</code>.</li><li><code>PROD_NO_APPROVAL</code>: <code>env</code> is <code>prod</code> and <code>has_approval</code> is not <code>true</code>.</li><li><code>WIDE_SCOPE</code>: <code>scope_level</code> is not <code>resource_group</code> (e.g., <code>subscription</code> or <code>management_group</code>).</li></ul><p><b>Output format (ASCII only):</b></p><ul><li>Do not deduplicate rows: emit one line per valid row and sort all emitted lines in ASCII order (<code>LC_ALL=C sort</code>, ordering by <code>run_id</code> and breaking any duplicate <code>run_id</code> ties by the full output line):<br>If 0 violations: <code>&lt;run_id&gt; ALLOW &lt;env&gt;</code><br>If 1 or more violations: <code>&lt;run_id&gt; BLOCK &lt;env&gt; &lt;code1,code2,...&gt;</code></li><li>Always print one final summary line (even if there are 0 valid rows):<br><code>SUMMARY total=&lt;N&gt; allow=&lt;A&gt; block=&lt;B&gt;</code></li></ul>",
   "vi": "<p>Viết hàm Bash <code>audit_pipeline_security</code> (chạy được trên cả bash 3.2 lẫn bash 5, chỉ dùng lệnh nội bộ của shell cùng <code>awk</code>, <code>sed</code>, <code>grep</code>, <code>sort</code>, <code>uniq</code>, <code>cut</code>, <code>tr</code>, <code>head</code>, <code>tail</code>, <code>wc</code>, <code>printf</code> chuẩn POSIX) đọc bản ghi kiểm toán triển khai Azure Pipelines từ <code>stdin</code> và gắn cờ các vi phạm bảo mật về tài nguyên được bảo vệ và OIDC.</p><p><b>Định dạng đầu vào:</b> Các dòng ngăn cách bởi dấu <code>|</code> gồm 8 cột:<br><code>run_id | env | branch | auth_type | open_access | scope_level | has_approval | source_origin</code></p><ul><li>Cắt khoảng trắng, tab và ký tự <code>\\r</code> (CRLF) ở đầu và cuối từng trường.</li><li>Bỏ qua dòng trống, dòng chú thích bắt đầu bằng <code>#</code> (sau khi cắt khoảng trắng đầu), dòng tiêu đề có cột đầu là <code>run_id</code> (không phân biệt hoa thường), và dòng lỗi không đủ đúng 8 cột hoặc rỗng <code>run_id</code>.</li><li>Chuyển <code>env</code>, <code>auth_type</code>, <code>open_access</code>, <code>scope_level</code>, <code>has_approval</code>, <code>source_origin</code> sang chữ thường. Giữ nguyên hoa thường của <code>run_id</code> và <code>branch</code>. Chấp nhận mọi giá trị <code>env</code> (không loại giá trị ngoài <code>dev</code>/<code>staging</code>/<code>prod</code>) và in nguyên sau khi hạ chữ thường.</li></ul><p><b>Quy tắc kiểm tra:</b> Kiểm đủ cả 6 quy tắc cho mỗi dòng hợp lệ và ghép mã vi phạm theo đúng thứ tự bảng chữ cái ASCII (<code>CLIENT_SECRET</code>, <code>FORK_TARGET</code>, <code>OPEN_ACCESS</code>, <code>PROD_NON_MAIN</code>, <code>PROD_NO_APPROVAL</code>, <code>WIDE_SCOPE</code>):</p><ul><li><code>CLIENT_SECRET</code>: <code>auth_type</code> khác <code>wif</code>.</li><li><code>FORK_TARGET</code>: <code>source_origin</code> là <code>fork</code> và <code>env</code> là <code>staging</code> hoặc <code>prod</code>.</li><li><code>OPEN_ACCESS</code>: <code>open_access</code> là <code>true</code>.</li><li><code>PROD_NON_MAIN</code>: <code>env</code> là <code>prod</code> và <code>branch</code> không khớp chính xác <code>refs/heads/main</code>.</li><li><code>PROD_NO_APPROVAL</code>: <code>env</code> là <code>prod</code> và <code>has_approval</code> khác <code>true</code>.</li><li><code>WIDE_SCOPE</code>: <code>scope_level</code> khác <code>resource_group</code> (ví dụ <code>subscription</code> hoặc <code>management_group</code>).</li></ul><p><b>Định dạng đầu ra (chỉ dùng ASCII):</b></p><ul><li>Không loại dòng trùng <code>run_id</code>: mỗi dòng hợp lệ in một dòng và sắp xếp toàn bộ các dòng kết quả theo thứ tự ASCII (<code>LC_ALL=C sort</code>, tức sắp theo <code>run_id</code> và nếu trùng <code>run_id</code> thì so tiếp cả dòng đầu ra):<br>Nếu 0 vi phạm: <code>&lt;run_id&gt; ALLOW &lt;env&gt;</code><br>Nếu có ít nhất 1 vi phạm: <code>&lt;run_id&gt; BLOCK &lt;env&gt; &lt;code1,code2,...&gt;</code></li><li>Luôn in thêm một dòng tổng kết ở cuối (kể cả khi có 0 dòng hợp lệ):<br><code>SUMMARY total=&lt;N&gt; allow=&lt;A&gt; block=&lt;B&gt;</code></li></ul>",
   "cho": "# Test datasets for audit_pipeline_security\nCASE_NORMAL=$(cat <<'EOF'\n# Standard deployment audit batch\nrun_id | env | branch | auth_type | open_access | scope_level | has_approval | source_origin\nrun-104 | prod | refs/heads/main | wif | false | resource_group | true | internal\nrun-101 | dev | refs/heads/feature/ui | wif | false | resource_group | false | internal\nrun-103 | prod | refs/heads/feature/hotfix | secret | true | subscription | false | internal\nrun-102 | staging | refs/pull/18/merge | wif | false | resource_group | false | fork\nrun-105 | dev | refs/pull/19/merge | wif | false | resource_group | false | fork\nEOF\n)\n\nCASE_EDGE=$(cat <<'EOF'\n  # Dirty whitespace, mixed case, prefix trap, management_group, malformed rows\n\n  RUN_ID | ENV | BRANCH | AUTH_TYPE | OPEN_ACCESS | SCOPE_LEVEL | HAS_APPROVAL | SOURCE_ORIGIN\n  run-202 | PROD | refs/heads/main-hotfix | WIF | FALSE | resource_group | TRUE | INTERNAL\n  run-201 | Staging | refs/heads/main | WIF | False | Management_Group | False | Internal\n  run-203 | prod | refs/heads/main | wif | false | resource_group | false | fork\n  bad-row | only | three\n  | prod | refs/heads/main | wif | false | resource_group | true | internal\nEOF\n)\n\nCASE_EMPTY=$(cat <<'EOF'\n# No valid runs\n\nrun_id | env | branch | auth_type | open_access | scope_level | has_approval | source_origin\nEOF\n)",
   "viet": "audit_pipeline_security() {\n  # write your solution here\n  :\n}",
   "chay": "echo '=== CASE 1: NORMAL ==='\nprintf '%s\\n' \"$CASE_NORMAL\" | audit_pipeline_security\necho '=== CASE 2: EDGE ==='\nprintf '%s\\n' \"$CASE_EDGE\" | audit_pipeline_security\necho '=== CASE 3: EMPTY ==='\nprintf '%s\\n' \"$CASE_EMPTY\" | audit_pipeline_security",
   "giai": "audit_pipeline_security() {\n  # Parse, validate, and classify each pipeline run with POSIX awk\n  local lines total allow block\n  lines=\"$(LC_ALL=C awk -F'|' '\n    function trim(s) {\n      gsub(/^[ \\t\\r]+|[ \\t\\r]+$/, \"\", s)\n      return s\n    }\n    {\n      raw = trim($0)\n      if (raw == \"\" || substr(raw, 1, 1) == \"#\") next\n      if (NF != 8) next\n      rid = trim($1)\n      if (rid == \"\" || tolower(rid) == \"run_id\") next\n      env = tolower(trim($2))\n      branch = trim($3)\n      auth = tolower(trim($4))\n      open_acc = tolower(trim($5))\n      scope = tolower(trim($6))\n      appr = tolower(trim($7))\n      orig = tolower(trim($8))\n      codes = \"\"\n      if (auth != \"wif\") codes = codes (codes ? \",\" : \"\") \"CLIENT_SECRET\"\n      if (orig == \"fork\" && (env == \"staging\" || env == \"prod\")) codes = codes (codes ? \",\" : \"\") \"FORK_TARGET\"\n      if (open_acc == \"true\") codes = codes (codes ? \",\" : \"\") \"OPEN_ACCESS\"\n      if (env == \"prod\" && branch != \"refs/heads/main\") codes = codes (codes ? \",\" : \"\") \"PROD_NON_MAIN\"\n      if (env == \"prod\" && appr != \"true\") codes = codes (codes ? \",\" : \"\") \"PROD_NO_APPROVAL\"\n      if (scope != \"resource_group\") codes = codes (codes ? \",\" : \"\") \"WIDE_SCOPE\"\n      if (codes == \"\") printf \"%s ALLOW %s\\n\", rid, env\n      else printf \"%s BLOCK %s %s\\n\", rid, env, codes\n    }\n  ' | LC_ALL=C sort)\"\n  total=0\n  allow=0\n  block=0\n  if [ -n \"$lines\" ]; then\n    printf '%s\\n' \"$lines\"\n    total=\"$(printf '%s\\n' \"$lines\" | wc -l | tr -d ' ')\"\n    allow=\"$(printf '%s\\n' \"$lines\" | grep -c ' ALLOW ' || true)\"\n    block=\"$(printf '%s\\n' \"$lines\" | grep -c ' BLOCK ' || true)\"\n  fi\n  printf 'SUMMARY total=%s allow=%s block=%s\\n' \"$total\" \"$allow\" \"$block\"\n}",
   "rubric": [
    [
     "parse",
     "Cleans whitespace, normalizes case, and ignores comments, headers, and malformed rows",
     "Cắt khoảng trắng, chuẩn hoá chữ thường, bỏ qua dòng trống, chú thích, tiêu đề và dòng sai số cột",
     1
    ],
    [
     "rules",
     "Evaluates all 6 security rules accurately including exact branch match and non-resource_group scopes",
     "Kiểm đúng đủ 6 quy tắc bảo mật gồm khớp chính xác nhánh main và các phạm vi rộng hơn resource_group",
     2
    ],
    [
     "format",
     "Sorts output deterministically with LC_ALL=C sort and prints accurate SUMMARY including empty input",
     "Sắp xếp kết quả tất định bằng LC_ALL=C sort và in đúng dòng SUMMARY kể cả khi đầu vào rỗng",
     1
    ]
   ],
   "sai": [
    [
     "Prefix match on refs/heads/main allows main-hotfix",
     "if (env == \"prod\" && branch != \"refs/heads/main\")",
     "if (env == \"prod\" && index(branch, \"refs/heads/main\") != 1)"
    ],
    [
     "Requires approval on all environments instead of prod only",
     "if (env == \"prod\" && appr != \"true\")",
     "if (appr != \"true\")"
    ],
    [
     "Checks subscription scope only and misses management_group",
     "if (scope != \"resource_group\")",
     "if (scope == \"subscription\")"
    ],
    [
     "Flags fork deploys only on prod and misses staging",
     "if (orig == \"fork\" && (env == \"staging\" || env == \"prod\"))",
     "if (orig == \"fork\" && env == \"prod\")"
    ],
    [
     "Forgets to lowercase env field",
     "env = tolower(trim($2))",
     "env = trim($2)"
    ]
   ],
   "dung": [
    [
     "Count summary using POSIX awk instead of wc and grep",
     "    total=\"$(printf '%s\\n' \"$lines\" | wc -l | tr -d ' ')\"\n    allow=\"$(printf '%s\\n' \"$lines\" | grep -c ' ALLOW ' || true)\"\n    block=\"$(printf '%s\\n' \"$lines\" | grep -c ' BLOCK ' || true)\"\n  fi\n  printf 'SUMMARY total=%s allow=%s block=%s\\n' \"$total\" \"$allow\" \"$block\"",
     "    printf '%s\\n' \"$lines\" | LC_ALL=C awk '$2==\"ALLOW\"{a++} $2==\"BLOCK\"{b++} END{printf \"SUMMARY total=%d allow=%d block=%d\\n\", a+b, a+0, b+0}'\n    return 0\n  fi\n  printf 'SUMMARY total=%s allow=%s block=%s\\n' \"$total\" \"$allow\" \"$block\""
    ]
   ],
   "ket_qua": "=== CASE 1: NORMAL ===\nrun-101 ALLOW dev\nrun-102 BLOCK staging FORK_TARGET\nrun-103 BLOCK prod CLIENT_SECRET,OPEN_ACCESS,PROD_NON_MAIN,PROD_NO_APPROVAL,WIDE_SCOPE\nrun-104 ALLOW prod\nrun-105 ALLOW dev\nSUMMARY total=5 allow=3 block=2\n=== CASE 2: EDGE ===\nrun-201 BLOCK staging WIDE_SCOPE\nrun-202 BLOCK prod PROD_NON_MAIN\nrun-203 BLOCK prod FORK_TARGET,PROD_NO_APPROVAL\nSUMMARY total=3 allow=0 block=3\n=== CASE 3: EMPTY ===\nSUMMARY total=0 allow=0 block=0"
  },
  {
   "id": "PT3-B",
   "points": 4,
   "en": "<p>Write a POSIX-compatible Bash function <code>audit_cost_report</code> (must work on both bash 3.2 and bash 5, using only built-in shell commands plus POSIX <code>awk</code>, <code>sed</code>, <code>grep</code>, <code>sort</code>, <code>uniq</code>, <code>cut</code>, <code>tr</code>, <code>head</code>, <code>tail</code>, <code>wc</code>, <code>printf</code>) that takes a monthly budget as argument <code>$1</code> (guaranteed to be a valid non-negative number), reads daily Azure cost records from <code>stdin</code>, and prints a handover cost and anomaly summary.</p><p><b>Input format:</b> Pipe-delimited lines with 6 fields:<br><code>day | rg | resource | env | owner | cost</code></p><ul><li>Trim leading and trailing spaces, tabs, and carriage returns (<code>\\r</code>) around each field.</li><li>Ignore blank/whitespace-only lines, comment lines starting with <code>#</code> (after trimming), header lines whose first field (case-insensitive) is <code>day</code>, and malformed lines that do not have exactly 6 fields, have an empty <code>day</code> or <code>resource</code>, or have a non-numeric/negative <code>cost</code> (must match <code>^[0-9]+(\\.[0-9]+)?$</code>). Do not validate the calendar format of <code>day</code> beyond non-empty (test inputs use <code>YYYY-MM-DD</code> strings).</li><li>Normalize <code>env</code> and <code>owner</code> to lowercase. Treat an empty string, <code>-</code>, or <code>none</code> as missing. When <code>env</code> is missing, group it under <code>untagged</code> (rows with literal <code>env = untagged</code> merge into the same <code>ENV untagged</code> group, though literal <code>untagged</code> does not count as missing for <code>ORPHAN</code>). Keep <code>day</code> and <code>resource</code> case-sensitive.</li></ul><p><b>Calculations and output format (ASCII only; perform all threshold comparisons on exact unrounded floating-point values and format money with 2 decimals <code>%.2f</code> only when printing):</b></p><ol><li><code>TOTAL &lt;total_cost&gt;</code> — sum of <code>cost</code> across all valid rows (<code>0.00</code> if none).</li><li><code>FORECAST &lt;forecast&gt; &lt;status&gt;</code> — let <code>D</code> be the number of distinct days in valid rows. If <code>D == 0</code>, print <code>FORECAST 0.00 OK</code>. Otherwise <code>forecast = (total_cost / D) * 30</code>, and <code>status</code> is <code>OVER</code> if <code>forecast &gt; budget</code> (strictly greater, unrounded), else <code>OK</code>.</li><li><code>ENV &lt;env_name&gt; &lt;env_total&gt;</code> — total cost per distinct <code>env</code> (including <code>untagged</code>), sorted by <code>&lt;env_name&gt;</code> in ASCII order. If 0 valid rows, print <code>ENV NONE</code>.</li><li><code>ORPHAN &lt;resource&gt; &lt;orphan_cost&gt;</code> — each distinct resource that has at least one valid row with missing <code>env</code> OR missing <code>owner</code>, summing its cost across those missing-tag rows, sorted by <code>&lt;resource&gt;</code> in ASCII order. If none, print <code>ORPHAN NONE</code>.</li><li><code>ANOMALY &lt;day&gt; &lt;day_total&gt; &lt;median&gt;</code> — sum cost per distinct day, sort the <code>D</code> daily totals ascending as <code>v[1]..v[D]</code>, compute <code>median = v[(D+1)/2]</code> when <code>D</code> is odd or <code>(v[D/2] + v[D/2+1]) / 2</code> when <code>D</code> is even, and print every day where <code>day_total &gt; 1.5 * median</code> (strictly greater, unrounded), sorted by <code>&lt;day&gt;</code> in ASCII ascending order. If none (or <code>D == 0</code>), print <code>ANOMALY NONE</code>.</li></ol>",
   "vi": "<p>Viết hàm Bash <code>audit_cost_report</code> (chạy được trên cả bash 3.2 lẫn bash 5, chỉ dùng lệnh nội bộ của shell cùng <code>awk</code>, <code>sed</code>, <code>grep</code>, <code>sort</code>, <code>uniq</code>, <code>cut</code>, <code>tr</code>, <code>head</code>, <code>tail</code>, <code>wc</code>, <code>printf</code> chuẩn POSIX) nhận ngân sách tháng qua tham số <code>$1</code> (luôn được truyền là một số không âm hợp lệ), đọc bảng chi phí Azure hằng ngày từ <code>stdin</code> và in tóm tắt chi phí, tài nguyên nghi mồ côi và ngày bất thường cho báo cáo bàn giao.</p><p><b>Định dạng đầu vào:</b> Các dòng ngăn cách bởi dấu <code>|</code> gồm 6 cột:<br><code>day | rg | resource | env | owner | cost</code></p><ul><li>Cắt khoảng trắng, tab và ký tự <code>\\r</code> (CRLF) ở đầu và cuối từng trường.</li><li>Bỏ qua dòng trống, dòng chú thích bắt đầu bằng <code>#</code> (sau khi cắt khoảng trắng đầu), dòng tiêu đề có cột đầu là <code>day</code> (không phân biệt hoa thường), và dòng lỗi không đủ đúng 6 cột, rỗng <code>day</code> hoặc <code>resource</code>, hoặc <code>cost</code> không phải số không âm (phải khớp <code>^[0-9]+(\\.[0-9]+)?$</code>). Không cần kiểm định dạng lịch của <code>day</code> ngoài việc khác rỗng (dữ liệu kiểm thử dùng chuỗi <code>YYYY-MM-DD</code>).</li><li>Chuyển <code>env</code> và <code>owner</code> sang chữ thường. Coi chuỗi rỗng, <code>-</code> hoặc <code>none</code> là thiếu tag. Khi thiếu <code>env</code> thì gom vào nhóm <code>untagged</code> (dòng có sẵn <code>env</code> là <code>untagged</code> cũng gộp chung vào nhóm <code>ENV untagged</code>, nhưng không bị tính là thiếu tag cho <code>ORPHAN</code>). Giữ nguyên hoa thường của <code>day</code> và <code>resource</code>.</li></ul><p><b>Tính toán và định dạng đầu ra (chỉ dùng ASCII; mọi phép so sánh ngưỡng dùng giá trị số thực chưa làm tròn, chỉ định dạng 2 chữ số thập phân <code>%.2f</code> khi in):</b></p><ol><li><code>TOTAL &lt;total_cost&gt;</code> — tổng <code>cost</code> của mọi dòng hợp lệ (<code>0.00</code> nếu rỗng).</li><li><code>FORECAST &lt;forecast&gt; &lt;status&gt;</code> — gọi <code>D</code> là số ngày khác nhau trong các dòng hợp lệ. Nếu <code>D == 0</code> in <code>FORECAST 0.00 OK</code>. Ngược lại <code>forecast = (total_cost / D) * 30</code>, và <code>status</code> là <code>OVER</code> nếu <code>forecast &gt; budget</code> (lớn hơn hẳn trên giá trị chưa làm tròn), ngược lại là <code>OK</code>.</li><li><code>ENV &lt;env_name&gt; &lt;env_total&gt;</code> — tổng chi phí theo từng <code>env</code> (gồm cả <code>untagged</code>), sắp tăng dần theo <code>&lt;env_name&gt;</code> theo thứ tự ASCII. Nếu 0 dòng hợp lệ in <code>ENV NONE</code>.</li><li><code>ORPHAN &lt;resource&gt; &lt;orphan_cost&gt;</code> — từng tài nguyên khác nhau có ít nhất một dòng hợp lệ thiếu <code>env</code> HOẶC thiếu <code>owner</code>, tính tổng chi phí của các dòng thiếu tag đó, sắp tăng dần theo <code>&lt;resource&gt;</code> theo thứ tự ASCII. Nếu không có in <code>ORPHAN NONE</code>.</li><li><code>ANOMALY &lt;day&gt; &lt;day_total&gt; &lt;median&gt;</code> — tính tổng chi phí mỗi ngày, sắp tăng dần <code>D</code> tổng ngày thành <code>v[1]..v[D]</code>, tính trung vị <code>median = v[(D+1)/2]</code> nếu <code>D</code> lẻ hoặc <code>(v[D/2] + v[D/2+1]) / 2</code> nếu <code>D</code> chẵn, rồi in mọi ngày có <code>day_total &gt; 1.5 * median</code> (lớn hơn hẳn trên giá trị chưa làm tròn), sắp tăng dần theo <code>&lt;day&gt;</code> theo thứ tự ASCII. Nếu không có (hoặc <code>D == 0</code>) in <code>ANOMALY NONE</code>.</li></ol>",
   "cho": "# Test datasets for audit_cost_report\nCOST_SPIKE=$(cat <<'EOF'\n# 6-day export with spike days and orphan resources (even day count)\nday | rg | resource | env | owner | cost\n2026-12-01 | rg-labflow-lab | plan-lab | Lab | ops-a | 6.00\n2026-12-01 | rg-labflow-lab | disk-old | - | - | 2.00\n2026-12-02 | rg-labflow-lab | plan-lab | lab | ops-a | 6.00\n2026-12-02 | rg-labflow-lab | pg-lab | lab | NONE | 4.00\n2026-12-03 | rg-labflow-lab | plan-lab | lab | ops-a | 6.00\n2026-12-03 | rg-labflow-lab | pip-old |  | ops-b | 4.00\n2026-12-04 | rg-labflow-stg | plan-stg | staging | ops-a | 14.00\n2026-12-05 | rg-labflow-stg | plan-stg | staging | ops-a | 14.00\n2026-12-05 | rg-labflow-lab | log-lab | lab | ops-a | 5.00\n2026-12-06 | rg-labflow-lab | log-lab | lab | ops-a | 55.00\n2026-12-06 | rg-labflow-lab | disk-old | - | none | 4.00\n  malformed | row | only\n2026-12-06 | rg-labflow-lab | bad-cost | lab | ops-a | -5.00\nEOF\n)\n\nCOST_CLEAN=$(cat <<'EOF'\n# 5-day clean export hitting exact budget boundary (odd day count)\nDAY | RG | RESOURCE | ENV | OWNER | COST\n2026-12-01 | rg-labflow-lab | plan-lab | lab | ops-a | 10.00\n2026-12-02 | rg-labflow-lab | plan-lab | lab | ops-a | 10.00\n2026-12-03 | rg-labflow-lab | plan-lab | lab | ops-a | 10.00\n2026-12-04 | rg-labflow-lab | plan-lab | lab | ops-a | 10.00\n2026-12-05 | rg-labflow-lab | plan-lab | lab | ops-a | 10.00\nEOF\n)\n\nCOST_EMPTY=$(cat <<'EOF'\n# Header only\nday | rg | resource | env | owner | cost\nEOF\n)",
   "viet": "audit_cost_report() {\n  # write your solution here\n  :\n}",
   "chay": "echo '=== CASE 1: SPIKE AND ORPHANS (budget 400) ==='\nprintf '%s\\n' \"$COST_SPIKE\" | audit_cost_report 400\necho '=== CASE 2: CLEAN EXACT BUDGET (budget 300) ==='\nprintf '%s\\n' \"$COST_CLEAN\" | audit_cost_report 300\necho '=== CASE 3: EMPTY (budget 100) ==='\nprintf '%s\\n' \"$COST_EMPTY\" | audit_cost_report 100",
   "giai": "audit_cost_report() {\n  # Aggregate totals, forecast, env costs, orphans, and median-based anomalies\n  local budget=\"$1\"\n  LC_ALL=C awk -F'|' -v budget=\"$budget\" '\n    function trim(s) {\n      gsub(/^[ \\t\\r]+|[ \\t\\r]+$/, \"\", s)\n      return s\n    }\n    function is_missing(s) {\n      return (s == \"\" || s == \"-\" || s == \"none\")\n    }\n    function sort_str(a, n,    i, j, key) {\n      for (i = 2; i <= n; i++) {\n        key = a[i]\n        j = i - 1\n        while (j >= 1 && a[j] > key) {\n          a[j + 1] = a[j]\n          j--\n        }\n        a[j + 1] = key\n      }\n    }\n    function sort_num(a, n,    i, j, key) {\n      for (i = 2; i <= n; i++) {\n        key = a[i]\n        j = i - 1\n        while (j >= 1 && a[j] + 0 > key + 0) {\n          a[j + 1] = a[j]\n          j--\n        }\n        a[j + 1] = key\n      }\n    }\n    {\n      raw = trim($0)\n      if (raw == \"\" || substr(raw, 1, 1) == \"#\") next\n      if (NF != 6) next\n      d = trim($1)\n      if (d == \"\" || tolower(d) == \"day\") next\n      res = trim($3)\n      env = tolower(trim($4))\n      own = tolower(trim($5))\n      cstr = trim($6)\n      if (res == \"\" || cstr !~ /^[0-9]+(\\.[0-9]+)?$/) next\n      c = cstr + 0\n      tot += c\n      nrows++\n      day_tot[d] += c\n      env_missing = is_missing(env)\n      own_missing = is_missing(own)\n      env_key = env_missing ? \"untagged\" : env\n      env_tot[env_key] += c\n      if (env_missing || own_missing) {\n        orphan_tot[res] += c\n      }\n    }\n    END {\n      ndays = 0\n      for (d in day_tot) {\n        ndays++\n        days[ndays] = d\n        vals[ndays] = day_tot[d]\n      }\n      printf \"TOTAL %.2f\\n\", tot + 0\n      if (ndays == 0) {\n        printf \"FORECAST 0.00 OK\\n\"\n        printf \"ENV NONE\\n\"\n        printf \"ORPHAN NONE\\n\"\n        printf \"ANOMALY NONE\\n\"\n        exit 0\n      }\n      fc = (tot / ndays) * 30\n      status = (fc > budget + 0) ? \"OVER\" : \"OK\"\n      printf \"FORECAST %.2f %s\\n\", fc, status\n      nenv = 0\n      for (e in env_tot) { nenv++; envs[nenv] = e }\n      sort_str(envs, nenv)\n      for (i = 1; i <= nenv; i++) {\n        printf \"ENV %s %.2f\\n\", envs[i], env_tot[envs[i]]\n      }\n      norph = 0\n      for (r in orphan_tot) { norph++; orphs[norph] = r }\n      if (norph == 0) {\n        printf \"ORPHAN NONE\\n\"\n      } else {\n        sort_str(orphs, norph)\n        for (i = 1; i <= norph; i++) {\n          printf \"ORPHAN %s %.2f\\n\", orphs[i], orphan_tot[orphs[i]]\n        }\n      }\n      sort_num(vals, ndays)\n      if (ndays % 2 == 1) {\n        med = vals[(ndays + 1) / 2]\n      } else {\n        med = (vals[ndays / 2] + vals[ndays / 2 + 1]) / 2\n      }\n      sort_str(days, ndays)\n      nanom = 0\n      for (i = 1; i <= ndays; i++) {\n        d = days[i]\n        if (day_tot[d] > 1.5 * med) {\n          printf \"ANOMALY %s %.2f %.2f\\n\", d, day_tot[d], med\n          nanom++\n        }\n      }\n      if (nanom == 0) printf \"ANOMALY NONE\\n\"\n    }\n  '\n}",
   "rubric": [
    [
     "clean",
     "Filters comments, headers, malformed/negative rows, and normalizes missing env/owner tags",
     "Lọc chú thích, tiêu đề, dòng lỗi/số âm và chuẩn hoá các trường hợp thiếu tag env/owner",
     1
    ],
    [
     "forecast",
     "Computes total, distinct-day 30-day forecast, strict budget comparison, and sorted ENV breakdown",
     "Tính đúng tổng, dự báo 30 ngày theo số ngày khác nhau, so sánh ngân sách và phân bổ theo ENV có sắp xếp",
     1
    ],
    [
     "orphan",
     "Flags resources missing either env or owner and aggregates their untagged cost in ASCII order",
     "Gắn cờ tài nguyên thiếu env hoặc owner và cộng đúng chi phí thiếu tag theo thứ tự ASCII",
     1
    ],
    [
     "anomaly",
     "Computes exact odd/even median of daily totals and reports anomaly days (> 1.5 * median) in order",
     "Tính đúng trung vị chẵn/lẻ của tổng chi phí ngày và báo các ngày bất thường (> 1.5 * trung vị) đúng thứ tự",
     1
    ]
   ],
   "sai": [
    [
     "Uses mean instead of median for anomaly threshold",
     "if (day_tot[d] > 1.5 * med)",
     "if (day_tot[d] > 1.5 * (tot / ndays))"
    ],
    [
     "Wrong even-length median takes lower middle element only",
     "med = (vals[ndays / 2] + vals[ndays / 2 + 1]) / 2",
     "med = vals[ndays / 2]"
    ],
    [
     "Divides forecast by total rows instead of distinct days",
     "fc = (tot / ndays) * 30",
     "fc = (tot / nrows) * 30"
    ],
    [
     "Requires both env and owner missing for orphan instead of either",
     "if (env_missing || own_missing)",
     "if (env_missing && own_missing)"
    ],
    [
     "Marks exact budget match as OVER instead of OK",
     "status = (fc > budget + 0) ? \"OVER\" : \"OK\"",
     "status = (fc >= budget + 0) ? \"OVER\" : \"OK\""
    ]
   ],
   "dung": [
    [
     "Use bubble sort for numeric array instead of insertion sort",
     "    function sort_num(a, n,    i, j, key) {\n      for (i = 2; i <= n; i++) {\n        key = a[i]\n        j = i - 1\n        while (j >= 1 && a[j] + 0 > key + 0) {\n          a[j + 1] = a[j]\n          j--\n        }\n        a[j + 1] = key\n      }\n    }",
     "    function sort_num(a, n,    i, j, tmp) {\n      for (i = 1; i < n; i++) {\n        for (j = 1; j <= n - i; j++) {\n          if (a[j] + 0 > a[j + 1] + 0) {\n            tmp = a[j]; a[j] = a[j + 1]; a[j + 1] = tmp\n          }\n        }\n      }\n    }"
    ]
   ],
   "ket_qua": "=== CASE 1: SPIKE AND ORPHANS (budget 400) ===\nTOTAL 120.00\nFORECAST 600.00 OVER\nENV lab 82.00\nENV staging 28.00\nENV untagged 10.00\nORPHAN disk-old 6.00\nORPHAN pg-lab 4.00\nORPHAN pip-old 4.00\nANOMALY 2026-12-05 19.00 12.00\nANOMALY 2026-12-06 59.00 12.00\n=== CASE 2: CLEAN EXACT BUDGET (budget 300) ===\nTOTAL 50.00\nFORECAST 300.00 OK\nENV lab 50.00\nORPHAN NONE\nANOMALY NONE\n=== CASE 3: EMPTY (budget 100) ===\nTOTAL 0.00\nFORECAST 0.00 OK\nENV NONE\nORPHAN NONE\nANOMALY NONE"
  }
 ]
});
