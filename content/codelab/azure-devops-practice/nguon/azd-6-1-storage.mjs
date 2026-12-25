/** Azure DevOps 6.1 — kiểm quyền đọc/ghi blob theo hai công tắc và xác thực yêu cầu dùng SAS token. */
import { bai, mod } from './_chung.mjs';

const tn = (en, vi) => ({ en, vi });

export default mod('azd-6-1-storage', '6.1 Storage accounts and Blob Storage', [
  bai({
    ten: 'Who can reach a LabFlow blob?',
    kho: 'EASY',
    phut: 12,
    ham: 'evaluateBlobReads',
    kieu: '(bool allowPublic, bool allowSharedKey, string[][] requests) -> string[]',
    kn: ['access control', 'storage security', 'case analysis'],
    en: '<p>During a security review of LabFlow’s Azure Storage account, you test how account-level switches control access to regular blob containers. This is a <strong>simplified model</strong> of real Azure Blob Storage rules (ignoring network firewalls, the special <code>$web</code> container, and role propagation delay).</p><p>You are given two account flags — <code>allowPublic</code> (<code>allowBlobPublicAccess</code>) and <code>allowSharedKey</code> (<code>allowSharedKeyAccess</code>) — and a list <code>requests</code>. Each item is <code>[containerAccess, authMethod, action]</code>:</p><ul><li><code>containerAccess</code>: container public level — <code>"off"</code>, <code>"blob"</code>, or <code>"container"</code>.</li><li><code>authMethod</code>: one of <code>"anonymous"</code>, <code>"shared-key"</code>, <code>"service-sas"</code>, <code>"user-delegation-sas"</code>, <code>"entra-data-reader"</code>, or <code>"entra-owner"</code>.</li><li><code>action</code>: <code>"read"</code>, <code>"list"</code>, or <code>"write"</code>.</li></ul><p>Return an array of outcomes (same order as <code>requests</code>), each one of <code>"ALLOW"</code>, <code>"VIA_KEY"</code>, or <code>"DENY"</code>, using these rules:</p><ul><li><code>"anonymous"</code>: <code>"ALLOW"</code> only when <code>allowPublic</code> is <code>true</code> and either (<code>action === "read"</code> with <code>containerAccess</code> equal to <code>"blob"</code> or <code>"container"</code>) or (<code>action === "list"</code> with <code>containerAccess === "container"</code>). Anonymous <code>"write"</code> is always <code>"DENY"</code>.</li><li><code>"shared-key"</code> and <code>"service-sas"</code> (assuming the SAS itself grants the action): <code>"ALLOW"</code> if <code>allowSharedKey</code> is <code>true</code>, else <code>"DENY"</code>.</li><li><code>"user-delegation-sas"</code> (signed with Entra, assuming valid SAS permissions): always <code>"ALLOW"</code>.</li><li><code>"entra-data-reader"</code> (data-plane read role): <code>"ALLOW"</code> for <code>"read"</code> and <code>"list"</code>; <code>"DENY"</code> for <code>"write"</code>.</li><li><code>"entra-owner"</code> (control-plane Owner/Contributor with no data-plane role): cannot access blobs directly via Entra, but has <code>listKeys</code>, so return <code>"VIA_KEY"</code> if <code>allowSharedKey</code> is <code>true</code>, else <code>"DENY"</code>.</li></ul>',
    vi: '<p>Trong buổi rà soát bảo mật tài khoản Azure Storage của LabFlow, bạn kiểm tra hai công tắc cấp tài khoản tác động thế nào lên các container thường. Đây là <strong>mô hình rút gọn</strong> của luật Azure Blob Storage thật (bỏ qua tường lửa mạng, container đặc biệt <code>$web</code> và độ trễ lan truyền quyền).</p><p>Bạn được cho hai cờ cấp tài khoản — <code>allowPublic</code> (<code>allowBlobPublicAccess</code>) và <code>allowSharedKey</code> (<code>allowSharedKeyAccess</code>) — cùng danh sách <code>requests</code>. Mỗi phần tử là <code>[containerAccess, authMethod, action]</code>:</p><ul><li><code>containerAccess</code>: mức công khai của container — <code>"off"</code>, <code>"blob"</code> hoặc <code>"container"</code>.</li><li><code>authMethod</code>: một trong các giá trị <code>"anonymous"</code>, <code>"shared-key"</code>, <code>"service-sas"</code>, <code>"user-delegation-sas"</code>, <code>"entra-data-reader"</code> hoặc <code>"entra-owner"</code>.</li><li><code>action</code>: <code>"read"</code>, <code>"list"</code> hoặc <code>"write"</code>.</li></ul><p>Trả về mảng kết quả theo đúng thứ tự của <code>requests</code>, mỗi phần tử là <code>"ALLOW"</code>, <code>"VIA_KEY"</code> hoặc <code>"DENY"</code> theo các luật sau:</p><ul><li><code>"anonymous"</code>: chỉ <code>"ALLOW"</code> khi <code>allowPublic</code> là <code>true</code> và hoặc (<code>action === "read"</code> với <code>containerAccess</code> là <code>"blob"</code> hay <code>"container"</code>), hoặc (<code>action === "list"</code> với <code>containerAccess === "container"</code>). Yêu cầu <code>"write"</code> ẩn danh luôn là <code>"DENY"</code>.</li><li><code>"shared-key"</code> và <code>"service-sas"</code> (giả sử SAS đã cấp đủ quyền): <code>"ALLOW"</code> nếu <code>allowSharedKey</code> là <code>true</code>, ngược lại là <code>"DENY"</code>.</li><li><code>"user-delegation-sas"</code> (ký bằng Entra, giả sử SAS đủ quyền): luôn <code>"ALLOW"</code>.</li><li><code>"entra-data-reader"</code> (role dữ liệu chỉ đọc): <code>"ALLOW"</code> với <code>"read"</code> và <code>"list"</code>; <code>"DENY"</code> với <code>"write"</code>.</li><li><code>"entra-owner"</code> (role quản lý Owner/Contributor, không có role dữ liệu): không đọc/ghi thẳng bằng Entra, nhưng có <code>listKeys</code> nên trả về <code>"VIA_KEY"</code> nếu <code>allowSharedKey</code> là <code>true</code>, ngược lại trả về <code>"DENY"</code>.</li></ul>',
    yc: [
      ['If <code>requests</code> is empty, return <code>[]</code>.', 'Nếu <code>requests</code> rỗng, trả về <code>[]</code>.'],
      ['The account flag <code>allowPublic === false</code> overrides container settings <code>"blob"</code> and <code>"container"</code>.', 'Cờ tài khoản <code>allowPublic === false</code> đè lên cả mức <code>"blob"</code> lẫn <code>"container"</code> của container.'],
      ['Do not mutate <code>requests</code>.', 'Không sửa mảng <code>requests</code> đầu vào.'],
    ],
    goiY: [
      ['Handle each <code>authMethod</code> in its own branch so account switches only affect the methods they actually govern.', 'Tách nhánh riêng cho từng <code>authMethod</code> để các công tắc tài khoản chỉ tác động đúng nhóm phương thức của nó.'],
      ['Remember that <code>"service-sas"</code> is signed with the account key, so <code>allowSharedKey === false</code> blocks it while <code>"user-delegation-sas"</code> still succeeds.', 'Nhớ rằng <code>"service-sas"</code> ký bằng khoá tài khoản, nên <code>allowSharedKey === false</code> sẽ chặn nó, còn <code>"user-delegation-sas"</code> vẫn đi qua được.'],
      ['For <code>"anonymous"</code>, require <code>allowPublic</code> first; then <code>"blob"</code> allows only <code>"read"</code>, while <code>"container"</code> allows <code>"read"</code> and <code>"list"</code>.', 'Với <code>"anonymous"</code>, kiểm tra <code>allowPublic</code> trước; sau đó <code>"blob"</code> chỉ cho <code>"read"</code>, còn <code>"container"</code> cho cả <code>"read"</code> và <code>"list"</code>.'],
    ],
    loi: [
      ['Checking only <code>containerAccess</code> for anonymous requests and forgetting that <code>allowPublic === false</code> blocks all anonymous access.', 'Chỉ xem <code>containerAccess</code> cho yêu cầu ẩn danh mà quên <code>allowPublic === false</code> chặn mọi truy cập ẩn danh.'],
      ['Allowing <code>"service-sas"</code> when <code>allowSharedKey</code> is <code>false</code>, confusing it with <code>"user-delegation-sas"</code>.', 'Vẫn cho <code>"service-sas"</code> qua khi <code>allowSharedKey</code> là <code>false</code>, nhầm với <code>"user-delegation-sas"</code>.'],
      ['Returning <code>"ALLOW"</code> for <code>"entra-owner"</code> instead of <code>"VIA_KEY"</code> (or <code>"DENY"</code>), mixing up control-plane and data-plane permissions.', 'Trả về <code>"ALLOW"</code> cho <code>"entra-owner"</code> thay vì <code>"VIA_KEY"</code> (hoặc <code>"DENY"</code>), nhầm mặt phẳng quản lý với mặt phẳng dữ liệu.'],
    ],
    gt: [
      'When auditing a storage account before a release or after a security questionnaire, you need to trace which callers can still slip through via public containers or Shared Key listKeys.',
      'Khi rà soát storage account trước ngày ra mắt hoặc trả lời bảng câu hỏi bảo mật, bạn cần lần ra luồng nào vẫn lọt qua container công khai hay lối vòng listKeys của Shared Key.',
    ],
    tns: [tn('control plane vs data plane', 'mặt phẳng quản lý và dữ liệu'), tn('Shared Key', 'khoá tài khoản'), tn('anonymous read access', 'truy cập đọc ẩn danh')],
    dau: '/** Returns "ALLOW", "VIA_KEY", or "DENY" for each [containerAccess, authMethod, action] */\nfunction evaluateBlobReads(allowPublic, allowSharedKey, requests) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function evaluateBlobReads(allowPublic, allowSharedKey, requests) {\n  const out = [];\n  for (let i = 0; i < requests.length; i++) {\n    const [containerAccess, authMethod, action] = requests[i];\n    if (authMethod === \'anonymous\') {\n      if (!allowPublic) out.push(\'DENY\');\n      else if (action === \'read\' && (containerAccess === \'blob\' || containerAccess === \'container\')) out.push(\'ALLOW\');\n      else if (action === \'list\' && containerAccess === \'container\') out.push(\'ALLOW\');\n      else out.push(\'DENY\');\n    } else if (authMethod === \'shared-key\' || authMethod === \'service-sas\') {\n      out.push(allowSharedKey ? \'ALLOW\' : \'DENY\');\n    } else if (authMethod === \'user-delegation-sas\') {\n      out.push(\'ALLOW\');\n    } else if (authMethod === \'entra-data-reader\') {\n      out.push(action === \'read\' || action === \'list\' ? \'ALLOW\' : \'DENY\');\n    } else if (authMethod === \'entra-owner\') {\n      out.push(allowSharedKey ? \'VIA_KEY\' : \'DENY\');\n    } else {\n      out.push(\'DENY\');\n    }\n  }\n  return out;\n}\n',
    cases: [
      {
        args: [
          true,
          true,
          [
            ['container', 'anonymous', 'read'],
            ['off', 'anonymous', 'read'],
            ['off', 'shared-key', 'write'],
            ['off', 'service-sas', 'read'],
            ['off', 'user-delegation-sas', 'read'],
            ['off', 'entra-data-reader', 'read'],
            ['off', 'entra-owner', 'read'],
          ],
        ],
      },
      {
        args: [
          false,
          false,
          [
            ['container', 'anonymous', 'read'],
            ['blob', 'shared-key', 'read'],
            ['off', 'service-sas', 'read'],
            ['off', 'user-delegation-sas', 'write'],
            ['off', 'entra-data-reader', 'list'],
            ['off', 'entra-owner', 'read'],
          ],
        ],
      },
      {
        args: [
          true,
          true,
          [
            ['blob', 'anonymous', 'read'],
            ['blob', 'anonymous', 'list'],
            ['container', 'anonymous', 'list'],
            ['container', 'anonymous', 'write'],
          ],
        ],
      },
      { args: [false, false, []], an: true },
      {
        args: [
          false,
          true,
          [
            ['container', 'anonymous', 'list'],
            ['blob', 'anonymous', 'read'],
            ['off', 'service-sas', 'write'],
            ['off', 'entra-owner', 'list'],
            ['off', 'entra-owner', 'write'],
          ],
        ],
        an: true,
      },
      {
        args: [
          true,
          false,
          [
            ['blob', 'anonymous', 'read'],
            ['off', 'anonymous', 'read'],
            ['container', 'shared-key', 'read'],
            ['container', 'service-sas', 'read'],
            ['off', 'user-delegation-sas', 'read'],
            ['off', 'entra-owner', 'read'],
          ],
        ],
        an: true,
      },
      {
        args: [
          true,
          true,
          [
            ['off', 'entra-data-reader', 'read'],
            ['off', 'entra-data-reader', 'list'],
            ['container', 'entra-data-reader', 'write'],
            ['blob', 'anonymous', 'write'],
            ['off', 'anonymous', 'list'],
          ],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Ignores allowPublic and checks only containerAccess', 'Bỏ qua allowPublic và chỉ xem containerAccess'],
        ma: 'function evaluateBlobReads(allowPublic, allowSharedKey, requests) {\n  return requests.map(([c, m, a]) => {\n    if (m === \'anonymous\') {\n      if (a === \'read\' && (c === \'blob\' || c === \'container\')) return \'ALLOW\';\n      if (a === \'list\' && c === \'container\') return \'ALLOW\';\n      return \'DENY\';\n    }\n    if (m === \'shared-key\' || m === \'service-sas\') return allowSharedKey ? \'ALLOW\' : \'DENY\';\n    if (m === \'user-delegation-sas\') return \'ALLOW\';\n    if (m === \'entra-data-reader\') return a === \'write\' ? \'DENY\' : \'ALLOW\';\n    if (m === \'entra-owner\') return allowSharedKey ? \'VIA_KEY\' : \'DENY\';\n    return \'DENY\';\n  });\n}\n',
      },
      {
        ten: ['Allows service-sas even when allowSharedKey is false', 'Vẫn cho service-sas khi allowSharedKey là false'],
        ma: 'function evaluateBlobReads(allowPublic, allowSharedKey, requests) {\n  return requests.map(([c, m, a]) => {\n    if (m === \'anonymous\') {\n      if (!allowPublic) return \'DENY\';\n      if (a === \'read\' && (c === \'blob\' || c === \'container\')) return \'ALLOW\';\n      if (a === \'list\' && c === \'container\') return \'ALLOW\';\n      return \'DENY\';\n    }\n    if (m === \'shared-key\') return allowSharedKey ? \'ALLOW\' : \'DENY\';\n    if (m === \'service-sas\' || m === \'user-delegation-sas\') return \'ALLOW\';\n    if (m === \'entra-data-reader\') return a === \'write\' ? \'DENY\' : \'ALLOW\';\n    if (m === \'entra-owner\') return allowSharedKey ? \'VIA_KEY\' : \'DENY\';\n    return \'DENY\';\n  });\n}\n',
      },
      {
        ten: ['Allows anonymous list on blob-level public containers', 'Cho ẩn danh liệt kê ở container mức blob'],
        ma: 'function evaluateBlobReads(allowPublic, allowSharedKey, requests) {\n  return requests.map(([c, m, a]) => {\n    if (m === \'anonymous\') {\n      if (!allowPublic || c === \'off\' || a === \'write\') return \'DENY\';\n      return \'ALLOW\';\n    }\n    if (m === \'shared-key\' || m === \'service-sas\') return allowSharedKey ? \'ALLOW\' : \'DENY\';\n    if (m === \'user-delegation-sas\') return \'ALLOW\';\n    if (m === \'entra-data-reader\') return a === \'write\' ? \'DENY\' : \'ALLOW\';\n    if (m === \'entra-owner\') return allowSharedKey ? \'VIA_KEY\' : \'DENY\';\n    return \'DENY\';\n  });\n}\n',
      },
      {
        ten: ['Treats entra-owner as direct ALLOW when Shared Key is enabled', 'Xem entra-owner là ALLOW trực tiếp khi bật Shared Key'],
        ma: 'function evaluateBlobReads(allowPublic, allowSharedKey, requests) {\n  return requests.map(([c, m, a]) => {\n    if (m === \'anonymous\') {\n      if (!allowPublic) return \'DENY\';\n      if (a === \'read\' && (c === \'blob\' || c === \'container\')) return \'ALLOW\';\n      if (a === \'list\' && c === \'container\') return \'ALLOW\';\n      return \'DENY\';\n    }\n    if (m === \'shared-key\' || m === \'service-sas\') return allowSharedKey ? \'ALLOW\' : \'DENY\';\n    if (m === \'user-delegation-sas\') return \'ALLOW\';\n    if (m === \'entra-data-reader\') return a === \'write\' ? \'DENY\' : \'ALLOW\';\n    if (m === \'entra-owner\') return allowSharedKey ? \'ALLOW\' : \'DENY\';\n    return \'DENY\';\n  });\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Validate LabFlow SAS blob requests',
    kho: 'MEDIUM',
    phut: 16,
    ham: 'checkSasRequests',
    kieu: '(string[][] sasMeta, int[][] sasTimes, int[] revocations, string[][] requests, int[] reqTimes) -> string[]',
    kn: ['hash map', 'security validation', 'prefix matching'],
    en: '<p>LabFlow’s backend issues SAS links for room photos and reports. When someone reports a broken image or a leaked link, you need to trace why each request passes or fails. This is a <strong>simplified model</strong> of Azure Blob SAS checks (assuming valid signatures, no stored access policies, and a single active key per signing path).</p><p>You are given:</p><ul><li><code>sasMeta</code>: parallel to <code>sasTimes</code>. Each entry is <code>[tokenId, sasType, scope, perms, protocol]</code> where <code>tokenId</code> is a unique non-empty ID; <code>sasType</code> is <code>"user-delegation"</code>, <code>"service"</code>, or <code>"account"</code>; <code>scope</code> depends on <code>sasType</code>: <code>"account"</code> always has scope <code>"*"</code> (entire account), whereas <code>"service"</code> and <code>"user-delegation"</code> take either a container prefix ending with <code>"/"</code> (such as <code>"anh/"</code>) or a single blob path without a trailing <code>"/"</code> (such as <code>"anh/room-a1.jpg"</code>), never <code>"*"</code>; <code>perms</code> contains allowed letters from <code>"r"</code>, <code>"w"</code>, <code>"d"</code>; and <code>protocol</code> is <code>"https"</code> (HTTPS only) or <code>"any"</code>.</li><li><code>sasTimes</code>: each entry is <code>[issuedAt, startsAt, expiresAt]</code> in minutes (integers <code>&gt;= 0</code>, with <code>startsAt &lt;= expiresAt</code>; <code>startsAt</code> may be earlier than <code>issuedAt</code> to allow for clock skew).</li><li><code>revocations</code>: <code>[delegationRevokedAt, keyRotatedAt]</code>. Each value is <code>-1</code> if never performed, or a minute <code>&gt;= 0</code>. Revoking user delegation keys invalidates <code>"user-delegation"</code> tokens with <code>issuedAt &lt;= delegationRevokedAt</code>. Rotating the account key invalidates <code>"service"</code> and <code>"account"</code> tokens with <code>issuedAt &lt;= keyRotatedAt</code>.</li><li><code>requests</code> and <code>reqTimes</code>: request <em>i</em> arrives at minute <code>reqTimes[i]</code> with <code>[tokenId, reqProtocol, blobPath, neededPerm]</code>, where <code>reqProtocol</code> is <code>"http"</code> or <code>"https"</code>, <code>blobPath</code> is a non-empty <code>"container/blob"</code> path, and <code>neededPerm</code> is <code>"r"</code>, <code>"w"</code>, or <code>"d"</code>.</li></ul><p>For each request, run these checks in <strong>exact order</strong> and return the first matching outcome:</p><ul><li><code>"UNKNOWN"</code> if <code>tokenId</code> does not exist in <code>sasMeta</code>.</li><li><code>"REVOKED"</code> if the token is invalidated by <code>revocations</code> for its <code>sasType</code>.</li><li><code>"PROTOCOL"</code> if the token requires <code>"https"</code> and <code>reqProtocol !== "https"</code>.</li><li><code>"TIME"</code> if <code>reqTimes[i] &lt; startsAt</code> or <code>reqTimes[i] &gt; expiresAt</code>.</li><li><code>"SCOPE"</code> if <code>blobPath</code> is outside <code>scope</code>: <code>"*"</code> matches any blob path; a container prefix ending with <code>"/"</code> matches any <code>blobPath</code> starting with that prefix; a single-blob scope matches only when <code>blobPath === scope</code>.</li><li><code>"PERMISSION"</code> if <code>perms</code> does not contain <code>neededPerm</code>.</li><li><code>"ALLOW"</code> if all checks pass.</li></ul>',
    vi: '<p>Backend của LabFlow phát các đường link SAS cho ảnh phòng và báo cáo. Khi có người báo ảnh vỡ hoặc lộ link, bạn cần lần xem từng yêu cầu đi qua hay bị chặn ở bước nào. Đây là <strong>mô hình rút gọn</strong> của cơ chế kiểm tra Azure Blob SAS (giả sử chữ ký hợp lệ, không dùng stored access policy, và mỗi đường ký chỉ có một khoá đang hiệu lực).</p><p>Bạn được cho:</p><ul><li><code>sasMeta</code>: song song với <code>sasTimes</code>. Mỗi phần tử là <code>[tokenId, sasType, scope, perms, protocol]</code> với <code>tokenId</code> duy nhất khác rỗng; <code>sasType</code> là <code>"user-delegation"</code>, <code>"service"</code> hoặc <code>"account"</code>; <code>scope</code> phụ thuộc vào <code>sasType</code>: <code>"account"</code> luôn có phạm vi <code>"*"</code> (cả tài khoản), còn <code>"service"</code> và <code>"user-delegation"</code> chỉ nhận tiền tố container kết thúc bằng <code>"/"</code> (như <code>"anh/"</code>) hoặc đường dẫn đúng một blob không có <code>"/"</code> ở cuối (như <code>"anh/room-a1.jpg"</code>), không bao giờ là <code>"*"</code>; <code>perms</code> chứa các chữ cái quyền được cấp từ <code>"r"</code>, <code>"w"</code>, <code>"d"</code>; và <code>protocol</code> là <code>"https"</code> (chỉ HTTPS) hoặc <code>"any"</code>.</li><li><code>sasTimes</code>: mỗi phần tử là <code>[issuedAt, startsAt, expiresAt]</code> tính bằng phút (số nguyên <code>&gt;= 0</code>, có <code>startsAt &lt;= expiresAt</code>; <code>startsAt</code> có thể nhỏ hơn <code>issuedAt</code> để trừ hao lệch đồng hồ).</li><li><code>revocations</code>: <code>[delegationRevokedAt, keyRotatedAt]</code>. Mỗi số là <code>-1</code> nếu chưa từng thực hiện, hoặc một mốc phút <code>&gt;= 0</code>. Thu hồi user delegation key làm vô hiệu các token <code>"user-delegation"</code> có <code>issuedAt &lt;= delegationRevokedAt</code>. Đổi account key làm vô hiệu các token <code>"service"</code> và <code>"account"</code> có <code>issuedAt &lt;= keyRotatedAt</code>.</li><li><code>requests</code> và <code>reqTimes</code>: yêu cầu thứ <em>i</em> tới ở phút <code>reqTimes[i]</code> với <code>[tokenId, reqProtocol, blobPath, neededPerm]</code>, trong đó <code>reqProtocol</code> là <code>"http"</code> hoặc <code>"https"</code>, <code>blobPath</code> là đường dẫn <code>"container/blob"</code> khác rỗng, và <code>neededPerm</code> là <code>"r"</code>, <code>"w"</code> hoặc <code>"d"</code>.</li></ul><p>Với mỗi yêu cầu, kiểm tra theo <strong>đúng thứ tự</strong> sau và trả về kết quả khớp đầu tiên:</p><ul><li><code>"UNKNOWN"</code> nếu <code>tokenId</code> không có trong <code>sasMeta</code>.</li><li><code>"REVOKED"</code> nếu token đã bị thu hồi theo <code>sasType</code> và <code>revocations</code>.</li><li><code>"PROTOCOL"</code> nếu token đòi <code>"https"</code> nhưng <code>reqProtocol !== "https"</code>.</li><li><code>"TIME"</code> nếu <code>reqTimes[i] &lt; startsAt</code> hoặc <code>reqTimes[i] &gt; expiresAt</code>.</li><li><code>"SCOPE"</code> nếu <code>blobPath</code> nằm ngoài <code>scope</code>: <code>"*"</code> khớp mọi đường dẫn; tiền tố container kết thúc bằng <code>"/"</code> khớp mọi <code>blobPath</code> bắt đầu bằng tiền tố đó; phạm vi một blob chỉ khớp khi <code>blobPath === scope</code>.</li><li><code>"PERMISSION"</code> nếu <code>perms</code> không chứa <code>neededPerm</code>.</li><li><code>"ALLOW"</code> nếu qua hết các bước.</li></ul>',
    yc: [
      ['If <code>requests</code> is empty, return <code>[]</code>.', 'Nếu <code>requests</code> rỗng, trả về <code>[]</code>.'],
      ['The valid time window is inclusive on both ends: <code>startsAt &lt;= reqTime &lt;= expiresAt</code>.', 'Khung giờ hợp lệ tính cả hai đầu mút: <code>startsAt &lt;= reqTime &lt;= expiresAt</code>.'],
      ['Revocation compares <code>issuedAt</code> (not <code>startsAt</code>) against the matching revocation timestamp.', 'Kiểm tra thu hồi so <code>issuedAt</code> (không phải <code>startsAt</code>) với mốc thu hồi tương ứng.'],
      ['Do not mutate any input arrays.', 'Không sửa bất kỳ mảng đầu vào nào.'],
    ],
    goiY: [
      ['Store each token in a map keyed by <code>tokenId</code>, combining its fields from <code>sasMeta[k]</code> and <code>sasTimes[k]</code>.', 'Lưu mỗi token vào một bảng tra theo <code>tokenId</code>, gộp dữ liệu từ <code>sasMeta[k]</code> và <code>sasTimes[k]</code>.'],
      ['Keep the two revocation paths separate: <code>"user-delegation"</code> checks <code>revocations[0]</code>, while <code>"service"</code> and <code>"account"</code> check <code>revocations[1]</code>.', 'Tách riêng hai đường thu hồi: <code>"user-delegation"</code> kiểm <code>revocations[0]</code>, còn <code>"service"</code> và <code>"account"</code> kiểm <code>revocations[1]</code>.'],
      ['For scope, check <code>scope === "*"</code> first, then <code>scope.endsWith("/")</code> with <code>startsWith</code>, and otherwise require exact equality <code>blobPath === scope</code>.', 'Với phạm vi, kiểm <code>scope === "*"</code> trước, rồi <code>scope.endsWith("/")</code> dùng <code>startsWith</code>, còn lại phải bằng chính xác <code>blobPath === scope</code>.'],
    ],
    loi: [
      ['Using <code>blobPath.startsWith(scope)</code> for single-blob scopes: then a SAS for <code>"anh/room-1"</code> wrongly matches <code>"anh/room-10.jpg"</code>.', 'Dùng <code>blobPath.startsWith(scope)</code> cho cả phạm vi một blob: khi đó SAS của <code>"anh/room-1"</code> lại khớp nhầm <code>"anh/room-10.jpg"</code>.'],
      ['Mixing up revocation methods, such as rotating the account key and expecting <code>"user-delegation"</code> SAS tokens to die (or vice versa).', 'Trộn lẫn hai cách thu hồi, như tưởng đổi account key sẽ huỷ luôn <code>"user-delegation"</code> SAS (hoặc ngược lại).'],
      ['Checking only <code>reqTime &gt; expiresAt</code> and forgetting requests arriving before <code>startsAt</code>, or using strict <code>&lt;</code> instead of <code>&lt;=</code> for revocation.', 'Chỉ kiểm <code>reqTime &gt; expiresAt</code> mà quên yêu cầu đến trước <code>startsAt</code>, hoặc dùng <code>&lt;</code> thay vì <code>&lt;=</code> khi kiểm thu hồi.'],
    ],
    gt: [
      'When a production link breaks or a SAS token leaks into a repo, knowing the exact scope, expiry, and revocation boundary tells you immediately whether to rotate an account key or revoke delegation keys.',
      'Khi link ảnh trên production bị lỗi hoặc một SAS token lỡ lọt lên repo, nắm rõ phạm vi, hạn dùng và đường thu hồi giúp bạn biết ngay phải đổi account key hay thu hồi user delegation key.',
    ],
    tns: [tn('user delegation SAS', 'SAS uỷ quyền người dùng'), tn('clock skew', 'lệch đồng hồ'), tn('revocation', 'thu hồi')],
    dau: '/** Evaluates each SAS request in order: UNKNOWN, REVOKED, PROTOCOL, TIME, SCOPE, PERMISSION, or ALLOW */\nfunction checkSasRequests(sasMeta, sasTimes, revocations, requests, reqTimes) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function checkSasRequests(sasMeta, sasTimes, revocations, requests, reqTimes) {\n  const byId = new Map();\n  for (let i = 0; i < sasMeta.length; i++) {\n    const [id, sasType, scope, perms, protocol] = sasMeta[i];\n    const [issuedAt, startsAt, expiresAt] = sasTimes[i];\n    byId.set(id, { sasType, scope, perms, protocol, issuedAt, startsAt, expiresAt });\n  }\n  const [delegRevoked, keyRotated] = revocations;\n  const out = [];\n  for (let i = 0; i < requests.length; i++) {\n    const [tokenId, reqProtocol, blobPath, neededPerm] = requests[i];\n    const t = reqTimes[i];\n    const tok = byId.get(tokenId);\n    if (!tok) {\n      out.push(\'UNKNOWN\');\n      continue;\n    }\n    const revokedAt = tok.sasType === \'user-delegation\' ? delegRevoked : keyRotated;\n    if (revokedAt >= 0 && tok.issuedAt <= revokedAt) {\n      out.push(\'REVOKED\');\n      continue;\n    }\n    if (tok.protocol === \'https\' && reqProtocol !== \'https\') {\n      out.push(\'PROTOCOL\');\n      continue;\n    }\n    if (t < tok.startsAt || t > tok.expiresAt) {\n      out.push(\'TIME\');\n      continue;\n    }\n    let inScope = false;\n    if (tok.scope === \'*\') inScope = true;\n    else if (tok.scope.endsWith(\'/\')) inScope = blobPath.startsWith(tok.scope);\n    else inScope = blobPath === tok.scope;\n    if (!inScope) {\n      out.push(\'SCOPE\');\n      continue;\n    }\n    if (!tok.perms.includes(neededPerm)) {\n      out.push(\'PERMISSION\');\n      continue;\n    }\n    out.push(\'ALLOW\');\n  }\n  return out;\n}\n',
    cases: [
      {
        args: [
          [['sas-a1', 'user-delegation', 'anh/room-a1.jpg', 'r', 'https']],
          [[100, 95, 115]],
          [-1, -1],
          [
            ['sas-a1', 'https', 'anh/room-a1.jpg', 'r'],
            ['sas-a1', 'https', 'anh/room-b2.jpg', 'r'],
            ['sas-a1', 'https', 'anh/room-a1.jpg', 'w'],
            ['sas-a1', 'https', 'anh/room-a1.jpg', 'r'],
          ],
          [105, 105, 105, 120],
        ],
      },
      {
        args: [
          [
            ['sas-old-svc', 'service', 'anh/', 'r', 'https'],
            ['sas-new-acct', 'account', '*', 'rw', 'https'],
            ['sas-ud', 'user-delegation', 'anh/room-a1.jpg', 'r', 'https'],
          ],
          [
            [200, 195, 300],
            [205, 200, 300],
            [150, 145, 300],
          ],
          [-1, 200],
          [
            ['sas-old-svc', 'https', 'anh/room-a1.jpg', 'r'],
            ['sas-new-acct', 'https', 'bao-cao/q1.pdf', 'w'],
            ['sas-ud', 'https', 'anh/room-a1.jpg', 'r'],
          ],
          [210, 210, 210],
        ],
      },
      {
        args: [
          [
            ['sas-https', 'user-delegation', 'anh/room-a1.jpg', 'r', 'https'],
            ['sas-any', 'service', 'anh/', 'r', 'any'],
          ],
          [
            [100, 95, 115],
            [100, 100, 120],
          ],
          [-1, -1],
          [
            ['sas-https', 'https', 'anh/room-a1.jpg', 'r'],
            ['sas-https', 'https', 'anh/room-a1.jpg', 'r'],
            ['sas-https', 'https', 'anh/room-a1.jpg', 'r'],
            ['sas-https', 'http', 'anh/room-a1.jpg', 'r'],
            ['sas-any', 'http', 'anh/room-b2.jpg', 'r'],
          ],
          [95, 94, 115, 105, 110],
        ],
      },
      { args: [[], [], [-1, -1], [], []], an: true },
      {
        args: [
          [
            ['sas-blob', 'user-delegation', 'anh/room-1', 'r', 'https'],
            ['sas-cont', 'user-delegation', 'anh/', 'r', 'https'],
          ],
          [
            [50, 45, 100],
            [50, 45, 100],
          ],
          [-1, -1],
          [
            ['sas-blob', 'https', 'anh/room-1', 'r'],
            ['sas-blob', 'https', 'anh/room-10.jpg', 'r'],
            ['sas-cont', 'https', 'anh/2026/room-1.jpg', 'r'],
            ['sas-cont', 'https', 'anh-old/room-1.jpg', 'r'],
          ],
          [60, 60, 60, 60],
        ],
        an: true,
      },
      {
        args: [
          [
            ['ud-cut', 'user-delegation', 'anh/room-a1.jpg', 'r', 'https'],
            ['ud-fresh', 'user-delegation', 'anh/room-a1.jpg', 'r', 'https'],
            ['svc-live', 'service', 'anh/', 'rw', 'https'],
            ['svc-cut', 'service', 'anh/', 'rw', 'https'],
          ],
          [
            [300, 295, 400],
            [301, 296, 400],
            [250, 245, 400],
            [100, 95, 400],
          ],
          [300, 100],
          [
            ['ud-cut', 'https', 'anh/room-a1.jpg', 'r'],
            ['ud-fresh', 'https', 'anh/room-a1.jpg', 'r'],
            ['svc-live', 'https', 'anh/room-a1.jpg', 'w'],
            ['svc-cut', 'https', 'anh/room-a1.jpg', 'r'],
            ['', 'https', 'anh/room-a1.jpg', 'r'],
            ['no-such-id', 'https', 'anh/room-a1.jpg', 'r'],
          ],
          [320, 320, 320, 320, 320, 320],
        ],
        an: true,
      },
      {
        args: [
          [
            ['sas-all-bad', 'service', 'anh/room-a1.jpg', 'r', 'https'],
            ['sas-live', 'user-delegation', 'anh/room-a1.jpg', 'r', 'https'],
            ['sas-instant', 'user-delegation', 'anh/room-a1.jpg', 'rd', 'https'],
          ],
          [
            [10, 10, 20],
            [50, 50, 60],
            [70, 75, 75],
          ],
          [20, 15],
          [
            ['sas-all-bad', 'http', 'bao-cao/q1.pdf', 'd'],
            ['sas-live', 'http', 'bao-cao/q1.pdf', 'd'],
            ['sas-live', 'https', 'bao-cao/q1.pdf', 'd'],
            ['sas-live', 'https', 'bao-cao/q1.pdf', 'd'],
            ['sas-instant', 'https', 'anh/room-a1.jpg', 'd'],
          ],
          [99, 99, 99, 55, 75],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Uses startsWith for single-blob scopes too', 'Dùng startsWith cho cả phạm vi một blob'],
        ma: 'function checkSasRequests(sasMeta, sasTimes, revocations, requests, reqTimes) {\n  const byId = new Map();\n  for (let i = 0; i < sasMeta.length; i++) byId.set(sasMeta[i][0], { m: sasMeta[i], t: sasTimes[i] });\n  return requests.map(([id, proto, path, perm], i) => {\n    const x = byId.get(id);\n    if (!x) return \'UNKNOWN\';\n    const rev = x.m[1] === \'user-delegation\' ? revocations[0] : revocations[1];\n    if (rev >= 0 && x.t[0] <= rev) return \'REVOKED\';\n    if (x.m[4] === \'https\' && proto !== \'https\') return \'PROTOCOL\';\n    if (reqTimes[i] < x.t[1] || reqTimes[i] > x.t[2]) return \'TIME\';\n    if (x.m[2] !== \'*\' && !path.startsWith(x.m[2])) return \'SCOPE\';\n    if (!x.m[3].includes(perm)) return \'PERMISSION\';\n    return \'ALLOW\';\n  });\n}\n',
      },
      {
        ten: ['Revokes user-delegation SAS when the account key rotates', 'Thu hồi cả user-delegation SAS khi đổi account key'],
        ma: 'function checkSasRequests(sasMeta, sasTimes, revocations, requests, reqTimes) {\n  const byId = new Map();\n  for (let i = 0; i < sasMeta.length; i++) byId.set(sasMeta[i][0], { m: sasMeta[i], t: sasTimes[i] });\n  return requests.map(([id, proto, path, perm], i) => {\n    const x = byId.get(id);\n    if (!x) return \'UNKNOWN\';\n    if ((revocations[0] >= 0 && x.t[0] <= revocations[0]) || (revocations[1] >= 0 && x.t[0] <= revocations[1])) return \'REVOKED\';\n    if (x.m[4] === \'https\' && proto !== \'https\') return \'PROTOCOL\';\n    if (reqTimes[i] < x.t[1] || reqTimes[i] > x.t[2]) return \'TIME\';\n    const sc = x.m[2];\n    const okScope = sc === \'*\' || (sc.endsWith(\'/\') ? path.startsWith(sc) : path === sc);\n    if (!okScope) return \'SCOPE\';\n    if (!x.m[3].includes(perm)) return \'PERMISSION\';\n    return \'ALLOW\';\n  });\n}\n',
      },
      {
        ten: ['Checks only expiresAt and ignores startsAt', 'Chỉ kiểm expiresAt mà bỏ qua startsAt'],
        ma: 'function checkSasRequests(sasMeta, sasTimes, revocations, requests, reqTimes) {\n  const byId = new Map();\n  for (let i = 0; i < sasMeta.length; i++) byId.set(sasMeta[i][0], { m: sasMeta[i], t: sasTimes[i] });\n  return requests.map(([id, proto, path, perm], i) => {\n    const x = byId.get(id);\n    if (!x) return \'UNKNOWN\';\n    const rev = x.m[1] === \'user-delegation\' ? revocations[0] : revocations[1];\n    if (rev >= 0 && x.t[0] <= rev) return \'REVOKED\';\n    if (x.m[4] === \'https\' && proto !== \'https\') return \'PROTOCOL\';\n    if (reqTimes[i] > x.t[2]) return \'TIME\';\n    const sc = x.m[2];\n    const okScope = sc === \'*\' || (sc.endsWith(\'/\') ? path.startsWith(sc) : path === sc);\n    if (!okScope) return \'SCOPE\';\n    if (!x.m[3].includes(perm)) return \'PERMISSION\';\n    return \'ALLOW\';\n  });\n}\n',
      },
    ],
  }),
]);
