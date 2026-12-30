import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const data = `from pydantic import BaseModel

class Upload(BaseModel):
    name: str
    chunks: list[str]

files = {}
`;
const save = data + `@app.post("/store")
def store(form: Upload):
    size = 0
    for chunk in form.chunks:
        size += len(chunk.encode())
        if size > 4:
            raise HTTPException(413, "large")
    files[form.name] = "".join(form.chunks)
    return {"size": size}
`;
const send = chunks => 'POST /store ' + JSON.stringify({name:"a",chunks});
const large = send(["abc","de"]);
const cases = [[send(["ab","cd"]),[200,{size:4}]],error(large,413,"large"),["files",{},'client.post("/store",json={"name":"a","chunks":["abc","de"]})'],[send(["é"]),[200,{size:2}]]];
const kind = `@app.get("/kind")
def kind(prefix: str):
    if prefix.startswith("GIF8"):
        return "gif"
    return "unknown"
`;
const names = `@app.get("/name/{index}")
def name(index: int, original: str):
    return {"key": f"photo-{index}.gif"}
`;
export default lesson("fa-8-5-upload-tep", "8.5 — File uploads: UploadFile, size limits, streaming large files and presigned URLs", [
  read("Chữ đầu tệp|File signature", kind, [number("/kind?prefix=GIF89a","gif"),number("/kind?prefix=plain","unknown"),number("/kind?prefix=gif8","unknown")], `
Tú nhận ảnh động cho bảng quảng cáo. Một khách gửi tệp có đuôi GIF nhưng máy phát chỉ hiện chữ. Cô muốn biết bộ nhận dạng kiểm phần đầu tệp ra sao trước khi chuyển cho máy phát.|Tu receives animations for an advertising board. One file ends in GIF but displays plain text. She traces the first check before a file reaches the player.
\`prefix\` mô phỏng các byte đầu dưới dạng chữ ASCII. Hàm \`kind\` chỉ kiểm tiền tố \`GIF8\`.|The text in \`prefix\` stands in for the first bytes. The detector checks only for \`GIF8\`.
So từng chuỗi với tiền tố trong \`kind\` và ghi chuỗi JSON của mỗi lượt \`GET /kind\`.|Compare each input with the prefix in \`kind\`. Record the JSON string returned by each call.
Hàm có biết tên tệp không?|Does the function see a filename?
\`startswith\` có phân biệt chữ hoa và chữ thường không?|Does \`startswith\` distinguish case?
\`GIF89a\` bắt đầu đúng bốn chữ nên hàm trả \`gif\`. Chuỗi \`plain\` không khớp và \`gif8\` khác kiểu chữ, nên cả hai nhận \`unknown\`.|The first four characters of \`GIF89a\` match, giving \`gif\`. Neither \`plain\` nor lowercase \`gif8\` matches, so both return \`unknown\`.
Tin đuôi tệp có vẻ hợp lý vì máy ảnh thường đặt tên đúng. Khi khách đổi tên tệp văn bản, bảng của Tú sẽ cố phát nội dung không đọc được.|Extensions usually look reliable on camera files. A renamed text file would send the player data it cannot decode.
Bốn chữ chỉ đủ sàng lọc sơ bộ. Máy thật còn cần giải mã ảnh và giới hạn kích thước sau giải nén trước khi đưa lên bảng.|Four characters are a first check only. A real service decodes the image and limits its expanded size before display.
Bạn chọn \`gif\` cho \`gif8\` vì đọc giống nhau. Python so từng ký tự.|You accept lowercase because it sounds the same. Python compares characters exactly.
Bạn đòi đúng bốn chữ vì thấy \`GIF8\`. Hàm vẫn nhận chuỗi dài hơn.|You require exactly four characters. A longer string can match too.`, {sample:"GET /kind?prefix=GIF89a"}),
  exercise("Trần bản ghi|Record limit", save, cases, [["size > 4","size >= 4"],["len(chunk.encode())","len(chunk)"],["size += len(chunk.encode())","size = size + len(chunk.encode())"]], `
Tâm lưu bản chép lời trên máy ghi âm của đoàn khảo sát. Một bản quá dài từng chiếm hết chỗ khiến người sau không lưu được phỏng vấn. Anh muốn máy từ chối ngay khi tổng dữ liệu vượt mức cho phép.|Tam stores transcripts on a field recorder. One long interview filled the device and the next recording could not be saved. He needs a limit on the combined size of incoming pieces.
\`Upload\` chứa tên \`name\` và danh sách chuỗi \`chunks\`. Từ điển \`files\` giả lập kho lưu bản hoàn chỉnh theo tên.|The supplied \`Upload\` model holds a name and text chunks. The dictionary \`files\` represents storage for completed transcripts.
Viết \`store\` cho \`POST /store\` nhận JSON theo \`Upload\`.~Cộng số byte UTF-8 của từng mẩu. Ngay khi vượt 4 byte, trả 413 với \`{"detail": "large"}\` và giữ nguyên \`files\`.~Nếu vừa đủ hoặc nhỏ hơn, nối nguyên văn các mẩu, lưu theo tên và trả 200 với \`{"size": 4}\` cho bản dài bốn byte.|Implement \`POST /store\` for the \`Upload\` JSON body.~Count UTF-8 bytes as you go. Above four bytes return 413 with \`{"detail": "large"}\` without changing \`files\`.~Otherwise join the pieces without separators, save by name and return 200 with \`{"size": 4}\` for a four-byte transcript.
Chữ \`é\` chiếm mấy byte khi mã hóa UTF-8?|How many bytes does \`é\` take in UTF-8?
Hãy kiểm tổng sau mỗi lần cộng và chỉ ghi kho khi đã qua hết các mẩu.|Check the running total after each addition. Write only after all pieces pass.
Mẩu \`ab\` đưa tổng lên 2, rồi \`cd\` đưa lên 4. Hàm lưu \`abcd\` vì đúng trần vẫn được phép. Với \`abc\` và \`de\`, tổng lên 5 nên hàm dừng trước khi ghi.|The first pair reaches four bytes exactly, so the handler saves \`abcd\`. The second pair reaches five bytes at the second chunk. The function returns 413 before touching storage.
Đếm ký tự cho đúng kết quả với chữ ASCII. Khi bản ghi có dấu, một chữ có thể chiếm nhiều byte khiến Tâm nhận tệp lớn hơn dự tính.|Counting characters works on ASCII samples. Accented text can occupy more bytes than expected and push a transcript over the limit.
Ở đây FastAPI đã đọc cả JSON trước khi gọi hàm. Với tệp lớn, nhóm phải đặt trần ngay khi nhận thân yêu cầu và dọn tệp tạm nếu kết nối đứt.|FastAPI has already read the JSON in this exercise. A real upload needs a limit during reception and cleanup of temporary files on disconnect.
Bạn từ chối đúng bốn byte vì đã chạm trần. Chỉ giá trị lớn hơn mới bị chặn.|You reject exactly four bytes. Only larger inputs fail.
Bạn ghi từng mẩu để tiết kiệm bộ nhớ. Lượt lỗi sẽ để lại bản dở.|You write chunks as they arrive. A failed upload would leave a partial file.`, {sample:send(["ab","cd"])}),
  fix("Tên trên kho|Storage key", names, [get("/name/1?original=a.gif",{key:"photo-1.gif"}),get("/name/2?original=a.gif",{key:"photo-2.gif"}),get("/name/3?original=other",{key:"photo-3.gif"})], [["f\"photo-{index}.gif\"","original"],["{index}","1"],["f\"photo-{index}.gif\"","'photo-{}.gif'.format(index)"]], `
Diễm chụp mẫu gạch cho hai khách cùng ngày. Cả hai máy ảnh đều đặt tên \`a.gif\` nên ảnh sau ghi đè ảnh trước. Diễm đã có mã riêng cho từng ảnh và muốn kho dùng mã đó để đặt tên.|Two cameras send Diem images named \`a.gif\`. The second overwrites the first customer's tile sample. The store already assigns each image a number that could keep them apart.
\`name\` nhận \`index\` do kho cấp và \`original\` do khách gửi. Bản cũ trả thẳng tên gốc.|The handler receives a store-assigned \`index\` and a client filename in \`original\`. It currently returns the original name.
Sửa \`GET /name/{index}\` nhận mã nguyên và query \`original\` dạng chuỗi.~Trả 200 với trường \`key\` theo mẫu \`photo-{index}.gif\`, chẳng hạn \`{"key": "photo-2.gif"}\` cho mã 2. Tên gốc không ảnh hưởng kết quả.|Fix \`GET /name/{index}\` with an integer ID and string query \`original\`.~Return 200 with a \`key\` of the form \`photo-{index}.gif\`. ID 2 gives \`{"key": "photo-2.gif"}\` regardless of the original name.
Giá trị nào khác nhau giữa hai bức ảnh?|Which value differs between the two images?
Hãy ghép mã vào giữa phần đầu và phần đuôi cố định.|Place the ID between a fixed prefix and suffix.
FastAPI chuyển mã trên đường dẫn thành số 2. Hàm đưa số ấy vào chuỗi rồi trả \`photo-2.gif\`. Lượt có mã 1 nhận tên riêng dù cả hai khách cùng gửi \`a.gif\`.|FastAPI parses the path ID as 2. The handler inserts it into the filename and returns \`photo-2.gif\`. The first customer gets a different key despite using the same original name.
Giữ nguyên tên gốc giúp khách dễ tìm ảnh. Nhưng nếu dùng nó làm khóa lưu trữ, Diễm sẽ mất mẫu đầu khi có hai tên trùng nhau.|Original names are useful for display. Using one as the storage key lets the second upload erase the first.
Kho thật cần bảo đảm mã không bị cấp trùng. Nếu khách tải trực tiếp, dịch vụ có thể cấp URL có hạn chỉ cho phép ghi đúng khóa đã chọn.|Production storage needs unique IDs. For direct uploads, a short-lived URL can authorize writes to just the assigned key.
Bạn giữ đuôi khách khai vì tên gốc có sẵn. Quy ước của kho luôn dùng \`.gif\`.|You keep the submitted suffix. The store requires \`.gif\`.
Bạn cố định số 1 vì mẫu đầu chạy đúng. Lượt sau sẽ dùng lại cùng tên.|You hard-code the first ID. Later uploads collide again.`)
]);
