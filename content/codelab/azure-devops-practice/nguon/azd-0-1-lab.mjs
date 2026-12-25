/** Azure DevOps 0.1 — dựng lab: kiểm cảnh báo ngân sách và chốt xoá resource group an toàn. */
import { bai, mod } from './_chung.mjs';

const tn = (en, vi) => ({ en, vi });

export default mod('azd-0-1-lab', '0.1 Lab setup', [
  bai({
    ten: 'Which LabFlow budget alerts fire?',
    kho: 'EASY',
    phut: 10,
    ham: 'firedBudgetAlerts',
    kieu: '(int amount, int actual, int forecast, string[][] rules, int[] thresholds, bool[] enabled) -> string[]',
    kn: ['filtering', 'integer arithmetic', 'threshold rules'],
    en: '<p>Before creating any cloud resource for LabFlow, you set an Azure Cost Management budget with percentage alert rules. This exercise uses a simplified model of Azure budget notifications (it ignores billing delay, scope filters, and how Azure computes forecasts, and allows any number of rules while real Azure allows up to 5 per budget).</p><p>You are given the monthly budget limit <code>amount</code> (a positive integer in USD), current actual spend <code>actual</code>, and forecasted month-end spend <code>forecast</code>. You are also given three parallel arrays describing the alert rules:</p><ul><li><code>rules[i]</code> is <code>[name, thresholdType, operator]</code>, where <code>thresholdType</code> is <code>"Actual"</code> or <code>"Forecasted"</code>, and <code>operator</code> is <code>"EqualTo"</code>, <code>"GreaterThan"</code>, or <code>"GreaterThanOrEqualTo"</code>.</li><li><code>thresholds[i]</code> is an integer percentage of <code>amount</code> (from <code>0</code> to <code>1000</code>), not a dollar figure.</li><li><code>enabled[i]</code> is <code>true</code> if the rule is active and <code>false</code> if muted.</li></ul><p>A rule fires if and only if <code>enabled[i]</code> is <code>true</code> and the exact spend percentage <code>(spend / amount) * 100</code> satisfies <code>operator</code> against <code>thresholds[i]</code>, where <code>spend</code> is <code>actual</code> for <code>"Actual"</code> and <code>forecast</code> for <code>"Forecasted"</code>. Return the names of all firing rules in their original order.</p>',
    vi: '<p>Trước khi tạo bất kỳ tài nguyên cloud nào cho LabFlow, bạn đặt một ngân sách trên Azure Cost Management kèm các ngưỡng cảnh báo theo phần trăm. Đề này là mô hình rút gọn của cảnh báo ngân sách Azure (bỏ qua độ trễ dữ liệu chi phí, bộ lọc phạm vi và cách Azure dự báo, đồng thời cho phép số quy tắc bất kỳ trong khi Azure thật cho tối đa 5 ngưỡng mỗi ngân sách).</p><p>Bạn được cho hạn mức tháng <code>amount</code> (số nguyên dương theo USD), số tiền đã tiêu <code>actual</code> và số tiền dự báo cuối tháng <code>forecast</code>. Bạn cũng nhận ba mảng song song mô tả các quy tắc cảnh báo:</p><ul><li><code>rules[i]</code> gồm <code>[name, thresholdType, operator]</code>, trong đó <code>thresholdType</code> là <code>"Actual"</code> hoặc <code>"Forecasted"</code>, còn <code>operator</code> là <code>"EqualTo"</code>, <code>"GreaterThan"</code> hoặc <code>"GreaterThanOrEqualTo"</code>.</li><li><code>thresholds[i]</code> là ngưỡng phần trăm nguyên của <code>amount</code> (từ <code>0</code> tới <code>1000</code>), không phải số tiền USD.</li><li><code>enabled[i]</code> là <code>true</code> nếu quy tắc đang bật và <code>false</code> nếu đang tắt.</li></ul><p>Một quy tắc kêu khi và chỉ khi <code>enabled[i]</code> là <code>true</code> và tỉ lệ phần trăm chính xác <code>(spend / amount) * 100</code> thoả <code>operator</code> với <code>thresholds[i]</code>, trong đó <code>spend</code> là <code>actual</code> với <code>"Actual"</code> và là <code>forecast</code> với <code>"Forecasted"</code>. Trả về tên các quy tắc kêu theo đúng thứ tự ban đầu.</p>',
    yc: [
      ['If <code>rules</code> is empty or no rule fires, return <code>[]</code>.', 'Nếu <code>rules</code> rỗng hoặc không quy tắc nào kêu, trả về <code>[]</code>.'],
      ['Constraints: <code>1 &lt;= amount &lt;= 100000</code>, <code>0 &lt;= actual &lt;= 1000000</code>, <code>0 &lt;= forecast &lt;= 1000000</code>, and <code>0 &lt;= thresholds[i] &lt;= 1000</code>.', 'Ràng buộc: <code>1 &lt;= amount &lt;= 100000</code>, <code>0 &lt;= actual &lt;= 1000000</code>, <code>0 &lt;= forecast &lt;= 1000000</code> và <code>0 &lt;= thresholds[i] &lt;= 1000</code>.'],
      ['Compare with exact integer math (no rounding or truncation): compare <code>spend * 100</code> against <code>thresholds[i] * amount</code>.', 'So sánh bằng số nguyên chính xác (không làm tròn hay cắt phần lẻ): so <code>spend * 100</code> với <code>thresholds[i] * amount</code>.'],
    ],
    goiY: [
      ['Loop over index <code>i</code> from <code>0</code> to <code>rules.length - 1</code>. Skip immediately when <code>!enabled[i]</code>.', 'Duyệt chỉ số <code>i</code> từ <code>0</code> tới <code>rules.length - 1</code>. Bỏ qua ngay khi <code>!enabled[i]</code>.'],
      ['Pick <code>spend = rules[i][1] === "Forecasted" ? forecast : actual</code>, then compute <code>lhs = spend * 100</code> and <code>rhs = thresholds[i] * amount</code>.', 'Chọn <code>spend = rules[i][1] === "Forecasted" ? forecast : actual</code>, rồi tính <code>lhs = spend * 100</code> và <code>rhs = thresholds[i] * amount</code>.'],
      ['Check <code>lhs === rhs</code> for <code>"EqualTo"</code>, <code>lhs &gt; rhs</code> for <code>"GreaterThan"</code>, and <code>lhs &gt;= rhs</code> for <code>"GreaterThanOrEqualTo"</code>.', 'Kiểm <code>lhs === rhs</code> với <code>"EqualTo"</code>, <code>lhs &gt; rhs</code> với <code>"GreaterThan"</code> và <code>lhs &gt;= rhs</code> với <code>"GreaterThanOrEqualTo"</code>.'],
    ],
    loi: [
      ['Dividing <code>spend * 100 / amount</code> with flooring or rounding: for <code>actual = 2</code> and <code>amount = 3</code> (66.67%), flooring makes <code>GreaterThan</code> 66 fail and <code>EqualTo</code> 66 fire by mistake, while rounding makes <code>GreaterThanOrEqualTo</code> 67 fire by mistake.', 'Chia <code>spend * 100 / amount</code> rồi làm tròn xuống hoặc làm tròn gần nhất: với <code>actual = 2</code> và <code>amount = 3</code> (66,67%), cắt phần lẻ làm <code>GreaterThan</code> 66 bị trượt và <code>EqualTo</code> 66 kêu oan, còn làm tròn lại khiến <code>GreaterThanOrEqualTo</code> 67 kêu nhầm.'],
      ['Forgetting to check <code>enabled[i]</code> and firing muted rules.', 'Quên kiểm <code>enabled[i]</code> khiến quy tắc đã tắt vẫn kêu.'],
      ['Comparing <code>"Forecasted"</code> rules against <code>actual</code> instead of <code>forecast</code>, or mixing up <code>GreaterThan</code> with <code>GreaterThanOrEqualTo</code>.', 'So quy tắc <code>"Forecasted"</code> với <code>actual</code> thay vì <code>forecast</code>, hoặc nhầm <code>GreaterThan</code> với <code>GreaterThanOrEqualTo</code>.'],
    ],
    gt: [
      'When reviewing a budget template before deployment or investigating why a bill spiked without an alert, you verify every threshold type, operator, and enabled flag locally first. Remember that Azure budgets only send alerts and never stop spending on their own.',
      'Khi duyệt tệp cấu hình ngân sách trước lúc triển khai hoặc truy tìm lý do hoá đơn vọt mà không thấy cảnh báo, bạn kiểm từng loại ngưỡng, toán tử và trạng thái bật ngay trên máy. Luôn nhớ ngân sách Azure chỉ báo động chứ không tự cắt tài nguyên.',
    ],
    tns: [tn('budget threshold', 'ngưỡng ngân sách'), tn('forecasted spend', 'chi phí dự báo')],
    dau: '/** rules[i] = [name, thresholdType, operator]. Returns names of firing alerts in order. */\nfunction firedBudgetAlerts(amount, actual, forecast, rules, thresholds, enabled) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function firedBudgetAlerts(amount, actual, forecast, rules, thresholds, enabled) {\n  const out = [];\n  for (let i = 0; i < rules.length; i++) {\n    if (!enabled[i]) continue;\n    const [name, type, op] = rules[i];\n    const spend = type === \'Forecasted\' ? forecast : actual;\n    const lhs = spend * 100;\n    const rhs = thresholds[i] * amount;\n    let hit = false;\n    if (op === \'EqualTo\') hit = lhs === rhs;\n    else if (op === \'GreaterThan\') hit = lhs > rhs;\n    else if (op === \'GreaterThanOrEqualTo\') hit = lhs >= rhs;\n    if (hit) out.push(name);\n  }\n  return out;\n}\n',
    cases: [
      {
        args: [
          5, 3, 6,
          [['actual50', 'Actual', 'GreaterThanOrEqualTo'], ['actual90', 'Actual', 'GreaterThanOrEqualTo'], ['forecast100', 'Forecasted', 'GreaterThan']],
          [50, 90, 100],
          [true, true, true],
        ],
      },
      {
        args: [
          5, 1, 12,
          [['actual50', 'Actual', 'GreaterThanOrEqualTo'], ['forecast50', 'Forecasted', 'GreaterThanOrEqualTo'], ['forecast100', 'Forecasted', 'GreaterThan']],
          [50, 50, 100],
          [true, false, true],
        ],
      },
      {
        args: [
          5, 1, 3,
          [['actual50', 'Actual', 'GreaterThanOrEqualTo'], ['actual90', 'Actual', 'GreaterThanOrEqualTo'], ['forecast100', 'Forecasted', 'GreaterThan']],
          [50, 90, 100],
          [true, true, true],
        ],
      },
      {
        args: [50, 100, 200, [], [], []],
        an: true,
      },
      {
        args: [
          3, 2, 2,
          [['gt66', 'Actual', 'GreaterThan'], ['eq66', 'Actual', 'EqualTo'], ['gte67', 'Forecasted', 'GreaterThanOrEqualTo'], ['gt67', 'Forecasted', 'GreaterThan']],
          [66, 66, 67, 67],
          [true, true, true, true],
        ],
        an: true,
      },
      {
        args: [
          20, 10, 20,
          [['eq50', 'Actual', 'EqualTo'], ['gt50', 'Actual', 'GreaterThan'], ['gte50', 'Actual', 'GreaterThanOrEqualTo'], ['gt100', 'Forecasted', 'GreaterThan'], ['eq100', 'Forecasted', 'EqualTo']],
          [50, 50, 50, 100, 100],
          [true, true, true, true, true],
        ],
        an: true,
      },
      {
        args: [
          10, 0, 25,
          [['zeroEq', 'Actual', 'EqualTo'], ['zeroGt', 'Actual', 'GreaterThan'], ['mutedHigh', 'Forecasted', 'GreaterThanOrEqualTo'], ['over250', 'Forecasted', 'GreaterThanOrEqualTo']],
          [0, 0, 200, 250],
          [true, true, false, true],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Ignores enabled flag and fires muted rules', 'Bỏ qua cờ enabled nên quy tắc đã tắt vẫn kêu'],
        ma: 'function firedBudgetAlerts(amount, actual, forecast, rules, thresholds, enabled) {\n  const out = [];\n  for (let i = 0; i < rules.length; i++) {\n    const [name, type, op] = rules[i];\n    const spend = type === \'Forecasted\' ? forecast : actual;\n    const lhs = spend * 100;\n    const rhs = thresholds[i] * amount;\n    if ((op === \'EqualTo\' && lhs === rhs) || (op === \'GreaterThan\' && lhs > rhs) || (op === \'GreaterThanOrEqualTo\' && lhs >= rhs)) out.push(name);\n  }\n  return out;\n}\n',
      },
      {
        ten: ['Truncates percentage with Math.floor before comparing', 'Cắt phần lẻ phần trăm bằng Math.floor trước khi so'],
        ma: 'function firedBudgetAlerts(amount, actual, forecast, rules, thresholds, enabled) {\n  const out = [];\n  for (let i = 0; i < rules.length; i++) {\n    if (!enabled[i]) continue;\n    const [name, type, op] = rules[i];\n    const spend = type === \'Forecasted\' ? forecast : actual;\n    const pct = Math.floor((spend * 100) / amount);\n    if ((op === \'EqualTo\' && pct === thresholds[i]) || (op === \'GreaterThan\' && pct > thresholds[i]) || (op === \'GreaterThanOrEqualTo\' && pct >= thresholds[i])) out.push(name);\n  }\n  return out;\n}\n',
      },
      {
        ten: ['Rounds percentage with Math.round before comparing', 'Làm tròn phần trăm bằng Math.round trước khi so'],
        ma: 'function firedBudgetAlerts(amount, actual, forecast, rules, thresholds, enabled) {\n  const out = [];\n  for (let i = 0; i < rules.length; i++) {\n    if (!enabled[i]) continue;\n    const [name, type, op] = rules[i];\n    const spend = type === \'Forecasted\' ? forecast : actual;\n    const pct = Math.round((spend * 100) / amount);\n    if ((op === \'EqualTo\' && pct === thresholds[i]) || (op === \'GreaterThan\' && pct > thresholds[i]) || (op === \'GreaterThanOrEqualTo\' && pct >= thresholds[i])) out.push(name);\n  }\n  return out;\n}\n',
      },
      {
        ten: ['Uses actual spend even for Forecasted rules', 'Dùng số đã tiêu actual cho cả quy tắc Forecasted'],
        ma: 'function firedBudgetAlerts(amount, actual, forecast, rules, thresholds, enabled) {\n  const out = [];\n  for (let i = 0; i < rules.length; i++) {\n    if (!enabled[i]) continue;\n    const [name, , op] = rules[i];\n    const lhs = actual * 100;\n    const rhs = thresholds[i] * amount;\n    if ((op === \'EqualTo\' && lhs === rhs) || (op === \'GreaterThan\' && lhs > rhs) || (op === \'GreaterThanOrEqualTo\' && lhs >= rhs)) out.push(name);\n  }\n  return out;\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Check which LabFlow resource groups are safe to delete',
    kho: 'MEDIUM',
    phut: 15,
    ham: 'checkLabCleanup',
    kieu: '(string[][] ops, string[] targets) -> string[]',
    kn: ['state simulation', 'hash map', 'guard checks'],
    en: '<p>Deleting an Azure resource group cannot be undone, so the LabFlow teardown script <code>lab-down.sh</code> runs three safety checks before calling <code>az group delete</code>. A common trap is that <code>az group update --tags</code> <strong>replaces</strong> all tags on a group (which can wipe <code>environment=lab</code>), whereas <code>az tag update --operation Merge</code> keeps existing tags. This exercise is a simplified model of those Azure CLI commands and <code>lab-down.sh</code> (it uses lowercase ASCII group names and tag keys, ignores that Azure treats group names and tag keys case-insensitively, and omits resource locks and RBAC permissions).</p><p>Start with an empty subscription and replay each operation in <code>ops</code> in order. Every <code>ops[i]</code> starts with <code>[command, group, ...]</code>:</p><ul><li><code>["create", group, ...tags]</code>: creates <code>group</code> (or resets it if it already exists) with exactly the given <code>tags</code>.</li><li><code>["replace-tags", group, ...tags]</code>: models <code>az group update --tags</code>. If <code>group</code> currently exists, replaces all of its tags with <code>tags</code> (an empty tag list clears all tags). If <code>group</code> does not exist, ignore it.</li><li><code>["merge-tags", group, ...tags]</code>: models <code>az tag update --operation Merge</code>. If <code>group</code> currently exists, keeps its existing tags and applies each tag from left to right, overwriting any matching key. If <code>group</code> does not exist, ignore it.</li><li><code>["delete", group]</code>: removes <code>group</code> and all of its tags if it exists; otherwise ignore it.</li></ul><p>After all operations finish, evaluate each group name in <code>targets</code> as a dry-run check using these rules <strong>in exact order</strong> (checking a target does not delete it):</p><ul><li>If the name does not start with <code>"rg-labflow-"</code>, return <code>"BLOCK_PREFIX"</code>.</li><li>Otherwise, if the group does not currently exist, return <code>"SKIP_MISSING"</code>.</li><li>Otherwise, if its tag <code>"environment"</code> is missing or not equal to <code>"lab"</code>, return <code>"BLOCK_ENV"</code>.</li><li>Otherwise, return <code>"ALLOW"</code>.</li></ul>',
    vi: '<p>Xoá một resource group trên Azure không thể hoàn tác, nên script dọn lab của LabFlow (<code>lab-down.sh</code>) chạy ba chốt chặn trước khi gọi <code>az group delete</code>. Một bẫy hay gặp là <code>az group update --tags</code> <strong>thay toàn bộ</strong> tag của nhóm (dễ làm mất <code>environment=lab</code>), trong khi <code>az tag update --operation Merge</code> giữ lại các tag cũ. Đề này là mô hình rút gọn của các lệnh Azure CLI đó và <code>lab-down.sh</code> (dùng tên nhóm và khoá tag chữ thường ASCII, bỏ qua việc Azure không phân biệt hoa thường ở tên nhóm và khoá tag, bỏ qua resource lock và quyền RBAC).</p><p>Bắt đầu từ một subscription trống và chạy lần lượt từng lệnh trong <code>ops</code>. Mỗi <code>ops[i]</code> có dạng <code>[command, group, ...]</code>:</p><ul><li><code>["create", group, ...tags]</code>: tạo <code>group</code> (hoặc đặt lại nếu nhóm đã tồn tại) với đúng danh sách <code>tags</code> được truyền.</li><li><code>["replace-tags", group, ...tags]</code>: mô phỏng <code>az group update --tags</code>. Nếu <code>group</code> đang tồn tại, thay toàn bộ tag của nó bằng <code>tags</code> (không truyền tag nào thì xoá sạch tag). Nếu <code>group</code> không tồn tại, bỏ qua.</li><li><code>["merge-tags", group, ...tags]</code>: mô phỏng <code>az tag update --operation Merge</code>. Nếu <code>group</code> đang tồn tại, giữ các tag hiện có và áp từng tag từ trái sang phải, khoá trùng thì giá trị mới đè lên. Nếu <code>group</code> không tồn tại, bỏ qua.</li><li><code>["delete", group]</code>: xoá <code>group</code> cùng toàn bộ tag nếu nó đang tồn tại; ngược lại bỏ qua.</li></ul><p>Sau khi chạy xong mọi lệnh trong <code>ops</code>, kiểm thử (dry-run) từng tên nhóm trong <code>targets</code> theo <strong>đúng thứ tự</strong> sau (chỉ kiểm, không xoá nhóm):</p><ul><li>Nếu tên nhóm không bắt đầu bằng <code>"rg-labflow-"</code>, trả về <code>"BLOCK_PREFIX"</code>.</li><li>Ngược lại, nếu nhóm hiện không tồn tại, trả về <code>"SKIP_MISSING"</code>.</li><li>Ngược lại, nếu nhóm thiếu tag <code>"environment"</code> hoặc giá trị của nó khác <code>"lab"</code>, trả về <code>"BLOCK_ENV"</code>.</li><li>Ngược lại, trả về <code>"ALLOW"</code>.</li></ul>',
    yc: [
      ['Return a list of the same length as <code>targets</code>; if <code>targets</code> is empty, return <code>[]</code>.', 'Trả về mảng có cùng độ dài với <code>targets</code>; nếu <code>targets</code> rỗng, trả về <code>[]</code>.'],
      ['Each tag string has the form <code>key=value</code> where <code>key</code> is non-empty and contains no <code>=</code>. If <code>value</code> contains <code>=</code>, split at the <strong>first</strong> <code>=</code>.', 'Mỗi chuỗi tag có dạng <code>key=value</code> với <code>key</code> khác rỗng và không chứa dấu <code>=</code>. Nếu <code>value</code> có chứa <code>=</code>, tách tại dấu <code>=</code> <strong>đầu tiên</strong>.'],
      ['If the same tag key appears more than once in a single command, apply tags left to right so the last value wins.', 'Nếu cùng một khoá tag xuất hiện nhiều lần trong một lệnh, áp từ trái sang phải nên giá trị sau cùng thắng.'],
      ['Checking a target never deletes the group, so duplicate entries in <code>targets</code> get the same result.', 'Việc kiểm một tên trong <code>targets</code> không xoá nhóm, nên các mục trùng nhau trong <code>targets</code> cho cùng kết quả.'],
    ],
    goiY: [
      ['Keep a <code>Map</code> from existing resource group names to a nested <code>Map</code> (or plain object) of their current <code>key -&gt; value</code> tags.', 'Dùng một <code>Map</code> ánh xạ tên resource group đang tồn tại sang một <code>Map</code> con (hoặc object) lưu các cặp <code>key -&gt; value</code> hiện tại.'],
      ['On <code>"create"</code> or existing <code>"replace-tags"</code>, build a brand-new tag map from the command’s tags. On existing <code>"merge-tags"</code>, update the existing tag map in place. On <code>"delete"</code>, remove the group from the outer map.', 'Với <code>"create"</code> hoặc <code>"replace-tags"</code> trên nhóm đang có, tạo bản đồ tag mới tinh từ danh sách tag của lệnh. Với <code>"merge-tags"</code> trên nhóm đang có, cập nhật trực tiếp lên bản đồ tag cũ. Với <code>"delete"</code>, xoá nhóm khỏi bản đồ ngoài.'],
      ['For each target, check <code>!name.startsWith("rg-labflow-")</code> first, then <code>!groups.has(name)</code>, then <code>groups.get(name).get("environment") !== "lab"</code>.', 'Với từng mục trong <code>targets</code>, kiểm <code>!name.startsWith("rg-labflow-")</code> trước, rồi <code>!groups.has(name)</code>, rồi <code>groups.get(name).get("environment") !== "lab"</code>.'],
    ],
    loi: [
      ['Treating <code>replace-tags</code> like <code>merge-tags</code>: in real Azure CLI, <code>az group update --tags</code> wipes every old tag that you do not pass again.', 'Xử lý <code>replace-tags</code> giống <code>merge-tags</code>: ở Azure CLI thật, <code>az group update --tags</code> xoá hết mọi tag cũ mà bạn không truyền lại.'],
      ['Checking whether the group exists before checking the <code>rg-labflow-</code> prefix: <code>lab-down.sh</code> rejects wrong prefixes locally before querying Azure.', 'Kiểm nhóm có tồn tại trước khi kiểm tiền tố <code>rg-labflow-</code>: <code>lab-down.sh</code> chặn sai tiền tố ngay trên máy trước khi hỏi Azure.'],
      ['Letting <code>merge-tags</code> or <code>replace-tags</code> create a group that does not exist (or was deleted), or splitting <code>key=value</code> with <code>split("=")</code> without preserving extra <code>=</code> characters in <code>value</code>.', 'Để <code>merge-tags</code> hoặc <code>replace-tags</code> tự tạo nhóm chưa tồn tại (hoặc đã bị xoá), hoặc dùng <code>split("=")</code> làm mất phần sau dấu <code>=</code> thứ hai trong <code>value</code>.'],
    ],
    gt: [
      'Before running destructive cleanup scripts across lab or staging subscriptions, you dry-run prefix and tag gates and watch for tag-replace commands that silently strip protection tags. A missing environment tag should always fail closed rather than delete the wrong group.',
      'Trước khi chạy script dọn tài nguyên trên subscription lab hay staging, bạn luôn chạy thử các chốt tiền tố và tag, đồng thời cảnh giác lệnh ghi đè làm mất tag bảo vệ. Thiếu tag môi trường phải luôn dừng lại an toàn thay vì xoá nhầm nhóm.',
    ],
    tns: [tn('resource group', 'nhóm tài nguyên'), tn('tag merge', 'trộn nhãn')],
    dau: '/** Replays ops, then returns "BLOCK_PREFIX", "SKIP_MISSING", "BLOCK_ENV", or "ALLOW" per target. */\nfunction checkLabCleanup(ops, targets) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function checkLabCleanup(ops, targets) {\n  const groups = new Map();\n  const applyTags = (tagMap, op) => {\n    for (let i = 2; i < op.length; i++) {\n      const eq = op[i].indexOf(\'=\');\n      tagMap.set(op[i].slice(0, eq), op[i].slice(eq + 1));\n    }\n  };\n  for (let i = 0; i < ops.length; i++) {\n    const op = ops[i];\n    const cmd = op[0];\n    const group = op[1];\n    if (cmd === \'create\') {\n      const tagMap = new Map();\n      applyTags(tagMap, op);\n      groups.set(group, tagMap);\n    } else if (cmd === \'replace-tags\') {\n      if (!groups.has(group)) continue;\n      const tagMap = new Map();\n      applyTags(tagMap, op);\n      groups.set(group, tagMap);\n    } else if (cmd === \'merge-tags\') {\n      if (!groups.has(group)) continue;\n      applyTags(groups.get(group), op);\n    } else if (cmd === \'delete\') {\n      groups.delete(group);\n    }\n  }\n  const out = [];\n  for (let i = 0; i < targets.length; i++) {\n    const name = targets[i];\n    if (!name.startsWith(\'rg-labflow-\')) {\n      out.push(\'BLOCK_PREFIX\');\n    } else if (!groups.has(name)) {\n      out.push(\'SKIP_MISSING\');\n    } else if (groups.get(name).get(\'environment\') !== \'lab\') {\n      out.push(\'BLOCK_ENV\');\n    } else {\n      out.push(\'ALLOW\');\n    }\n  }\n  return out;\n}\n',
    cases: [
      {
        args: [
          [
            ['create', 'rg-labflow-lab', 'owner=labflow-team', 'environment=lab', 'budget=learning'],
            ['merge-tags', 'rg-labflow-lab', 'course=azure'],
            ['create', 'rg-labflow-prod', 'owner=labflow-team', 'environment=prod'],
            ['create', 'rg-client-prod', 'environment=lab'],
          ],
          ['rg-client-prod', 'rg-labflow-prod', 'rg-labflow-old', 'rg-labflow-lab'],
        ],
      },
      {
        args: [
          [
            ['create', 'rg-labflow-lab', 'owner=labflow-team', 'environment=lab', 'budget=learning'],
            ['replace-tags', 'rg-labflow-lab', 'course=azure'],
            ['create', 'rg-labflow-tmp', 'owner=labflow-team', 'environment=lab'],
            ['merge-tags', 'rg-labflow-tmp', 'course=azure'],
          ],
          ['rg-labflow-lab', 'rg-labflow-tmp'],
        ],
      },
      {
        args: [
          [
            ['create', 'rg-labflow-day1', 'environment=lab'],
            ['delete', 'rg-labflow-day1'],
          ],
          ['rg-other-missing', 'rg-labflow-day1'],
        ],
      },
      {
        args: [
          [['create', 'rg-labflow-lab', 'environment=lab']],
          [],
        ],
        an: true,
      },
      {
        args: [
          [],
          ['rg-labflow', 'rg-labflow-', 'rg-labflow-lab'],
        ],
        an: true,
      },
      {
        args: [
          [
            ['merge-tags', 'rg-labflow-ghost', 'environment=lab'],
            ['replace-tags', 'rg-labflow-ghost2', 'environment=lab'],
            ['create', 'rg-labflow-reborn', 'environment=lab'],
            ['delete', 'rg-labflow-reborn'],
            ['merge-tags', 'rg-labflow-reborn', 'environment=lab'],
            ['create', 'rg-labflow-reborn', 'owner=labflow-team'],
          ],
          ['rg-labflow-ghost', 'rg-labflow-ghost2', 'rg-labflow-reborn'],
        ],
        an: true,
      },
      {
        args: [
          [
            ['create', 'rg-labflow-a', 'environment=lab', 'environment=staging'],
            ['create', 'rg-labflow-b', 'environment=staging'],
            ['merge-tags', 'rg-labflow-b', 'environment=lab'],
            ['create', 'rg-labflow-c', 'environment=lab'],
            ['replace-tags', 'rg-labflow-c'],
            ['create', 'rg-labflow-d', 'environment=lab'],
            ['merge-tags', 'rg-labflow-d', 'environment=prod'],
          ],
          ['rg-labflow-a', 'rg-labflow-b', 'rg-labflow-b', 'rg-labflow-c', 'rg-labflow-d'],
        ],
        an: true,
      },
      {
        args: [
          [
            ['create', 'rg-labflow-reset', 'environment=lab'],
            ['create', 'rg-labflow-reset', 'owner=ops'],
            ['create', 'rg-labflow-val', 'filter=environment=lab'],
            ['create', 'rg-labflow-', 'environment=lab'],
          ],
          ['rg-labflow-reset', 'rg-labflow-val', 'rg-labflow-'],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Treats replace-tags as merge-tags instead of wiping old tags', 'Xử lý replace-tags giống merge-tags thay vì xoá tag cũ'],
        ma: 'function checkLabCleanup(ops, targets) {\n  const groups = new Map();\n  for (const op of ops) {\n    const [cmd, group] = op;\n    if (cmd === \'create\') {\n      const m = new Map();\n      for (let i = 2; i < op.length; i++) { const eq = op[i].indexOf(\'=\'); m.set(op[i].slice(0, eq), op[i].slice(eq + 1)); }\n      groups.set(group, m);\n    } else if (cmd === \'replace-tags\' || cmd === \'merge-tags\') {\n      if (!groups.has(group)) continue;\n      const m = groups.get(group);\n      for (let i = 2; i < op.length; i++) { const eq = op[i].indexOf(\'=\'); m.set(op[i].slice(0, eq), op[i].slice(eq + 1)); }\n    } else if (cmd === \'delete\') {\n      groups.delete(group);\n    }\n  }\n  return targets.map((name) => {\n    if (!name.startsWith(\'rg-labflow-\')) return \'BLOCK_PREFIX\';\n    if (!groups.has(name)) return \'SKIP_MISSING\';\n    if (groups.get(name).get(\'environment\') !== \'lab\') return \'BLOCK_ENV\';\n    return \'ALLOW\';\n  });\n}\n',
      },
      {
        ten: ['Checks group existence before checking rg-labflow- prefix', 'Kiểm nhóm tồn tại trước khi kiểm tiền tố rg-labflow-'],
        ma: 'function checkLabCleanup(ops, targets) {\n  const groups = new Map();\n  for (const op of ops) {\n    const [cmd, group] = op;\n    if (cmd === \'create\' || (cmd === \'replace-tags\' && groups.has(group))) {\n      const m = new Map();\n      for (let i = 2; i < op.length; i++) { const eq = op[i].indexOf(\'=\'); m.set(op[i].slice(0, eq), op[i].slice(eq + 1)); }\n      groups.set(group, m);\n    } else if (cmd === \'merge-tags\' && groups.has(group)) {\n      const m = groups.get(group);\n      for (let i = 2; i < op.length; i++) { const eq = op[i].indexOf(\'=\'); m.set(op[i].slice(0, eq), op[i].slice(eq + 1)); }\n    } else if (cmd === \'delete\') {\n      groups.delete(group);\n    }\n  }\n  return targets.map((name) => {\n    if (!groups.has(name)) return \'SKIP_MISSING\';\n    if (!name.startsWith(\'rg-labflow-\')) return \'BLOCK_PREFIX\';\n    if (groups.get(name).get(\'environment\') !== \'lab\') return \'BLOCK_ENV\';\n    return \'ALLOW\';\n  });\n}\n',
      },
      {
        ten: ['Lets merge-tags or replace-tags create a missing group', 'Cho phép merge-tags hoặc replace-tags tự tạo nhóm chưa tồn tại'],
        ma: 'function checkLabCleanup(ops, targets) {\n  const groups = new Map();\n  for (const op of ops) {\n    const [cmd, group] = op;\n    if (cmd === \'create\' || cmd === \'replace-tags\') {\n      const m = new Map();\n      for (let i = 2; i < op.length; i++) { const eq = op[i].indexOf(\'=\'); m.set(op[i].slice(0, eq), op[i].slice(eq + 1)); }\n      groups.set(group, m);\n    } else if (cmd === \'merge-tags\') {\n      if (!groups.has(group)) groups.set(group, new Map());\n      const m = groups.get(group);\n      for (let i = 2; i < op.length; i++) { const eq = op[i].indexOf(\'=\'); m.set(op[i].slice(0, eq), op[i].slice(eq + 1)); }\n    } else if (cmd === \'delete\') {\n      groups.delete(group);\n    }\n  }\n  return targets.map((name) => {\n    if (!name.startsWith(\'rg-labflow-\')) return \'BLOCK_PREFIX\';\n    if (!groups.has(name)) return \'SKIP_MISSING\';\n    if (groups.get(name).get(\'environment\') !== \'lab\') return \'BLOCK_ENV\';\n    return \'ALLOW\';\n  });\n}\n',
      },
      {
        ten: ['Deletes the group during dry-run when ALLOW is returned', 'Xoá luôn nhóm khi dry-run trả ALLOW làm mục trùng bị SKIP_MISSING'],
        ma: 'function checkLabCleanup(ops, targets) {\n  const groups = new Map();\n  for (const op of ops) {\n    const [cmd, group] = op;\n    if (cmd === \'create\' || (cmd === \'replace-tags\' && groups.has(group))) {\n      const m = new Map();\n      for (let i = 2; i < op.length; i++) { const eq = op[i].indexOf(\'=\'); m.set(op[i].slice(0, eq), op[i].slice(eq + 1)); }\n      groups.set(group, m);\n    } else if (cmd === \'merge-tags\' && groups.has(group)) {\n      const m = groups.get(group);\n      for (let i = 2; i < op.length; i++) { const eq = op[i].indexOf(\'=\'); m.set(op[i].slice(0, eq), op[i].slice(eq + 1)); }\n    } else if (cmd === \'delete\') {\n      groups.delete(group);\n    }\n  }\n  return targets.map((name) => {\n    if (!name.startsWith(\'rg-labflow-\')) return \'BLOCK_PREFIX\';\n    if (!groups.has(name)) return \'SKIP_MISSING\';\n    if (groups.get(name).get(\'environment\') !== \'lab\') return \'BLOCK_ENV\';\n    groups.delete(name);\n    return \'ALLOW\';\n  });\n}\n',
      },
    ],
  }),
]);
