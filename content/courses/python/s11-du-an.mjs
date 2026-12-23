/** Chương 11 — dự án: rainlate, công cụ dữ liệu bất đồng bộ nhỏ. Mã nằm ở _rainlate.mjs, dùng chung bốn bài. */
import { bai, h, p, ul, ol, bang, js, bay, kexau, o, dong, tang, hinh, ma, chay, repl, vet, giai, phaiRa } from './_chung.mjs';
import * as R from './_rainlate.mjs';

const KHUNG = `
"""⟦Walking skeleton: every part is there, some of them only as a dummy.|||Bộ khung biết đi: phần nào cũng có mặt, vài phần mới là hình nộm.⟧"""
import argparse
import csv
import sys
from pathlib import Path


def load_rain(city: str) -> set[str]:
    # ⟦a dummy; Lesson 11.2 asks the service|||hình nộm; Bài 11.2 sẽ hỏi dịch vụ thật⟧
    return {"2026-11-02", "2026-11-06"}


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="rainlate")
    parser.add_argument("deliveries", type=Path)
    parser.add_argument("--from", dest="start", required=True)
    parser.add_argument("--to", dest="end", required=True)
    args = parser.parse_args(argv)
    with args.deliveries.open(encoding="utf-8", newline="") as f:
        rows = list(csv.DictReader(f, delimiter=";"))
    for city in sorted({row["city"] for row in rows}):
        rain = load_rain(city)
        wet = [r for r in rows if r["city"] == city and r["day"] in rain]
        print(city, "late on rainy days:", sum(int(r["late"]) for r in wet))
    return 0


def run() -> None:
    sys.exit(main())
`;
const NHIN = `
import httpx

URL = "https://archive-api.open-meteo.com/v1/archive"
query = {"latitude": 21.03, "longitude": 105.85, "daily": "precipitation_sum",
         "start_date": "2026-11-01", "end_date": "2026-11-04",
         "timezone": "Asia/Ho_Chi_Minh"}
good = httpx.get(URL, params=query, timeout=10)
print(good.status_code, good.json()["daily"])
bad = httpx.get(URL, params=query | {"longitude": 905.85}, timeout=10)
print(bad.status_code, bad.json())
`;
const DU_AN = { 'pyproject.toml': R.TOML, 'README.md': R.README, 'src/rainlate/__init__.py': R.INIT, 'src/rainlate/cities.csv': R.CITIES };

