import { moduleOf } from './_chung.mjs';
import { exercise as ex, quiz, check } from './_mau.mjs';

export default moduleOf(import.meta.url, '13.5 Phỏng vấn thử', 'Phỏng vấn thử', [
  ex("g",
    28,
    "Mẫu lặp đầu tiên~First repeated sample",
    "Một ứng viên báo mã có lần xuất hiện đầu tiên sớm nhất. Người phỏng vấn cần biết lần nào hệ thống bắt đầu nhận dữ liệu trùng để dừng nhập.~A candidate reports the ID with the earliest first appearance. The interviewer needs the first duplicate arrival so processing can stop.",
    "Dòng đầu chứa số mẫu từ 0 đến 1000. Dòng sau chứa các mã không âm. Bước đầu hãy xác định có mã trùng hay không. Sau đó trả mã lặp đầu tiên theo thứ tự nhận, hoặc -1 nếu mọi mã khác nhau. Chỉ duyệt một lượt.~Line one gives 0–1000 samples. Line two lists nonnegative IDs. First detect any duplicate. Then return the first repeated ID in arrival order, or -1 for distinct inputs. Make one pass.",
    ["5\n9 4 4 9 8","3\n4 5 6","2\n0 0"],
    {"Samples":"thực hiện first cho dữ liệu đã nhập~implements first for the submitted data"},
    {"Main.java":"import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Scanner in = new Scanner(System.in);\n        int[] values = new int[in.nextInt()];\n        for (int i = 0; i < values.length; i++) {\n            values[i] = in.nextInt();\n        }\n        System.out.println(Samples.first(values));\n    }\n}","Samples.java":"final class Samples {\n    static int first(int[] values) throws Exception {\n        //>> return -1;\n        var seen = new java.util.HashSet<Integer>();\n        for (int value : values) {\n            if (!seen.add(value)) {\n                return value;\n            }\n        }\n        return -1;\n        //<<\n    }\n}"},
    ["Samples","return value;","return values[0];"],
    "Mã 9 đến trước nhưng mã 4 lặp ngay ở lượt thứ ba. Kết quả là 4.~ID 9 arrives first, but 4 repeats on arrival three. The answer is 4.",
    ["Xác định thời điểm phát hiện trùng.~Identify when a duplicate becomes detectable.","Lưu mã đã đi qua.~Store IDs already visited.","Dừng ngay khi thêm thất bại.~Stop on the first failed insertion.","Lượt thứ ba gặp lại 4 trong seen.~Arrival three finds 4 already in seen."],
    "Trả phần tử đầu tiên làm sai ca 9 và 4.~Returning the first element fails on 9 and 4.",
    "Dùng BitSet nếu mã nhỏ và miền mã biết trước.~Use a BitSet for a small known ID range.",
    "Không sắp xếp mảng vì sẽ mất thứ tự nhận.~Sorting would destroy arrival order.",
    {extra:["Tôi hỏi lại liệu cần mã xuất hiện sớm nhất hay mã lặp sớm nhất. Với 9, 4, 4, 9, hai cách hiểu cho hai kết quả khác nhau. Tôi duyệt từ trái sang phải. Tập seen giữ đúng các mã đã đi qua. add trả false khi mã đã nằm trong tập, nên tại lần thất bại đầu tiên tôi có thể trả ngay. Nếu đi hết thì không có trùng. Chi phí trung bình tuyến tính và bộ nhớ tăng theo số mã khác nhau đã thấy.~I clarify whether we want the earliest initial appearance or the earliest repeated arrival. The sequence 9, 4, 4, 9 distinguishes them. I scan left to right, keeping exactly the IDs already visited in seen. A failed add means this ID has appeared before, so the first failure is the answer. Reaching the end means no duplicate. Expected time is linear and space grows with distinct IDs visited.","Dữ liệu rỗng? Trả -1.~Empty input? Return -1.","Mã âm? Đổi kiểu trả để tránh trùng giá trị báo thiếu.~Negative IDs? Use an optional result.","Dữ liệu lớn? Cân nhắc tập trên đĩa nếu phải trả chính xác.~Large inputs? Consider disk-backed sets for exact results."]}),
]);
