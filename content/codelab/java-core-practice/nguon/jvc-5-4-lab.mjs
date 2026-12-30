import { moduleOf } from './_chung.mjs';
import { exercise as ex } from './_mau.mjs';
export default moduleOf(import.meta.url, '5.4 Lab · Nhật ký nhị phân', 'Lab · Nhật ký nhị phân', [

  ex("lab",
    85,
    "Nhật ký gói tin~Packet journal",
    "Nhóm vận hành lưu mã sự kiện trước khi chuyển dữ liệu. Một lần ghi bị ngắt để lại khung thiếu, khiến tiến trình đọc lại mất cả các sự kiện hợp lệ.~Operations stores event IDs before forwarding. An interrupted write leaves a partial frame that breaks replay of earlier records.",
    "Ở bước 1, bạn ghi mỗi số nguyên kiểu int thành bốn byte, bắt đầu từ byte cao nhất. Bước 2 đọc lại tệp bằng FileChannel, dừng khi còn dưới bốn byte. Bước 3 in danh sách số và số byte dư. Nhập 0–50 số nguyên, sau đó dấu / và 0–3 byte dư từ 0 đến 255. Main tạo tệp trong thư mục chạy và dọn sau khi dùng.~First encode each int in four big-endian bytes. Replay with FileChannel, stopping with fewer than four bytes remaining. Print the list and trailing byte count. Enter 0–50 integers, slash and 0–3 trailing bytes from 0 to 255. Main creates and cleans up a file in the working directory.",
    ["3 -2 / 1 2","/ 9","0 1 /","2147483647 -2147483648 / 0 1 2"],
    {"Journal":"ghi dữ liệu~writes data","Replay":"đọc khung~reads frames","Result":"lưu kết quả~holds results"},
    {
"Main.java":`import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) throws Exception {
        Path path = Files.createTempFile(Path.of("."), "events", ".bin");
        try {
            Journal.write(path, new Scanner(System.in));
            Result result = Replay.read(path);
            System.out.println(result.values());
            System.out.println(result.trailing());
        } finally {
            Files.deleteIfExists(path);
        }
    }
}`,
"Journal.java":`import java.io.DataOutputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Scanner;

final class Journal {
    static void write(Path path, Scanner input) throws IOException {
        try (var out = new DataOutputStream(Files.newOutputStream(path))) {
            //>> // TODO
            while (input.hasNextInt()) out.writeInt(input.nextInt());
            input.next();
            while (input.hasNextInt()) out.writeByte(input.nextInt());
            //<<
        }
    }
}`,
"Replay.java":`import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.channels.FileChannel;
import java.nio.file.Path;
import java.util.ArrayList;

final class Replay {
    static Result read(Path path) throws IOException {
        //>> return new Result(java.util.List.of(), 0);
        var buffer = ByteBuffer.allocate(204);
        try (var channel = FileChannel.open(path)) {
            while (channel.read(buffer) != -1) {
                // Input is bounded below capacity.
            }
        }
        buffer.flip();
        var values = new ArrayList<Integer>();
        while (buffer.remaining() >= 4) values.add(buffer.getInt());
        return new Result(values, buffer.remaining());
        //<<
    }
}`,
"Result.java":`import java.util.List;

record Result(List<Integer> values, int trailing) {}`
},
    ["Replay","buffer.remaining() >= 4","buffer.remaining() > 4"],
    "Hai số hoàn chỉnh được giữ. Hai byte cuối chưa đủ cho số thứ ba.~Two complete integers survive. Two bytes remain for an incomplete third frame.",
    ["Ghi mỗi số bằng DataOutputStream. writeInt dùng thứ tự byte lớn trước.~Use DataOutputStream.writeInt for big-endian encoding.","Đọc cho tới hết tệp vì một lần read không bảo đảm đủ dữ liệu.~Read through EOF because a single read may be short.","Chuyển sang đọc bằng flip rồi lấy từng nhóm bốn byte.~Flip into read mode and consume groups of four bytes.","Sau hai getInt, position là 8 và limit là 10. remaining trả 2.~After two getInt calls, position is 8 and limit is 10. remaining returns 2."],
    "Điều kiện lớn hơn 4 bỏ số cuối khi tệp vừa khít ở ca thứ ba.~A strict comparison drops the final int in case three.",
    "Dùng bộ đệm nhỏ và compact cho tệp lớn, cần giữ phần khung dở.~Use a smaller buffer and compact for large files, preserving partial frames.",
    "Không đọc vượt phần đã ghi. Tệp tối đa 203 byte.~Do not read beyond written data. Files are at most 203 bytes."),

]);