const B1 = bai({
  so: '11.1', slug: 'py-11-1-thiet-ke-cong-cu', ten: ['Planning a CLI tool that fetches and summarizes data', 'Lên kế hoạch một công cụ CLI lấy và tóm tắt dữ liệu'],
  h2: ['“Are we late because of the rain?” becomes a program in four evenings', '“Mình trễ là vì mưa à?” biến thành một chương trình sau bốn buổi tối'],
  moTa: 'Dự án rainlate: từ câu hỏi tới con số, đầu vào, đầu ra; xem API bằng tay, điều khoản và hạn mức; hợp đồng dòng lệnh; danh sách ca nghiệm thu viết trước mã; cấu trúc dự án; bộ khung chạy được từ đầu tới cuối ngay buổi đầu.',
  lead: ['In this chapter you build one tool from beginning to end, with nearly everything that you have learned: a CLI (6.5), asynchronous calls (9), Pydantic at the entrance (4.5), pandas (10), tests (7). In the end it is a wheel that a colleague can install. This first lesson contains little code. It decides whether the other three will be easy.', 'Trong chương này bạn dựng một công cụ từ đầu tới cuối, dùng gần như mọi thứ đã học: CLI (6.5), gọi bất đồng bộ (9), Pydantic ở cửa vào (4.5), pandas (10), test (7). Cuối cùng nó là một wheel đồng nghiệp cài được. Bài đầu này ít mã. Nhưng nó quyết định ba bài sau có dễ hay không.'],
  khoi: [
    h('1. From a question to numbers', '1. Từ câu hỏi tới con số'),
    p('The manager says: “When it rains we are always late.” Is that true, and in which city? A question becomes a program only when you can say what the answer looks like:', 'Quản lý nói: “Hễ mưa là mình trễ.” Có đúng không, và ở thành phố nào? Câu hỏi chỉ thành chương trình được khi bạn nói được câu trả lời trông ra sao:'),
    bang([['Word in the question', 'Chữ trong câu hỏi'], ['Agreement', 'Thống nhất']], [['“it rains”', '“mưa”'], ['a day with at least 5 mm; adjustable', 'ngày có từ 5 mm trở lên; chỉnh được']], [['“late”', '“trễ”'], ['share of late orders: late ÷ orders, over all days of a kind together', 'tỉ lệ đơn trễ: số trễ ÷ số đơn, gộp mọi ngày cùng loại']], [['“always”', '“hễ … là”'], ['compare rainy with dry days, per city', 'so ngày mưa với ngày khô, theo từng thành phố']], [['what is missing', 'thứ bị thiếu'], ['days without weather are counted and shown, not guessed', 'ngày không có số liệu thời tiết thì đếm và hiện ra, không đoán']]),
    h('2. Look at the source by hand', '2. Tự tay xem nguồn dữ liệu'),
    chay({ id: '11-1-nhin', tep: { 'look.py': NHIN }, lenh: 'python3 look.py' }),
    p('[Open-Meteo](https://open-meteo.com/en/docs/historical-weather-api) gives weather of the past without a key. Before the first line of the program you want to know five things about every source:', '[Open-Meteo](https://open-meteo.com/en/docs/historical-weather-api) cho số liệu thời tiết quá khứ mà không cần khoá. Trước dòng mã đầu tiên, với nguồn nào bạn cũng nên biết năm điều:'),
    ul(['**What does a good answer look like, and a bad one?** Above: two lists of equal length, and a status 400 with a reason.', '**Câu trả lời tốt trông thế nào, câu xấu trông thế nào?** Ở trên: hai danh sách dài bằng nhau, và mã 400 kèm lý do.'], ['**May I?** Free for non-commercial use, the name of the source must be mentioned (CC BY 4.0). For a company you would need the paid service. Write this into the README; it is not a detail.', '**Mình có được phép không?** Miễn phí cho mục đích phi thương mại, phải ghi tên nguồn (CC BY 4.0). Làm cho công ty thì cần gói trả phí. Hãy ghi vào README; đây không phải chuyện vặt.'], ['**How often?** Fewer than 10,000 calls a day, 5,000 an hour and 600 a minute; a period of more than two weeks counts as several. We need one call per city.', '**Được gọi bao nhiêu?** Dưới 10.000 lời gọi mỗi ngày, 5.000 mỗi giờ và 600 mỗi phút; khoảng dài hơn hai tuần tính thành nhiều lời gọi. Ta cần mỗi thành phố một lời gọi.'], ['**What is missing sometimes?** The last days may come as `null`.', '**Đôi khi thiếu gì?** Vài ngày gần nhất có thể là `null`.'], ['**In which clock?** The day begins at midnight in Vietnam only because we ask for the `timezone`.', '**Theo đồng hồ nào?** Ngày bắt đầu lúc nửa đêm ở Việt Nam chỉ vì ta đã xin `timezone`.']),
    h('3. The contract', '3. Hợp đồng'),
    ma('text', R.README, 'README.md'),
    p('The README is written **before** the program. Whoever reads it aloud to a colleague notices at once what is still unclear. Input, output, options and exit codes are now fixed; inside you are free.', 'README được viết **trước** chương trình. Đọc to nó lên cho đồng nghiệp nghe là nhận ra ngay chỗ nào còn mập mờ. Đầu vào, đầu ra, tuỳ chọn và mã thoát giờ đã chốt; bên trong thì bạn tự do.'),
    h('4. When is it finished?', '4. Thế nào là xong?'),
    bang([['Case', 'Ca'], ['Expected', 'Mong đợi']], [['four cities, all good', 'bốn thành phố, đều ổn'], ['one row per city, exit code 0', 'mỗi thành phố một dòng, mã thoát 0']], [['the service refuses one city', 'dịch vụ từ chối một thành phố'], ['the others are there, this one with days “unknown”, exit code 1', 'các thành phố khác vẫn có, thành phố này ghi số ngày “unknown”, mã thoát 1']], [['started a second time', 'chạy lần thứ hai'], ['no call at all', 'không gọi lần nào']], [['maintenance page with status 200', 'trang bảo trì có mã 200'], ['one sentence, no traceback, nothing saved', 'một câu báo, không traceback, không lưu gì']], [['a line with `late` larger than `orders`', 'dòng có `late` lớn hơn `orders`'], ['refused with the line number, exit code 3', 'từ chối kèm số dòng, mã thoát 3']], [['share on a day with 10 orders and one with 90', 'tỉ lệ của một ngày 10 đơn và một ngày 90 đơn'], ['weighted by orders, not the average of two shares', 'tính theo số đơn, không lấy trung bình hai tỉ lệ']]),
    p('Each line becomes a test in Lesson 11.4. The interesting ones are not the first but the five others: this is where a customer would call you.', 'Mỗi dòng sẽ thành một test ở Bài 11.4. Đáng chú ý không phải dòng đầu mà là năm dòng còn lại: đó là những lúc khách sẽ gọi điện cho bạn.'),
    h('5. Rooms before furniture', '5. Chia phòng trước, kê đồ sau'),
    hinh(`
rainlate/
  pyproject.toml   README.md   make_deliveries.py
  src/rainlate/
    cli.py          edge: command line, files, exit codes
    weather.py      edge: the service, the cache             (Lesson 11.2)
    analyse.py      core: two tables in, one table out       (Lesson 11.3)
    cities.csv      data that belongs to the program
  tests/                                                     (Lesson 11.4)
`, `
rainlate/
  pyproject.toml   README.md   make_deliveries.py
  src/rainlate/
    cli.py          rìa: dòng lệnh, tệp, mã thoát
    weather.py      rìa: dịch vụ, bộ nhớ đệm                 (Bài 11.2)
    analyse.py      lõi: hai bảng vào, một bảng ra           (Bài 11.3)
    cities.csv      dữ liệu thuộc về chương trình
  tests/                                                     (Bài 11.4)
`),
    ma('toml', R.TOML, 'pyproject.toml'),
    ma('text', R.CITIES, 'src/rainlate/cities.csv'),
    ma('python', R.GIAO, 'make_deliveries.py'),
    p('`src/rainlate/__init__.py` contains only one line, `"""Are deliveries later on rainy days?"""`. The deliveries are INVENTED, and invented so that three cities are later on rainy days. The weather comes from a real service, but it is calculated by a model for a square of 9 to 25 km, not measured in your street.', '`src/rainlate/__init__.py` chỉ có một dòng, `"""Are deliveries later on rainy days?"""`. Số liệu giao hàng là BỊA, và được bịa sao cho ba thành phố trễ hơn vào ngày mưa. Thời tiết lấy từ dịch vụ thật, nhưng là con số mô hình tính lại cho một ô rộng 9 tới 25 km, không phải trạm đo ngay trên phố.'),
    h('6. A skeleton that already walks', '6. Bộ khung đã biết đi'),
    chay({ id: '11-1-khung', tep: { ...DU_AN, 'make_deliveries.py': R.GIAO, 'src/rainlate/cli.py': KHUNG }, an: ['pyproject.toml', 'README.md', 'src/rainlate/__init__.py', 'src/rainlate/cities.csv', 'make_deliveries.py'], lenh: ['uv sync -q', 'python3 make_deliveries.py', 'uv run rainlate deliveries.csv --from 2026-11-01 --to 2026-11-14; echo "exit code $?"'], win: ['uv sync -q', 'python make_deliveries.py', 'uv run rainlate deliveries.csv --from 2026-11-01 --to 2026-11-14; echo "exit code $LASTEXITCODE"'] }),
    p('After the first evening the tool can be installed, started and shown, although the weather is a dummy. From now on you replace one dummy after the other, and after each step the whole still runs. Whoever builds the parts one by one and joins them on the last evening finds the real problems on the last evening.', 'Sau buổi tối đầu tiên, công cụ đã cài được, chạy được, cho người khác xem được, dù thời tiết còn là hình nộm. Từ giờ bạn thay từng hình nộm một, và sau mỗi bước cả công cụ vẫn chạy. Ai làm từng phần riêng rồi tối cuối mới ghép thì tối cuối mới gặp các vấn đề thật.'),
    js(['`package.json`, `src/`', '`pyproject.toml`, `src/rainlate/`', ''], [['OpenAPI first', 'viết OpenAPI trước'], ['README and exit codes first', 'viết README và mã thoát trước'], ['The interface before the inside.', 'Giao diện trước, bên trong sau.']]),
    bay(['the tool that can do everything', 'công cụ cái gì cũng làm'], '“Then it could also draw charts, send mails and compare with last year…” Write each idea into a list `LATER.md` and build exactly the six lines of the table. A finished small tool brings the next ideas by itself, and better ones.', '“Rồi nó vẽ thêm biểu đồ, gửi mail, so với năm ngoái…” Hãy ghi từng ý vào `LATER.md` và làm đúng sáu dòng trong bảng. Một công cụ nhỏ mà xong thì tự kéo theo ý mới, và là ý hay hơn.'),
    kexau('A plan is also the right moment to ask what leaves the house. Our tool sends coordinates and dates to a stranger, no orders and no names: harmless. Suppose somebody proposes “just send the addresses to the service, it finds the coordinates itself”. Then the customer list lies with a company with which nobody has a contract.\nDefence: draw one line “what we send” into the plan for each source, send as little as possible, and prefer to look up coordinates of cities in a file of your own.', 'Lúc lên kế hoạch cũng là lúc nên hỏi thứ gì sẽ đi ra khỏi nhà. Công cụ của ta gửi toạ độ và ngày cho người lạ, không gửi đơn hàng, không gửi tên: vô hại. Giả sử có người đề nghị “cứ gửi địa chỉ cho dịch vụ, nó tự tìm toạ độ”. Khi đó danh sách khách nằm ở một công ty chẳng ai ký hợp đồng với họ.\nCách phòng: với mỗi nguồn, ghi vào kế hoạch một dòng “mình gửi đi những gì”, gửi càng ít càng tốt, và nên tra toạ độ thành phố trong tệp của mình.'),
  ],
  lab: { phut: 60, viec: [
    ['Set up the project as above until the skeleton runs, and make the first commit.', 'Dựng dự án như trên tới khi bộ khung chạy được, rồi commit lần đầu.'],
    ['Then plan a **second** tool of your own on one page: question, agreement, source with the five points, contract, six cases. Sources without a key: public holidays (`date.nager.at`), earthquakes (`earthquake.usgs.gov`), packages (`pypi.org/pypi/NAME/json`), issues of a public project (`api.github.com`, only 60 calls per hour without a key).', 'Sau đó lên kế hoạch cho một công cụ **thứ hai** của riêng bạn trên một trang giấy: câu hỏi, điều thống nhất, nguồn với năm điểm, hợp đồng, sáu ca. Các nguồn không cần khoá: ngày lễ (`date.nager.at`), động đất (`earthquake.usgs.gov`), gói Python (`pypi.org/pypi/TÊN/json`), issue của một dự án công khai (`api.github.com`, không có khoá thì chỉ 60 lời gọi mỗi giờ).'],
  ], dat: ['the skeleton is in git, and somebody else can say after reading your page what the second tool will print.', 'bộ khung đã nằm trong git, và người khác đọc trang giấy của bạn xong nói được công cụ thứ hai sẽ in ra gì.'],
  giai: [bang([['Point', 'Mục'], ['Example: “Do we work on public holidays by mistake?”', 'Ví dụ: “Mình có lỡ xếp lịch giao vào ngày lễ không?”']], [['agreement', 'thống nhất'], ['a public holiday is a day that `date.nager.at` lists for VN; Sundays do not count', 'ngày lễ là ngày `date.nager.at` liệt kê cho VN; Chủ nhật không tính']], [['source', 'nguồn'], ['one call per year, a list of objects with `date` and `localName`; status 404 for an unknown country; we send only year and country', 'mỗi năm một lời gọi, nhận danh sách object có `date` và `localName`; nước lạ thì mã 404; ta chỉ gửi năm và nước']], [['contract', 'hợp đồng'], ['`holidays plan.csv --year 2026`; prints the affected lines; exit code 0 none, 1 found, 3 file unusable', '`holidays plan.csv --year 2026`; in các dòng bị trúng; mã thoát 0 không có, 1 có, 3 tệp không dùng được']], [['cases', 'các ca'], ['a hit; none; two shops on the same holiday; a plan over New Year (two years!); no network but the year is in the cache; a day that does not exist', 'trúng một ngày; không trúng; hai cửa hàng cùng một ngày lễ; lịch vắt qua năm mới (hai năm!); mất mạng nhưng năm đó có trong bộ nhớ đệm; ngày không có thật']])] },
  tu: [['walking skeleton', 'The smallest version in which all parts work together.', 'Bản nhỏ nhất mà mọi phần đã chạy cùng nhau.', 'bộ khung biết đi'], ['acceptance case', 'An example that decides whether it is finished.', 'Ví dụ quyết định là đã xong hay chưa.', 'ca nghiệm thu'], ['contract', 'What others may rely on: options, output, exit codes.', 'Thứ người khác được dựa vào: tuỳ chọn, đầu ra, mã thoát.', 'hợp đồng']],
  chot: [['Agree what each word of the question means.', 'Thống nhất nghĩa của từng chữ trong câu hỏi.'], ['Look at a good and a bad answer of the source by hand.', 'Tự tay xem một câu trả lời tốt và một câu xấu của nguồn.'], ['README and cases before the code.', 'README và các ca viết trước mã.'], ['First everything thin, then everything right.', 'Trước hết mọi thứ mỏng mà đủ, rồi mới tới đúng.']],
  nguon: [['Open-Meteo: historical weather', ['Parameters and terms.', 'Tham số và điều khoản.'], 'https://open-meteo.com/en/docs/historical-weather-api'], ['uv: creating projects', ['With the build backend.', 'Kèm phần dựng gói.'], 'https://docs.astral.sh/uv/concepts/projects/init/']],
});

