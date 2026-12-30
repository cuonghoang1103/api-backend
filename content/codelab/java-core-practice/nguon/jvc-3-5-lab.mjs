import { lesson } from './_bai.mjs';
import fs from 'node:fs';
function reuse(file, name) {
  const text = fs.readFileSync(new URL(file, import.meta.url), 'utf8');
  return text.split('"'+name+'.java":'+String.fromCharCode(96))[1].split(String.fromCharCode(96))[0];
}
const cacheCode = reuse('./jvc-3-3-linkedhashmap-treemap.mjs', 'Cache');
const indexCode = reuse('./jvc-3-2-hashmap-ben-trong.mjs', 'Index');
import { moduleOf } from './_chung.mjs';

export default moduleOf(import.meta.url, '3.5 Lab · Collections', 'Collections · Bounded cache', [

  lesson("lab",
    100,
    "Kho tài liệu có bộ đệm~Document store with a cache",
    "Xây kho tài liệu. Dòng đầu là sức chứa bộ đệm 0–20. Tối đa 100 lệnh, mỗi dòng một lệnh. Bước 1 dùng lại Index từ 3.2. ADD mã nhãn nội dung tạo hoặc thay tài liệu, mỗi mã chỉ có một nhãn. FIND nhãn in danh sách mã. Giữ vị trí khi nhãn không đổi. Bước 2 dùng Cache từ 3.3. GET mã in nội dung hoặc MISS, nạp từ kho khi trượt bộ đệm. ADD cập nhật cả bộ đệm. SHOW in thứ tự khóa trong bộ đệm. Bước 3 thêm STATS in số lượt GET trúng bộ đệm và số lượt đọc kho, kể cả đọc hụt. Các trường là từ ASCII, nội dung khác MISS. Chạy từng bước với Main.~Build a document store. Line one is cache capacity 0–20. Use up to 100 commands, one per line. Step 1 reuse Index from 3.2. ADD id tag text creates or replaces a document with one tag. FIND tag prints the ID list. Preserve position on unchanged tags. Step 2 reuse Cache from 3.3. GET id prints content or MISS and loads from storage on a cache miss. ADD updates the cache too. SHOW prints cache key order. Step 3 add STATS printing GET cache hits and storage reads, including failed reads. Fields are ASCII words, with MISS reserved. Run each stage with Main.",
    ["2\nADD a x old\nADD b x two\nFIND x\nGET a\nADD a y new\nFIND x\nGET a\nSTATS","1\nADD a x one\nADD b x two\nGET a\nSHOW\nGET a\nSTATS","0\nADD a x v\nGET a\nGET z\nSTATS","2\nADD a t one\nADD b t two\nADD a t new\nFIND t\nGET a\nSHOW","1\nGET missing\nGET missing\nSTATS"],
    {
"Main.java":`import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        Library library = new Library(input.nextInt());
        while (input.hasNext()) {
            switch (input.next()) {
                case "ADD" -> library.add(input.next(), input.next(), input.next());
                case "FIND" -> System.out.println(library.find(input.next()));
                case "GET" -> System.out.println(library.get(input.next()));
                case "SHOW" -> System.out.println(library.keys());
                case "STATS" -> System.out.println(library.stats());
            }
        }
    }
}`,
"Document.java":`record Document(String tag, String text) {}`,
"Cache.java":``+cacheCode+``,
"Index.java":``+indexCode+``,
"Library.java":`import java.util.HashMap;
import java.util.List;
import java.util.Map;

final class Library {
    private final Index index = new Index();
    private final Map<String, Document> storage = new HashMap<>();
    private final Cache cache;
    private int hits;
    private int reads;

    Library(int capacity) {
        cache = new Cache(capacity);
    }

    void add(String id, String tag, String text) {
        //>> // TODO
        Document old = storage.put(id, new Document(tag, text));
        if (old != null && !old.tag().equals(tag)) {
            index.drop(id, old.tag());
        }
        index.add(id, tag);
        cache.put(id, text);
        //<<
    }

    List<String> find(String tag) {
        return index.find(tag);
    }

    String get(String id) {
        //>> return "MISS";
        String cached = cache.get(id);
        if (!cached.equals("MISS")) {
            hits++;
            return cached;
        }
        reads++;
        Document doc = storage.get(id);
        if (doc == null) return "MISS";
        cache.put(id, doc.text());
        return doc.text();
        //<<
    }

    List<String> keys() {
        return cache.keys();
    }

    String stats() {
        return hits + " " + reads;
    }
}`
},
    ["Library.java","index.drop(id, old.tag());","// keep old association"],
    ["Tách dữ liệu gốc, chỉ mục và bộ đệm. Kho giữ nội dung đầy đủ. Chỉ mục chỉ giữ mã theo nhãn. Bộ đệm được phép quên mục cũ mà không ảnh hưởng kho.~Separate storage, index and cache. Storage owns full documents. The index holds IDs by tag. The cache may forget an entry without affecting storage.","Khi ghi đè, lấy tài liệu cũ từ put. Nếu đổi nhãn, bỏ liên kết cũ rồi thêm liên kết mới. Nếu cùng nhãn, phép thêm vào tập giữ nguyên vị trí.~On replacement, use the previous document returned by put. Drop the old association only when the tag changes. Adding to the same set preserves position.","Cập nhật bộ đệm ngay khi ghi. Với GET, chỉ tăng số đọc kho khi không có trong bộ đệm. Nếu kho không có, trả MISS và không lưu kết quả thiếu.~Refresh the cache on writes. For GET count a storage read only when the cache misses. If storage lacks the document, return MISS without caching absence."],
    "Bỏ xóa liên kết cũ khiến FIND x ở ca đầu vẫn thấy a sau khi chuyển sang y. Xóa vô điều kiện lại làm đổi thứ tự trong ca ẩn cùng nhãn.~Leaving the old association keeps a in FIND x after moving it to y in case one. Unconditional removal changes order in the hidden same-tag case.",
    "Có thể bỏ bộ đệm khi ghi và đợi GET nạp lại. Chọn khi ghi nhiều hơn đọc, nhưng cần hỗ trợ xóa khóa và đổi quy tắc thống kê.~Invalidate on writes and reload on GET for write-heavy workloads. That requires cache deletion and changes the statistics contract.",
    {focus:'index.drop\ncache.put(id, text)\nreads++'})
]);
