/** Chương 12, Lab 12. Bộ chấm thử từ hai phía bằng _du-lieu/thu-lab.py 12: hai lời giải, và các bản vá nửa vời. */
import fs from 'node:fs';
import { bai, h, p, ul, ol, bang, bay, kexau, chay, o, ma, phaiRa } from './_chung.mjs';
import { CUA_MO } from './s12-tu-tan-cong-b.mjs';

const LG = (t) => fs.readFileSync(new URL(`./_du-lieu/lab12/a/${t}`, import.meta.url), 'utf8');
const SO_LOI = (fs.readFileSync(new URL('./_du-lieu/lab12/loi.py', import.meta.url), 'utf8').match(/^ {2}\("[ab]"/gm) ?? []).length;
const KHO = ['world.py', 'stock.py', 'house.py', 'check_lab12.py'];
const XONG = chay({ id: '12-5-sau', o: '12-5-house', co: KHO, tep: { 'main.py': LG('main.py') }, lenh: 'uv run check_lab12.py' });

const B5 = bai({
  so: '12.5', slug: 'fa-12-5-lab', ten: ['Lab 12: somebody else attacks your project', 'Lab 12: người khác tấn công dự án của bạn'],
  h2: ['Two houses, two keys', 'Hai ngôi nhà, hai chìa khoá'],
  moTa: 'Đổi dự án cho một người khác, hoặc tấn công ngôi nhà lạ có sẵn: 14 lỗ cài cố ý trong một ứng dụng vẫn chạy tốt. Tìm từ bên ngoài, viết báo cáo có bằng chứng, vá mà không làm hỏng việc gì, và mỗi lỗ một bài test giữ cho nó đóng.',
  lead: ['Nobody finds the mistakes in his own letter. You read what you meant, not what stands there. With your own API it is the same: you know which button to press, so you never press another one. That is why the best test of this course is a person who does not know your code and has an afternoon’s time.', 'Chẳng ai tự tìm ra lỗi trong lá thư của mình. Bạn đọc điều bạn định viết, không đọc điều đang nằm trên giấy. Với API của mình cũng vậy: bạn biết phải bấm nút nào nên chẳng bao giờ bấm nút khác. Vì thế bài kiểm tra tốt nhất của khoá này là một người không biết mã của bạn và rảnh một buổi chiều.'],
  khoi: [
    h('1. With a partner', '1. Nếu có bạn cùng làm'),
    p('Exchange your projects from Chapter 11. First comes one sheet of paper with these five lines, and both sign. That sounds exaggerated between friends. In a company it is the difference between a security test and a crime, so practise it once:', 'Đổi cho nhau dự án Chương 11. Việc đầu tiên là một tờ giấy có năm dòng này, và cả hai cùng ký. Giữa bạn bè thì nghe hơi quá. Ở công ty, nó là ranh giới giữa kiểm thử bảo mật và phạm pháp, nên tập một lần cho quen:'),
    ol(['**What:** this folder, this commit.', '**Cái gì:** thư mục này, commit này.'],
      ['**Where:** on the attacker’s own machine, `127.0.0.1`, with invented data.', '**Ở đâu:** trên máy của người tấn công, `127.0.0.1`, với dữ liệu bịa.'],
      ['**From when to when:** Saturday, 14:00 to 17:00.', '**Từ mấy giờ tới mấy giờ:** thứ Bảy, 14:00 tới 17:00.'],
      ['**What not:** no attack that only makes it slow (that is Chapter 13), nothing outside of this folder.', '**Không làm gì:** không tấn công kiểu chỉ làm cho chậm (đó là Chương 13), không đụng gì ngoài thư mục này.'],
      ['**Who learns of it:** the report goes to the owner and to nobody else until everything is closed.', '**Ai được biết:** báo cáo đưa cho chủ nhà, và không cho ai khác cho tới khi vá xong hết.']),
    h('2. Alone: the strange house', '2. Nếu làm một mình: ngôi nhà lạ'),
    p('In your project folder lies `house.py`: a small parcel service that somebody else has written, a good 200 lines, one file. It works, customers are satisfied, and it has fourteen holes. All fourteen have occurred in this course. A new folder, `uv run fresh.py 12-5-house`, and the number before the repair:', 'Trong thư mục dự án có sẵn `house.py`: một dịch vụ gửi hàng nhỏ do người khác viết, hơn 200 dòng, một tệp. Nó chạy, khách hài lòng, và nó có mười bốn lỗ. Cả mười bốn đều đã gặp trong khoá này. Tạo thư mục mới, `uv run fresh.py 12-5-house`, rồi lấy con số trước khi vá:'),
    chay({ id: '12-5-truoc', o: '12-5-house', co: KHO, lenh: 'uv run check_lab12.py house' }),
    p('The marker does not say which ones. (The service that is broken from the outset is a present: two drivers both call their picture `door.jpg`.) **Do not read the code yet.** A stranger does not have it either. Begin outside, with the tool from Lesson 12.4:', 'Bộ chấm không nói là lỗ nào. (Việc bị hỏng ngay từ đầu là một món quà tặng thêm: hai tài xế cùng đặt tên ảnh là `door.jpg`.) **Khoan đọc mã.** Người lạ cũng đâu có mã. Bắt đầu từ bên ngoài, với công cụ ở Bài 12.4:'),
    chay({ id: '12-5-cua', o: '12-5-house', co: KHO, tep: { 'doors.py': CUA_MO }, lenh: 'uv run doors.py house' }),
    p('A 422 without a ticket means: the door has let me in and is only complaining about the form. Signing up and logging in have to be like that. And the last line?', 'Không có vé mà nhận 422 tức là: cửa đã cho tôi vào, chỉ chê tờ khai thôi. Đăng ký và đăng nhập thì phải như vậy. Còn dòng cuối cùng?'),
    p('Now start it (`uv run fastapi dev house.py`) and open `/docs`. Accounts: `c01@tradon.example` to `c04@tradon.example`, the manager `q01@tradon.example`, password `pretend-C01` and so on. `/v1/login` gives you a ticket for the header `Authorization: Bearer …`. For each route ask the questions of the chapter:', 'Giờ bật nó lên (`uv run fastapi dev house.py`) và mở `/docs`. Tài khoản: `c01@tradon.example` tới `c04@tradon.example`, quản lý là `q01@tradon.example`, mật khẩu `pretend-C01`, cứ thế. `/v1/login` đưa bạn một tấm vé cho header `Authorization: Bearer …`. Với mỗi đường, hãy hỏi những câu của chương này:'),
    ul(['What goes in that I may not decide? What comes out that I may not know? (12.1)', 'Có gì đi vào mà tôi không được quyền quyết? Có gì đi ra mà tôi không được biết? (12.1)'],
      ['Does a `\'` upset it? What happens with an unusual order? (12.2)', 'Một dấu `\'` có làm nó vấp không? Đổi thứ tự sắp xếp kỳ lạ thì sao? (12.2)'],
      ['Whose name does the file bear? Who opens this address? (12.3)', 'Tệp mang tên do ai đặt? Ai mở địa chỉ này? (12.3)'],
      ['Does the sentence differ, or the time? How often may I try? (12.4)', 'Câu trả lời có khác nhau không, hay thời gian khác nhau? Tôi được thử bao nhiêu lần? (12.4)'],
      ['And always: the same thing once more with the ticket of the neighbour. (5.5)', 'Và lúc nào cũng vậy: làm lại y hệt với tấm vé của người hàng xóm. (5.5)']),
    h('3. A find needs a proof', '3. Tìm ra thì phải có bằng chứng'),
    p('“The sorting seems insecure to me” is an opinion. A proof is a small program that somebody else can start and that shows the damage in two lines. Here is one, for a hole that you would have found anyway:', '“Tôi thấy chỗ sắp xếp có vẻ không an toàn” là một ý kiến. Bằng chứng là một chương trình nhỏ mà người khác bật lên được, và hai dòng là thấy thiệt hại. Đây là một cái, cho một lỗ mà đằng nào bạn cũng sẽ tìm ra:'),
    chay({ id: '12-5-chung', o: '12-5-house', co: KHO, tep: { 'proof.py': `
from fastapi.testclient import TestClient

from house import app

web = TestClient(app)


def log_in(who: str) -> dict:
    form = {"email": f"{who}@tradon.example", "password": f"pretend-{who.upper()}"}
    ticket = web.post("/v1/login", json=form).json()["ticket"]
    return {"Authorization": f"Bearer {ticket}"}


an, binh = log_in("c01"), log_in("c02")
path = "/v1/parcels/" + web.get("/v1/parcels", headers=binh).json()[0]["code"]
print("Binh sees:   ", web.get(path, headers=binh).json()["address"])
print("An may read: ", web.get(path, headers=an).status_code)
answer = web.patch(path, headers=an, json={"address": "1 An's own door"})
print("An may write:", answer.status_code)
print("Binh sees:   ", web.get(path, headers=binh).json()["address"])
` }, lenh: 'uv run proof.py' }),
    p('In the report each find becomes one block. Short, so that somebody reads it on Monday morning:', 'Trong báo cáo, mỗi phát hiện thành một khối. Ngắn thôi, để sáng thứ Hai có người chịu đọc:'),
    ma('text', `
⟦3. A customer can redirect the parcels of other customers        SEVERE|||3. Khách này đổi được địa chỉ đơn của khách khác           NẶNG⟧
   ⟦What    PATCH /v1/parcels/{code} does not ask who the owner is.|||Cái gì        PATCH /v1/parcels/{code} không hỏi ai là chủ đơn.⟧
   ⟦Who     Anybody with an account; accounts are free.|||Ai            Bất kỳ ai có tài khoản; mà tài khoản thì miễn phí.⟧
   ⟦Damage  Parcels go to a strange door. Codes are consecutive: all of them.|||Thiệt hại     Hàng đi tới nhà lạ. Mã liên tiếp nhau, nên đơn nào cũng dính.⟧
   ⟦Proof   uv run proof.py|||Bằng chứng    uv run proof.py⟧
   ⟦Repair  The same question as in GET: sender = me, otherwise 404.|||Cách vá       Hỏi đúng câu mà GET đã hỏi: sender = me, không phải thì 404.⟧
   ⟦Test    test_a_neighbour_cannot_change_my_address|||Bài test      test_a_neighbour_cannot_change_my_address⟧
`, 'report.md'),
    p('How severe? Two questions are enough for the beginning: **who** can do it (anybody, anybody with an account, only somebody inside) and **what** is gone afterwards (money and other people’s data, or only a detail). Anybody and other people’s data: today. Somebody inside and a detail: next month.', 'Nặng cỡ nào? Lúc đầu chỉ cần hai câu hỏi: **ai** làm được (ai cũng được, ai có tài khoản cũng được, chỉ người trong nhà) và sau đó **mất** gì (tiền và dữ liệu của người khác, hay chỉ một chi tiết). Ai cũng làm được mà mất dữ liệu người khác: sửa hôm nay. Người trong nhà mới làm được mà chỉ lộ một chi tiết: tháng sau.'),
    h('4. Repair, and what must go on working', '4. Vá, và những việc phải tiếp tục chạy'),
    p('Now read the code, copy `house.py` to `main.py` and repair the copy. Closing a door by walling up the house is easy, so the marker also checks the services. This has to stay as it is:', 'Giờ mới đọc mã, chép `house.py` thành `main.py` rồi vá trên bản chép. Bịt cửa bằng cách xây kín cả nhà thì dễ, nên bộ chấm kiểm cả các dịch vụ. Những điều này phải giữ nguyên:'),
    bang([['What', 'Việc'], ['Stays', 'Giữ nguyên'], ['New', 'Điều mới']],
      [['signing up, logging in', 'đăng ký, đăng nhập'], ['201 with `id`, `name`, `email`; 200 with `ticket`; the accounts from above', '201 kèm `id`, `name`, `email`; 200 kèm `ticket`; các tài khoản ở trên'], ['one sentence and one duration for each wrong login. O’Hara may keep her name.', 'đăng nhập sai thì chỉ một câu và một khoảng thời gian. O’Hara vẫn được giữ tên mình.']],
      ['`GET /v1/parcels`', ['my parcels with `code`, `status`, `promised`, `fee`; `?status=`; `?sort=` with `code` (if nothing is said), `fee` or `promised`', 'đơn của tôi với `code`, `status`, `promised`, `fee`; `?status=`; `?sort=` nhận `code` (khi không nói gì), `fee` hoặc `promised`'], ['anything else in `sort`: 422', 'thứ khác trong `sort`: 422']],
      ['`GET`, `PATCH /v1/parcels/{code}`', ['`code`, `receiver`, `address`, `status`, `promised`, `fee`; the address can be changed', '`code`, `receiver`, `address`, `status`, `promised`, `fee`; đổi được địa chỉ'], ['only for the owner, no other fields', 'chỉ cho chủ đơn, không trường nào khác']],
      ['`/v1/photos`', ['201 with `name`; under this name the photo comes back; `PHOTOS` names the folder', '201 kèm `name`; gọi đúng tên ấy thì ảnh trở ra; `PHOTOS` là tên thư mục'], ['two pictures with the same name are two pictures', 'hai ảnh cùng tên vẫn là hai ảnh']],
      ['`…/pickup`', ['403 for a wrong PIN, 204 for the right one', 'sai PIN thì 403, đúng thì 204'], ['after five wrong ones for a parcel, no matter from whom, even the right one is refused with 423', 'một đơn bị thử sai năm lần, bất kể ai thử, thì PIN đúng cũng bị từ chối bằng 423']],
      ['`/v1/webhook/test`', ['`code` with the status of the partner; calls through `get_web`', '`code` là mã trạng thái của đối tác; gọi qua `get_web`'], ['only `https://hooks.tradon.example/…`, no redirects', 'chỉ `https://hooks.tradon.example/…`, không đi theo redirect']],
      ['`/v1/export`', ['for the manager, with the PIN', 'cho quản lý, có PIN'], ['', '']]),
    bang([['What', 'Phần'], ['Points', 'Điểm']], [['fourteen holes, 5 points for each closed one', 'mười bốn lỗ, đóng được lỗ nào thì 5 điểm'], '70'], [['six services, 5 points for each that works', 'sáu dịch vụ, việc nào chạy được thì 5 điểm'], '30']),
    phaiRa(XONG),
    p(`The marker itself was tried out from two sides: two solutions of different build reach 100, and ${SO_LOI} half repairs all lose points, among them \`replace("../", "")\`, counting the PIN per caller and the forbidden list for \`127.0.0.1\`. That proves only that it finds **these**. Zero open holes means: the fourteen are closed, not: the house is safe.`, `Chính bộ chấm cũng đã được thử từ hai phía: hai lời giải dựng khác kiểu đều đạt 100, và ${SO_LOI} bản vá nửa vời đều mất điểm, trong đó có \`replace("../", "")\`, đếm PIN theo người gọi, và danh sách cấm \`127.0.0.1\`. Điều đó chỉ chứng minh nó tìm ra **những cái này**. Không còn lỗ nào hở nghĩa là: mười bốn lỗ đã đóng, không phải là: ngôi nhà đã an toàn.`),
    h('5. So that it stays closed', '5. Để nó đóng luôn'),
    p('Three months later somebody “tidies up” and the hole is back. So each proof turns into a test, with a name that tells the story. It must have been red once: run it against `house` first.', 'Ba tháng sau có người “dọn mã” và cái lỗ quay lại. Vậy mỗi bằng chứng biến thành một bài test, tên nó kể lại câu chuyện. Nó phải từng đỏ một lần: hãy chạy nó với `house` trước.'),
    ma('python', `
def test_a_neighbour_cannot_change_my_address(an, binh):
    path = "/v1/parcels/" + binh.get("/v1/parcels").json()[0]["code"]
    before = binh.get(path).json()
    answer = an.patch(path, json={"address": "1 An's own door"})
    assert answer.status_code == 404
    assert binh.get(path).json() == before
`, 'test_holes.py'),
    bay(['the repair in the wrong layer', 'vá nhầm tầng'], 'The most frequent wrong repair is one that is not in this file at all: “the app does not show the button any more”, “Nginx blocks `..`”, “nobody knows the address”. Everything in front of your code can be walked around. The rule belongs where the data are.', 'Cách vá sai hay gặp nhất thậm chí không nằm trong tệp này: “app không hiện cái nút đó nữa”, “Nginx chặn `..` rồi”, “có ai biết địa chỉ đâu”. Thứ gì đứng trước mã của bạn thì đều đi vòng qua được. Luật phải nằm ở nơi có dữ liệu.'),
    kexau('He reads your repair. The commit is called “fix SQL injection in sort”, it is public, and until everybody has installed the new version it is a set of instructions. And he takes the hint: where there was one, he looks for its sister. Sorting in the parcels is closed? Then he tries sorting in the invoices.\nDefence: first roll out, then tell. And with every find ask the second question: where else do we do it like that? One `grep` for the same pattern through the whole project belongs to each repair, and the answer belongs into the report.', 'Hắn đọc bản vá của bạn. Commit ghi “fix SQL injection in sort”, công khai, và cho tới khi mọi nơi đều cài bản mới thì đó là một tờ hướng dẫn sử dụng. Rồi hắn suy ra: chỗ này có một lỗ thì chỗ khác có em của nó. Sắp xếp đơn hàng vá rồi à? Vậy hắn thử sắp xếp hoá đơn.\nCách phòng: đưa bản mới lên trước, kể sau. Và với mỗi phát hiện, hỏi câu thứ hai: còn chỗ nào mình cũng làm như vậy? Mỗi lần vá phải kèm một lần `grep` đúng kiểu mã ấy trên cả dự án, và câu trả lời được ghi vào báo cáo.'),
    o('**The way into the profession.** Such reports are a job, and they are a good piece of work to show. But only for your own project, for this house, or with a “yes” in writing. A report about a real shop that nobody asked you for is, in the best case, an awkward telephone call.', '**Đường vào nghề.** Viết báo cáo kiểu này là một nghề, và là một thứ đáng đem khoe. Nhưng chỉ khi nó nói về dự án của bạn, về ngôi nhà này, hoặc khi đã có chữ “đồng ý” bằng văn bản. Báo cáo về một cửa hàng thật mà không ai nhờ bạn thì, may lắm, cũng là một cuộc điện thoại khó xử.', 'warn'),
  ],
  lab: { phut: 240, viec: [
    ['One hour from outside, without reading the code. Write down each find with a proof.', 'Một tiếng từ bên ngoài, không đọc mã. Phát hiện nào cũng ghi lại kèm bằng chứng.'],
    ['Half an hour with the code. What did you find now that you did not see from outside?', 'Nửa tiếng có mã trong tay. Giờ bạn tìm thêm được gì mà từ ngoài không thấy?'],
    ['The report: one block per find, the most severe first. Only then `uv run check_lab12.py house --show` and compare: how many of the 14 did you have? This number is yours; note it with the date.', 'Báo cáo: mỗi phát hiện một khối, nặng nhất đứng trước. Xong rồi mới chạy `uv run check_lab12.py house --show` và so: trong 14 lỗ bạn tìm được mấy? Con số này là của bạn; ghi lại kèm ngày.'],
    ['Repair `main.py` until the marker says 100. For at least five holes a test that is red against `house` and green against `main`.', 'Vá `main.py` tới khi bộ chấm ghi 100. Với ít nhất năm lỗ, viết một bài test đỏ khi chạy với `house` và xanh khi chạy với `main`.'],
    ['Then your project from Chapter 11: the same hour, best of all with somebody else.', 'Rồi tới dự án Chương 11 của bạn: cũng một tiếng như thế, tốt nhất là do người khác làm.'],
  ], dat: ['100 of 100 for the house; and for your own project a report with a first number, a last number and the tests in between.', 'ngôi nhà đạt 100 trên 100; còn dự án của bạn có một báo cáo với con số đầu, con số cuối, và các bài test ở giữa.'] },
  tu: [['scope', 'What may be attacked, and what not; in writing.', 'Được tấn công cái gì, không được cái gì; bằng văn bản.', 'phạm vi'], ['proof of concept', 'The smallest program that shows the damage.', 'Chương trình nhỏ nhất cho thấy thiệt hại.', 'bằng chứng khai thác'], ['severity', 'Who can do it, and what is lost.', 'Ai làm được, và mất gì.', 'mức độ nặng']],
  chot: [['A find without a proof is an opinion.', 'Phát hiện không có bằng chứng thì là ý kiến.'], ['Closed means closed, and everything else still works.', 'Vá là lỗ đóng mà mọi việc khác vẫn chạy.'], ['Where there is one hole, look for its sister.', 'Ở đâu có một lỗ, hãy tìm em của nó.']],
  nguon: [['OWASP Web Security Testing Guide', ['The long checklist of the professionals.', 'Bản checklist dài của dân chuyên.'], 'https://owasp.org/www-project-web-security-testing-guide/']],
  lien: [[['Web Security 11.4', 'Web Security 11.4'], ['Reports for people who have to decide.', 'Viết báo cáo cho người phải ra quyết định.'], '/courses/web-security/learn?lessonSlug=sec-11-4-bao-cao'], [['Web Security 11.1', 'Web Security 11.1'], ['One more strange house, in another language.', 'Thêm một ngôi nhà lạ nữa, viết bằng ngôn ngữ khác.'], '/courses/web-security/learn?lessonSlug=sec-11-1-tim-lo']],
});

export default [B5];