const THU = `
import asyncio
import sys
from datetime import date
from pathlib import Path

import httpx

from rainlate.weather import SERVICE, City, known_cities, load_all


async def main() -> None:
    calls = 0

    async def count(request: httpx.Request) -> None:
        nonlocal calls
        calls += 1

    # ⟦the last one does not exist on this planet|||cái cuối không có trên hành tinh này⟧
    cities = [*known_cities().values(), City("MOON", 21.0, 905.0)]
    async with httpx.AsyncClient(base_url=SERVICE, timeout=10,
                                 event_hooks={"request": [count]}) as client:
        weather = await load_all(client, cities, date(2026, 11, 1),
                                 date(2026, 11, 14), Path("weather"))
    for code, rain in sorted(weather.rain.items()):
        wet = [day.day for day, mm in rain.items() if mm is not None and mm >= 5]
        print(f"{code:<4} rainy days in November: {wet}")
    print("failed:", weather.failed, "| calls:", calls)


asyncio.run(main())
sys.exit(0)
`.replace('sys.exit(0)\n', '').replace('import sys\n', '');
const B2 = bai({
  so: '11.2', slug: 'py-11-2-xay-dung-goi-api', ten: ['Fetching data concurrently with httpx + asyncio', 'Lấy dữ liệu song song bằng httpx + asyncio'],
  h2: ['The first dummy becomes real: weather.py', 'Hình nộm đầu tiên thành thật: weather.py'],
  moTa: 'Mô-đun weather.py: model Pydantic kiểm cả độ dài hai danh sách; mỗi thành phố một lời gọi, cùng lúc, có cổng và đồng hồ; một thành phố hỏng không kéo theo cả lô; bộ nhớ đệm chỉ lưu câu trả lời đủ và đã kiểm; vì sao ở đây không cần vòng lặp thử lại.',
  lead: ['One file, about 120 lines, and nothing in it is new: the client from 8.1, the errors from 8.2, gate and clock from 9.2, safe writing from 5.2. New is that they now have to live together. Read the code first, then the reasons behind the five decisions.', 'Một tệp khoảng 120 dòng, và trong đó không có gì mới: client của 8.1, các lỗi của 8.2, cổng và đồng hồ của 9.2, ghi an toàn của 5.2. Cái mới là giờ chúng phải sống chung. Hãy đọc mã trước, rồi đọc lý do của năm quyết định.'],
  khoi: [
    ma('python', R.WEATHER, 'src/rainlate/weather.py'),
    h('Five decisions', 'Năm quyết định'),
    ol(['**The model checks what the program relies on.** `daily` consists of two lists that belong together only by their position. If a value is missing in the middle, every following day would silently get the weather of its neighbour; therefore `same_length` and `strict=True`. And `parse` compares with the days we asked for: a perfect answer for another month is a wrong answer.', '**Model kiểm đúng thứ chương trình dựa vào.** `daily` gồm hai danh sách chỉ ghép với nhau theo vị trí. Thiếu một giá trị ở giữa thì mọi ngày sau đó lặng lẽ nhận thời tiết của ngày bên cạnh; vì vậy mới có `same_length` và `strict=True`. Còn `parse` thì so với những ngày ta đã hỏi: câu trả lời hoàn hảo cho tháng khác vẫn là câu trả lời sai.'],
      ['**First check, then save.** `parse` comes before the file is written. A maintenance page in the cache would be “the weather” for ever. And if a file in the cache has been damaged, it counts as not there.', '**Kiểm trước, lưu sau.** `parse` đứng trước bước ghi tệp. Một trang bảo trì mà lọt vào bộ nhớ đệm thì mãi mãi là “thời tiết”. Còn tệp đệm nào bị hỏng thì coi như không có.'],
      ['**Incomplete answers are used, but not kept.** `null` for yesterday, or a day that is not in the list yet, is normal today and wrong next week.', '**Câu trả lời thiếu thì vẫn dùng, nhưng không giữ.** Hôm qua là `null`, hoặc có ngày chưa có trong danh sách, thì hôm nay là bình thường, tuần sau thì sai.'],
      ['**Expected failures become data** (`failed`), a mistake of our own ends everything through the `TaskGroup` (Lesson 9.7).', '**Lỗi dự tính biến thành dữ liệu** (`failed`), còn lỗi của chính mình thì dừng tất cả qua `TaskGroup` (Bài 9.7).'],
      ['**No retry loop.** With a cache the second start **is** the retry: it asks only for what is missing. For a tool that somebody starts by hand this is enough and much easier to understand. The night job of Chapter 12 decides differently.', '**Không có vòng lặp thử lại.** Đã có bộ nhớ đệm thì lần chạy thứ hai **chính là** thử lại: nó chỉ hỏi phần còn thiếu. Với công cụ do người bấm chạy thì vậy là đủ, và dễ hiểu hơn nhiều. Việc chạy đêm ở Chương 12 thì quyết khác.']),
    h('Try it with the real service', 'Thử với dịch vụ thật'),
    chay({ id: '11-2-thu', tep: { ...DU_AN, 'src/rainlate/cli.py': 'def run() -> None:\n    pass\n', 'src/rainlate/weather.py': R.WEATHER, 'try_weather.py': THU }, an: ['pyproject.toml', 'README.md', 'src/rainlate/__init__.py', 'src/rainlate/cities.csv', 'src/rainlate/cli.py', 'src/rainlate/weather.py'], lenh: ['uv sync -q', 'uv run python try_weather.py', 'uv run python try_weather.py'] }),
    p('(The other files, `pyproject.toml`, `README.md`, `src/rainlate/__init__.py`, `src/rainlate/cities.csv` and `src/rainlate/cli.py`, are those of Lesson 11.1.) First run: five calls, four cities, one refusal. Second run: one call, only for the moon. Look into the folder `weather`: four files that you can open and read, and that are worth their weight in gold when somebody asks in March where a number came from.', '(Các tệp khác, `pyproject.toml`, `README.md`, `src/rainlate/__init__.py`, `src/rainlate/cities.csv` và `src/rainlate/cli.py`, là của Bài 11.1.) Lần đầu: năm lời gọi, bốn thành phố, một lời từ chối. Lần hai: một lời gọi, chỉ cho mặt trăng. Hãy mở thư mục `weather`: bốn tệp mở ra đọc được, và chúng quý như vàng khi tháng Ba có người hỏi con số này lấy từ đâu.'),
    js(['`Promise.allSettled` + `zod`', '`TaskGroup` + `BaseModel`', ''], ['`p-limit`', '`Semaphore`', ''], [['cache in Redis', 'bộ nhớ đệm trong Redis'], ['a folder with JSON files', 'một thư mục chứa tệp JSON'], ['Enough for one user on one computer.', 'Đủ cho một người trên một máy.']]),
    bay(['a cache without a key for everything', 'bộ nhớ đệm có khoá thiếu'], 'The file is called `HN_21.03_105.85_2026-11-01_2026-11-14.json`: city, place **and** period. If you save only `HN.json`, the next question for December gets the November answer, quickly and without an error. And if somebody corrects the coordinates in `cities.csv`, the old place must not answer. Everything that changes the answer belongs into the name.', 'Tệp tên là `HN_21.03_105.85_2026-11-01_2026-11-14.json`: thành phố, toạ độ **và** khoảng ngày. Chỉ lưu `HN.json` thì lần sau hỏi tháng 12 sẽ nhận câu trả lời của tháng 11, rất nhanh và không có lỗi nào. Và khi có người sửa toạ độ trong `cities.csv` thì chỗ cũ không được trả lời thay. Mọi thứ làm câu trả lời khác đi đều phải nằm trong tên.'),
    kexau('The cache is a second entrance. Whoever may write into the folder `weather` decides the result of your analysis, and nobody will look for the reason there. In our tool the file goes through the same check as the answer of the network, so rubbish is refused; **plausible** wrong numbers are not.\nDefence: a cache belongs to the user and not into a shared folder; build the names only from checked parts (`city.code` comes from our own file, dates are `date` objects, so no `../` can get in); for important numbers print where they came from.', 'Bộ nhớ đệm là cửa vào thứ hai. Ai ghi được vào thư mục `weather` thì quyết định được kết quả phân tích của bạn, mà không ai nghĩ tới việc tìm lý do ở đó. Trong công cụ này, tệp đi qua đúng phép kiểm như câu trả lời từ mạng, nên đồ bỏ thì bị từ chối; còn con số sai mà **trông hợp lý** thì không.\nCách phòng: bộ nhớ đệm thuộc về người dùng, không đặt trong thư mục dùng chung; tên tệp chỉ dựng từ phần đã kiểm (`city.code` lấy từ tệp của mình, ngày là đối tượng `date`, nên không lọt được `../`); con số quan trọng thì in ra nó lấy từ đâu.'),
  ],
  lab: { phut: 60, viec: [
    ['Put `weather.py` into your project and let `try_weather.py` run twice. Commit.', 'Đưa `weather.py` vào dự án của bạn và chạy `try_weather.py` hai lần. Commit.'],
    ['Write `gaps(rain, start, end)` for the analysis: the sorted list of the days from `start` to `end` (both included) for which there is no value, because the day is absent or the value is `None`.', 'Viết `gaps(rain, start, end)` cho phần phân tích: danh sách đã sắp các ngày từ `start` tới `end` (gồm cả hai đầu) mà không có số liệu, vì thiếu ngày đó hoặc giá trị là `None`.'],
    ['Switch the network off and start the tool once with and once without the folder `weather`. What do you see, and is it understandable for a colleague?', 'Tắt mạng rồi chạy công cụ, một lần có thư mục `weather`, một lần không có. Bạn thấy gì, và đồng nghiệp có hiểu được không?'],
  ], dat: ['`gaps` gives the output below, and without network you get four sentences `ConnectError` and no traceback.', '`gaps` ra đúng kết quả bên dưới, và khi mất mạng thì có bốn dòng `ConnectError`, không có traceback.'],
  giai: [chay({ id: '11-2-lab', tep: { 'gaps.py': `
from datetime import date, timedelta


def gaps(rain: dict[date, float | None], start: date, end: date) -> list[date]:
    days = [start + timedelta(days=n) for n in range((end - start).days + 1)]
    return [day for day in days if rain.get(day) is None]


#---
rain = {date(2026, 11, 29): 0.0, date(2026, 11, 30): None, date(2026, 12, 2): 3.5}
print([str(day) for day in gaps(rain, date(2026, 11, 29), date(2026, 12, 3))])
# ⟦0.0 mm is a value|||0,0 mm là có số liệu⟧
print(gaps(rain, date(2026, 11, 29), date(2026, 11, 29)))
` }, lenh: 'python3 gaps.py' })] },
  tu: [['cache', 'Answers that were kept, so as not to ask again.', 'Câu trả lời được giữ lại để khỏi hỏi lần nữa.', 'bộ nhớ đệm'], ['event hook', 'A function that httpx calls for each request.', 'Hàm được httpx gọi với mỗi request.'], ['partial failure', 'Some parts are missing, the rest is right.', 'Thiếu vài phần, phần còn lại vẫn đúng.', 'hỏng một phần']],
  chot: [['Check before saving, save complete answers only.', 'Kiểm trước khi lưu, chỉ lưu câu trả lời đủ.'], ['Everything that changes the answer belongs into the key of the cache.', 'Mọi thứ làm câu trả lời khác đi đều nằm trong khoá của bộ nhớ đệm.'], ['One city that fails is a line in the report.', 'Một thành phố hỏng là một dòng trong báo cáo.'], ['With a cache, starting again is the simplest retry.', 'Có bộ nhớ đệm thì chạy lại chính là cách thử lại đơn giản nhất.']],
  nguon: [['httpx: event hooks', ['Counting and logging calls.', 'Đếm và ghi log lời gọi.'], 'https://www.python-httpx.org/advanced/event-hooks/'], ['Pydantic: validators', ['Checks over several fields.', 'Phép kiểm trên nhiều trường.'], 'https://docs.pydantic.dev/latest/concepts/validators/']],
});

