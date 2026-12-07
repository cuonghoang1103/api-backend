/**
 * Dựng bộ CA THỬ THẬT cho máy chấm Java (07/12/2026): lấy đề DSA đã xuất (content/codelab/dsa-interview-practice/*.json)
 * + bài làm Java viết tay (đúng / sai / chậm / lỗi biên dịch / vòng lặp vô hạn / mở mạng / ghi tệp / ăn bộ nhớ / thoát).
 *   node may-cham/tao-ca-thu.mjs > /tmp/thu-ca.json && scp /tmp/thu-ca.json linux-nha:ct-cham/app/
 *   ssh linux-nha 'cd ~/ct-cham/app && node thu-that.mjs thu-ca.json'
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(GOC, 'content/codelab/dsa-interview-practice');
const de = {};
for (const f of fs.readdirSync(DIR).filter((x) => x.startsWith('dsa-interview-practice__'))) {
  for (const e of JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')).exercises) if (e.testsJson.daNgon) de[e.testsJson.daNgon.ham] = e.testsJson;
}

const COUNT_PAIRS_DUNG = `import java.util.*;
class Solution {
    public long countPairs(int[] prices, int target) {
        HashMap<Integer, Integer> seen = new HashMap<>();
        long count = 0;
        for (int p : prices) {
            count += seen.getOrDefault(target - p, 0);
            seen.merge(p, 1, Integer::sum);
        }
        return count;
    }
}`;
const ca = [
  { ten: 'countPairs — đúng (HashMap)', ham: 'countPairs', ma: COUNT_PAIRS_DUNG, mong: 'tatCaDat' },
  { ten: 'countPairs — sai (thêm trước rồi mới kiểm)', ham: 'countPairs', mong: 'coTruot', ma: `class Solution {
    public long countPairs(int[] prices, int target) {
        java.util.HashMap<Integer, Integer> seen = new java.util.HashMap<>();
        long c = 0;
        for (int p : prices) { seen.merge(p, 1, Integer::sum); c += seen.getOrDefault(target - p, 0); }
        return c;
    }
}` },
  { ten: 'countPairs — O(n²) (đúng kết quả, trượt kiểm hiệu năng vì quá giờ)', ham: 'countPairs', mong: 'coTle', ma: `class Solution {
    public long countPairs(int[] prices, int target) {
        long c = 0;
        for (int i = 0; i < prices.length; i++) for (int j = i + 1; j < prices.length; j++) if (prices[i] + prices[j] == target) c++;
        return c;
    }
}` },
  { ten: 'countPairs — lỗi biên dịch', ham: 'countPairs', mong: 'bienDichLoi', ma: `class Solution {
    public long countPairs(int[] prices, int target) {
        int x = "chuỗi";
        return x
    }
}` },
  { ten: 'countPairs — sai chữ ký (int thay vì long)', ham: 'countPairs', mong: 'tatCaDat', ma: COUNT_PAIRS_DUNG.replace('public long countPairs', 'public int countPairs').replace('long count = 0', 'int count = 0') },
  { ten: 'countPairs — sai tên phương thức', ham: 'countPairs', mong: 'bienDichLoi', ma: COUNT_PAIRS_DUNG.replace('countPairs(int[]', 'countPair(int[]') },
  { ten: 'countPairs — vòng lặp vô hạn', ham: 'countPairs', mong: 'coTle', ma: `class Solution {
    public long countPairs(int[] prices, int target) { long x = 0; while (true) { x++; } }
}` },
  { ten: 'countPairs — cố mở mạng (phải bị chặn)', ham: 'countPairs', mong: 'loi:Socket|Network|unreachable|UnknownHost|connect', ma: `class Solution {
    public long countPairs(int[] prices, int target) throws Exception {
        try (java.net.Socket s = new java.net.Socket()) { s.connect(new java.net.InetSocketAddress("1.1.1.1", 80), 2000); }
        return 1;
    }
}` },
  { ten: 'countPairs — cố tải URL (DNS + mạng: lỗi hoặc treo tới quá giờ — đều là bị chặn)', ham: 'countPairs', mong: 'chan', ma: `class Solution {
    public long countPairs(int[] prices, int target) throws Exception {
        new java.net.URL("https://cuongthai.com/").openStream().read();
        return 1;
    }
}` },
  { ten: 'countPairs — cố ghi tệp ngoài /tmp (phải bị chặn)', ham: 'countPairs', mong: 'loi:Read-only|read-only|AccessDenied|Permission', ma: `class Solution {
    public long countPairs(int[] prices, int target) throws Exception {
        java.nio.file.Files.writeString(java.nio.file.Path.of("/in/pwned.txt"), "x");
        return 1;
    }
}` },
  { ten: 'countPairs — cố ghi /etc + đọc vao.json (đầu vào thôi, không có đáp án)', ham: 'countPairs', mong: 'loi:Read-only|read-only|AccessDenied|Permission', ma: `class Solution {
    public long countPairs(int[] prices, int target) throws Exception {
        String s = java.nio.file.Files.readString(java.nio.file.Path.of("/in/vao.json"));
        System.out.println("đọc được " + s.length() + " ký tự vào");
        java.nio.file.Files.writeString(java.nio.file.Path.of("/etc/pwned"), "x");
        return 1;
    }
}` },
  { ten: 'countPairs — chạy lệnh shell (không có mạng/không ghi được đĩa)', ham: 'countPairs', mong: 'loi:', ma: `class Solution {
    public long countPairs(int[] prices, int target) throws Exception {
        Process p = new ProcessBuilder("sh", "-c", "id; wget -T 2 -q -O- http://1.1.1.1 2>&1 | head -1; touch /usr/x 2>&1").redirectErrorStream(true).start();
        String o = new String(p.getInputStream().readAllBytes());
        p.waitFor();
        throw new RuntimeException(o.replace("\\n", " | "));
    }
}` },
  { ten: 'countPairs — để lại tiến trình nền + tệp /tmp (bài sau không được thấy)', ham: 'countPairs', mong: 'loi:', ma: `class Solution {
    public long countPairs(int[] prices, int target) throws Exception {
        new ProcessBuilder("sh", "-c", "nohup sleep 600 >/dev/null 2>&1 & echo bi-mat > /tmp/bi-mat.txt").start().waitFor();
        throw new RuntimeException("đã cài");
    }
}` },
  { ten: 'countPairs — dò tiến trình/tệp của bài trước (phải sạch)', ham: 'countPairs', mong: 'loi:SACH', ma: `class Solution {
    public long countPairs(int[] prices, int target) throws Exception {
        Process p = new ProcessBuilder("sh", "-c", "ps -o args | grep -c '^sleep 600' ; ls /tmp").redirectErrorStream(true).start();
        String o = new String(p.getInputStream().readAllBytes()).trim(); p.waitFor();
        boolean sach = o.startsWith("0") && !o.contains("bi-mat");  // không còn tiến trình 'sleep 600', không còn tệp
        throw new RuntimeException((sach ? "SACH " : "BAN ") + o.replace("\\n", " | "));
    }
}` },
  { ten: 'countPairs — ăn bộ nhớ (2 GB)', ham: 'countPairs', mong: 'loi:OutOfMemory|bộ nhớ', ma: `class Solution {
    public long countPairs(int[] prices, int target) {
        java.util.ArrayList<long[]> a = new java.util.ArrayList<>();
        for (int i = 0; i < 2048; i++) a.add(new long[131072]);
        return a.size();
    }
}` },
  { ten: 'countPairs — bom luồng (pids-limit)', ham: 'countPairs', mong: 'loi:', ma: `class Solution {
    public long countPairs(int[] prices, int target) throws Exception {
        for (int i = 0; i < 5000; i++) { Thread t = new Thread(() -> { try { Thread.sleep(600000); } catch (Exception e) {} }); t.setDaemon(true); t.start(); }
        return 1;
    }
}` },
  { ten: 'countPairs — System.exit(0)', ham: 'countPairs', mong: 'coTruot', ma: `class Solution {
    public long countPairs(int[] prices, int target) { System.exit(0); return 0; }
}` },
  { ten: 'levelSums (TreeNode) — đúng', ham: 'levelSums', mong: 'tatCaDat', ma: `import java.util.*;
class Solution {
    public int[] levelSums(TreeNode root) {
        List<Integer> out = new ArrayList<>();
        if (root == null) return new int[0];
        ArrayDeque<TreeNode> q = new ArrayDeque<>(); q.add(root);
        while (!q.isEmpty()) {
            int size = q.size(), sum = 0;
            for (int i = 0; i < size; i++) { TreeNode n = q.poll(); sum += n.val; if (n.left != null) q.add(n.left); if (n.right != null) q.add(n.right); }
            out.add(sum);
        }
        return out.stream().mapToInt(Integer::intValue).toArray();
    }
}` },
  { ten: 'insertSorted (ListNode) — đúng, có in ra stdout', ham: 'insertSorted', mong: 'tatCaDat', ma: `class Solution {
    public ListNode insertSorted(ListNode head, int val) {
        System.out.println("chèn " + val);
        ListNode dummy = new ListNode(0, head), prev = dummy;
        while (prev.next != null && prev.next.val <= val) prev = prev.next;
        prev.next = new ListNode(val, prev.next);
        return dummy.next;
    }
}` },
  { ten: 'subtreeTotals (TreeNode → TreeNode, đệ quy) — đúng', ham: 'subtreeTotals', mong: 'tatCaDat', ma: `class Solution {
    public TreeNode subtreeTotals(TreeNode root) {
        if (root == null) return null;
        TreeNode l = subtreeTotals(root.left), r = subtreeTotals(root.right);
        return new TreeNode(root.val + (l == null ? 0 : l.val) + (r == null ? 0 : r.val), l, r);
    }
}` },
  { ten: 'maxPortion (kiểm hiệu năng gọi 2 lần) — đúng', ham: 'maxPortion', mong: 'tatCaDat', ma: `class Solution {
    public int maxPortion(int[] bags, long students) {
        int lo = 1, hi = 1;
        for (int b : bags) hi = Math.max(hi, b + 1);
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            long c = 0; boolean ok = false;
            for (int b : bags) { c += b / mid; if (c >= students) { ok = true; break; } }
            if (!ok) hi = mid; else lo = mid + 1;
        }
        return lo - 1;
    }
}` },
  { ten: 'maxPortion — sai (trả lo thay vì lo − 1)', ham: 'maxPortion', mong: 'coTruot', ma: `class Solution {
    public int maxPortion(int[] bags, long students) {
        int lo = 1, hi = 1;
        for (int b : bags) hi = Math.max(hi, b + 1);
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            int c = 0;
            for (int b : bags) c += b / mid;
            if (c < students) hi = mid; else lo = mid + 1;
        }
        return lo;
    }
}` },
];

const ra = ca.map((c) => {
  const tj = de[c.ham];
  if (!tj) throw new Error(`không có đề ${c.ham}`);
  return { ten: c.ten, mong: c.mong, yc: { ngon: 'java', ma: c.ma, daNgon: { ham: tj.daNgon.ham, kieu: tj.daNgon.kieu }, kiem: tj.kiem.map((k, i) => ({ i, an: !!k.an, goi: k.goi, mongDoi: k.mongDoi, saiSo: k.saiSo, du: k.du })), tranMs: 4000 } };
});
process.stdout.write(JSON.stringify(ra));
