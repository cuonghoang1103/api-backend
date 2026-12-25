/** JGC 8.3 — kiểm lệnh ép qua SSH trên VPS và lập lịch hàng đợi resource_group của GitLab. */
import { bai, mod } from './_chung.mjs';

export default mod('jgc-8-3-deploy-vps', '8.3 Deploying to a VPS over SSH', [
  bai({
    ten: 'Validate forced SSH deploy commands',
    kho: 'EASY',
    phut: 10,
    ham: 'validateForcedCommands',
    kieu: '(string[] commands, string[] availableReleases, bool[] serverBusy) -> int[]',
    kn: ['input validation', 'allowlist', 'precedence'],
    en: '<p>On the LabFlow VPS, <code>authorized_keys</code> locks the CI SSH key to a single forced command (<code>command="/usr/local/bin/labflow-deploy",restrict</code>) so a leaked key cannot open a shell. This is a simplified model of the lesson’s server script (it enforces a strict single-space format and evaluates each request independently without touching files or SSH).</p><p>Given <code>commands</code> (incoming <code>SSH_ORIGINAL_COMMAND</code> strings), <code>availableReleases</code> (known 40-character lowercase hexadecimal commit SHAs), and <code>serverBusy</code> (same length as <code>commands</code>; <code>true</code> when another deploy holds the server lock), return the exit code for each command using this exact precedence:</p><ul><li><strong>Exit <code>2</code> (rejected syntax):</strong> <code>commands[i]</code> is not strictly <code>"deploy "</code> followed by exactly 40 lowercase hexadecimal characters (<code>0</code>–<code>9</code>, <code>a</code>–<code>f</code>). Any leading or trailing space, extra space, uppercase hex letter, short SHA, tag like <code>latest</code>, or shell injection like <code>; id</code> must return <code>2</code>.</li><li><strong>Exit <code>3</code> (unknown release):</strong> syntax is valid, but the 40-character SHA is not in <code>availableReleases</code>.</li><li><strong>Exit <code>75</code> (server busy):</strong> syntax is valid and the release exists, but <code>serverBusy[i]</code> is <code>true</code>.</li><li><strong>Exit <code>0</code> (accepted):</strong> syntax is valid, the release exists, and <code>serverBusy[i]</code> is <code>false</code>.</li></ul>',
    vi: '<p>Trên VPS của LabFlow, tệp <code>authorized_keys</code> khoá chặt chìa SSH của CI vào đúng một lệnh ép (<code>command="/usr/local/bin/labflow-deploy",restrict</code>) để khoá bị lộ cũng không mở được shell. Đây là mô hình rút gọn của script phía máy chủ trong bài học (áp luật tách đúng một dấu cách và xét độc lập từng yêu cầu, không đụng tệp hay kết nối SSH thật).</p><p>Cho <code>commands</code> (các chuỗi <code>SSH_ORIGINAL_COMMAND</code> gửi tới), <code>availableReleases</code> (danh sách mã commit SHA 40 ký tự hex chữ thường đã có sẵn) và <code>serverBusy</code> (cùng độ dài với <code>commands</code>; <code>true</code> khi đang có lượt deploy khác giữ khoá máy chủ), trả về mã thoát cho từng lệnh theo đúng thứ tự ưu tiên sau:</p><ul><li><strong>Mã <code>2</code> (sai cú pháp):</strong> <code>commands[i]</code> không có đúng dạng <code>"deploy "</code> nối liền với đúng 40 ký tự thập lục phân chữ thường (<code>0</code>–<code>9</code>, <code>a</code>–<code>f</code>). Mọi dấu cách thừa ở đầu/cuối hoặc ở giữa, chữ hex viết hoa, SHA rút gọn, tag kiểu <code>latest</code> hay đoạn chèn lệnh kiểu <code>; id</code> đều phải trả về <code>2</code>.</li><li><strong>Mã <code>3</code> (không có bản phát hành):</strong> cú pháp hợp lệ nhưng mã SHA 40 ký tự không nằm trong <code>availableReleases</code>.</li><li><strong>Mã <code>75</code> (máy chủ đang bận):</strong> cú pháp hợp lệ và bản phát hành có sẵn, nhưng <code>serverBusy[i]</code> là <code>true</code>.</li><li><strong>Mã <code>0</code> (chấp nhận):</strong> cú pháp hợp lệ, bản phát hành có sẵn và <code>serverBusy[i]</code> là <code>false</code>.</li></ul>',
    yc: [
      ['If <code>commands</code> is empty, return <code>[]</code>.', 'Nếu <code>commands</code> rỗng, trả về <code>[]</code>.'],
      ['<code>availableReleases</code> may be empty; every string in it is a 40-character lowercase hex SHA.', '<code>availableReleases</code> có thể rỗng; mọi phần tử trong đó đều là mã SHA 40 ký tự hex chữ thường.'],
      ['Always check syntax (<code>2</code>) before release existence (<code>3</code>), and release existence before the server lock (<code>75</code>).', 'Luôn kiểm cú pháp (<code>2</code>) trước kiểm bản phát hành (<code>3</code>), rồi mới kiểm khoá bận của máy chủ (<code>75</code>).'],
    ],
    goiY: [
      ['A valid command always has length <code>47</code> (<code>7</code> characters for <code>"deploy "</code> plus <code>40</code> hex characters). Check length and prefix first, then verify every remaining character is between <code>\'0\'</code> and <code>\'9\'</code> or between <code>\'a\'</code> and <code>\'f\'</code>.', 'Một lệnh hợp lệ luôn dài đúng <code>47</code> ký tự (<code>7</code> ký tự của <code>"deploy "</code> cộng <code>40</code> ký tự hex). Kiểm độ dài và tiền tố trước, rồi duyệt từng ký tự còn lại xem có nằm trong <code>\'0\'</code>..<code>\'9\'</code> hoặc <code>\'a\'</code>..<code>\'f\'</code> không.'],
      ['Store <code>availableReleases</code> in a set for fast lookup, and check <code>serverBusy[i]</code> only after confirming the SHA is in that set.', 'Đưa <code>availableReleases</code> vào một tập hợp để tra nhanh, và chỉ kiểm <code>serverBusy[i]</code> sau khi đã chắc mã SHA có trong tập đó.'],
    ],
    loi: [
      ['Checking <code>serverBusy[i]</code> first, which returns <code>75</code> instead of <code>2</code> or <code>3</code> for malformed commands or missing releases.', 'Kiểm <code>serverBusy[i]</code> trước, làm lệnh sai cú pháp hoặc thiếu bản phát hành bị trả <code>75</code> thay vì <code>2</code> hay <code>3</code>.'],
      ['Using <code>trim()</code> or splitting on arbitrary whitespace, which mistakenly accepts leading, trailing, or double spaces.', 'Dùng <code>trim()</code> hoặc tách theo mọi khoảng trắng, vô tình cho qua dấu cách thừa ở đầu, cuối hoặc giữa lệnh.'],
      ['Accepting uppercase hex letters (<code>A</code>–<code>F</code>) or forgetting to check for trailing text like <code>; id</code> after the 40 characters.', 'Cho qua chữ hex in hoa (<code>A</code>–<code>F</code>) hoặc quên kiểm phần chữ dư kiểu <code>; id</code> sau 40 ký tự SHA.'],
    ],
    gt: [
      'When auditing a VPS deploy script or reading a red CI deploy log, knowing exact exit codes (2 vs 3 vs 75) immediately separates an unauthorized command, a missing image, and a concurrent deploy lock.',
      'Khi soát script deploy trên VPS hoặc đọc log job deploy đỏ, nắm rõ từng mã thoát (2, 3 và 75) giúp bạn tách ngay lệnh bị từ chối, ảnh chưa có, và khoá chống chạy chồng.',
    ],
    tns: [
      { en: 'forced command', vi: 'lệnh bị ép' },
      { en: 'allowlist', vi: 'danh sách cho phép' },
    ],
    dau: '/** Returns exit code (0, 2, 3, or 75) for each incoming forced SSH command */\nfunction validateForcedCommands(commands, availableReleases, serverBusy) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function validateForcedCommands(commands, availableReleases, serverBusy) {\n  const releases = new Set(availableReleases);\n  const out = [];\n  for (let i = 0; i < commands.length; i++) {\n    const cmd = commands[i];\n    let valid = cmd.length === 47 && cmd.startsWith(\'deploy \');\n    if (valid) {\n      for (let j = 7; j < 47; j++) {\n        const ch = cmd.charCodeAt(j);\n        const isDigit = ch >= 48 && ch <= 57;\n        const isLowerHex = ch >= 97 && ch <= 102;\n        if (!isDigit && !isLowerHex) {\n          valid = false;\n          break;\n        }\n      }\n    }\n    if (!valid) {\n      out.push(2);\n    } else if (!releases.has(cmd.slice(7))) {\n      out.push(3);\n    } else if (serverBusy[i]) {\n      out.push(75);\n    } else {\n      out.push(0);\n    }\n  }\n  return out;\n}\n',
    cases: [
      {
        args: [
          [
            'deploy 2f22765d90a1b2c3d4e5f60718293a4b5c6d7e8f',
            'deploy 2f22765d90a1b2c3d4e5f60718293a4b5c6d7e8f',
            'id',
            'deploy latest',
          ],
          ['2f22765d90a1b2c3d4e5f60718293a4b5c6d7e8f'],
          [false, true, false, false],
        ],
      },
      {
        args: [
          [
            'deploy 2f22765d90a1b2c3d4e5f60718293a4b5c6d7e8f; id',
            'deploy 6b1f5330112233445566778899aabbccddeeff00',
          ],
          ['2f22765d90a1b2c3d4e5f60718293a4b5c6d7e8f'],
          [false, false],
        ],
      },
      {
        args: [
          [
            'cat /etc/passwd',
            'deploy a625406f112233445566778899aabbccddeeff00',
            'deploy 2f22765d90a1b2c3d4e5f60718293a4b5c6d7e8f',
          ],
          ['2f22765d90a1b2c3d4e5f60718293a4b5c6d7e8f'],
          [true, true, false],
        ],
      },
      {
        args: [[], ['2f22765d90a1b2c3d4e5f60718293a4b5c6d7e8f'], []],
        an: true,
      },
      {
        args: [
          [
            'deploy 2f22765d90a1b2c3d4e5f60718293a4b5c6d7e8',
            'deploy 2f22765d90a1b2c3d4e5f60718293a4b5c6d7e8fa',
            'deploy 2F22765d90a1b2c3d4e5f60718293a4b5c6d7e8f',
            'deploy 2g22765d90a1b2c3d4e5f60718293a4b5c6d7e8f',
            'deploy 2f22765d',
          ],
          ['2f22765d90a1b2c3d4e5f60718293a4b5c6d7e8f'],
          [false, false, false, false, false],
        ],
        an: true,
      },
      {
        args: [
          [
            ' deploy 2f22765d90a1b2c3d4e5f60718293a4b5c6d7e8f',
            'deploy 2f22765d90a1b2c3d4e5f60718293a4b5c6d7e8f ',
            'deploy  2f22765d90a1b2c3d4e5f60718293a4b5c6d7e8f',
            'deploy\t2f22765d90a1b2c3d4e5f60718293a4b5c6d7e8f',
          ],
          ['2f22765d90a1b2c3d4e5f60718293a4b5c6d7e8f'],
          [false, false, false, false],
        ],
        an: true,
      },
      {
        args: [
          [
            'deploy 0000000000000000000000000000000000000000',
            'deploy ffffffffffffffffffffffffffffffffffffffff',
            'rollback 0000000000000000000000000000000000000000',
          ],
          [],
          [true, false, true],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Checks serverBusy before syntax and release checks', 'Kiểm serverBusy trước kiểm cú pháp và bản phát hành'],
        ma: 'function validateForcedCommands(commands, availableReleases, serverBusy) {\n  const releases = new Set(availableReleases);\n  return commands.map((cmd, i) => {\n    if (serverBusy[i]) return 75;\n    if (!/^deploy [0-9a-f]{40}$/.test(cmd)) return 2;\n    return releases.has(cmd.slice(7)) ? 0 : 3;\n  });\n}\n',
      },
      {
        ten: ['Accepts uppercase hexadecimal letters in the SHA', 'Cho phép chữ hex in hoa trong mã SHA'],
        ma: 'function validateForcedCommands(commands, availableReleases, serverBusy) {\n  const releases = new Set(availableReleases);\n  return commands.map((cmd, i) => {\n    if (!/^deploy [0-9a-fA-F]{40}$/.test(cmd)) return 2;\n    if (!releases.has(cmd.slice(7))) return 3;\n    return serverBusy[i] ? 75 : 0;\n  });\n}\n',
      },
      {
        ten: ['Forgets to anchor the end of the command, allowing ; id', 'Quên neo cuối chuỗi lệnh nên lọt đoạn chèn ; id'],
        ma: 'function validateForcedCommands(commands, availableReleases, serverBusy) {\n  const releases = new Set(availableReleases);\n  return commands.map((cmd, i) => {\n    if (!/^deploy [0-9a-f]{40}/.test(cmd)) return 2;\n    if (!releases.has(cmd.slice(7, 47))) return 3;\n    return serverBusy[i] ? 75 : 0;\n  });\n}\n',
      },
      {
        ten: ['Trims and splits on any whitespace instead of a single space', 'Cắt khoảng trắng thừa và tách theo mọi khoảng trắng thay vì đúng một dấu cách'],
        ma: 'function validateForcedCommands(commands, availableReleases, serverBusy) {\n  const releases = new Set(availableReleases);\n  return commands.map((cmd, i) => {\n    const parts = cmd.trim().split(/\\s+/);\n    if (parts.length !== 2 || parts[0] !== \'deploy\' || !/^[0-9a-f]{40}$/.test(parts[1])) return 2;\n    if (!releases.has(parts[1])) return 3;\n    return serverBusy[i] ? 75 : 0;\n  });\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Order deploys under a GitLab resource_group',
    kho: 'MEDIUM',
    phut: 15,
    ham: 'scheduleResourceGroup',
    kieu: '(int[] pipelineIds, int[] readyMinutes, int deployMinutes, string processMode) -> int[]',
    kn: ['scheduling', 'queue simulation', 'tie-breaking'],
    en: '<p>LabFlow’s <code>deploy-production</code> job uses <code>resource_group: production</code> so only one deploy runs at a time, but “one at a time” does not guarantee that the newest commit finishes last. This is a simplified model of GitLab’s three ordered resource-group process modes: it assumes all listed jobs already exist in the schedule at minute 0, omits manual approval waits, cancellations, and runner queues, and assumes <em>Prevent outdated deployment jobs</em> is turned off (when it is enabled—GitLab’s default—and the job defines <code>environment:</code>, a deployment job older than an already-completed deploy is blocked instead of running and overwriting production; real GitLab also has a default <code>unordered</code> mode that makes no ordering guarantee).</p><p>You are given parallel arrays <code>pipelineIds</code> (distinct positive integers, not necessarily sorted) and <code>readyMinutes</code> (non-negative minute each pipeline finishes earlier stages and reaches deploy), a positive integer <code>deployMinutes</code> (each deploy’s duration), and <code>processMode</code> (<code>"oldest_first"</code>, <code>"newest_first"</code>, or <code>"newest_ready_first"</code>).</p><p>Start with clock <code>now = 0</code>. While unscheduled jobs remain, pick the next job as follows:</p><ul><li><code>"oldest_first"</code>: among <strong>all</strong> remaining jobs (even if not ready yet), choose the one with the <strong>smallest</strong> pipeline ID.</li><li><code>"newest_first"</code>: among <strong>all</strong> remaining jobs (even if not ready yet), choose the one with the <strong>largest</strong> pipeline ID.</li><li><code>"newest_ready_first"</code>: look at remaining jobs with <code>readyMinutes[i] &lt;= now</code>. If none are ready yet, advance <code>now</code> to the earliest <code>readyMinutes[i]</code> among remaining jobs. Then among all remaining jobs with <code>readyMinutes[i] &lt;= now</code>, choose the one with the <strong>largest</strong> pipeline ID.</li></ul><p>The chosen job runs from <code>start = max(now, readyMinutes[chosen])</code> to <code>now = start + deployMinutes</code>. Return the list of <code>pipelineIds</code> in the exact order they run (so the last element is the version left running on production).</p>',
    vi: '<p>Job <code>deploy-production</code> của LabFlow dùng <code>resource_group: production</code> để mỗi lúc chỉ có một lượt deploy chạy, nhưng “mỗi lúc một lượt” không bảo đảm bản mới nhất chạy sau cùng. Đây là mô hình rút gọn của ba chế độ có thứ tự (process mode) trên GitLab thật: giả định mọi job trong danh sách đã tồn tại từ phút 0, bỏ qua chờ bấm tay manual, huỷ job và chờ runner, đồng thời giả định đã tắt <em>Prevent outdated deployment jobs</em> (khi bật—mặc định trên GitLab—và job có <code>environment:</code>, job deploy cũ hơn bản đã deploy sẽ bị chặn, không chạy đè; GitLab thật còn có chế độ mặc định <code>unordered</code> không hứa thứ tự).</p><p>Bạn được cho hai mảng song song <code>pipelineIds</code> (các số nguyên dương đôi một khác nhau, chưa chắc đã sắp) và <code>readyMinutes</code> (phút không âm mà từng pipeline xong các stage trước và tới bước deploy), số nguyên dương <code>deployMinutes</code> (thời lượng mỗi lượt deploy), cùng <code>processMode</code> (<code>"oldest_first"</code>, <code>"newest_first"</code> hoặc <code>"newest_ready_first"</code>).</p><p>Bắt đầu với đồng hồ <code>now = 0</code>. Khi vẫn còn job chưa chạy, chọn job kế tiếp như sau:</p><ul><li><code>"oldest_first"</code>: trong <strong>mọi</strong> job còn lại (kể cả job chưa sẵn sàng), chọn job có mã pipeline <strong>nhỏ nhất</strong>.</li><li><code>"newest_first"</code>: trong <strong>mọi</strong> job còn lại (kể cả job chưa sẵn sàng), chọn job có mã pipeline <strong>lớn nhất</strong>.</li><li><code>"newest_ready_first"</code>: xét các job còn lại có <code>readyMinutes[i] &lt;= now</code>. Nếu chưa có job nào sẵn sàng, đẩy <code>now</code> tới mốc <code>readyMinutes[i]</code> sớm nhất trong các job còn lại. Sau đó, trong mọi job còn lại có <code>readyMinutes[i] &lt;= now</code>, chọn job có mã pipeline <strong>lớn nhất</strong>.</li></ul><p>Job được chọn chạy từ <code>start = max(now, readyMinutes[chosen])</code> tới <code>now = start + deployMinutes</code>. Trả về danh sách <code>pipelineIds</code> theo đúng thứ tự chạy (phần tử cuối cùng là bản nằm lại trên production).</p>',
    yc: [
      ['If <code>pipelineIds</code> is empty, return <code>[]</code>.', 'Nếu <code>pipelineIds</code> rỗng, trả về <code>[]</code>.'],
      ['A job whose <code>readyMinutes[i]</code> equals <code>now</code> counts as ready (<code>&lt;=</code>).', 'Job có <code>readyMinutes[i]</code> bằng đúng <code>now</code> vẫn tính là đã sẵn sàng (<code>&lt;=</code>).'],
      ['In <code>"newest_ready_first"</code>, if multiple jobs tie for the earliest ready time after an idle gap, pick the one with the largest pipeline ID.', 'Với <code>"newest_ready_first"</code>, nếu nhiều job cùng sẵn sàng ở mốc sớm nhất sau khoảng trống, chọn job có mã pipeline lớn nhất.'],
    ],
    goiY: [
      ['Track which jobs have already run with a boolean array <code>done</code>, and loop <code>n</code> times to pick one job per step.', 'Dùng một mảng boolean <code>done</code> để đánh dấu job đã chạy, rồi lặp <code>n</code> lần để chọn mỗi bước một job.'],
      ['For <code>"newest_ready_first"</code>, first scan remaining jobs for the highest <code>pipelineIds[i]</code> with <code>readyMinutes[i] &lt;= now</code>. If none exists, find the minimum <code>readyMinutes[i]</code> among remaining jobs, set <code>now</code> to that minimum, and pick the highest <code>pipelineIds[i]</code> at that time.', 'Với <code>"newest_ready_first"</code>, trước hết quét các job còn lại tìm <code>pipelineIds[i]</code> lớn nhất thoả <code>readyMinutes[i] &lt;= now</code>. Nếu không có, tìm <code>readyMinutes[i]</code> nhỏ nhất trong các job còn lại, gán <code>now</code> bằng mốc đó rồi chọn <code>pipelineIds[i]</code> lớn nhất tại mốc ấy.'],
    ],
    loi: [
      ['Using <code>readyMinutes[i] &lt; now</code> instead of <code>&lt;=</code>, which skips a job that becomes ready at the exact minute the previous deploy finishes.', 'Dùng <code>readyMinutes[i] &lt; now</code> thay vì <code>&lt;=</code>, bỏ sót job vừa sẵn sàng đúng phút lượt deploy trước kết thúc.'],
      ['Forgetting <code>now = Math.max(now, readyMinutes[chosen]) + deployMinutes</code>: simply adding <code>deployMinutes</code> to <code>now</code> leaves the clock behind after an idle gap.', 'Quên <code>now = Math.max(now, readyMinutes[chosen]) + deployMinutes</code>: chỉ cộng <code>deployMinutes</code> vào <code>now</code> làm đồng hồ bị tụt lại sau khoảng trống.'],
      ['Breaking ties at an idle jump in <code>"newest_ready_first"</code> by input order instead of picking the largest pipeline ID.', 'Khi nhiều job cùng tới sau khoảng trống trong <code>"newest_ready_first"</code>, lại lấy theo thứ tự mảng thay vì chọn mã pipeline lớn nhất.'],
    ],
    gt: [
      'Before choosing a GitLab resource_group process mode for production deploys, trace a slow-test pipeline racing a fast hotfix—and check whether Prevent outdated deployment jobs is enabled for your environment—so you know whether an older commit can run after and overwrite a newer one.',
      'Trước khi chọn process mode cho resource_group của production, hãy chạy thử kịch bản một pipeline test chậm đụng một bản vá nhanh—kèm kiểm tra xem Prevent outdated deployment jobs có đang bật cho environment hay không—để biết commit cũ có chạy sau và ghi đè commit mới hay không.',
    ],
    tns: [
      { en: 'resource group', vi: 'nhóm tài nguyên' },
      { en: 'process mode', vi: 'chế độ lấy hàng đợi' },
    ],
    dau: '/** Returns pipelineIds in the order they run under the given resource_group processMode */\nfunction scheduleResourceGroup(pipelineIds, readyMinutes, deployMinutes, processMode) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function scheduleResourceGroup(pipelineIds, readyMinutes, deployMinutes, processMode) {\n  const n = pipelineIds.length;\n  const done = new Array(n).fill(false);\n  const order = [];\n  let now = 0;\n  for (let step = 0; step < n; step++) {\n    let pick = -1;\n    if (processMode === \'oldest_first\') {\n      for (let i = 0; i < n; i++) {\n        if (done[i]) continue;\n        if (pick === -1 || pipelineIds[i] < pipelineIds[pick]) pick = i;\n      }\n    } else if (processMode === \'newest_first\') {\n      for (let i = 0; i < n; i++) {\n        if (done[i]) continue;\n        if (pick === -1 || pipelineIds[i] > pipelineIds[pick]) pick = i;\n      }\n    } else {\n      for (let i = 0; i < n; i++) {\n        if (done[i] || readyMinutes[i] > now) continue;\n        if (pick === -1 || pipelineIds[i] > pipelineIds[pick]) pick = i;\n      }\n      if (pick === -1) {\n        let minReady = Infinity;\n        for (let i = 0; i < n; i++) {\n          if (!done[i] && readyMinutes[i] < minReady) minReady = readyMinutes[i];\n        }\n        now = minReady;\n        for (let i = 0; i < n; i++) {\n          if (done[i] || readyMinutes[i] > now) continue;\n          if (pick === -1 || pipelineIds[i] > pipelineIds[pick]) pick = i;\n        }\n      }\n    }\n    done[pick] = true;\n    const start = now > readyMinutes[pick] ? now : readyMinutes[pick];\n    now = start + deployMinutes;\n    order.push(pipelineIds[pick]);\n  }\n  return order;\n}\n',
    cases: [
      { args: [[101, 102, 103], [9, 2, 4], 3, 'oldest_first'] },
      { args: [[101, 102, 103], [9, 2, 4], 3, 'newest_first'] },
      { args: [[101, 102, 103], [1, 2, 4], 3, 'newest_ready_first'] },
      { args: [[], [], 3, 'oldest_first'], an: true },
      { args: [[101, 102, 103], [9, 2, 4], 3, 'newest_ready_first'], an: true },
      { args: [[201, 205, 203, 204], [10, 10, 15, 16], 3, 'newest_ready_first'], an: true },
      { args: [[305, 301, 304, 302], [0, 10, 2, 2], 2, 'oldest_first'], an: true },
      { args: [[305, 301, 304, 302], [0, 10, 2, 2], 2, 'newest_ready_first'], an: true },
    ],
    saiMau: [
      {
        ten: ['Uses strict < instead of <= when checking ready jobs', 'Dùng < thay vì <= khi kiểm job đã sẵn sàng'],
        ma: 'function scheduleResourceGroup(pipelineIds, readyMinutes, deployMinutes, processMode) {\n  const n = pipelineIds.length;\n  const done = new Array(n).fill(false);\n  const order = [];\n  let now = 0;\n  for (let s = 0; s < n; s++) {\n    let pick = -1;\n    if (processMode === \'oldest_first\') {\n      for (let i = 0; i < n; i++) if (!done[i] && (pick === -1 || pipelineIds[i] < pipelineIds[pick])) pick = i;\n    } else if (processMode === \'newest_first\') {\n      for (let i = 0; i < n; i++) if (!done[i] && (pick === -1 || pipelineIds[i] > pipelineIds[pick])) pick = i;\n    } else {\n      for (let i = 0; i < n; i++) if (!done[i] && readyMinutes[i] < now && (pick === -1 || pipelineIds[i] > pipelineIds[pick])) pick = i;\n      if (pick === -1) {\n        let mr = Infinity;\n        for (let i = 0; i < n; i++) if (!done[i] && readyMinutes[i] < mr) mr = readyMinutes[i];\n        now = mr;\n        for (let i = 0; i < n; i++) if (!done[i] && readyMinutes[i] === now && (pick === -1 || pipelineIds[i] > pipelineIds[pick])) pick = i;\n      }\n    }\n    done[pick] = true;\n    now = Math.max(now, readyMinutes[pick]) + deployMinutes;\n    order.push(pipelineIds[pick]);\n  }\n  return order;\n}\n',
      },
      {
        ten: ['Treats newest_ready_first the same as newest_first', 'Xử lý newest_ready_first giống hệt newest_first'],
        ma: 'function scheduleResourceGroup(pipelineIds, readyMinutes, deployMinutes, processMode) {\n  const ids = [...pipelineIds];\n  if (processMode === \'oldest_first\') return ids.sort((a, b) => a - b);\n  return ids.sort((a, b) => b - a);\n}\n',
      },
      {
        ten: ['Picks the first job at minReady instead of the largest ID on an idle jump', 'Lấy job đầu tiên gặp ở mốc minReady thay vì mã pipeline lớn nhất sau khoảng trống'],
        ma: 'function scheduleResourceGroup(pipelineIds, readyMinutes, deployMinutes, processMode) {\n  const n = pipelineIds.length;\n  const done = new Array(n).fill(false);\n  const order = [];\n  let now = 0;\n  for (let s = 0; s < n; s++) {\n    let pick = -1;\n    if (processMode === \'oldest_first\') {\n      for (let i = 0; i < n; i++) if (!done[i] && (pick === -1 || pipelineIds[i] < pipelineIds[pick])) pick = i;\n    } else if (processMode === \'newest_first\') {\n      for (let i = 0; i < n; i++) if (!done[i] && (pick === -1 || pipelineIds[i] > pipelineIds[pick])) pick = i;\n    } else {\n      for (let i = 0; i < n; i++) if (!done[i] && readyMinutes[i] <= now && (pick === -1 || pipelineIds[i] > pipelineIds[pick])) pick = i;\n      if (pick === -1) {\n        for (let i = 0; i < n; i++) if (!done[i] && (pick === -1 || readyMinutes[i] < readyMinutes[pick])) pick = i;\n      }\n    }\n    done[pick] = true;\n    now = Math.max(now, readyMinutes[pick]) + deployMinutes;\n    order.push(pipelineIds[pick]);\n  }\n  return order;\n}\n',
      },
      {
        ten: ['Updates now by adding deployMinutes without jumping to readyMinutes', 'Cộng thẳng deployMinutes vào now mà không nhảy tới readyMinutes'],
        ma: 'function scheduleResourceGroup(pipelineIds, readyMinutes, deployMinutes, processMode) {\n  const n = pipelineIds.length;\n  const done = new Array(n).fill(false);\n  const order = [];\n  let now = 0;\n  for (let s = 0; s < n; s++) {\n    let pick = -1;\n    if (processMode === \'oldest_first\') {\n      for (let i = 0; i < n; i++) if (!done[i] && (pick === -1 || pipelineIds[i] < pipelineIds[pick])) pick = i;\n    } else if (processMode === \'newest_first\') {\n      for (let i = 0; i < n; i++) if (!done[i] && (pick === -1 || pipelineIds[i] > pipelineIds[pick])) pick = i;\n    } else {\n      for (let i = 0; i < n; i++) if (!done[i] && readyMinutes[i] <= now && (pick === -1 || pipelineIds[i] > pipelineIds[pick])) pick = i;\n      if (pick === -1) {\n        let mr = Infinity;\n        for (let i = 0; i < n; i++) if (!done[i] && readyMinutes[i] < mr) mr = readyMinutes[i];\n        for (let i = 0; i < n; i++) if (!done[i] && readyMinutes[i] === mr && (pick === -1 || pipelineIds[i] > pipelineIds[pick])) pick = i;\n      }\n    }\n    done[pick] = true;\n    now = now + deployMinutes;\n    order.push(pipelineIds[pick]);\n  }\n  return order;\n}\n',
      },
    ],
  }),
]);