const MAY_RUI = `
import random


def share(days: list[int], orders: int) -> float:
    return 100 * sum(days) / (orders * len(days))


# ⟦a fixed start: the same numbers for you|||điểm bắt đầu cố định: bạn ra cùng con số⟧
dice = random.Random(1)
for dry, rainy, orders in ((3, 3, 30), (3, 3, 90), (9, 5, 50), (100, 50, 50)):
    alarms = 0
    for _ in range(1000):
        late = [dice.binomialvariate(orders, 0.09) for _ in range(dry + rainy)]
        gap = share(late[:dry], orders) - share(late[dry:], orders)
        alarms += abs(gap) >= 2
    print(f"{dry:>3} dry, {rainy:>2} rainy days, {orders} orders a day: "
          f"“a difference” in {alarms / 10:.0f}% of the towns")
`;
const CAU = `
import random

type Day = tuple[int, int, bool]


def share(days: list[Day]) -> float:
    return 100 * sum(late for _, late, _ in days) / sum(n for n, _, _ in days)


def gap(days: list[Day]) -> float:
    return share([d for d in days if d[2]]) - share([d for d in days if not d[2]])


def chance(days: list[Day], tries: int = 1000, seed: int = 1) -> float:
    dice, seen, hits = random.Random(seed), abs(gap(days)), 0
    stickers = [rainy for _, _, rainy in days]
    for _ in range(tries):
        dice.shuffle(stickers)
        mixed = [(n, late, rainy)
                 for (n, late, _), rainy in zip(days, stickers, strict=True)]
        # ⟦floats: do not insist on the last digit|||số thực: đừng bắt bẻ chữ số cuối⟧
        hits += abs(gap(mixed)) >= seen - 1e-9
    return hits / tries


def sentence(city: str, days: list[Day]) -> str:
    rainy = sum(d[2] for d in days)
    dry = len(days) - rainy
    if min(dry, rainy) < 3 or chance(days) >= 0.05:
        return f"{city}: not enough data to say ({dry} dry, {rainy} rainy days)"
    word = "later" if gap(days) > 0 else "earlier"
    return (f"{city}: {word} on the {rainy} rainy days of this period "
            f"({gap(days):+.1f} points)")


#---
LATE = {"DN": [4, 5, 9, 4, 3, 5, 4, 4, 19, 24, 14, 17, 6, 3],
        "HCM": [9, 8, 9, 10, 7, 9, 8, 10, 9, 8, 9, 10, 9, 8]}
RAIN = {"DN": {3, 9, 10, 11, 12}, "HCM": {3, 7, 13}}
ORDERS = {"DN": 50, "HCM": 90}
for city, late in LATE.items():
    print(sentence(city, [(ORDERS[city] + n % 4, x, n in RAIN[city])
                          for n, x in enumerate(late, start=1)]))
# ⟦a large gap, but only three days on each side|||chênh lớn, nhưng chỉ ba ngày mỗi bên⟧
print(sentence("XX", [(50, x, x > 9) for x in (5, 6, 7, 20, 21, 22)]))
print(sentence("YY", [(50, x, x < 9) for x in (5, 6, 7, 8, 20, 21, 22, 23)]))

dice, alarms = random.Random(7), 0
for _ in range(200):                              # ⟦towns without any effect|||thành phố không có ảnh hưởng gì⟧
    town = [(60, dice.binomialvariate(60, 0.09), n < 5) for n in range(14)]
    alarms += "period" in sentence("?", town)
print("false alarms:", alarms, "of 200")
`;
const TAT_CA = { ...DU_AN, 'src/rainlate/weather.py': R.WEATHER, 'src/rainlate/analyse.py': R.ANALYSE, 'src/rainlate/cli.py': R.CLI, 'make_deliveries.py': R.GIAO };
const AN = ['pyproject.toml', 'README.md', 'src/rainlate/__init__.py', 'src/rainlate/cities.csv', 'src/rainlate/weather.py', 'make_deliveries.py'];
const B3 = bai({
  so: '11.3', slug: 'py-11-3-xu-ly-pandas', ten: ['Processing and summarizing with pandas', 'Xử lý và tóm tắt bằng pandas'],
  h2: ['Two tables in, one honest answer out', 'Hai bảng vào, một câu trả lời trung thực ra'],
  moTa: 'analyse.py là lõi: kiểm bảng giao hàng và chỉ ra dòng hỏng, ghép với thời tiết một-một, ba loại ngày kể cả không rõ, tỉ lệ tính theo số đơn; cli.py ráp lại và trả mã thoát; đọc kết quả cho đúng: cùng xảy ra chưa phải là nguyên nhân, và khi nào số ngày quá ít.',
  lead: ['Now the core. `analyse.py` knows neither files nor network; it receives two tables and returns one. After that `cli.py` replaces the skeleton, and the tool gives its first real answer.', 'Giờ tới phần lõi. `analyse.py` không biết tệp cũng không biết mạng; nó nhận hai bảng và trả về một bảng. Sau đó `cli.py` thay bộ khung, và công cụ đưa ra câu trả lời thật đầu tiên.'],
  khoi: [
    h('1. The core', '1. Phần lõi'),
    ma('python', R.ANALYSE, 'src/rainlate/analyse.py'),
    ul(['**`check`** receives only texts and gives back types, or one sentence with **all** unusable lines. One condition per line, written as what is allowed. `nan`, `inf`, 1.5 orders and the 31st of November are caught by the same net, and `1.000` as well: it could mean one or a thousand (Lesson 1.4).', '**`check`** nhận toàn chữ và trả về đúng kiểu, hoặc một câu nêu **mọi** dòng không dùng được. Mỗi dòng một điều kiện, viết theo thứ được phép. `nan`, `inf`, 1,5 đơn và ngày 31 tháng 11 đều mắc vào cùng một tấm lưới, cả `1.000` nữa: nó có thể là một hoặc một nghìn (Bài 1.4).'],
      ['**`merge` with `how="left"` and `validate="one_to_one"`** (Lesson 10.3): no delivery day disappears, none is doubled. Days outside `--from` and `--to` are left out before that, and `cli.py` says how many.', '**`merge` có `how="left"` và `validate="one_to_one"`** (Bài 10.3): không ngày giao hàng nào biến mất, không ngày nào nhân đôi. Ngày nằm ngoài `--from` và `--to` thì được bỏ ra trước đó, và `cli.py` nói rõ bao nhiêu dòng.'],
      ['**Three kinds of days.** `mm >= limit` is False for a missing value; without the third line a day without weather would quietly be a dry one.', '**Ba loại ngày.** `mm >= limit` ra False với giá trị thiếu; không có dòng thứ ba thì ngày thiếu số liệu lặng lẽ thành ngày khô.'],
      ['**Shares from sums**: all late orders of the rainy days divided by all orders of these days. The average of daily shares would let a day with ten orders weigh as much as one with ninety.', '**Tỉ lệ tính từ tổng**: mọi đơn trễ của các ngày mưa chia cho mọi đơn của những ngày đó. Lấy trung bình tỉ lệ từng ngày thì một ngày mười đơn nặng bằng một ngày chín mươi đơn.']),
    h('2. The command line puts it together', '2. Dòng lệnh ráp tất cả lại'),
    ma('python', R.CLI, 'src/rainlate/cli.py'),
    p('`main` takes a `transport`: normally `None`, in a test the false service. That is the only concession to testing, and it saves every patch. Results go to standard output, everything about problems to standard error, and the exit code says it once more for programs.', '`main` nhận một `transport`: bình thường là `None`, trong test là dịch vụ giả. Đó là nhượng bộ duy nhất cho việc test, và nhờ nó khỏi phải vá chỗ nào. Kết quả ra đầu ra chuẩn, mọi chuyện về vấn đề ra đầu ra lỗi, và mã thoát nói lại lần nữa cho chương trình khác.'),
    h('3. The answer', '3. Câu trả lời'),
    chay({ id: '11-3-chay', tep: TAT_CA, an: [...AN, 'src/rainlate/analyse.py', 'src/rainlate/cli.py'], lenh: ['uv sync -q', 'python3 make_deliveries.py', 'uv run rainlate deliveries.csv --from 2026-11-01 --to 2026-11-14 --out report.csv', 'uv run rainlate deliveries.csv --from 2026-11-01 --to 2026-11-14 --rain 25', 'cat report.csv'], win: ['uv sync -q', 'python make_deliveries.py', 'uv run rainlate deliveries.csv --from 2026-11-01 --to 2026-11-14 --out report.csv', 'uv run rainlate deliveries.csv --from 2026-11-01 --to 2026-11-14 --rain 25', 'cat report.csv'] }),
    p('(With `pyproject.toml`, `README.md`, `make_deliveries.py`, `src/rainlate/__init__.py` and `src/rainlate/cities.csv` of Lesson 11.1 and `src/rainlate/weather.py` of 11.2.) Remember that we invented the delays: this table shows that the tool calculates correctly, it says nothing about a real company. With real numbers you would read it like this: in these two weeks three cities were later on rainy days, in Ho Chi Minh City there was no visible difference.', '(Dùng `pyproject.toml`, `README.md`, `make_deliveries.py`, `src/rainlate/__init__.py` và `src/rainlate/cities.csv` của Bài 11.1, cùng `src/rainlate/weather.py` của 11.2.) Nhớ là số trễ do ta bịa ra: bảng này cho thấy công cụ tính đúng, chưa nói gì về một công ty thật. Với số liệu thật, bạn sẽ đọc như sau: hai tuần vừa rồi, ba thành phố trễ hơn vào ngày mưa, TP. Hồ Chí Minh thì không thấy khác.'),
    h('4. What you may say, and what not', '4. Được nói gì, và không được nói gì'),
    bang([['Sentence', 'Câu nói'], ['Allowed?', 'Được không?']], [['“In these 14 days Hue was late three times as often on rainy days.”', '“Trong 14 ngày này, Huế trễ nhiều gấp ba vào ngày mưa.”'], ['yes, that stands there', 'được, bảng ghi đúng như vậy']], [['“Rain makes us late.”', '“Mưa làm mình trễ.”'], ['likely, but not shown: perhaps fewer drivers work on such days', 'có khả năng, nhưng chưa chứng minh: có thể những ngày đó ít tài xế hơn']], [['“With 25 mm it is even worse in Hanoi.”', '“Mưa 25 mm thì Hà Nội còn tệ hơn.”'], ['only two days: too few for a sentence', 'chỉ có hai ngày: quá ít để nói thành câu']], [['“In Ho Chi Minh City rain does not matter.”', '“Ở TP. Hồ Chí Minh mưa không ảnh hưởng.”'], ['“we saw no difference on three rainy days” is the honest form', 'nói thật thì là “ba ngày mưa vừa rồi không thấy khác biệt”']]),
    p('A tool that prints numbers is quickly believed. Therefore the report always shows the **number of days** next to the share. How large must a difference be before it is more than chance? That is the next section.', 'Công cụ in ra con số thì người ta tin rất nhanh. Vì vậy báo cáo luôn hiện **số ngày** bên cạnh tỉ lệ. Còn chênh lệch lớn tới mức nào mới hơn mức tình cờ? Mục sau nói về chuyện đó.'),
    h('5. How much of it is chance?', '5. Bao nhiêu phần là tình cờ?'),
    p('Before you believe a difference, ask what a town would look like in which rain changes **nothing**. You cannot find such a town, but you can invent a thousand of them. Here each order is late with 9% probability, always, and we look how often the days still differ by two points or more:', 'Trước khi tin một mức chênh, hãy hỏi: một thành phố mà mưa **chẳng** ảnh hưởng gì thì trông ra sao? Bạn không tìm được thành phố như vậy, nhưng bịa ra được cả nghìn cái. Ở đây đơn nào cũng có 9% khả năng trễ, lúc nào cũng vậy, và ta xem bao nhiêu lần các ngày vẫn chênh nhau từ hai điểm trở lên:'),
    chay({ id: '11-3-tinh-co', tep: { 'luck.py': MAY_RUI }, lenh: 'python3 luck.py' }),
    p('`binomialvariate(60, 0.09)` throws 60 dice of which each says “late” in 9% of the cases. With three days on each side the rule “two points are a difference” cries wolf in 42 to 70% of the towns. Two points are not a border of the truth; whether they mean something depends on how many days and orders stand behind them.', '`binomialvariate(60, 0.09)` tung 60 con xúc xắc, mỗi con nói “trễ” trong 9% số lần. Có ba ngày mỗi bên thì luật “hai điểm là có khác biệt” báo động giả ở 42 tới 70% số thành phố. Hai điểm không phải ranh giới của sự thật; nó có nghĩa hay không còn tuỳ phía sau có bao nhiêu ngày, bao nhiêu đơn.'),
    p('For **your** table you do not even need to invent towns. If rain does not matter, then the label “rainy” is only a sticker on the day, and you may shuffle the stickers:', 'Với bảng **của bạn** thì còn chẳng cần bịa thành phố. Nếu mưa không ảnh hưởng gì, thì nhãn “mưa” chỉ là miếng dán trên mỗi ngày, và bạn được phép xáo các miếng dán:'),
    hinh(`
real       day  1    2    3    4    5    6    7       rainy minus dry
late %          8    22   18   9    10   31   7
sticker         -    R    R    -    -    R    -        +15 points   <- what we saw

shuffled        R    -    -    R    -    R    -         +2 points
shuffled        -    -    R    -    R    -    R         -6 points
... 1000 times: how often is the gap at least 15 points, up or down?

  often   (more than 5%)   chance alone can do this: not enough data to say
  rarely  (under 5%)       chance has a hard time explaining it
`, `
thật       ngày 1    2    3    4    5    6    7       ngày mưa trừ ngày khô
trễ %           8    22   18   9    10   31   7
nhãn            -    M    M    -    -    M    -        +15 điểm     <- điều ta thấy

xáo             M    -    -    M    -    M    -         +2 điểm
xáo             -    -    M    -    M    -    M         -6 điểm
... 1000 lần: bao nhiêu lần chênh ít nhất 15 điểm, lên hoặc xuống?

  hay gặp (hơn 5%)         tình cờ cũng làm được: chưa đủ dữ liệu để nói
  hiếm    (dưới 5%)        tình cờ khó mà giải thích nổi
`),
    p('This is called a permutation test, and you write it in the exercise, in fifteen lines without a formula. Three limits: 5% is a habit and not a law of nature; whoever looks at twenty towns finds one “difference” by chance on average; and the test speaks about chance only, not about the reason. How to go on from here belongs to the course Statistics.', 'Cách này tên là phép thử hoán vị, và bạn sẽ tự viết nó trong phần thực hành, mười lăm dòng, không công thức nào. Ba giới hạn: 5% là thói quen chứ không phải luật trời; xem hai mươi thành phố thì trung bình cũng có một cái “khác biệt” do tình cờ; và phép thử chỉ nói về tình cờ, không nói về nguyên nhân. Đi tiếp từ đây là việc của khoá Thống kê.'),
    p('One more trap of the same kind: put all four cities together, and you get 8.9% late on dry and 22.4% on rainy days. That Ho Chi Minh City behaves differently has disappeared. This is why the tool prints no line “total”.', 'Thêm một cái bẫy cùng loại: gộp cả bốn thành phố thì ra 8,9% trễ ngày khô và 22,4% ngày mưa. Chuyện TP. Hồ Chí Minh không giống các nơi khác biến mất. Đó là lý do công cụ không in dòng “tổng”.'),
    js([['`reduce` over two arrays', '`reduce` trên hai mảng'], '`merge` + `groupby`', ''], ['`null >= 5 → false`', '`NaN >= 5 → False`', ['The same trap in both languages.', 'Cùng một cái bẫy ở cả hai ngôn ngữ.']]),
    bay(['the limit chosen after looking', 'chọn ngưỡng sau khi đã nhìn kết quả'], 'With 3 mm the difference is small, with 8 mm impressive, so take 8? Whoever turns the knob until the result pleases has measured his wish. Fix the limit before (here 5 mm, in the README), and show other values as what they are: a second look.', 'Ngưỡng 3 mm thì chênh ít, 8 mm thì chênh ấn tượng, vậy lấy 8? Ai vặn núm tới khi kết quả vừa ý là đang đo ý muốn của mình. Hãy chốt ngưỡng từ trước (ở đây là 5 mm, ghi trong README), và nếu thử giá trị khác thì nói rõ đó là lần nhìn thứ hai.'),
    kexau('Numbers per city look harmless. But with a table of 14 days and one driver in Hue, “late on rainy days: 31%” is a grade for one person, and it will be used as one. The other way round, whoever is measured by this table can polish it: orders are “delivered” at the door of the warehouse.\nDefence: say in the report who and what is measured, do not show groups that consist of one person (Lesson 10.3), and compare the source from time to time with something that nobody can polish, for example the calls of customers.', 'Số liệu theo thành phố trông vô hại. Nhưng với bảng 14 ngày mà Huế chỉ có một tài xế thì “trễ ngày mưa: 31%” là điểm chấm cho một con người, và nó sẽ bị dùng như vậy. Chiều ngược lại, người bị đo bằng bảng này có thể đánh bóng nó: đơn được bấm “đã giao” ngay ở cửa kho.\nCách phòng: ghi trong báo cáo đang đo ai và đo gì, đừng hiện nhóm chỉ có một người (Bài 10.3), và thỉnh thoảng so nguồn số liệu với thứ không ai đánh bóng được, ví dụ các cuộc gọi của khách.'),
  ],
  lab: { phut: 90, viec: [
    ['Replace the skeleton by the real `cli.py`, let the tool run, commit.', 'Thay bộ khung bằng `cli.py` thật, chạy công cụ, commit.'],
    ['A day is a tuple `(orders, late, rainy)`. Write `gap(days)`: the share of late orders (in percent) on the rainy days minus that on the dry days, weighted by orders.', 'Mỗi ngày là một tuple `(orders, late, rainy)`. Viết `gap(days)`: tỉ lệ đơn trễ (phần trăm) của các ngày mưa trừ của các ngày khô, tính theo số đơn.'],
    ['Write `chance(days, tries=1000, seed=1)`: shuffle only the third values, `tries` times, and return the share (0 to 1) of the shuffles whose gap is at least as large as the real one, up or down.', 'Viết `chance(days, tries=1000, seed=1)`: chỉ xáo các giá trị thứ ba, `tries` lần, rồi trả về tỉ lệ (0 tới 1) các lần xáo có mức chênh ít nhất bằng mức chênh thật, lên hoặc xuống.'],
    ['Write `sentence(city, days)`. With at least 3 dry and 3 rainy days **and** a chance below 0.05: `DN: later on the 5 rainy days of this period (+23.8 points)`, or `earlier`. In all other cases: `HCM: not enough data to say (11 dry, 3 rainy days)`.', 'Viết `sentence(city, days)`. Có ít nhất 3 ngày khô, 3 ngày mưa **và** `chance` dưới 0,05 thì: `DN: later on the 5 rainy days of this period (+23.8 points)`, hoặc `earlier`. Mọi trường hợp còn lại: `HCM: not enough data to say (11 dry, 3 rainy days)`.'],
  ], dat: ['you get the output below, and in invented towns without any effect your sentence stays silent about 95 times out of 100.', 'ra đúng kết quả bên dưới, và với các thành phố bịa không hề có ảnh hưởng thì câu của bạn im lặng khoảng 95 trên 100 lần.'],
  giai: [chay({ id: '11-3-lab', tep: { 'sentence.py': CAU }, lenh: 'python3 sentence.py' }),
    p('**XX** is worth a second look: three and three days, no overlap at all, and still “not enough data”. Six days can be split into three and three in only 20 ways, and two of them are as extreme as the real one: 10%. With so few days **no** result could convince. **YY** has four and four, 70 ways, and that is enough for so clear a picture.', '**XX** đáng nhìn kỹ: ba ngày với ba ngày, không chồng lên nhau chút nào, mà vẫn “chưa đủ dữ liệu”. Sáu ngày chia thành ba và ba chỉ có 20 cách, và hai trong số đó cũng lệch hẳn như thật: 10%. Ít ngày như vậy thì **không** kết quả nào thuyết phục được. **YY** có bốn và bốn, 70 cách, nên một bức tranh rõ như thế là đủ.'),
    p('If you want the sentences in the tool: an option `--explain` in `cli.py` (`action="store_true"`), the rows of each city from `table` together with `weather.rain`, and tests for a clear case, for chance and for three against three days.', 'Muốn đưa các câu này vào công cụ: thêm tuỳ chọn `--explain` trong `cli.py` (`action="store_true"`), lấy các dòng của từng thành phố trong `table` cùng với `weather.rain`, và viết test cho một ca rõ ràng, một ca tình cờ, một ca ba ngày với ba ngày.')] },
  tu: [['weighted share', 'Calculated from sums, so that large days count more.', 'Tính từ tổng, nên ngày nhiều đơn có trọng lượng lớn hơn.', 'tỉ lệ có trọng số'], ['correlation', 'Two things happen together; the reason is still open.', 'Hai thứ cùng xảy ra; nguyên nhân thì chưa biết.', 'tương quan'], ['permutation test', 'Shuffle the labels many times and see how often chance does the same.', 'Xáo nhãn nhiều lần, xem tình cờ làm được điều tương tự bao nhiêu lần.', 'phép thử hoán vị'], ['percentage point', 'The distance between 8% and 10% is 2 percentage points.', 'Từ 8% tới 10% là cách nhau 2 điểm phần trăm.', 'điểm phần trăm']],
  chot: [['The core gets tables and returns tables.', 'Phần lõi nhận bảng và trả về bảng.'], ['“Unknown” is a group of its own.', '“Không rõ” là một nhóm riêng.'], ['Show the number of days next to each share.', 'Hiện số ngày bên cạnh mỗi tỉ lệ.'], ['Shuffle the labels before you believe a difference.', 'Xáo nhãn trước khi tin một mức chênh.'], ['Fix the limit before you look at the result.', 'Chốt ngưỡng trước khi nhìn kết quả.']],
  nguon: [['pandas: reshaping', ['unstack and its relatives.', 'unstack và họ hàng của nó.'], 'https://pandas.pydata.org/docs/user_guide/reshaping.html'], ['Spurious correlations', ['A collection against overconfidence.', 'Bộ sưu tập chữa bệnh quá tự tin.'], 'https://www.tylervigen.com/spurious-correlations']],
});

