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
Tú nhận ảnh động cho bảng quảng cáo. Có tệp mang đuôi gif nhưng chứa văn bản. Cô muốn xem bộ nhận dạng dựa vào đâu.|Tu accepts animations for an ad board. Some gif files contain text. She checks how the detector works.
prefix mô phỏng phần đầu tệp bằng chữ ASCII.|prefix simulates the first bytes as ASCII.
Theo startswith rồi ghi ba chuỗi \`JSON\` từ \`GET /kind\`.|Trace startswith and record three \`JSON\` strings from \`GET /kind\`.
Hàm có đọc tên tệp không?|Does the function see a filename?
Chữ hoa có quan trọng không?|Does case matter?
GIF89a có tiền tố đúng nên trả gif. plain và gif8 đều nhận unknown.|GIF89a starts correctly and returns gif. plain and gif8 give unknown.
Tin đuôi tệp trông dễ hơn. Bảng của Tú sẽ cố phát cả tệp văn bản.|Trusting the extension seems easier. Tu's board could try to play text.
Bốn chữ chỉ là mô phỏng. Máy thật cần giải mã ảnh và kiểm kích thước sau giải nén.|Four characters are a simulation. Real services decode images and check expanded size.
Bạn chọn gif cho gif8 vì đọc giống nhau. Python phân biệt hoa thường.|You accept gif8 because it looks similar. Python checks case.
Bạn đòi đúng bốn chữ vì thấy GIF8. Hàm chỉ xét đầu chuỗi.|You require four exact letters. The function checks a prefix.`, {sample:"GET /kind?prefix=GIF89a"}),
  exercise("Trần bản ghi|Record limit", save, cases, [["size > 4","size >= 4"],["len(chunk.encode())","len(chunk)"],["size += len(chunk.encode())","size = size + len(chunk.encode())"]], `
Tâm lưu ghi âm đã chuyển thành chữ. Một bản ghi dài lấp hết bộ nhớ thiết bị. Anh muốn dừng ngay khi bản mới vượt trần.|Tam stores audio transcripts. One large record filled the device. He wants uploads stopped at the limit.
Upload có name và chunks là danh sách chuỗi. files giả lập kho tệp.|Upload has name and a list of strings called chunks. files simulates storage.
Viết \`POST /store\` nhận Upload.~Cộng số byte UTF-8 từng mẩu. Nếu vượt 4, dừng và trả 413 với \`{"detail": "large"}\` mà không ghi tệp.~Nếu đủ chỗ, lưu chuỗi nối vào files theo tên và trả 200 với \`{"size": 4}\` cho bốn byte.|Write \`POST /store\` for Upload.~Count UTF-8 bytes per chunk. Stop above four \`with\` 413 and \`{"detail": "large"}\` without writing.~Otherwise save the joined text by name in files and return 200 \`with\` \`{"size": 4}\` for four bytes.
Đếm chữ hay byte?|Characters or bytes?
Hãy kiểm trần trong vòng lặp.|Check the limit inside the loop.
Mẩu ab cộng hai byte. Mẩu cd đưa tổng lên bốn nên hàm lưu abcd và trả 200.|ab adds two bytes. cd brings the total to four, so the handler saves abcd and returns 200.
Đếm ký tự hợp lý với chữ thường. Chữ é chiếm hai byte nên máy có thể nhận quá trần.|Character counts seem fine for ASCII. é takes two bytes and can exceed the limit.
\`JSON\` đã được đọc hết trong bài. Máy thật cần giới hạn khi nhận thân và dọn tệp tạm nếu bị ngắt.|The lab already reads all \`JSON\`. A real server must limit incoming bytes and clean up partial files.
Bạn từ chối đúng bốn vì đã chạm trần. Bốn byte vẫn hợp lệ.|You reject four at the limit. Four bytes are valid.
Bạn ghi từng mẩu để tiết kiệm RAM. Lỗi sẽ để lại tệp dở.|You write each chunk to save RAM. Failure leaves an incomplete file.`, {sample:send(["ab","cd"])}),
  fix("Tên trên kho|Storage key", names, [get("/name/1?original=a.gif",{key:"photo-1.gif"}),get("/name/2?original=a.gif",{key:"photo-2.gif"}),get("/name/3?original=other",{key:"photo-3.gif"})], [["f\"photo-{index}.gif\"","original"],["{index}","1"],["f\"photo-{index}.gif\"","'photo-{}.gif'.format(index)"]], `
Diễm lưu ảnh các mẫu gạch. Hai khách đặt cùng tên tệp. Ảnh mới ghi đè mẫu cũ.|Diem stores tile photos. Two customers use the same filename. One image replaces the other.
name nhận index do kho cấp và original do khách gửi.|name gets a store-assigned index and a client filename.
Sửa \`GET /name/{index}\` nhận mã nguyên và query original dạng chuỗi.~Trả 200 với \`{"key": "photo-2.gif"}\` cho mã 2, bỏ qua original.|Fix \`GET /name/{index}\` \`with\` integer ID and string query original.~Return 200 \`with\` \`{"key": "photo-2.gif"}\` for ID 2, ignoring original.
Tên nào do kho kiểm soát?|Which name does the store control?
Hãy ghép index với phần cố định.|Join index with fixed text.
Kho đưa mã 2 vào tên mới. Hàm trả photo-2.gif dù khách gửi a.gif.|The store inserts ID 2 into a new name. The reply uses photo-2.gif even for a.gif.
Giữ tên khách giúp dễ tìm ảnh. Nhưng hai ảnh cùng tên khiến mẫu đầu biến mất.|Client names look convenient. Matching names erase the first image.
Kho thật có thể cấp mã ngẫu nhiên và URL tải lên có hạn. Bài chỉ tạo tên, chưa cấp quyền ghi.|Storage can issue random keys and expiring upload URLs. This exercise only builds a name.
Bạn giữ đuôi do khách khai. Kho đã chọn gif.|You keep the client suffix. The store requires gif.
Bạn dùng số 1 vì mẫu đầu đúng. Mọi ảnh sẽ dùng cùng tên.|You hard-code 1 for the first example. All photos share that name.`)
]);
