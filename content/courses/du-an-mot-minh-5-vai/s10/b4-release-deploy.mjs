/**
 * 10.4 — Release: phiên bản, changelog, Software Package, deploy demo (dm5-10-4-release-deploy).
 * Nguồn chính cho phần hồ sơ gói phát hành: ngu-canh/sep490/09-Software-Package-va-Release.md.
 * KHÔNG lặp lệnh Git tag / Docker / VPS chi tiết (tóm ngắn & dẫn link SWP391 ch6, git 16.3, docker, deploy-vps);
 * tập trung vào QUY TRÌNH PHÁT HÀNH 5 VAI: SemVer & tag bất biến, Release Notes truy vết mã, đóng gói Software Package 9 hạng mục,
 * kiểm thử trên máy sạch + diễn tập backup/restore + deploy demo & video dự phòng Plan B.
 * Nguồn thật đã kiểm: Semantic Versioning 2.0.0 (Tom Preston-Werner, semver.org); Keep a Changelog (keepachangelog.com);
 * GitLab.com Database Outage (31/01/2017 — GitLab Official Postmortem, 2017: 5 cơ chế sao lưu đều lỗi khi thật sự cần khôi phục).
 */
import { bang, cl, note, phongVan, thuatNgu, tomTat, bash, out, ac, cs, vo, dm, lf, mu, viecLabflow, apDung } from '../_chung.mjs';

