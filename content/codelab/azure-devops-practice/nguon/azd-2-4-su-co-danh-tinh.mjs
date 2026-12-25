/** Azure DevOps 2.4 — Sự cố danh tính: kiểm phòng thủ nhiều lớp cho token và phát hiện password spray toàn tenant. */
import { bai, mod } from './_chung.mjs';

export default mod('azd-2-4-su-co-danh-tinh', '2.4 Identity incidents: Storm-0558 and Midnight Blizzard', [
  bai({
    ten: 'Defense-in-depth token validation',
    kho: 'EASY',
    phut: 11,
    ham: 'validateTokenClaims',
    kieu: '(string[][] trustedKeys, string expectedAud, int now, int maxLifetime, string[][] tokenMeta, int[][] tokenTimes) -> string[]',
    kn: ['token validation', 'key revocation', 'defense in depth'],
    en: '<p>After reviewing the Storm-0558 incident, the LabFlow team hardens its booking API token validator so a compromised or cross-issuer signing key cannot slip through. This simplified model combines standard JWT/JWKS checks (<code>kid</code> lookup in RFC 7517, and <code>aud</code> and <code>exp</code> in RFC 7519; assuming cryptographic signature verification already passed and omitting clock skew and <code>nbf</code>) with two extra rules not defined by RFC 7519/7517: issuer-to-key binding (a provider rule, like the <code>issuer</code> field in Microsoft’s JWKS) and an <code>exp - iat</code> lifetime cap (LabFlow’s own policy).</p><p>You are given:</p><ul><li><code>trustedKeys</code>: active (non-revoked) JWKS entries <code>[kid, allowedIssuer]</code>. Each <code>kid</code> appears at most once, while one issuer may have multiple active keys during rotation.</li><li><code>expectedAud</code>: the audience string required by the LabFlow API.</li><li><code>now</code>: current timestamp in seconds; <code>maxLifetime</code>: maximum allowed duration <code>exp - iat</code> in seconds (<code>maxLifetime &gt;= 1</code>).</li><li><code>tokenMeta</code> and <code>tokenTimes</code>: parallel lists where token <em>i</em> has <code>[kid, iss, aud]</code> and <code>[iat, exp]</code> (with <code>0 &lt;= iat &lt;= exp</code>).</li></ul><p>For each token, apply these checks in exact order and return the <strong>first</strong> failing status code, or <code>"OK"</code> if all pass:</p><ul><li><code>"UNKNOWN_KEY"</code> if <code>kid</code> is not in <code>trustedKeys</code>.</li><li><code>"ISSUER_MISMATCH"</code> if <code>iss</code> does not match the <code>allowedIssuer</code> bound to <code>kid</code>.</li><li><code>"WRONG_AUDIENCE"</code> if <code>aud</code> does not equal <code>expectedAud</code>.</li><li><code>"EXPIRED"</code> if <code>exp &lt;= now</code>.</li><li><code>"LIFETIME_EXCEEDED"</code> if <code>exp - iat &gt; maxLifetime</code>.</li></ul>',
    vi: '<p>Sau khi đọc lại vụ Storm-0558, nhóm LabFlow siết chặt bộ kiểm token của API đặt phòng để khoá ký bị lộ hoặc dùng chéo issuer không thể lọt qua. Mô hình rút gọn này kết hợp các bước kiểm JWT/JWKS chuẩn (tra <code>kid</code> theo RFC 7517, kiểm <code>aud</code> và <code>exp</code> theo RFC 7519; giả sử chữ ký số đã qua, bỏ qua lệch đồng hồ và trường <code>nbf</code>) với hai quy tắc ngoài RFC 7519/7517: ràng buộc issuer theo khoá là quy tắc của nhà phát hành (như trường <code>issuer</code> trong JWKS của Microsoft), còn trần thời hạn <code>exp - iat</code> là chính sách riêng của LabFlow.</p><p>Bạn được cho:</p><ul><li><code>trustedKeys</code>: danh sách khoá JWKS còn hiệu lực (chưa bị thu hồi) dạng <code>[kid, allowedIssuer]</code>. Mỗi <code>kid</code> xuất hiện tối đa một lần, còn một issuer có thể có nhiều khoá đang hoạt động trong lúc xoay vòng.</li><li><code>expectedAud</code>: giá trị audience mà API LabFlow yêu cầu.</li><li><code>now</code>: mốc thời gian hiện tại tính bằng giây; <code>maxLifetime</code>: thời hạn tối đa cho phép của <code>exp - iat</code> tính bằng giây (<code>maxLifetime &gt;= 1</code>).</li><li><code>tokenMeta</code> và <code>tokenTimes</code>: hai mảng song song mà token <em>i</em> có <code>[kid, iss, aud]</code> và <code>[iat, exp]</code> (với <code>0 &lt;= iat &lt;= exp</code>).</li></ul><p>Với mỗi token, kiểm tra theo đúng thứ tự dưới đây và trả về mã lỗi <strong>đầu tiên</strong> gặp phải, hoặc <code>"OK"</code> nếu đạt hết:</p><ul><li><code>"UNKNOWN_KEY"</code> nếu <code>kid</code> không có trong <code>trustedKeys</code>.</li><li><code>"ISSUER_MISMATCH"</code> nếu <code>iss</code> không khớp với <code>allowedIssuer</code> gắn với <code>kid</code>.</li><li><code>"WRONG_AUDIENCE"</code> nếu <code>aud</code> khác <code>expectedAud</code>.</li><li><code>"EXPIRED"</code> nếu <code>exp &lt;= now</code>.</li><li><code>"LIFETIME_EXCEEDED"</code> nếu <code>exp - iat &gt; maxLifetime</code>.</li></ul>',
    yc: [
      ['All string comparisons (<code>kid</code>, <code>iss</code>, <code>aud</code>) are exact and case-sensitive.', 'Mọi phép so chuỗi (<code>kid</code>, <code>iss</code>, <code>aud</code>) đều so chính xác và phân biệt hoa thường.'],
      ['A token with <code>exp === now</code> is expired; a token with <code>exp - iat === maxLifetime</code> is still valid.', 'Token có <code>exp === now</code> tính là hết hạn; token có <code>exp - iat === maxLifetime</code> vẫn hợp lệ.'],
      ['If <code>tokenMeta</code> is empty, return <code>[]</code>. If <code>trustedKeys</code> is empty, every token returns <code>"UNKNOWN_KEY"</code>.', 'Nếu <code>tokenMeta</code> rỗng, trả về <code>[]</code>. Nếu <code>trustedKeys</code> rỗng, mọi token đều trả về <code>"UNKNOWN_KEY"</code>.'],
    ],
    goiY: [
      ['Build a map from <code>kid</code> to <code>allowedIssuer</code> from <code>trustedKeys</code> so each key lookup takes O(1) time.', 'Dựng bảng ánh xạ từ <code>kid</code> sang <code>allowedIssuer</code> từ <code>trustedKeys</code> để tra cứu mỗi khoá trong O(1).'],
      ['Check the five conditions in the exact order listed in the prompt and append the first matching status code.', 'Kiểm tra năm điều kiện theo đúng thứ tự đề bài liệt kê và ghi nhận mã trạng thái khớp đầu tiên.'],
      ['Compute lifetime as <code>exp - iat</code>, not <code>exp - now</code>.', 'Tính thời hạn token bằng <code>exp - iat</code> chứ không phải <code>exp - now</code>.'],
    ],
    loi: [
      ['Skipping the issuer-to-key binding check, which lets a consumer signing key forge tokens claiming an enterprise issuer.', 'Bỏ qua bước ràng buộc issuer với khoá ký, khiến khoá ký loại consumer tự xưng được issuer doanh nghiệp.'],
      ['Using <code>exp &lt; now</code> instead of <code>exp &lt;= now</code>, which accepts a token at its exact expiration second.', 'Dùng <code>exp &lt; now</code> thay vì <code>exp &lt;= now</code>, vô tình chấp nhận token đúng giây hết hạn.'],
      ['Checking <code>exp - now &gt; maxLifetime</code> instead of <code>exp - iat &gt; maxLifetime</code>, missing a long-lived forged token that is close to expiring.', 'Kiểm <code>exp - now &gt; maxLifetime</code> thay vì <code>exp - iat &gt; maxLifetime</code>, bỏ lọt token giả có thời hạn dài khi sắp hết hạn.'],
    ],
    gt: [
      'When configuring JWT validation middleware or responding to a signing-key rotation, enforcing JWKS membership, issuer-to-key binding, audience, and lifetime caps limits the blast radius of a stolen key.',
      'Khi cấu hình middleware kiểm JWT hoặc ứng phó sự cố xoay vòng khoá ký, kiểm đủ danh sách JWKS, ràng buộc issuer theo khoá, audience và trần thời hạn giúp thu hẹp thiệt hại nếu lộ khoá.',
    ],
    tns: [
      { en: 'signing key', vi: 'khoá ký' },
      { en: 'JWKS', vi: 'tập khoá công khai' },
    ],
    dau: '/** Validates each token against active JWKS keys, issuer binding, audience, expiry, and lifetime cap */\nfunction validateTokenClaims(trustedKeys, expectedAud, now, maxLifetime, tokenMeta, tokenTimes) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function validateTokenClaims(trustedKeys, expectedAud, now, maxLifetime, tokenMeta, tokenTimes) {\n  const keyIssuer = new Map();\n  for (let i = 0; i < trustedKeys.length; i++) {\n    keyIssuer.set(trustedKeys[i][0], trustedKeys[i][1]);\n  }\n  const out = [];\n  for (let i = 0; i < tokenMeta.length; i++) {\n    const [kid, iss, aud] = tokenMeta[i];\n    const [iat, exp] = tokenTimes[i];\n    if (!keyIssuer.has(kid)) {\n      out.push(\'UNKNOWN_KEY\');\n    } else if (keyIssuer.get(kid) !== iss) {\n      out.push(\'ISSUER_MISMATCH\');\n    } else if (aud !== expectedAud) {\n      out.push(\'WRONG_AUDIENCE\');\n    } else if (exp <= now) {\n      out.push(\'EXPIRED\');\n    } else if (exp - iat > maxLifetime) {\n      out.push(\'LIFETIME_EXCEEDED\');\n    } else {\n      out.push(\'OK\');\n    }\n  }\n  return out;\n}\n',
    cases: [
      {
        args: [
          [['kid-ent-1', 'iss-labflow-ent'], ['kid-msa-1', 'iss-labflow-msa']],
          'api://labflow-booking',
          1000000,
          3600,
          [
            ['kid-ent-1', 'iss-labflow-ent', 'api://labflow-booking'],
            ['kid-msa-1', 'iss-labflow-ent', 'api://labflow-booking'],
            ['kid-msa-1', 'iss-labflow-msa', 'api://labflow-booking'],
            ['kid-ent-1', 'iss-labflow-ent', 'api://labflow-admin'],
          ],
          [
            [999940, 1003540],
            [1000000, 1003600],
            [1000000, 316360000],
            [999900, 1003500],
          ],
        ],
      },
      {
        args: [
          [['kid-ent-1', 'iss-labflow-ent'], ['kid-ent-2', 'iss-labflow-ent']],
          'api://labflow-booking',
          1000000,
          3600,
          [
            ['kid-msa-1', 'iss-labflow-msa', 'api://labflow-booking'],
            ['kid-ent-2', 'iss-labflow-ent', 'api://labflow-booking'],
            ['kid-ent-1', 'iss-labflow-ent', 'api://labflow-booking'],
          ],
          [
            [1000000, 1003600],
            [999500, 1003100],
            [996400, 1000000],
          ],
        ],
      },
      {
        args: [
          [['kid-ent-1', 'iss-labflow-ent']],
          'api://labflow-booking',
          5000,
          600,
          [
            ['kid-revoked', 'iss-wrong', 'api://other'],
            ['kid-ent-1', 'iss-wrong', 'api://other'],
            ['kid-ent-1', 'iss-labflow-ent', 'api://other'],
            ['kid-ent-1', 'iss-labflow-ent', 'api://labflow-booking'],
          ],
          [
            [1000, 4000],
            [1000, 4000],
            [1000, 4000],
            [1000, 4000],
          ],
        ],
      },
      {
        args: [[['kid-ent-1', 'iss-labflow-ent']], 'api://labflow-booking', 1000, 600, [], []],
        an: true,
      },
      {
        args: [
          [],
          'api://labflow-booking',
          1000,
          600,
          [['kid-ent-1', 'iss-labflow-ent', 'api://labflow-booking']],
          [[900, 1200]],
        ],
        an: true,
      },
      {
        args: [
          [['kid-ent-1', 'iss-labflow-ent']],
          'api://labflow-booking',
          10000,
          3600,
          [
            ['kid-ent-1', 'iss-labflow-ent', 'api://labflow-booking'],
            ['kid-ent-1', 'iss-labflow-ent', 'api://labflow-booking'],
            ['kid-ent-1', 'iss-labflow-ent', 'api://labflow-booking'],
            ['kid-ent-1', 'iss-labflow-ent', 'api://labflow-booking'],
          ],
          [
            [7000, 10000],
            [6401, 10001],
            [7000, 10600],
            [7000, 10601],
          ],
        ],
        an: true,
      },
      {
        args: [
          [['kid-ent-1', 'iss-labflow-ent'], ['kid-ent-2', 'iss-labflow-ent']],
          'api://labflow-booking',
          5000,
          3600,
          [
            ['KID-ENT-1', 'iss-labflow-ent', 'api://labflow-booking'],
            ['kid-ent-1', 'ISS-LABFLOW-ENT', 'api://labflow-booking'],
            ['kid-ent-1', 'iss-labflow-ent', 'API://LABFLOW-BOOKING'],
            ['kid-ent-2', 'iss-labflow-ent', 'api://labflow-booking'],
          ],
          [
            [4000, 6000],
            [4000, 6000],
            [4000, 6000],
            [4000, 6000],
          ],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Omits issuer-to-key binding check', 'Bỏ qua bước ràng buộc issuer theo khoá ký'],
        ma: 'function validateTokenClaims(trustedKeys, expectedAud, now, maxLifetime, tokenMeta, tokenTimes) {\n  const keys = new Set(trustedKeys.map((k) => k[0]));\n  return tokenMeta.map(([kid, iss, aud], i) => {\n    const [iat, exp] = tokenTimes[i];\n    if (!keys.has(kid)) return \'UNKNOWN_KEY\';\n    if (aud !== expectedAud) return \'WRONG_AUDIENCE\';\n    if (exp <= now) return \'EXPIRED\';\n    if (exp - iat > maxLifetime) return \'LIFETIME_EXCEEDED\';\n    return \'OK\';\n  });\n}\n',
      },
      {
        ten: ['Uses exp < now instead of exp <= now', 'Dùng exp < now thay vì exp <= now'],
        ma: 'function validateTokenClaims(trustedKeys, expectedAud, now, maxLifetime, tokenMeta, tokenTimes) {\n  const keyIssuer = new Map(trustedKeys);\n  return tokenMeta.map(([kid, iss, aud], i) => {\n    const [iat, exp] = tokenTimes[i];\n    if (!keyIssuer.has(kid)) return \'UNKNOWN_KEY\';\n    if (keyIssuer.get(kid) !== iss) return \'ISSUER_MISMATCH\';\n    if (aud !== expectedAud) return \'WRONG_AUDIENCE\';\n    if (exp < now) return \'EXPIRED\';\n    if (exp - iat > maxLifetime) return \'LIFETIME_EXCEEDED\';\n    return \'OK\';\n  });\n}\n',
      },
      {
        ten: ['Checks exp - now instead of exp - iat for lifetime cap', 'Kiểm trần thời hạn bằng exp - now thay vì exp - iat'],
        ma: 'function validateTokenClaims(trustedKeys, expectedAud, now, maxLifetime, tokenMeta, tokenTimes) {\n  const keyIssuer = new Map(trustedKeys);\n  return tokenMeta.map(([kid, iss, aud], i) => {\n    const [iat, exp] = tokenTimes[i];\n    if (!keyIssuer.has(kid)) return \'UNKNOWN_KEY\';\n    if (keyIssuer.get(kid) !== iss) return \'ISSUER_MISMATCH\';\n    if (aud !== expectedAud) return \'WRONG_AUDIENCE\';\n    if (exp <= now) return \'EXPIRED\';\n    if (exp - now > maxLifetime) return \'LIFETIME_EXCEEDED\';\n    return \'OK\';\n  });\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Flag accounts in a password-spray burst',
    kho: 'MEDIUM',
    phut: 15,
    ham: 'findSprayAlertAccounts',
    kieu: '(string[] accounts, int[] timestamps, string[] outcomes, int windowSecs, int minAccounts) -> string[]',
    kn: ['sliding window', 'sorting', 'distinct counting'],
    en: '<p>In the Midnight Blizzard incident, a low-and-slow password spray dodged per-account lockout by trying common passwords across many accounts. You are building a tenant-wide sign-in log detector for LabFlow. This is a simplified model of Entra ID sign-in log alerting (real Entra ID Smart Lockout and Identity Protection also evaluate IP reputation, familiar locations, and risk models).</p><p>You are given parallel arrays <code>accounts</code> (account name), <code>timestamps</code> (non-negative seconds, <strong>not</strong> guaranteed sorted), and <code>outcomes</code>, where each outcome is:</p><ul><li><code>"FAIL"</code>: wrong password.</li><li><code>"MFA_BLOCKED"</code>: correct password, stopped by MFA.</li><li><code>"OK"</code>: normal sign-in.</li></ul><p>A <strong>spray window</strong> is any inclusive time interval <code>[t, t + windowSecs]</code> (<code>windowSecs &gt;= 0</code>) in which at least <code>minAccounts</code> (<code>minAccounts &gt;= 1</code>) <strong>distinct</strong> accounts have a <code>"FAIL"</code> event.</p><p>An account must be alerted if:</p><ul><li>it has at least one <code>"MFA_BLOCKED"</code> event at any time (its password was guessed correctly), <strong>or</strong></li><li>it has at least one <code>"FAIL"</code> event inside at least one spray window.</li></ul><p>Return all distinct alerted account names, sorted in standard ascending alphabetical (ASCII) order.</p>',
    vi: '<p>Trong vụ Midnight Blizzard, đợt phun mật khẩu (password spray) thử chậm trên nhiều tài khoản đã né được cơ chế khoá theo từng tài khoản. Bạn đang viết bộ phát hiện trên log đăng nhập toàn tenant cho LabFlow. Đây là mô hình rút gọn của cảnh báo log đăng nhập Entra ID (Entra ID Smart Lockout và Identity Protection thật còn xét độ tin cậy IP, vị trí quen thuộc và mô hình rủi ro).</p><p>Bạn được cho ba mảng song song <code>accounts</code> (tên tài khoản), <code>timestamps</code> (số giây không âm, <strong>không</strong> chắc đã sắp theo thời gian), và <code>outcomes</code>, trong đó mỗi kết quả là:</p><ul><li><code>"FAIL"</code>: sai mật khẩu.</li><li><code>"MFA_BLOCKED"</code>: đúng mật khẩu nhưng bị MFA chặn lại.</li><li><code>"OK"</code>: đăng nhập bình thường.</li></ul><p>Một <strong>cửa sổ phun mật khẩu</strong> là bất kỳ khoảng thời gian đóng <code>[t, t + windowSecs]</code> (<code>windowSecs &gt;= 0</code>) nào có ít nhất <code>minAccounts</code> (<code>minAccounts &gt;= 1</code>) tài khoản <strong>khác nhau</strong> gặp sự kiện <code>"FAIL"</code>.</p><p>Một tài khoản phải được đưa vào danh sách cảnh báo nếu:</p><ul><li>có ít nhất một sự kiện <code>"MFA_BLOCKED"</code> ở bất kỳ thời điểm nào (mật khẩu đã bị đoán đúng), <strong>hoặc</strong></li><li>có ít nhất một sự kiện <code>"FAIL"</code> nằm trong ít nhất một cửa sổ phun mật khẩu.</li></ul><p>Trả về mọi tên tài khoản cần cảnh báo (không trùng lặp), sắp tăng dần theo thứ tự từ điển chuẩn (ASCII).</p>',
    yc: [
      ['Only <code>"FAIL"</code> events count toward <code>minAccounts</code> in a spray window; <code>"MFA_BLOCKED"</code> always alerts its own account but does not add to the <code>"FAIL"</code> count.', 'Chỉ sự kiện <code>"FAIL"</code> mới tính vào ngưỡng <code>minAccounts</code> của cửa sổ phun mật khẩu; <code>"MFA_BLOCKED"</code> luôn cảnh báo tài khoản của chính nó nhưng không cộng vào số đếm <code>"FAIL"</code>.'],
      ['<code>"OK"</code> events never trigger alerts and never count toward spray windows.', 'Sự kiện <code>"OK"</code> không bao giờ kích hoạt cảnh báo và không tính vào cửa sổ phun mật khẩu.'],
      ['Two <code>"FAIL"</code> events at <code>t1 &lt;= t2</code> fit in the same window if and only if <code>t2 - t1 &lt;= windowSecs</code>.', 'Hai sự kiện <code>"FAIL"</code> tại <code>t1 &lt;= t2</code> nằm cùng một cửa sổ khi và chỉ khi <code>t2 - t1 &lt;= windowSecs</code>.'],
      ['If <code>accounts</code> is empty or no account qualifies, return <code>[]</code>.', 'Nếu <code>accounts</code> rỗng hoặc không có tài khoản nào đạt điều kiện, trả về <code>[]</code>.'],
    ],
    goiY: [
      ['First scan all events: immediately add every <code>"MFA_BLOCKED"</code> account to the alert set, and collect all <code>"FAIL"</code> events as <code>(timestamp, account)</code> pairs.', 'Quét qua mọi sự kiện trước: thêm ngay mọi tài khoản có <code>"MFA_BLOCKED"</code> vào tập cảnh báo, đồng thời gom các sự kiện <code>"FAIL"</code> thành các cặp <code>(timestamp, account)</code>.'],
      ['Sort the <code>"FAIL"</code> events by timestamp ascending and slide a two-pointer window <code>[left, right]</code> keeping <code>fails[right].t - fails[left].t &lt;= windowSecs</code>, tracking a frequency map of accounts inside the window.', 'Sắp các sự kiện <code>"FAIL"</code> tăng dần theo thời gian rồi trượt cửa sổ hai con trỏ <code>[left, right]</code> giữ <code>fails[right].t - fails[left].t &lt;= windowSecs</code>, dùng bảng đếm số lần xuất hiện của từng tài khoản trong cửa sổ.'],
      ['Whenever the map size reaches <code>minAccounts</code>, every fail event in <code>[left, right]</code> belongs to a spray window; track the highest index already marked so each event is added at most once.', 'Mỗi khi kích thước bảng đếm đạt <code>minAccounts</code>, mọi sự kiện fail trong <code>[left, right]</code> đều thuộc một cửa sổ phun mật khẩu; nhớ chỉ số cao nhất đã đánh dấu để mỗi sự kiện chỉ duyệt thêm tối đa một lần.'],
    ],
    loi: [
      ['Counting total <code>"FAIL"</code> events instead of <strong>distinct</strong> accounts, which mistakes single-account brute force for a tenant-wide password spray.', 'Đếm tổng số sự kiện <code>"FAIL"</code> thay vì số tài khoản <strong>khác nhau</strong>, nhầm brute force trên một tài khoản thành password spray toàn tenant.'],
      ['Assuming <code>timestamps</code> is already sorted instead of sorting the events first.', 'Tưởng mảng <code>timestamps</code> đã sắp sẵn theo thời gian thay vì sắp xếp trước.'],
      ['Forgetting to alert <code>"MFA_BLOCKED"</code> accounts when no spray window formed, or using <code>&lt; windowSecs</code> instead of <code>&lt;= windowSecs</code>.', 'Quên cảnh báo tài khoản bị <code>"MFA_BLOCKED"</code> khi không có cửa sổ phun mật khẩu, hoặc dùng <code>&lt; windowSecs</code> thay vì <code>&lt;= windowSecs</code>.'],
    ],
    gt: [
      'When writing SIEM or Log Analytics alerts for Entra ID sign-in logs, counting distinct failed accounts across a sliding window catches slow password sprays while MFA-challenge hits tell you which passwords must be reset immediately.',
      'Khi viết luật cảnh báo SIEM hay Log Analytics cho log đăng nhập Entra ID, đếm số tài khoản khác nhau đăng nhập sai trong cửa sổ trượt giúp bắt đợt phun mật khẩu chậm, còn sự kiện bị MFA chặn cho biết mật khẩu nào phải đổi ngay.',
    ],
    tns: [
      { en: 'password spray', vi: 'phun mật khẩu' },
      { en: 'MFA', vi: 'xác thực nhiều yếu tố' },
    ],
    dau: '/** Returns distinct sorted accounts alerted by MFA_BLOCKED or a tenant-wide FAIL spray window */\nfunction findSprayAlertAccounts(accounts, timestamps, outcomes, windowSecs, minAccounts) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function findSprayAlertAccounts(accounts, timestamps, outcomes, windowSecs, minAccounts) {\n  const alerted = new Set();\n  const fails = [];\n  for (let i = 0; i < accounts.length; i++) {\n    if (outcomes[i] === \'MFA_BLOCKED\') {\n      alerted.add(accounts[i]);\n    } else if (outcomes[i] === \'FAIL\') {\n      fails.push({ t: timestamps[i], acc: accounts[i] });\n    }\n  }\n  fails.sort((a, b) => a.t - b.t);\n  const freq = new Map();\n  let left = 0;\n  let markedUpTo = -1;\n  for (let right = 0; right < fails.length; right++) {\n    const accR = fails[right].acc;\n    freq.set(accR, (freq.get(accR) || 0) + 1);\n    while (fails[right].t - fails[left].t > windowSecs) {\n      const accL = fails[left].acc;\n      const next = freq.get(accL) - 1;\n      if (next === 0) freq.delete(accL);\n      else freq.set(accL, next);\n      left++;\n    }\n    if (freq.size >= minAccounts) {\n      const start = Math.max(left, markedUpTo + 1);\n      for (let k = start; k <= right; k++) {\n        alerted.add(fails[k].acc);\n      }\n      if (right > markedUpTo) markedUpTo = right;\n    }\n  }\n  return [...alerted].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));\n}\n',
    cases: [
      {
        args: [
          ['dev-01@labflow.example', 'ops-01@labflow.example', 'intern-01@labflow.example', 'test-legacy@labflow.example', 'dev-02@labflow.example', 'dev-03@labflow.example'],
          [100, 180, 320, 900, 1200, 150],
          ['FAIL', 'FAIL', 'FAIL', 'MFA_BLOCKED', 'FAIL', 'OK'],
          300,
          3,
        ],
      },
      {
        args: [
          ['dev-01@labflow.example', 'dev-01@labflow.example', 'dev-01@labflow.example', 'dev-01@labflow.example', 'dev-01@labflow.example'],
          [10, 20, 30, 40, 50],
          ['FAIL', 'FAIL', 'FAIL', 'FAIL', 'FAIL'],
          300,
          3,
        ],
      },
      {
        args: [
          ['dev-01@labflow.example', 'late-01@labflow.example', 'ops-02@labflow.example', 'intern-02@labflow.example'],
          [100, 900, 400, 250],
          ['FAIL', 'FAIL', 'FAIL', 'FAIL'],
          300,
          3,
        ],
      },
      {
        args: [[], [], [], 300, 3],
        an: true,
      },
      {
        args: [
          ['dev-01@labflow.example', 'dev-02@labflow.example', 'tmp-demo@labflow.example', 'dev-03@labflow.example'],
          [500, 500, 500, 501],
          ['FAIL', 'FAIL', 'MFA_BLOCKED', 'FAIL'],
          0,
          3,
        ],
        an: true,
      },
      {
        args: [
          ['a@labflow.example', 'b@labflow.example', 'a@labflow.example', 'mid@labflow.example', 'c@labflow.example', 'd@labflow.example', 'e@labflow.example'],
          [10, 20, 30, 500, 1000, 1050, 1100],
          ['FAIL', 'FAIL', 'FAIL', 'FAIL', 'FAIL', 'FAIL', 'FAIL'],
          100,
          3,
        ],
        an: true,
      },
      {
        args: [
          ['z@labflow.example', 'a@labflow.example', 'b@labflow.example', 'z@labflow.example', 'ok@labflow.example'],
          [1000, 200, 250, 300, 260],
          ['FAIL', 'FAIL', 'FAIL', 'FAIL', 'OK'],
          100,
          3,
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Counts total FAIL events instead of distinct accounts', 'Đếm tổng số sự kiện FAIL thay vì số tài khoản khác nhau'],
        ma: 'function findSprayAlertAccounts(accounts, timestamps, outcomes, windowSecs, minAccounts) {\n  const alerted = new Set();\n  const fails = [];\n  for (let i = 0; i < accounts.length; i++) {\n    if (outcomes[i] === \'MFA_BLOCKED\') alerted.add(accounts[i]);\n    else if (outcomes[i] === \'FAIL\') fails.push({ t: timestamps[i], acc: accounts[i] });\n  }\n  fails.sort((a, b) => a.t - b.t);\n  let left = 0;\n  for (let right = 0; right < fails.length; right++) {\n    while (fails[right].t - fails[left].t > windowSecs) left++;\n    if (right - left + 1 >= minAccounts) {\n      for (let k = left; k <= right; k++) alerted.add(fails[k].acc);\n    }\n  }\n  return [...alerted].sort();\n}\n',
      },
      {
        ten: ['Assumes timestamps are already sorted', 'Giả sử mảng timestamps đã sắp sẵn theo thời gian'],
        ma: 'function findSprayAlertAccounts(accounts, timestamps, outcomes, windowSecs, minAccounts) {\n  const alerted = new Set();\n  const fails = [];\n  for (let i = 0; i < accounts.length; i++) {\n    if (outcomes[i] === \'MFA_BLOCKED\') alerted.add(accounts[i]);\n    else if (outcomes[i] === \'FAIL\') fails.push({ t: timestamps[i], acc: accounts[i] });\n  }\n  const freq = new Map();\n  let left = 0;\n  for (let right = 0; right < fails.length; right++) {\n    freq.set(fails[right].acc, (freq.get(fails[right].acc) || 0) + 1);\n    while (left < right && fails[right].t - fails[left].t > windowSecs) {\n      const c = freq.get(fails[left].acc) - 1;\n      if (c === 0) freq.delete(fails[left].acc); else freq.set(fails[left].acc, c);\n      left++;\n    }\n    if (freq.size >= minAccounts) {\n      for (let k = left; k <= right; k++) alerted.add(fails[k].acc);\n    }\n  }\n  return [...alerted].sort();\n}\n',
      },
      {
        ten: ['Forgets to alert MFA_BLOCKED accounts', 'Quên cảnh báo tài khoản bị MFA_BLOCKED'],
        ma: 'function findSprayAlertAccounts(accounts, timestamps, outcomes, windowSecs, minAccounts) {\n  const alerted = new Set();\n  const fails = [];\n  for (let i = 0; i < accounts.length; i++) {\n    if (outcomes[i] === \'FAIL\') fails.push({ t: timestamps[i], acc: accounts[i] });\n  }\n  fails.sort((a, b) => a.t - b.t);\n  const freq = new Map();\n  let left = 0;\n  for (let right = 0; right < fails.length; right++) {\n    freq.set(fails[right].acc, (freq.get(fails[right].acc) || 0) + 1);\n    while (fails[right].t - fails[left].t > windowSecs) {\n      const c = freq.get(fails[left].acc) - 1;\n      if (c === 0) freq.delete(fails[left].acc); else freq.set(fails[left].acc, c);\n      left++;\n    }\n    if (freq.size >= minAccounts) {\n      for (let k = left; k <= right; k++) alerted.add(fails[k].acc);\n    }\n  }\n  return [...alerted].sort();\n}\n',
      },
      {
        ten: ['Uses strict < windowSecs instead of <= windowSecs', 'Dùng < windowSecs thay vì <= windowSecs cho biên cửa sổ'],
        ma: 'function findSprayAlertAccounts(accounts, timestamps, outcomes, windowSecs, minAccounts) {\n  const alerted = new Set();\n  const fails = [];\n  for (let i = 0; i < accounts.length; i++) {\n    if (outcomes[i] === \'MFA_BLOCKED\') alerted.add(accounts[i]);\n    else if (outcomes[i] === \'FAIL\') fails.push({ t: timestamps[i], acc: accounts[i] });\n  }\n  fails.sort((a, b) => a.t - b.t);\n  const freq = new Map();\n  let left = 0;\n  for (let right = 0; right < fails.length; right++) {\n    freq.set(fails[right].acc, (freq.get(fails[right].acc) || 0) + 1);\n    while (left < right && fails[right].t - fails[left].t >= windowSecs) {\n      const c = freq.get(fails[left].acc) - 1;\n      if (c === 0) freq.delete(fails[left].acc); else freq.set(fails[left].acc, c);\n      left++;\n    }\n    if (freq.size >= minAccounts) {\n      for (let k = left; k <= right; k++) alerted.add(fails[k].acc);\n    }\n  }\n  return [...alerted].sort();\n}\n',
      },
    ],
  }),
]);