const B4 = bai({
  so: '11.4', slug: 'py-11-4-test-va-tong-ket', ten: ['Testing the tool and course wrap-up', 'Test công cụ và tổng kết khoá'],
  h2: ['Forty-one tests, one wheel, and the list of what you can do now', 'Bốn mươi mốt test, một wheel, và danh sách những gì bạn đã làm được'],
  moTa: 'Từ bảng ca nghiệm thu tới 41 test: dịch vụ giả bằng MockTransport, lõi thử bằng bảng nhỏ, cả công cụ thử qua main; cổng chất lượng ruff, format, pyright, pytest; dựng wheel và chạy ở thư mục trống; danh sách tự kiểm năng lực của cả khoá.',
  lead: ['The table with the six cases from Lesson 11.1 now becomes code. After that you close the project properly, and you look back at eleven chapters.', 'Bảng sáu ca của Bài 11.1 giờ biến thành mã. Sau đó bạn khép dự án lại cho đàng hoàng, và nhìn lại mười một chương.'],
  khoi: [
    h('1. The service, without the service', '1. Thử dịch vụ mà không cần dịch vụ'),
    ma('python', R.TEST_WEATHER, 'tests/test_weather.py'),
    p('Each test plays one bad day of the service. The last one is different: its text was copied from a **real** answer (shortened). If Open-Meteo changes its format, a test with an invented answer stays green for ever; so also try the real service once a month, with `look.py` from Lesson 11.1 or with a test that runs only on request.', 'Mỗi test diễn lại một ngày xấu của dịch vụ. Test cuối thì khác: nội dung chép từ một câu trả lời **thật** (đã rút gọn). Nếu Open-Meteo đổi định dạng, test dùng câu trả lời bịa sẽ xanh mãi mãi; vì vậy mỗi tháng hãy thử dịch vụ thật một lần, bằng `look.py` của Bài 11.1 hoặc một test chỉ chạy khi được gọi.'),
    h('2. The core, with small tables', '2. Phần lõi, với những bảng nhỏ'),
    ma('python', R.TEST_ANALYSE, 'tests/test_analyse.py'),
    p('In the first test the numbers are chosen so that every wrong way gives something else: averaging the daily shares would give 25, `>` instead of `>=` would lose the rainy day, and counting the missing day as dry would change 5.0.', 'Trong test đầu, các con số được chọn sao cho cách làm sai nào cũng ra số khác: lấy trung bình tỉ lệ từng ngày sẽ ra 25, viết `>` thay `>=` sẽ mất ngày mưa, còn tính ngày thiếu số liệu là ngày khô thì số 5.0 sẽ đổi.'),
    h('3. The whole tool, from the command line', '3. Cả công cụ, từ dòng lệnh'),
    ma('python', R.TEST_CLI, 'tests/test_cli.py'),
    h('4. The gate', '4. Cổng kiểm'),
    chay({ id: '11-4-cong', tep: { ...TAT_CA, 'look.py': NHIN, 'try_weather.py': THU, 'luck.py': MAY_RUI, 'sentence.py': CAU.replace('#---\n', ''), 'tests/test_weather.py': R.TEST_WEATHER, 'tests/test_analyse.py': R.TEST_ANALYSE, 'tests/test_cli.py': R.TEST_CLI }, an: [...AN, 'src/rainlate/analyse.py', 'src/rainlate/cli.py', 'look.py', 'try_weather.py', 'luck.py', 'sentence.py', 'tests/test_weather.py', 'tests/test_analyse.py', 'tests/test_cli.py'], lenh: ['uv sync -q', 'uv run ruff format -q', 'uv run ruff check', 'uv run ruff format --check', 'uv run pyright', 'uv run pytest -q', 'uv build --wheel -q', 'mkdir colleague', 'cd colleague', 'cp ../dist/*.whl .', 'python3 ../make_deliveries.py', 'uvx -q --from ./rainlate-1.0.0-py3-none-any.whl rainlate deliveries.csv --from 2026-11-01 --to 2026-11-14 ⟨2⟩'], win: ['uv sync -q', 'uv run ruff format -q', 'uv run ruff check', 'uv run ruff format --check', 'uv run pyright', 'uv run pytest -q', 'uv build --wheel -q', 'mkdir colleague', 'cd colleague', 'cp ../dist/*.whl .', 'python ../make_deliveries.py', 'uvx -q --from ./rainlate-1.0.0-py3-none-any.whl rainlate deliveries.csv --from 2026-11-01 --to 2026-11-14'] }),
    p('(All files of the project: `pyproject.toml`, `README.md`, `make_deliveries.py`, in `src/rainlate/` the files `src/rainlate/__init__.py`, `src/rainlate/cities.csv`, `src/rainlate/weather.py`, `src/rainlate/analyse.py`, `src/rainlate/cli.py`, and the three tests.) `uv run ruff format` comes first because your folder also contains the small files that you typed on the way (`look.py`, `try_weather.py`, `luck.py`, `sentence.py`). After that four checks, the fastest first. Put them into a file `check.sh` or into GitHub Actions, and nobody has to remember them.', '(Đủ các tệp của dự án: `pyproject.toml`, `README.md`, `make_deliveries.py`, trong `src/rainlate/` là `src/rainlate/__init__.py`, `src/rainlate/cities.csv`, `src/rainlate/weather.py`, `src/rainlate/analyse.py`, `src/rainlate/cli.py`, và ba tệp test.) `uv run ruff format` đứng đầu vì thư mục của bạn còn có các tệp nhỏ gõ dọc đường (`look.py`, `try_weather.py`, `luck.py`, `sentence.py`). Sau đó là bốn phép kiểm, nhanh trước chậm sau. Hãy đưa chúng vào tệp `check.sh` hoặc GitHub Actions để không ai phải nhớ.'),
    h('5. What you can do now', '5. Bạn làm được gì rồi'),
    p('Go through the list honestly. Behind each line stands the lesson to which you return if you hesitate.', 'Hãy đi qua danh sách này một cách thật thà. Sau mỗi dòng là bài để quay lại nếu bạn còn ngập ngừng.'),
    bang([['I can …', 'Tôi biết …'], ['Lesson', 'Bài']], [['read an amount, a phone number, a date typed by a person, and refuse what is unclear', 'đọc số tiền, số điện thoại, ngày do người gõ, và từ chối thứ không rõ'], '1.4, 5.8'], [['explain why a default list “remembers” and what a copy is', 'giải thích vì sao list mặc định “biết nhớ” và bản chép là gì'], '2.2, 3.1'], [['process a file larger than the memory', 'xử lý một tệp lớn hơn bộ nhớ'], '3.4'], [['check foreign data at the entrance, and work inside with types', 'kiểm dữ liệu lạ ở cửa vào, bên trong làm việc với kiểu rõ ràng'], '4.5, 6.2'], [['read and write Excel without losing a zero or running a formula', 'đọc ghi Excel mà không mất số 0, không chạy nhầm công thức'], '5.7'], [['write a file so that nobody ever sees half of it', 'ghi tệp sao cho không ai thấy bản dở dang'], '5.2'], [['set up a project that a stranger can start with one command', 'dựng một dự án mà người lạ chạy được bằng một lệnh'], '6.1, 6.6'], [['put a net under old code before I change it', 'giăng lưới cho mã cũ trước khi sửa'], '7.5'], [['call an API that is slow, limited and sometimes wrong', 'gọi một API chậm, có hạn mức, đôi khi trả sai'], '8.2, 8.5'], [['decide between a loop, asyncio, threads and processes', 'chọn giữa vòng lặp, asyncio, luồng và tiến trình'], '9.3, 9.5'], [['join two tables and prove that nothing was lost', 'ghép hai bảng và chứng minh không rơi gì'], '10.3, 10.6'], [['explain to a manager why my number is another one than his', 'giải thích cho quản lý vì sao số của tôi khác số của họ'], '10.6']),
    p('With this project and the one of Chapter 12 you have two answers to the question “show me something you have built”. Put `rainlate` on GitHub: README with an example of the output, tests that run in Actions, no invented claims. Keep the line “The example data are invented” in it: an honest reader will ask. Three sentences are enough for an interview: which question, which decision was difficult (for example “incomplete answers are used, but not kept”), and what you would do differently today.', 'Có dự án này và dự án của Chương 12, bạn đã có hai câu trả lời cho câu “cho xem thứ bạn từng làm”. Hãy đưa `rainlate` lên GitHub: README có ví dụ kết quả, test chạy trong Actions, không khoe điều không có. Giữ nguyên dòng “The example data … are invented” trong đó: người đọc kỹ sẽ hỏi. Phỏng vấn thì ba câu là đủ: câu hỏi ban đầu là gì, quyết định nào khó (ví dụ “câu trả lời thiếu thì dùng nhưng không giữ”), và nếu làm lại hôm nay thì bạn làm khác chỗ nào.'),
    bay(['the last ten percent', 'mười phần trăm cuối'], 'It runs on your computer, the README is “coming later”, the test for the bad file is missing. Nobody else will ever use this tool. The last evening, README, wheel, empty folder, is what separates a program from a product.', 'Nó chạy trên máy bạn, README “để sau”, còn thiếu test cho tệp hỏng. Sẽ không ai khác dùng công cụ này. Buổi tối cuối cùng, với README, wheel và thư mục trống, chính là thứ phân biệt một chương trình với một sản phẩm.'),
    kexau('Before the repository becomes public, look at it with foreign eyes: the folder `weather` and `deliveries.csv` in git (here invented, at work real), your e-mail address in `pyproject.toml` (Lesson 6.1), an early commit with a key.\nDefence: `.gitignore` for data and cache, a scanner such as gitleaks over the **whole history**, and if in doubt a fresh repository with one clean first commit instead of the old one.', 'Trước khi công khai kho mã, hãy nhìn nó bằng con mắt người lạ: thư mục `weather` và `deliveries.csv` nằm trong git (ở đây là bịa, đi làm là thật), địa chỉ email của bạn trong `pyproject.toml` (Bài 6.1), một commit hồi đầu có khoá.\nCách phòng: `.gitignore` cho dữ liệu và bộ nhớ đệm, quét bằng gitleaks trên **toàn bộ lịch sử**, và còn ngờ thì mở kho mới với một commit đầu sạch sẽ thay cho kho cũ.'),
  ],
  lab: { phut: 90, viec: [
    ['Bring all tests to green in your project, then break the code in five ways of your own (for example `>` instead of `>=`, save before checking, forget `unknown`). Each time a test must turn red; if not, write it.', 'Đưa mọi test trong dự án của bạn về xanh, rồi làm hỏng mã theo năm cách do bạn nghĩ ra (ví dụ `>` thay `>=`, lưu trước khi kiểm, quên `unknown`). Lần nào cũng phải có test đỏ; không có thì viết thêm.'],
    ['Give the wheel and the README to somebody else. Watch, and say nothing. Write down every place at which he hesitates.', 'Đưa wheel và README cho một người khác. Ngồi nhìn, và không nói gì. Ghi lại mọi chỗ người ấy ngập ngừng.'],
    ['Repair the two worst places and raise the version (`uv version --bump minor`).', 'Sửa hai chỗ tệ nhất rồi tăng phiên bản (`uv version --bump minor`).'],
  ], dat: ['the other person has got a report without your help.', 'người kia đã có được báo cáo mà không cần bạn giúp.'],
  giai: [p('There is no solution to copy here. What usually comes out of the second task: the form of `deliveries.csv` is not clear from the README (add three example lines), `--from` and `--to` are forgotten (a good reason for a sensible default, for example the last 14 days), and the word “unknown” is not understood (one sentence below the table).', 'Phần này không có lời giải để chép. Việc thứ hai thường lộ ra những điều sau: đọc README chưa rõ `deliveries.csv` trông thế nào (thêm ba dòng ví dụ), quên `--from` và `--to` (lý do tốt để có mặc định hợp lý, ví dụ 14 ngày gần nhất), và không hiểu chữ “unknown” (thêm một câu dưới bảng).')] },
  tu: [['quality gate', 'The commands that must be green before something counts.', 'Các lệnh phải xanh thì mới được tính.', 'cổng chất lượng'], ['end-to-end test', 'A test from the command line to the output.', 'Test đi từ dòng lệnh tới kết quả.'], ['recorded answer', 'A real answer that is kept as test data.', 'Câu trả lời thật được giữ làm dữ liệu test.']],
  chot: [['Each agreed case is a test with a name.', 'Mỗi ca đã thống nhất là một test có tên.'], ['Choose numbers so that every wrong way gives another result.', 'Chọn con số sao cho cách sai nào cũng ra kết quả khác.'], ['Finished means: somebody else has used it.', 'Xong nghĩa là: đã có người khác dùng được.']],
  nguon: [['pytest: good integration practices', ['src layout and tests.', 'Cách để src và test.'], 'https://docs.pytest.org/en/stable/explanation/goodpractices.html']],
  lien: [[['Tests as a condition in GitHub Actions', 'Biến test thành điều kiện trong GitHub Actions'], ['The four commands on every pull request.', 'Bốn lệnh đó chạy trên mỗi pull request.'], '/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong']],
});

export default [B1, B2, B3, B4];