const L104 = (en) => {
  const t = (a, b) => (en ? a : b);
  return vo(en, 'Chapter 10 · Lesson 10.4', 'Chương 10 · Bài 10.4', `
<h2>${t('10.4 — Release: versioning, changelog, Software Package &amp; demo deployment', '10.4 — Release: phiên bản, changelog, Software Package, deploy demo')}</h2>
<p class="lead">${t(
    'Writing code that runs on your own laptop is only half the job — shipping a <strong>sealed, reproducible, auditable Release</strong> that a stranger (your lecturer, examiner, or next teammate) can unpack on a clean machine and run in under 10 minutes is what makes you an engineer. Drawing directly from enterprise release practices and the official FPT SEP490/SWP391 Software Package framework, this lesson walks you through <strong>immutable Git tags &amp; versioning</strong>, traceable <strong>Release Notes / Changelogs</strong>, assembling the <strong>9-item Deliverable Package</strong>, staging deployment with a verified <strong>backup/restore drill</strong>, and recording a <strong>Plan-B offline demo video</strong>.',
    'Viết code chạy được trên laptop của riêng mình mới chỉ đi được nửa chặng đường — giao nộp một <strong>Bản phát hành (Release) đóng gói kín, tái lập được và kiểm chứng được</strong> để một người lạ (giảng viên, hội đồng hoặc đồng đội tiếp quản) mở ra trên máy sạch và chạy được dưới 10 phút mới là đẳng cấp kỹ sư. Kết hợp chuẩn phát hành doanh nghiệp với khung Software Package của SEP490/SWP391, bài này hướng dẫn bạn trọn vẹn <strong>đánh phiên bản &amp; tag Git bất biến</strong>, viết <strong>Release Notes / Changelog</strong> có truy vết mã, đóng gói <strong>Software Package đủ 9 hạng mục</strong>, deploy staging kèm <strong>diễn tập sao lưu/khôi phục DB</strong> và quay <strong>video demo dự phòng Plan B</strong>.')}</p>

<h3>${t('Everyday picture: shipping a sealed boxed product vs. handing someone loose parts', 'Liên tưởng đời thường: giao một hộp sản phẩm niêm phong vs. đưa một rổ linh kiện rời')}</h3>
<p>${t(
    'When you buy an espresso machine, the factory does not dump loose wires, screws, and an old blueprint into a plastic bag. It seals an exact model version inside a box, prints a packing list of every item inside, includes a 1-page Quick Start sheet, tests one sample from the batch, and stamps a serial number so any defect can be traced back to the exact build. A <strong>Software Package + Git Tag</strong> is that exact sealed box: immutable source + exact DB scripts + synchronized documents + runnable deployment recipe + proof that it actually boots from scratch.',
    'Khi bạn mua một chiếc máy pha cà phê, nhà máy không đổ dây điện rời, ốc vít và bản vẽ cũ vào túi ni-lông rồi đưa khách. Họ niêm phong đúng phiên bản máy trong hộp, in danh mục đóng gói đầy đủ từng món bên trong, kẹp tờ hướng dẫn chạy nhanh 1 trang, chạy thử mẫu kiểm tra xuất xưởng và đóng số sê-ri để truy vết chính xác bản dựng. <strong>Software Package + Git Tag</strong> chính là chiếc hộp niêm phong đó: mã nguồn bất biến + đúng script CSDL + tài liệu khớp phiên bản + công thức triển khai chạy được + bằng chứng đã khởi động thành công từ con số 0.')}</p>

<h3>${t('1. Why untested releases &amp; untested backups fail — verified real-world evidence', '1. Vì sao bản phát hành &amp; bản sao lưu chưa từng chạy thử sẽ phản bội bạn — nguồn thật')}</h3>
<ul>
<li>${t(
    '<strong>GitLab.com Database Incident (January 31, 2017 — GitLab Official Postmortem):</strong> During maintenance, an engineer accidentally deleted the primary PostgreSQL directory. When the team reached for recovery, <strong>all five</strong> backup/replication mechanisms failed or were outdated/misconfigured (one silent cron failure, mismatched <code>pg_dump</code> versions, unmonitored snapshots) — only a 6-hour-old manual LVM snapshot saved the company. This incident strongly reinforced a well-known operations adage: an untested backup — or a release package you have never booted on a clean environment — cannot be counted on as existing.',
    '<strong>Sự cố mất CSDL GitLab.com (31/01/2017 — Báo cáo Postmortem chính thức của GitLab):</strong> Trong lúc bảo trì, một kỹ sư lỡ tay xoá nhầm thư mục PostgreSQL chính. Khi đội ngũ tìm cách khôi phục, <strong>cả năm</strong> cơ chế sao lưu/nhân bản đều hỏng hoặc lệch phiên bản (cron lỗi âm thầm không báo, lệch phiên bản <code>pg_dump</code>, snapshot không ai kiểm) — chỉ một bản chụp LVM thủ công cách đó 6 tiếng cứu được công ty. Sự cố này củng cố một châm ngôn phổ biến trong ngành vận hành: một bản sao lưu chưa từng chạy thử khôi phục — hay gói phát hành chưa từng chạy thử trên môi trường sạch — thì coi như không thể trông cậy được.')}</li>
<li>${t(
    '<strong>Semantic Versioning 2.0.0 (Tom Preston-Werner, <em>semver.org</em>) &amp; Keep a Changelog (<em>keepachangelog.com</em>):</strong> Industry-standard numbering (<code>MAJOR.MINOR.PATCH</code>) and structured human-readable changelogs (Added / Changed / Fixed / Known Issues) ensure teammates, users, and examiners instantly know what changed without reading 300 raw git commits.',
    '<strong>Semantic Versioning 2.0.0 (Tom Preston-Werner, <em>semver.org</em>) &amp; Keep a Changelog (<em>keepachangelog.com</em>):</strong> Chuẩn đánh số phiên bản công nghiệp (<code>MAJOR.MINOR.PATCH</code>) cùng nhật ký thay đổi có cấu trúc cho người đọc (Added / Changed / Fixed / Known Issues) giúp đồng đội, người dùng và hội đồng biết ngay bản mới có gì mà không phải lần mò 300 commit thô.')}</li>
</ul>

${cl('info', `<p><strong>${t('No-duplication pointer', 'Không viết trùng — bài thao tác chi tiết đã có sẵn')}:</strong> ${t('For GitLab/GitHub tag UI basics, Docker Compose production files, and VPS deploy/backup scripts, review ', 'Về thao tác gắn tag cơ bản, viết Docker Compose production và script deploy/sao lưu VPS chi tiết, xem thêm ')}${ac('software-development-project', 'swp391-6-1-build-staging-cicd', t('SWP391 6.1 — What to submit & tagging', 'SWP391 6.1 — Nộp gì & gắn tag'))}, ${ac('software-development-project', 'swp391-6-2-db-script-demo-video', 'SWP391 6.2 — DB script & video demo')}, ${cs('git', 'git-16-3-phat-hanh-hotfix', 'Git 16.3 — Tag v1.0.0, release notes & hotfix')}, ${cs('docker', 'dk-16-2-compose-dev-prod', 'Docker 16.2 — Compose dev & prod')}, ${t('and ', 'và ')}${cs('deploy-vps', 'deploy-10-4-kiem-chung', t('Deploy VPS 10.4 — Proving a backup with a restore', 'Deploy VPS 10.4 — Chứng minh sao lưu bằng phục hồi'))}${t('. Here we unify everything into the <strong>5-Role Release &amp; Software Package Pipeline</strong>.', '. Bài này ráp tất cả thành <strong>Quy trình Phát hành &amp; Đóng gói Software Package 5 vai</strong>.')}</p>`)}

<h3>${t('2. General Process: The 5-Stage Release Pipeline across the Five Hats', '2. Quy trình tổng quát: Dây chuyền Phát hành 5 bước xuyên suốt Năm chiếc mũ')}</h3>
<pre><code>${t(`  [1. Freeze &amp; Tag]       [2. Release Notes]      [3. Assemble Package]    [4. Clean-Machine Drill]   [5. Deploy &amp; Plan B]
  C1 verifies CI green -&gt; C1 + C2 draft           C1 + C3 + C4 pack        C5 clones tag in FRESH     C3/C4 deploy staging
  Creates ANNOTATED tag   RELEASE_NOTES.md        9 Deliverable items      dir + EMPTY DB, follows    + pg_dump/restore test
  (NEVER move/delete!)    traced to FE/UC/DF/LI   + README_RUN (&lt;=10 stp)  README_RUN blindly         + C5 records Plan-B
  Logs in CT Work         + honest Known Issues   ZERO .env / PII / build  If 1 step trips -&gt; FIX!    offline video from tag`, `  Chốt mã và tag
    ↓
  Ghi chú phát hành
    ↓
  Dựng gói, thử trên máy sạch
    ↓
  Kiểm triển khai, quay video dự phòng theo tag`)}</code></pre>

<h4>${t('Step 1 — Versioning &amp; Immutable Annotated Tags', 'Bước 1 — Đánh phiên bản &amp; Gắn Tag bất biến có chú thích')} ${mu('C1', en)}</h4>
<ul>
<li>${t('<strong>Two complementary schemes:</strong> In industry use <strong>SemVer</strong> (<code>v1.0.0</code> = first full release, <code>v1.1.0</code> = backward-compatible feature, <code>v1.0.1</code> = bugfix patch). In university courses follow your lecturer\'s exact naming convention (on LabFlow: SWP391 uses <code>iter1</code>, <code>iter2</code>, <code>iter3</code>, <code>v1.0-swp391-reference</code>; SEP490 uses <code>v1.0</code> [Package v1], <code>v2.0</code> [Package v2], <code>v3.0</code> [Package v3], and <code>v2.0-sep490-reference</code> [Final] — always explain the exact milestone clearly in the annotated message so tags are never confused!).', '<strong>Hai quy ước bổ trợ nhau:</strong> Khi đi làm dùng <strong>SemVer</strong> (<code>v1.0.0</code> = bản đầy đủ đầu tiên, <code>v1.1.0</code> = thêm tính năng tương thích ngược, <code>v1.0.1</code> = vá lỗi). Trong đồ án trường thì theo ĐÚNG quy ước của giảng viên (trên LabFlow: SWP391 dùng <code>iter1</code>, <code>iter2</code>, <code>iter3</code>, <code>v1.0-swp391-reference</code>; SEP490 dùng <code>v1.0</code> [Package v1], <code>v2.0</code> [Package v2], <code>v3.0</code> [Package v3] và <code>v2.0-sep490-reference</code> [Final] — luôn ghi rõ tên gói trong chú thích tag để không bao giờ bị nhầm!).')}</li>
<li>${t('<strong>Golden rule of immutability:</strong> Always create an <strong>annotated tag</strong> (<code>git tag -a ... -m "..."</code>) ONLY on a green-CI commit on <code>main</code>. <strong>NEVER delete or move a tag after submitting it!</strong> Found a P0 bug after tagging <code>v1.0</code>? Fix it on <code>main</code> and tag <code>v1.0.1</code> (or <code>v1.1</code>) with a clear changelog entry.', '<strong>Luật vàng bất biến:</strong> Luôn tạo <strong>annotated tag</strong> (<code>git tag -a ... -m "..."</code>) CHỈ trên commit đã CI xanh ở <code>main</code>. <strong>TUYỆT ĐỐI không xoá hay dời tag đã nộp!</strong> Phát hiện lỗi P0 sau khi gắn tag <code>v1.0</code>? Vá trên <code>main</code> rồi tạo tag mới <code>v1.0.1</code> (hoặc <code>v1.1</code>) kèm ghi chú changelog rõ ràng.')}</li>
</ul>

${bash(`# Generic immutable release tagging + integrity checksum (C1 Leader/PM)
git switch main && git pull --ff-only
# ${t("Confirm CI is 100% green on HEAD before tagging!", "Kiểm CI trên HEAD trước khi gắn tag.")}
git tag -a v1.0.0 -m "Release v1.0.0 — Final Software Package (CI verified)"
git push origin v1.0.0
# Optional integrity hash for submitted zip archives:
shasum -a 256 Project_Release_Final.zip > SHA256SUMS`)}

<h4>${t('Step 2 — Writing Traceable Release Notes (Changelog)', 'Bước 2 — Viết Release Notes (Changelog) có truy vết mã thật')} ${mu('C1', en)} ${mu('C2', en)}</h4>
<p>${t('Even when a course template does not strictly mandate a separate <code>RELEASE_NOTES.md</code>, including one immediately signals enterprise maturity. Every line MUST point to real tracked IDs (<code>FE-xx</code>, <code>UC-xx</code>, Bug <code>LF-n</code>, <code>LI-x</code>) and real measured test reports — zero made-up numbers:', 'Dù mẫu trường đôi khi không bắt buộc file <code>RELEASE_NOTES.md</code> riêng, việc kẹp theo file này lập tức thể hiện tác phong doanh nghiệp. Mỗi dòng BẮT BUỘC trỏ đúng mã có thật (<code>FE-xx</code>, <code>UC-xx</code>, Bug <code>LF-n</code>, <code>LI-x</code>) và số liệu test có báo cáo kèm theo — tuyệt đối không bịa số:')}</p>

${out(t(`# <Project Name> — Software Package <Version>
Release date: dd/mm/yyyy | Tag: <tag> | Commit: <full-40-char-sha>

## Summary
One-paragraph summary of what this release delivers and which milestone/iteration it closes.

## New features
- FE-xx <Feature name> (UC-xx, Screens Sxx-Syy)

## Fixed defects
- LF-n <Short defect description &amp; root cause fixed>

## Known issues / limitations (be 100% honest!)
- LI-x <Limitation or deferred P2 item> — workaround: <how user handles it>

## Database migrations &amp; Configuration changes
- Migrations: V<n>__<name>.sql (tested on fresh empty DB)
- New env vars: <VAR_NAME> (placeholders added to .env.example; NO real secrets)

## Verification summary (with real links/artifacts)
- Automated tests: <N> unit, <M> integration, <K> concurrency (CI run: <link>)
- System Test / UAT: Round 3 passed; UAT report attached in 06_TestEvidence/

## How to run
See README_RUN.md (verified on clean machine in <= 10 steps).`, `# [Tên dự án] · Gói phần mềm [phiên bản]
Ngày phát hành ___ | Tag ___ | Mã commit đầy đủ ___

## Tóm tắt
Ghi mốc, vòng và kết quả chính.

## Tính năng mới
- FE-xx [Tên tính năng] (UC-xx, màn Sxx–Syy)

## Lỗi đã sửa
- LF-n [Mô tả và nguyên nhân]

## Giới hạn
- LI-x [Mục hoãn và cách xử lý tạm thời]

## CSDL và cấu hình
- Tệp migration đã thử trên CSDL sạch ___
- Biến mới trong .env.example ___

## Minh chứng
- Số ca đơn vị, tích hợp, đồng thời ___ | CI ___
- Kết quả kiểm thử hệ thống và UAT ___ | 06_TestEvidence/

## Cách chạy
Xem README_RUN.md, thử trên máy sạch trong tối đa 10 bước.`))}

<h4>${t('Step 3 — Assembling the Software Package (Reusable 9-Item Deliverable Standard + LabFlow)', 'Bước 3 — Đóng gói Software Package (Chuẩn 9 hạng mục dùng lại được + Ví dụ LabFlow)')} ${mu('C1', en)} ${mu('C3', en)} ${mu('C4', en)}</h4>
<p>${t('The official SEP490 Deliverable Package table (used in both Report 6 §1 and Report 7 §VI.1) lists <strong>9 mandatory items in fixed order</strong>, plus domain-specific additions for your project. Keep the folder structure clean and identical to your Deliverable Package table:', 'Bảng Deliverable Package chuẩn SEP490 (dùng chung cho cả Report 6 mục 1 và Report 7 mục VI.1) gồm <strong>9 hạng mục bắt buộc theo đúng thứ tự</strong>, cộng thêm các hạng mục đặc thù của đề tài. Giữ cấu trúc thư mục nén khớp 1-1 với từng dòng trong bảng:')}</p>

${bang(
  [t('No.', 'STT'), t('Mandatory Deliverable Item (keep exact EN name)', 'Hạng mục bàn giao bắt buộc (giữ nguyên tên EN)'), t('General Folder / Content', 'Thư mục / Nội dung tổng quát'), t('LabFlow AI Concrete Contents', 'Nội dung cụ thể trên LabFlow AI')],
  [
    ['1', 'Project Schedule/Tracking', t('<code>01_Documents/</code> Tracking workbook', '<code>01_Documents/</code> File theo dõi tiến độ'), t('<code>Report2_Project Tracking.xlsx</code> (Scope, WBS, TimeLogs — Package row = Completed + Actual Effort).', '<code>Report2_Project Tracking.xlsx</code> (Scope, WBS, TimeLogs — dòng Package = Completed + Actual Effort).')],
    ['2', 'Project Backlog', t('WBS sheet + board export', 'Sheet WBS + xuất bảng công việc'), t('<code>Report2_Project Tracking.xlsx</code> (sheet WBS) + CT Work LF #2 board/backlog export.', '<code>Report2_Project Tracking.xlsx</code> (sheet WBS) + bản xuất bảng CT Work LF #2.')],
    ['3', 'Source Codes', t('<code>02_Source/SOURCE.md</code> (URL, tag, SHA) or clean export', '<code>02_Source/SOURCE.md</code> (URL, tag, SHA) hoặc mã sạch'), t('Repo URL, tag <code>iter3</code> / <code>v2.0-sep490-reference</code>, full commit SHA; <code>backend/</code> + <code>frontend/</code>.', 'URL repo, tag <code>iter3</code> / <code>v2.0-sep490-reference</code>, commit SHA đầy đủ; <code>backend/</code> + <code>frontend/</code>.')],
    ['4', 'Database Script(s)', t('<code>04_Database/</code> versioned migrations + seed', '<code>04_Database/</code> migration có phiên bản + seed'), t('Flyway migrations (<code>db/migration/</code>) + <code>seed-demo.sql</code> + 1-command reset script.', 'Flyway migrations (<code>db/migration/</code>) + <code>seed-demo.sql</code> + script reset 1 lệnh.')],
    ['5', 'Final Report Document', t('<code>01_Documents/</code> Report 1–7 (.docx + .pdf)', '<code>01_Documents/</code> Report 1–7 (.docx + .pdf)'), t('Interim packages: updated SRS/SDS; Final Package: Report 1–6 (+ Report 7 added Week 20).', 'Gói giữa kỳ: SRS/SDS bản mới nhất; Final Package: đủ Report 1–6 (+ bổ sung Report 7 ở Tuần 20).')],
    ['6', 'Test Cases Document', t('<code>01_Documents/</code> + <code>06_TestEvidence/</code>', '<code>01_Documents/</code> + <code>06_TestEvidence/</code>'), t('<code>Report5.1_Unit Test.xlsx</code>, <code>5.2_Integration Test.xlsx</code>, <code>5.3_System Test.xlsx</code> + Surefire/JaCoCo/Playwright evidence.', '<code>Report5.1_Unit Test.xlsx</code>, <code>5.2_Integration Test.xlsx</code>, <code>5.3_System Test.xlsx</code> + bằng chứng Surefire/JaCoCo/Playwright.')],
    ['7', 'Defects List', t('Tracking workbook (Defects sheet)', 'Workbook Tracking (sheet Defects)'), t('<code>Report2_Project Tracking.xlsx</code> (sheet Defects — synced with CT Work Defect/Leakage cards).', '<code>Report2_Project Tracking.xlsx</code> (sheet Defects — khớp thẻ Defect/Leakage trên CT Work).')],
    ['8', 'Issues List', t('Tracking workbook (Issues sheet)', 'Workbook Tracking (sheet Issues)'), t('<code>Report2_Project Tracking.xlsx</code> (sheet Issues — supervisor Q&amp;A &amp; feedback tracked to closure).', '<code>Report2_Project Tracking.xlsx</code> (sheet Issues — góp ý GV &amp; Q&amp;A theo dõi tới khi đóng).')],
    ['9', 'Slide', t('<code>01_Documents/</code> Presentation (.pptx + .pdf)', '<code>01_Documents/</code> Slide thuyết trình (.pptx + .pdf)'), t('SWP391 Template7 (≤ 15 slides) / SEP490 Final defense deck (added Week 20).', 'Slide SWP391 Template7 (≤ 15 slide) / bộ slide bảo vệ SEP490 (bổ sung Tuần 20).')],
    ['10+', t('<strong>Project-Specific Additions</strong><br>(Build, Sample Data, IoT/AI)', '<strong>Hạng mục đặc thù dự án</strong><br>(Build, Dữ liệu mẫu, IoT/AI)'), t('<code>03_Build/</code> (Compose + <code>.env.example</code>), <code>05_SampleData/</code>, <code>README_RUN.md</code>, <code>RELEASE_NOTES.md</code>', '<code>03_Build/</code> (Compose + <code>.env.example</code>), <code>05_SampleData/</code>, <code>README_RUN.md</code>, <code>RELEASE_NOTES.md</code>'), t('<code>docker-compose.yml</code>, <code>.env.example</code>, <code>07_IoT/</code> (ESP32 firmware + simulator), AI eval datasets &amp; harness (SEP490), <code>SHA256SUMS</code>.', '<code>docker-compose.yml</code>, <code>.env.example</code>, <code>07_IoT/</code> (firmware ESP32 + simulator), bộ eval AI (SEP490), <code>SHA256SUMS</code>.')]
  ]
)}

${cl('info', `<p><strong>${t('SWP391 (SWP-M3) vs. SEP490 submission note', 'Lưu ý gói nộp SWP391 (SWP-M3) so với SEP490')}:</strong> ${t('The 9-item table above follows the full <strong>SEP490</strong> Software Package template (Report 6/7). For <strong>SWP391 (SWP-M3, Week 10)</strong>, your required deliverables are: <strong>Final Release Document (<code>FRD22</code>)</strong> + immutable Git tag <code>iter3</code> (with DB scripts/migrations &amp; config committed inside) + updated SRS/SDS/PT26/ST26 (3 rounds) + demo link/video. Always confirm the exact folder list with your supervisor.', 'Bảng 9 hạng mục trên theo khung đầy đủ của <strong>SEP490</strong> (Report 6/7). Riêng với <strong>SWP391 (mốc SWP-M3, Tuần 10)</strong>, bạn nộp: <strong>Final Release Document (<code>FRD22</code>)</strong> + tag Git bất biến <code>iter3</code> (có sẵn script DB/migration &amp; cấu hình trong mã đã tag) + SRS/SDS/PT26/ST26 (đủ 3 vòng) + file link/video demo. Luôn kiểm lại danh mục nộp cụ thể với giảng viên hướng dẫn.')}</p>`)}

<h4>${t('Step 4 &amp; Step 5 — Clean-Machine Drill, Staging Deploy, Backup/Restore &amp; Plan-B Video', 'Bước 4 &amp; Bước 5 — Chạy thử trên máy sạch, Deploy Staging, Sao lưu/Khôi phục &amp; Video Plan B')} ${mu('C3', en)} ${mu('C4', en)} ${mu('C5', en)}</h4>
<ol>
<li>${t('<strong>The Clean-Machine / Empty-DB Drill:</strong> Under hat C5, clone your exact tag into a brand-new folder (<code>/tmp/clean-release-test</code> or a second laptop), destroy any previous Docker volumes (Warning: this deletes project volume data. <code>docker compose down -v</code>), and follow <code>README_RUN.md</code> word-for-word (≤ 10 steps: prerequisites → clone &amp; checkout tag → copy <code>.env.example</code> → <code>docker compose up -d</code> → check <code>/actuator/health</code> = <code>UP</code> → login with demo account → run smoke flow → reset demo DB). Every single snag becomes a <code>README_RUN.md</code> fix!', '<strong>Bài diễn tập Máy sạch / DB trống:</strong> Dưới mũ C5, clone đúng tag vào một thư mục hoàn toàn mới (<code>/tmp/clean-release-test</code> hoặc máy thứ hai), xoá sạch volume Docker cũ (Cảnh báo: lệnh này xoá dữ liệu volume dự án. <code>docker compose down -v</code>), rồi làm đúng từng chữ trong <code>README_RUN.md</code> (≤ 10 bước: cài công cụ nền → clone &amp; checkout tag → copy <code>.env.example</code> → <code>docker compose up -d</code> → kiểm <code>/actuator/health</code> = <code>UP</code> → đăng nhập tài khoản demo → chạy luồng khói → reset dữ liệu demo). Vấp ở đâu, sửa <code>README_RUN.md</code> ngay ở đó!')}</li>
<li>${t('<strong>Staging Deployment &amp; Backup/Restore Proof:</strong> Deploy the exact tagged build to your demo/staging server (HTTPS enabled so QR camera scanning works on phones!), run <code>pg_dump</code> to save a backup, drop/restore into a test database, and confirm the app boots and preserves all records. Remember GitLab 2017: untested backups do not count.', '<strong>Deploy Staging &amp; Bằng chứng Sao lưu/Khôi phục:</strong> Triển khai đúng bản đã gắn tag lên máy chủ staging/demo (bật HTTPS để quét camera QR trên điện thoại chạy được!), chạy <code>pg_dump</code> tạo bản sao lưu, khôi phục thử sang DB kiểm chứng và xác nhận app lên bình thường đủ dữ liệu. Nhớ bài học GitLab 2017: backup chưa từng restore thử thì không được tính.')}</li>
<li>${t('<strong>Record the Plan-B Offline Backup Demo Video:</strong> Record directly from the <strong>final tagged build</strong> on clean demo data (notifications off, readable browser zoom), covering all 3 core workflows <em>including failure paths</em> (e.g., LabFlow double-booking → <code>409 Conflict</code> → Join Waitlist; scanning used QR twice → rejected; turning off AI gateway → core booking still works). Store the MP4 in three places: presentation laptop (offline), USB drive, and unlisted cloud link — switchable within 30 seconds if campus Wi-Fi dies.', '<strong>Quay Video Demo dự phòng Plan B (mở offline):</strong> Quay từ đúng <strong>bản build của tag cuối</strong> trên dữ liệu demo sạch (tắt thông báo máy, phóng to trình duyệt dễ đọc), quay đủ 3 luồng lõi <em>kèm đường dẫn lỗi (failure path)</em> (vd đặt trùng giờ trên LabFlow → <code>409 Conflict</code> → vào hàng chờ; quét lại mã QR lần hai → từ chối; tắt AI gateway → lõi đặt lịch vẫn chạy). Lưu file MP4 ở ba chỗ: ngay máy trình chiếu (chạy offline), USB và link cloud không công khai — chuyển sang được trong 30 giây nếu Wi-Fi phòng bảo vệ sập.')}</li>
<li>${t('<strong>Sync CT Work <code>releases</code> + Project Tracking + Weekly Report:</strong> Create the release entry in CT Work <code>releases</code> and fill the version\'s <strong>Git tag + commit SHA</strong> fields (also asked in the release dialog) — on release CT Work records the CI state at that SHA, and a project with <code>releaseRequireGreenCi</code> refuses to release on red CI; the AI release notes it drafts start with tag + SHA, so you only check and trim them; update Project Tracking (Package row → <code>Completed</code> + Actual Effort); record the shipped Package in that Sunday\'s Weekly Report.', '<strong>Đồng bộ CT Work <code>releases</code> + Project Tracking + Weekly Report:</strong> Tạo mục phát hành trong trang <code>releases</code> trên CT Work và điền hai trường <strong>Git tag + commit SHA</strong> của version (hộp thoại phát hành cũng hỏi lại) — lúc phát hành CT Work ghi lại trạng thái CI ở đúng SHA đó, dự án bật <code>releaseRequireGreenCi</code> sẽ từ chối phát hành khi CI đỏ; Release Notes do AI soạn mở đầu bằng tag + SHA nên bạn chỉ cần soát và cắt gọn; cập nhật Project Tracking (dòng Package → <code>Completed</code> + Actual Effort); ghi gói đã nộp vào Weekly Report Chủ nhật tuần đó.')}</li>
</ol>

<h3>🕵️ ${t('The security &amp; supply-chain angle: the "Strictly Forbidden in Release Package" list', 'Góc bảo mật &amp; chuỗi cung ứng: danh sách "CẤM TUYỆT ĐỐI trong Gói phát hành"')}</h3>
<p>${t(
    'Every semester, students zip their whole workspace folder and upload it to Google Drive or LMS — accidentally bundling their live <code>.env</code> file, private SSH keys, MailTrap/AI API keys, real classmates\' emails/student IDs, and 800 MB of <code>node_modules/</code> and <code>target/</code>! Worse, if a secret was ever committed to Git history, deleting it in a later commit does NOT remove it from Git history (see ',
    'Học kỳ nào cũng có sinh viên nén nguyên thư mục dự án rồi nộp lên Drive/LMS — vô tình gói luôn file <code>.env</code> thật, khoá SSH riêng, API key MailTrap/AI, email/MSSV thật của bạn bè và 800 MB thư mục <code>node_modules/</code>, <code>target/</code>! Tệ hơn, nếu một bí mật từng lọt vào lịch sử Git, xoá ở commit sau KHÔNG làm nó biến mất khỏi lịch sử (xem ')}${cs('deploy-vps', 'deploy-4-4-bi-mat-trong-lich-su-git', t('Deploy VPS 4.4 — A secret in git history is a leaked secret', 'Deploy VPS 4.4 — Bí mật trong lịch sử Git là bí mật đã lộ'))}${t(
    '). <strong>Emergency rule:</strong> If a key ever leaks into Git or a package, <strong>REVOKE &amp; ROTATE the key immediately first</strong>, then clean the archive/history. Always verify your zip archive contains ZERO <code>.env</code>, ZERO real PII (use <code>student1@demo.local</code>), ZERO unlicensed copyrighted lab PDFs, and ZERO bloated build caches.',
    '). <strong>Luật khẩn cấp:</strong> Nếu lỡ lộ khoá vào Git hay gói nộp, <strong>THU HỒI &amp; ĐỔI KHOÁ NGAY LẬP TỨC trước tiên</strong>, sau đó mới dọn lịch sử/gói nén. Luôn soát gói nén sạch 100%: không <code>.env</code>, không dữ liệu cá nhân thật (dùng <code>student1@demo.local</code>), không tài liệu bản quyền chưa xin phép và không thư mục build thừa.')}</p>

<h3>${t('3. Four Release &amp; Packaging Traps — and how to avoid them', '3. Bốn cái bẫy khi phát hành &amp; đóng gói — và cách tránh')}</h3>
<ul>
<li>${t('<strong>Demoing from a dirty feature branch instead of the tagged release:</strong> Examiners spot mismatches between what runs on screen and what sits at tag <code>iter3</code> — an immediate red flag. <em>Fix:</em> Deploy and rehearse strictly from the exact submitted tag.', '<strong>Demo từ nhánh dev đang sửa dở thay vì đúng bản đã gắn tag:</strong> Giám khảo phát hiện ngay độ lệch giữa thứ đang chạy và code ở tag <code>iter3</code> — cờ đỏ cực nặng. <em>Cách tránh:</em> Triển khai và tổng duyệt hoàn toàn từ đúng tag đã nộp.')}</li>
<li>${t('<strong>Moving or force-pushing an already-submitted tag:</strong> Rewriting tags breaks audit trails and confuses CI/examiners. <em>Fix:</em> Tags are immutable — always increment to a new patch tag.', '<strong>Dời hoặc force-push đè lên tag đã nộp:</strong> Ghi đè tag phá hỏng dấu vết kiểm toán và làm lệch hồ sơ. <em>Cách tránh:</em> Tag là bất biến — sửa lỗi thì tăng sang tag mới.')}</li>
<li>${t('<strong>Shipping docs that contradict the tagged code:</strong> E.g., SRS/Deliverable Package lists an old filename or old tag while code changed in Round 3. <em>Fix:</em> Run a 5-minute cross-check comparing the actual zip tree against Report 6 §1 Deliverable Package before uploading.', '<strong>Tài liệu trong gói vênh với code ở tag:</strong> Vd SRS hay bảng Deliverable Package ghi tên file/tag cũ trong khi code đã sửa ở Round 3. <em>Cách tránh:</em> Dành 5 phút đối chiếu cây thư mục zip thật với từng dòng bảng Deliverable Package trong Report 6 trước khi tải lên.')}</li>
<li>${t('<strong>Forgetting a 1-command demo reset script:</strong> During rehearsal you book all slots and exhaust demo equipment; 10 minutes before defense you panic trying to delete rows by hand in pgAdmin. <em>Fix:</em> Build and test <code>reset-demo.sh</code> (truncate/re-migrate + re-seed <code>seed-demo.sql</code>) before Hard Freeze.', '<strong>Quên viết script reset dữ liệu demo bằng 1 lệnh:</strong> Lúc tập dượt bạn đặt kín sạch phòng và mượn hết thiết bị; trước giờ bảo vệ 10 phút lại cuống cuồng vào pgAdmin xoá tay từng dòng. <em>Cách tránh:</em> Làm sẵn và chạy thử <code>reset-demo.sh</code> (làm sạch + nạp lại <code>seed-demo.sql</code>) trước Hard Freeze.')}</li>
</ul>

${phongVan([
  [t('"How do you verify a release package is actually ready before handing it to QA/clients or deploying to production?"', '"Bạn làm thế nào để chắc chắn một gói phát hành thật sự sẵn sàng trước khi giao QA/khách hàng hoặc đẩy lên production?"'), t('I never trust "it works on my laptop". I verify five concrete artifacts: (1) green CI on an immutable annotated Git tag with full commit SHA, (2) a traceable Release Notes file listing shipped features, fixed bugs, DB migrations, env var changes, and honest Known Issues, (3) a clean-machine / empty-DB smoke test following README_RUN step-by-step, (4) a verified DB backup &amp; restore drill plus rollback plan, and (5) a secret/PII hygiene check ensuring zero credentials or build junk leaked into the artifact.', 'Em không bao giờ tin câu "máy em chạy được". Em kiểm năm bằng chứng cụ thể: (1) CI xanh trên một annotated Git tag bất biến có đủ commit SHA, (2) file Release Notes truy vết rõ tính năng mới, lỗi đã vá, migration DB, biến môi trường mới và Known Issues trung thực, (3) chạy thử trên máy sạch / DB trống theo đúng từng bước README_RUN, (4) diễn tập backup/restore DB kèm phương án rollback, và (5) rà sạch bí mật/PII bảo đảm không lọt credential hay rác build vào gói bàn giao.')]
], en)}

${apDung([
  [t('Different topic — Multi-vendor E-commerce Marketplace', 'Đề tài khác — Sàn thương mại điện tử nhiều người bán'), t('Tag <code>v1.0.0</code> includes Flyway migrations for products/orders/payments, <code>seed-demo.sql</code> (3 sample shops, 30 products, 1 sandbox payment webhook script), <code>RELEASE_NOTES.md</code> tracing every checkout &amp; refund rule, and a Plan-B demo video showing both happy checkout and out-of-stock <code>409</code> handling.', 'Tag <code>v1.0.0</code> đi kèm Flyway migration cho sản phẩm/đơn hàng/thanh toán, <code>seed-demo.sql</code> (3 shop mẫu, 30 sản phẩm, 1 script giả lập webhook thanh toán sandbox), <code>RELEASE_NOTES.md</code> truy vết đủ luật thanh toán &amp; hoàn tiền, và video Plan B quay cả luồng mua thành công lẫn ca hết hàng trả <code>409</code>.')],
  [t('Real 5-person team (SEP490 Capstone)', 'Đồ án nhóm thật 5 người (SEP490)'), t('Appoint ONE <strong>Release Captain</strong> per iteration (rotating across members) who pulls all 5 vertical slices on <code>main</code>, cuts the tag, builds the zip package, while a <em>different</em> teammate runs the Clean-Machine Drill on their own laptop to prove the package has zero hidden machine dependencies.', 'Cử ĐÚNG MỘT <strong>Release Captain</strong> cho từng iteration (luân phiên giữa các thành viên) để gom đủ 5 lát dọc trên <code>main</code>, cắt tag, đóng file zip, trong khi một thành viên <em>khác</em> chạy bài kiểm Máy sạch trên laptop riêng để chứng minh gói không dính phụ thuộc ngầm nào.')],
  [t('Large enterprise / outsourcing company (FPT Software, 20–100 people)', 'Công ty lớn / dự án outsourcing (FPT Software, 20–100 người)'), t('CI/CD pipelines (GitHub Actions / Jenkins / Azure DevOps) automatically build immutable container images pinned by digest (<code>sha256:...</code>) into a private registry (GHCR/ECR/Harbor), generate SBOMs &amp; signed releases, deploy progressively via Staging → Canary / Blue-Green production rollout, and execute automated smoke checks with instant rollback triggers.', 'Pipeline CI/CD (GitHub Actions / Jenkins / Azure DevOps) tự động dựng image container bất biến ghim theo digest (<code>sha256:...</code>) đẩy lên registry nội bộ (GHCR/ECR/Harbor), sinh SBOM &amp; chữ ký phát hành, triển khai dần qua Staging → Canary / Blue-Green lên production và chạy smoke check tự động có chốt rollback tức thì.')]
], en)}

${viecLabflow([
  [t('Under hat <strong>C1</strong>, create your Iteration 3 / Package release entry in CT Work <code>releases</code>, cut an immutable annotated Git tag on green-CI <code>main</code>, and draft <code>RELEASE_NOTES.md</code> + <code>README_RUN.md</code> (≤ 10 steps) in your repo.', 'Dưới mũ <strong>C1</strong>, tạo mục phát hành Iteration 3 / Package trong trang <code>releases</code> trên CT Work, gắn annotated Git tag bất biến trên nhánh <code>main</code> CI xanh, và soạn <code>RELEASE_NOTES.md</code> + <code>README_RUN.md</code> (≤ 10 bước) trong repo.'), t('Tag is pushed to origin, CI is green on that exact SHA, Release Notes trace real FE/UC/DF/LI codes, and zero secrets/PII exist in the package tree.', 'Tag đã đẩy lên origin, CI xanh trên đúng commit SHA đó, Release Notes trỏ đúng mã FE/UC/DF/LI thật và gói sạch 100% bí mật/PII.')],
  [t('Under hats <strong>C3/C4 + C5</strong>, run the Clean-Machine Drill (fresh clone + empty DB + <code>docker compose up</code> + <code>pg_dump</code> backup/restore + 1-command demo reset) and record your offline Plan-B demo video from that exact tag.', 'Dưới mũ <strong>C3/C4 + C5</strong>, chạy bài diễn tập Máy sạch (clone mới + DB trống + <code>docker compose up</code> + sao lưu/khôi phục <code>pg_dump</code> + reset demo 1 lệnh) và quay video demo dự phòng Plan B (lưu offline) từ đúng tag đó.'), t('System boots cleanly from scratch, restore drill succeeds, and the Plan-B MP4 plays offline covering core happy + failure paths.', 'Hệ thống khởi động sạch từ đầu, diễn tập khôi phục DB thành công và file MP4 Plan B mở offline chạy đủ luồng chính + luồng lỗi.')]
], en)}

${thuatNgu([
  [t('Annotated Git Tag', 'Annotated Git Tag (Tag có chú thích)'), t('Full Git object storing tagger name, date, and release message pointing permanently to one commit SHA — always preferred over lightweight tags for releases.', 'Đối tượng Git đầy đủ lưu tên người tạo, ngày và thông điệp phát hành trỏ vĩnh viễn tới một commit SHA — luôn dùng thay vì lightweight tag khi phát hành.')],
  ['Semantic Versioning (SemVer)', t('Version numbering scheme <code>MAJOR.MINOR.PATCH</code> communicating breaking changes, backward-compatible features, and bugfix patches.', 'Quy ước đánh số phiên bản <code>MAJOR.MINOR.PATCH</code> thể hiện thay đổi phá vỡ, tính năng mới tương thích ngược và bản vá lỗi.')],
  ['Software Package / Deliverable Package', t('Complete self-contained release bundle containing tagged source reference, DB scripts, runnable build/Compose config, synchronized reports, test evidence, and runbook.', 'Gói bàn giao hoàn chỉnh chứa tham chiếu mã nguồn đã tag, script CSDL, cấu hình build/Compose chạy được, bộ báo cáo đồng bộ, bằng chứng test và hướng dẫn chạy.')],
  [t('Clean-Machine Drill', 'Clean-Machine Drill (Diễn tập máy sạch)'), t('Unpacking and booting your release package in a fresh directory with an empty database using ONLY your written README to expose hidden dependencies.', 'Giải nén và khởi chạy gói phát hành trong thư mục mới toanh cùng CSDL trống, chỉ làm theo đúng README đã viết để bắt mọi phụ thuộc ẩn.')],
  [t('Plan-B Demo Video', 'Plan-B Demo Video (Video dự phòng)'), t('Offline MP4 recorded from the final tagged release showing core happy and failure paths, ready within 30 seconds if live Wi-Fi/cloud fails at defense.', 'File MP4 mở offline quay từ đúng tag cuối trình diễn cả luồng chính lẫn luồng lỗi, sẵn sàng chuyển sang trong 30 giây nếu mạng/server hỏng lúc bảo vệ.')]
], en)}

${tomTat([
  t('A release is a sealed, immutable product — create annotated tags only on green-CI <code>main</code> and NEVER move a submitted tag.', 'Bản phát hành là một sản phẩm niêm phong bất biến — chỉ gắn annotated tag trên <code>main</code> CI xanh và KHÔNG BAO GIỜ dời tag đã nộp.'),
  t('Trace every line of <code>RELEASE_NOTES.md</code> to real IDs (FE/UC/DF/LI) and keep Known Issues 100% honest.', 'Truy vết mọi dòng <code>RELEASE_NOTES.md</code> tới mã thật (FE/UC/DF/LI) và ghi Known Issues trung thực 100%.'),
  t('Pack all 9 mandatory Deliverable Package items + project additions, while strictly purging <code>.env</code>, API keys, real PII, and heavy build folders.', 'Đóng đủ 9 hạng mục Deliverable Package bắt buộc + phần đặc thù dự án, đồng thời dọn sạch <code>.env</code>, API key, dữ liệu cá nhân thật và thư mục build nặng.'),
  t('Prove your release works on a clean machine/empty DB, test a real <code>pg_dump</code> restore (GitLab 2017 lesson), and keep an offline Plan-B video ready.', 'Chứng minh gói chạy được trên máy sạch/DB trống, diễn tập khôi phục <code>pg_dump</code> thật (bài học GitLab 2017) và chuẩn bị sẵn video dự phòng offline.')
], en)}
<p>${t('Cross-references: ', 'Đọc thêm: ')}${ac('software-development-project', 'swp391-6-1-build-staging-cicd', t('SWP391 6.1 — What to submit & tagging', 'SWP391 6.1 — Nộp gì & tag'))} · ${ac('software-development-project', 'swp391-6-2-db-script-demo-video', 'SWP391 6.2 — DB script & video')} · ${cs('git', 'git-16-3-phat-hanh-hotfix', 'Git 16.3 — Tag v1.0.0 & hotfix')} · ${cs('deploy-vps', 'deploy-10-4-kiem-chung', t('Deploy VPS 10.4 — Proving a backup', 'Deploy VPS 10.4 — Chứng minh sao lưu'))}. ${t('Next: ', 'Bài tiếp: ')}${dm('dm5-10-5-report6-user-guides', t('10.5 — Report 6: Software User Guides', '10.5 — Report 6 — Hướng dẫn sử dụng'))}.</p>
`);
};

export default {
  title: '10.4 — Release: versioning, changelog, Software Package & demo deployment|||10.4 — Release: phiên bản, changelog, Software Package, deploy demo',
  slug: 'dm5-10-4-release-deploy',
  type: 'LESSON',
  isFreePreview: true,
  description: 'Quy trình phát hành & đóng gói Software Package 5 vai (từ hướng dẫn SEP490 09 và bài học GitLab 2017): SemVer & annotated tag bất biến, mẫu RELEASE_NOTES truy vết mã FE/UC/DF/LI, 9 hạng mục Deliverable Package, diễn tập máy sạch + backup/restore DB và video dự phòng Plan B.',
  content: L104(true) + L104(false),
};
