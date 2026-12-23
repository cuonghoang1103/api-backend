/** Chương 12 (phần 2): cho chạy theo lịch và để người khác trông được. */
import { bai, h, p, ul, ol, bang, js, bay, kexau, o, dong, tang, hinh, ma, chay, repl, vet, giai, phaiRa } from './_chung.mjs';
import * as C from './_cod.mjs';

const MO = { 'src/codcheck/check.py': C.CHECK, 'src/codcheck/state.py': C.STATE, 'src/codcheck/inbox.py': C.INBOX, 'src/codcheck/bank.py': C.BANK, 'src/codcheck/report.py': C.REPORT, 'src/codcheck/mail.py': C.MAIL, 'src/codcheck/config.py': C.CONFIG, 'src/codcheck/app.py': C.APP, 'src/codcheck/cli.py': C.CLI };
const TAT_CA = { 'pyproject.toml': C.TOML, 'README.md': C.README, 'src/codcheck/__init__.py': C.INIT, ...MO, 'make_template.py': C.TEMPLATE, 'make_day.py': C.DAY, 'practice_bank.py': C.BANK_GIA, 'codcheck.toml': C.CAU_HINH, '.env': 'COD_BANK_KEY=practice\n' };
const TEN = Object.keys(TAT_CA);

const B4 = bai({
  so: '12.4', slug: 'py-12-4-lich-chay', ten: ['Run it every morning: schedules, locks and safe repeats', 'Cho chạy mỗi sáng: lịch, khoá và chạy lại an toàn'],
  h2: ['It ran on your screen. At 06:30 there is no screen.', 'Trên màn hình của bạn nó chạy được. Lúc 06:30 thì không có màn hình nào.'],
  moTa: 'Vì sao script chạy theo lịch hay hỏng: sai thư mục, sai Python, thiếu biến môi trường, và cách tự thử bằng env -i; ráp cả buổi sáng trong app.py; tính lại rồi chỉ gửi thứ mới; khoá SQLite tự mất khi chương trình chết; một lệnh uv run chạy từ bất cứ đâu; Windows Task Scheduler; đồng hồ của máy chủ.',
  lead: ['Most scheduled scripts do not fail because of Python. They fail because the scheduler starts them in another folder, without your PATH and without your variables, twice at the same time, or not at all because the laptop was asleep. This lesson removes these causes one by one.', 'Phần lớn script chạy theo lịch không hỏng vì Python. Chúng hỏng vì trình đặt lịch khởi động chúng ở thư mục khác, không có PATH của bạn, không có biến của bạn, chạy hai lượt cùng lúc, hoặc không chạy vì laptop đang ngủ. Bài này gỡ từng nguyên nhân một.'],
  khoi: [
    h('1. Be the scheduler for a minute', '1. Đóng vai trình đặt lịch một phút'),
    chay({ id: '12-4-noi-chay', tep: { 'where.py': `
import os
import shutil
from pathlib import Path

print("folder has where.py:", Path("where.py").exists(),
      "| key:", "COD_BANK_KEY" in os.environ,
      "| uv found:", shutil.which("uv") is not None)
` }, lenh: ['COD_BANK_KEY=practice python3 where.py', 'env -i PATH=/usr/bin:/bin sh -c "cd / && $(command -v python3) $PWD/where.py"'], win: ['$env:COD_BANK_KEY="practice"; python where.py', '$P = $PWD; cd C:\\Windows\\System32; Remove-Item Env:COD_BANK_KEY; python $P\\where.py'] }),
    p('`env -i` starts a command with an **empty** environment: this is roughly what cron gives you. Three things that were true a second ago are false. With this one line you find in the afternoon what would otherwise happen at half past six. The answers:', '`env -i` chạy một lệnh với môi trường **trống**: gần giống những gì cron đưa cho bạn. Ba điều vừa đúng một giây trước giờ đều sai. Nhờ một dòng này, buổi chiều bạn đã thấy chuyện mà nếu không thì sáu rưỡi sáng mới xảy ra. Cách chữa:'),
    bang([['What is different', 'Khác ở đâu'], ['Answer', 'Cách chữa']], [['the current folder', 'thư mục đang đứng'], ['no relative path without an anchor: `home` in `codcheck.toml` is meant relative to this file, and `load` makes it absolute', 'không có đường dẫn tương đối nào thiếu chỗ neo: `home` trong `codcheck.toml` tính từ chính tệp đó, và `load` đổi nó thành tuyệt đối']], [['the PATH', 'PATH'], ['full path of `uv`; `uv` then takes the Python and the packages of the project', 'ghi đường dẫn đầy đủ của `uv`; `uv` sẽ lấy đúng Python và gói của dự án']], [['the variables', 'biến môi trường'], ['`uv run --env-file .env`; the file is readable only for the account of the job (`chmod 600`)', '`uv run --env-file .env`; tệp này chỉ tài khoản chạy việc đọc được (`chmod 600`)']], [['nobody looks at the screen', 'không ai nhìn màn hình'], ['log file, exit code, mail (next lesson)', 'tệp nhật ký, mã thoát, thư (bài sau)']]),
    h('2. The configuration and the mails', '2. Cấu hình và thư'),
    ma('python', C.CONFIG, 'src/codcheck/config.py'),
    ma('toml', C.CAU_HINH, 'codcheck.toml'),
    ma('python', C.MAIL, 'src/codcheck/mail.py'),
    p('`EmailMessage` is the same class that you read mails with; `smtplib` sends it. Two lines matter: the `context`, without which Python would encrypt but **not check** with whom it is talking, and `timeout`, without which a silent server stops your morning for ever. As long as `smtp` is missing in the configuration, mails become `.eml` files that you can open with a double click.', '`EmailMessage` chính là class bạn dùng để đọc thư; `smtplib` gửi nó đi. Có hai chỗ quan trọng: `context`, thiếu nó thì Python vẫn mã hoá nhưng **không kiểm** mình đang nói chuyện với ai, và `timeout`, thiếu nó thì một máy chủ im lặng làm buổi sáng của bạn đứng mãi. Khi cấu hình chưa có `smtp` thì thư thành các tệp `.eml`, bấm đúp là mở được.'),
    h('3. One morning', '3. Một buổi sáng'),
    ma('python', C.APP, 'src/codcheck/app.py'),
    p('Read `morning` from the bottom up. It does not ask “have I run today?” but **calculates the last three days again and sends only what has changed**. This one idea answers nearly all questions of repeating:', 'Hãy đọc `morning` từ dưới lên. Nó không hỏi “hôm nay mình chạy chưa?” mà **tính lại ba ngày gần nhất và chỉ gửi thứ đã thay đổi**. Riêng ý này trả lời gần hết các câu hỏi về chuyện chạy lại:'),
    ul(['Started twice: the second time the report says the same as the last mail, nothing goes out.', 'Chạy hai lần: lần hai báo cáo nói y hệt lá thư gần nhất, không gửi gì.'], ['The numbers go 100, 60, 100: three mails. We compare with the **last** mail of this day, not with all of them; otherwise the third would be “already sent”, and the accounts would keep the wrong 60.', 'Số đi 100, 60, rồi 100: ba thư. Ta so với lá thư **gần nhất** của ngày đó, không so với mọi thư từng gửi; nếu không, lần ba sẽ thành “đã gửi rồi”, và kế toán giữ con số 60 sai.'], ['A correction for an old day: `open_days` brings this day back once.', 'Tệp sửa cho một ngày cũ: `open_days` đưa ngày đó trở lại một lần.'], ['Hue is late: at 06:30 the report says “no file from HUE”, at 08:00 the numbers are different, a new mail goes out. So simply **schedule it three times**.', 'Huế gửi muộn: 06:30 báo cáo ghi “no file from HUE”, 08:00 số đã khác, một thư mới được gửi. Vậy cứ **đặt lịch ba lần**.'], ['The computer was off yesterday: today the day before is among the three days.', 'Hôm qua máy tắt: hôm nay ngày kia vẫn nằm trong ba ngày.'], ['Nobody has sent anything: `yesterday` is always in the list, so silence becomes a report.', 'Không ai gửi gì: `hôm qua` luôn có trong danh sách, nên sự im lặng cũng thành một báo cáo.']),
    p('Between sending and remembering remains a gap: if the power fails exactly there, the mail goes out twice. The other order would lose it. You have to choose, and for a report twice is better than never. Why “exactly once” does not exist, and how the outbox pattern handles this for orders and payments, is explained in the course Background Jobs.', 'Giữa gửi và ghi nhớ vẫn còn một khe: mất điện đúng lúc đó thì thư đi hai lần. Làm theo thứ tự ngược lại thì mất thư. Bạn buộc phải chọn, và với báo cáo thì hai lần vẫn hơn không lần nào. Vì sao không có chuyện “đúng một lần”, và mẫu outbox xử lý việc này ra sao với đơn hàng và thanh toán, thì khoá Background Jobs giải thích.'),
    h('4. Only one at a time', '4. Mỗi lúc một lượt'),
    p('A lock file that you create and delete yourself has a famous weakness: the program dies, the file stays, and from then on **every** morning says “already running”. `only_one` borrows the lock of SQLite: it belongs to the process, and the operating system takes it back when the process ends, whatever the reason. Try it with the hardest one:', 'Tệp khoá mà bạn tự tạo rồi tự xoá có một điểm yếu nổi tiếng: chương trình chết, tệp ở lại, và từ đó **sáng nào** cũng “đang chạy rồi”. `only_one` mượn khoá của SQLite: khoá thuộc về tiến trình, và hệ điều hành thu lại khi tiến trình kết thúc, bất kể vì sao. Hãy thử bằng cách chết khó nhất:'),
    chay({ id: '12-4-khoa', tep: { ...TAT_CA, 'try_lock.py': `
import subprocess
import sys
from pathlib import Path

from codcheck.app import Busy, only_one

HOLD = """
import time
from pathlib import Path
from codcheck.app import only_one
with only_one(Path("lock.db")):
    print("locked", flush=True)
    time.sleep(60)
"""


def try_it() -> str:
    try:
        with only_one(Path("lock.db")):
            return "free"
    except Busy as e:
        return str(e)


other = subprocess.Popen([sys.executable, "-c", HOLD], stdout=subprocess.PIPE)
other.stdout.readline()                           # ⟦wait until it has the lock|||chờ tới khi nó giữ khoá⟧
print("while the other works:", try_it())
other.kill()                                      # ⟦no chance to clean up|||không kịp dọn dẹp gì⟧
other.wait()
print("after its sudden death:", try_it())
other.stdout.close()
` }, an: TEN, lenh: ['uv sync -q', 'uv run python try_lock.py'] }),
    p('(In the finished project: `pyproject.toml`, `README.md`, the modules `src/codcheck/__init__.py`, `src/codcheck/check.py`, `src/codcheck/state.py`, `src/codcheck/inbox.py`, `src/codcheck/bank.py`, `src/codcheck/report.py`, `src/codcheck/mail.py`, `src/codcheck/config.py`, `src/codcheck/app.py`, `src/codcheck/cli.py`, and `make_template.py`, `make_day.py`, `practice_bank.py`, `codcheck.toml`, `.env`.) `subprocess.Popen` starts a second program and goes on at once; `subprocess.run` waits for it.', '(Trong dự án đủ tệp: `pyproject.toml`, `README.md`, các module `src/codcheck/__init__.py`, `src/codcheck/check.py`, `src/codcheck/state.py`, `src/codcheck/inbox.py`, `src/codcheck/bank.py`, `src/codcheck/report.py`, `src/codcheck/mail.py`, `src/codcheck/config.py`, `src/codcheck/app.py`, `src/codcheck/cli.py`, cùng `make_template.py`, `make_day.py`, `practice_bank.py`, `codcheck.toml`, `.env`.) `subprocess.Popen` khởi động chương trình thứ hai rồi chạy tiếp ngay; `subprocess.run` thì chờ nó xong.'),
    h('5. The command line, and a dress rehearsal', '5. Dòng lệnh, và buổi tổng duyệt'),
    ma('python', C.CLI, 'src/codcheck/cli.py'),
    ma('python', C.BANK_GIA, 'practice_bank.py'),
    p('The working folder `data` belongs on a disk of this computer: the lock of SQLite is not reliable on a network drive. Only the inbox may lie there (`inbox = "//server/cod"`). `do_run` is the frame around the morning: lock, database and client in one `with`, an exit code, and an `except Exception` that is right for once, because here is the last place at which somebody can still be told. `practice_bank.py` plays the bank; `.env` contains `COD_BANK_KEY=practice`.', 'Thư mục làm việc `data` phải nằm trên đĩa của máy này: khoá của SQLite không đáng tin trên ổ mạng. Chỉ hộp thư đến được để ở đó (`inbox = "//server/cod"`). `do_run` là cái khung quanh buổi sáng: khoá, cơ sở dữ liệu và client trong một `with`, một mã thoát, và một `except Exception` mà lần này là đúng chỗ, vì đây là nơi cuối cùng còn báo được cho ai đó. `practice_bank.py` đóng vai ngân hàng; `.env` có `COD_BANK_KEY=practice`.'),
    chay({ id: '12-4-tong-duyet', tep: { ...TAT_CA, 'late_file.py': `
"""⟦08:00: Hanoi has corrected its file.|||08:00: Hà Nội đã sửa tệp.⟧"""
import os
import time
from pathlib import Path

path = Path("data/in/HN_2026-12-22 (1).csv")
path.write_text("""code;driver;cod;state
SM-101;An;120000;delivered
SM-102;An;180000;delivered
SM-103;Binh;150000;delivered
SM-104;Binh;90000;returned
""", encoding="utf-8")
os.utime(path, (time.time() - 600, time.time() - 600))
` }, an: TEN, lenh: ['uv sync -q', 'uv run python make_template.py', 'python3 make_day.py', 'uv run --env-file .env python practice_bank.py codcheck run --today 2026-12-23; echo "exit code $?"', 'uv run --env-file .env python practice_bank.py codcheck run --today 2026-12-23; echo "exit code $?"', 'python3 late_file.py', 'uv run --env-file .env python practice_bank.py codcheck run --today 2026-12-23', 'grep -h "^Subject\\|^To" data/outbox/*.eml'], win: ['uv sync -q', 'uv run python make_template.py', 'python make_day.py', 'uv run --env-file .env python practice_bank.py codcheck run --today 2026-12-23; echo "exit code $LASTEXITCODE"', 'uv run --env-file .env python practice_bank.py codcheck run --today 2026-12-23; echo "exit code $LASTEXITCODE"', 'python late_file.py', 'uv run --env-file .env python practice_bank.py codcheck run --today 2026-12-23', 'Select-String "^Subject|^To" data/outbox/*.eml'] }),
    p('First run: the report goes out, and because of the price list the exit code is 1 and the administrator gets a mail. Second run: nothing new. After the correction: a second report. Binh is fine now, and instead there is the note that HN has changed its file.', 'Lượt đầu: báo cáo được gửi, và vì tệp bảng giá nên mã thoát là 1, người quản trị nhận một lá thư. Lượt hai: không có gì mới. Sau khi có tệp sửa: báo cáo thứ hai. Anh Bình giờ đã ổn, thay vào đó là ghi chú HN đã đổi tệp.'),
    h('6. One command that works from everywhere', '6. Một lệnh chạy được từ bất cứ đâu'),
    chay({ id: '12-4-tu-xa', tep: TAT_CA, an: TEN, lenh: ['uv sync -q', 'uv run python make_template.py', 'mkdir elsewhere', 'cd elsewhere', 'P=$(cd .. && pwd); env -i HOME="$P" "$(command -v uv)" run --project "$P" --env-file "$P/.env" --no-sync codcheck status --config "$P/codcheck.toml"; echo "exit code $?"'], win: ['uv sync -q', 'uv run python make_template.py', '$P = (Get-Location).Path', 'mkdir elsewhere; cd elsewhere', 'uv run --project $P --env-file $P\\.env --no-sync codcheck status --config $P\\codcheck.toml; echo "exit code $LASTEXITCODE"'] }),
    p('Empty environment, foreign folder, and the program finds everything (exit code 1 is right: there has been no good run yet). `--project` says where the project lies, `--no-sync` forbids `uv` to install anything at half past six. With `run` instead of `status` this is the line for the scheduler:', 'Môi trường trống, thư mục lạ, mà chương trình vẫn tìm thấy mọi thứ (mã thoát 1 là đúng: chưa có lượt chạy tốt nào). `--project` nói dự án nằm đâu, `--no-sync` cấm `uv` cài đặt gì lúc sáu rưỡi sáng. Thay `status` bằng `run` là có dòng lệnh cho trình đặt lịch:'),
    bang([['System', 'Hệ điều hành'], ['Where', 'Đặt ở đâu'], ['Learn it here', 'Học ở đây']], ['Linux', ['crontab or a systemd timer', 'crontab hoặc systemd timer'], ['[Linux & Bash 11.2](/courses/linux-bash/learn?lessonSlug=lnx-11-2-cron-timer)', '[Linux & Bash 11.2](/courses/linux-bash/learn?lessonSlug=lnx-11-2-cron-timer)']], ['macOS', 'launchd', ['[Linux & Bash 15.2](/courses/linux-bash/learn?lessonSlug=lnx-15-2-macos-cong-cu)', '[Linux & Bash 15.2](/courses/linux-bash/learn?lessonSlug=lnx-15-2-macos-cong-cu)']], ['GitHub Actions', ['`schedule`, often late, nothing for a job with a deadline', '`schedule`, hay trễ, không hợp với việc có giờ hẹn'], ['[GitHub Actions 1.3](/courses/github-actions/learn?lessonSlug=ga-1-3-lich-cron)', '[GitHub Actions 1.3](/courses/github-actions/learn?lessonSlug=ga-1-3-lich-cron)']], ['Windows', 'Task Scheduler', ['below', 'ngay dưới đây']]),
    h('7. Windows Task Scheduler', '7. Windows Task Scheduler'),
    p('In an office the computer is usually a Windows one. In PowerShell:', 'Ở văn phòng thì máy thường chạy Windows. Trong PowerShell:'),
    ma('powershell', `
$P = "C:\\codcheck"
$uv = (Get-Command uv).Source
$arguments = "run --project $P --env-file $P\\.env --no-sync codcheck run --config $P\\codcheck.toml"
$action = New-ScheduledTaskAction -Execute $uv -Argument $arguments -WorkingDirectory $P
$times = "06:30", "08:00", "10:00" | ForEach-Object { New-ScheduledTaskTrigger -Daily -At $_ }
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -MultipleInstances IgnoreNew \`
    -ExecutionTimeLimit (New-TimeSpan -Minutes 15) -AllowStartIfOnBatteries
Register-ScheduledTask -TaskName "codcheck" -Action $action -Trigger $times -Settings $settings

Start-ScheduledTask -TaskName "codcheck"          # try it now
Get-ScheduledTaskInfo -TaskName "codcheck"        # LastRunTime, LastTaskResult = our exit code
`, 'schedule.ps1'),
    ul(['**`-StartWhenAvailable`**: was the computer off at 06:30, the task starts when it is on again.', '**`-StartWhenAvailable`**: 06:30 máy đang tắt thì lúc máy bật lại, việc sẽ chạy.'], ['**`-ExecutionTimeLimit`**: without it a hanging run may live for **three days**, and `IgnoreNew` skips all the others meanwhile.', '**`-ExecutionTimeLimit`**: không có nó thì một lượt bị treo được sống tới **ba ngày**, và trong lúc đó `IgnoreNew` bỏ qua mọi lượt khác.'], ['**`-WorkingDirectory`**: without it the task starts in `C:\\Windows\\System32`.', '**`-WorkingDirectory`**: không có nó thì việc chạy trong `C:\\Windows\\System32`.'], ['Registered like this, the task runs as you. In the window of the task choose “Run whether user is logged on or not”, otherwise nothing happens when nobody is logged on.', 'Đăng ký như trên thì việc chạy dưới tên bạn. Trong cửa sổ của việc đó, hãy chọn “Run whether user is logged on or not”, không thì lúc chẳng ai đăng nhập sẽ không có gì chạy.']),
    o('What we have not tested: these commands follow the documentation of Microsoft, but this course was written on a Mac. Run `Start-ScheduledTask` once and look at `LastTaskResult` before you rely on it.', 'Phần chưa thử: các lệnh này viết theo tài liệu của Microsoft, còn khoá học được soạn trên máy Mac. Hãy chạy `Start-ScheduledTask` một lần và xem `LastTaskResult` trước khi trông cậy vào nó.'),
    bay(['the clock of the server', 'đồng hồ của máy chủ'], 'A rented server runs on UTC. `30 6 * * *` is then 13:30 in Hanoi, and `date.today()` at 06:30 Hanoi time still says yesterday. Our program takes the date from `ZoneInfo("Asia/Ho_Chi_Minh")` (Lesson 5.6); the hour of the schedule you have to set yourself.', 'Máy chủ đi thuê chạy theo giờ UTC. Khi đó `30 6 * * *` là 13:30 ở Hà Nội, còn `date.today()` lúc 06:30 giờ Hà Nội vẫn trả lời là hôm qua. Chương trình của ta lấy ngày từ `ZoneInfo("Asia/Ho_Chi_Minh")` (Bài 5.6); còn giờ trong lịch thì bạn phải tự đặt cho đúng.'),
    kexau('A scheduled job is a gift for an intruder: it runs by itself, often with more rights than necessary, and nobody watches. If everybody may write into `C:\\codcheck`, a changed `cli.py` runs tomorrow at 06:30 with the key of the bank.\nDefence: an own account for the job without administrator rights; the folder of the **program** writable only for you, the job itself may write only into `data/`; `.env` readable only for the job; and a look at the list of all scheduled tasks now and then.', 'Việc chạy theo lịch là món quà cho kẻ xâm nhập: nó tự chạy, thường có quyền nhiều hơn cần thiết, và không ai nhìn. Nếu ai cũng ghi được vào `C:\\codcheck` thì một tệp `cli.py` bị sửa sẽ chạy lúc 06:30 sáng mai, kèm khoá của ngân hàng.\nCách phòng: một tài khoản riêng cho việc này, không có quyền quản trị; thư mục **chương trình** chỉ bạn ghi được, bản thân việc chạy chỉ được ghi vào `data/`; `.env` chỉ việc này đọc được; và thỉnh thoảng xem lại danh sách mọi việc đã đặt lịch.'),
  ],
  lab: { phut: 75, viec: [
    ['Do the dress rehearsal in your project. Then schedule the program really, for a time in three minutes, on the system you have. Check the log, not the screen.', 'Làm buổi tổng duyệt trong dự án của bạn. Rồi đặt lịch chạy thật, vào giờ của ba phút nữa, trên hệ điều hành bạn đang có. Kiểm bằng nhật ký, không nhìn màn hình.'],
    ['A run that hangs keeps the lock, and all following runs give up politely. Write `run_limited(command, seconds)`: starts the list `command`, waits at most `seconds`, and returns `(exit code, last line of the output)`. Output and errors count together (`stderr=subprocess.STDOUT`). If the time is over, the program is killed **together with everything it has started**, and the result is `(124, "stopped after 1 s")`. This matters here: `uv run codcheck` consists of two programs, and if you kill only `uv`, Python goes on and keeps the lock. On macOS and Linux `Popen(…, start_new_session=True)` puts the whole family into one group, and `os.killpg(process.pid, signal.SIGKILL)` ends it; on Windows `taskkill /F /T /PID …` does this.', 'Một lượt chạy bị treo thì vẫn giữ khoá, và mọi lượt sau lịch sự bỏ cuộc. Viết `run_limited(command, seconds)`: khởi động danh sách `command`, chờ nhiều nhất `seconds` giây, trả về `(mã thoát, dòng cuối của phần in ra)`. Phần in ra và phần báo lỗi tính chung (`stderr=subprocess.STDOUT`). Hết giờ thì chương trình bị dừng **cùng mọi thứ nó đã khởi động**, và kết quả là `(124, "stopped after 1 s")`. Ở đây chuyện này rất quan trọng: `uv run codcheck` gồm hai chương trình, chỉ dừng `uv` thì Python vẫn chạy tiếp và giữ khoá. Trên macOS và Linux, `Popen(…, start_new_session=True)` gom cả nhà vào một nhóm, và `os.killpg(process.pid, signal.SIGKILL)` dừng cả nhóm; trên Windows thì `taskkill /F /T /PID …` làm việc đó.'],
  ], dat: ['the log contains a run that you did not start by hand, and `run_limited` gives the output below.', 'nhật ký có một lượt chạy mà bạn không tự bấm, và `run_limited` ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '12-4-lab', tep: { 'run_limited.py': `
import os
import signal
import subprocess
import sys


def stop_all(process: subprocess.Popen) -> None:
    if sys.platform == "win32":
        subprocess.run(["taskkill", "/F", "/T", "/PID", str(process.pid)],
                       capture_output=True)
    else:
        os.killpg(process.pid, signal.SIGKILL)


def run_limited(command: list[str], seconds: float) -> tuple[int, str]:
    process = subprocess.Popen(command, stdout=subprocess.PIPE,
                               stderr=subprocess.STDOUT, encoding="utf-8",
                               start_new_session=True)
    try:
        output, _ = process.communicate(timeout=seconds)
    except subprocess.TimeoutExpired:
        stop_all(process)
        process.communicate()                     # ⟦collect the dead process|||dọn tiến trình đã chết⟧
        return 124, f"stopped after {seconds} s"
    lines = output.splitlines()
    return process.returncode, lines[-1] if lines else ""


#---
import time
from pathlib import Path

for program in ("print('one'); print('two')", "raise SystemExit(3)",
                "import sys; print('out', flush=True); sys.exit('no bank')"):
    print(run_limited([sys.executable, "-c", program], seconds=20))
# ⟦like uv: starts another program and waits for it|||giống uv: khởi động chương trình khác rồi chờ⟧
CHILD = "import time, pathlib; time.sleep(3); pathlib.Path('alive.txt').touch()"
parent = ("import subprocess, sys; "
          f"subprocess.run([sys.executable, '-c', {CHILD!r}])")
print(run_limited([sys.executable, "-c", parent], seconds=1))
time.sleep(3)
print("the child went on:", Path("alive.txt").exists())
` }, lenh: 'python3 run_limited.py' }), p('124 is the number that the Linux command `timeout` uses for the same thing. The command is a **list**: no shell in between, so a file called `a; rm -rf x` is only a strange name.', '124 là con số mà lệnh `timeout` của Linux dùng cho cùng chuyện này. Lệnh là một **danh sách**: không có shell đứng giữa, nên một tệp tên `a; rm -rf x` cũng chỉ là cái tên lạ.')] },
  tu: [['scheduler', 'The program that starts others at fixed times.', 'Chương trình khởi động chương trình khác theo giờ.', 'trình đặt lịch'], ['idempotent', 'Doing it twice has the same effect as once.', 'Làm hai lần cũng như một lần.', 'làm lại không sao'], ['stale lock', 'A lock whose owner is dead.', 'Khoá mà chủ của nó đã chết.', 'khoá mồ côi']],
  chot: [['Test with an empty environment and from a foreign folder.', 'Thử với môi trường trống và từ thư mục lạ.'], ['Calculate again, send only what is new, then you may run as often as you like.', 'Tính lại, chỉ gửi thứ mới, khi đó chạy bao nhiêu lần cũng được.'], ['Let the operating system hold the lock.', 'Để hệ điều hành giữ khoá.'], ['Each run needs a time limit.', 'Lượt chạy nào cũng cần giới hạn thời gian.']],
  nguon: [['Python: subprocess', ['run, Popen, timeout.', 'run, Popen, timeout.'], 'https://docs.python.org/3/library/subprocess.html'], ['Microsoft: New-ScheduledTaskSettingsSet', ['All settings of a task.', 'Mọi thiết lập của một việc.'], 'https://learn.microsoft.com/en-us/powershell/module/scheduledtasks/new-scheduledtasksettingsset']],
  lien: [[['Background Jobs: at least once', 'Background Jobs: giao ít nhất một lần'], ['Why “exactly once” does not exist.', 'Vì sao không có “đúng một lần”.'], '/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once'], [['Background Jobs: the outbox', 'Background Jobs: mẫu outbox'], ['Sending and remembering in one transaction.', 'Gửi và ghi nhớ trong một giao dịch.'], '/courses/background-jobs/learn?lessonSlug=job-6-2-outbox']],
});

const B5 = bai({
  so: '12.5', slug: 'py-12-5-van-hanh-ban-giao', ten: ['A program that others can run: logs, alerts, self-check', 'Chương trình người khác chạy được: nhật ký, cảnh báo, tự kiểm'],
  h2: ['You are on holiday, and it still works', 'Bạn đang nghỉ phép, và nó vẫn chạy'],
  moTa: 'Ba cách im lặng của một chương trình và ai nhận ra; nhật ký một lượt chạy; lệnh status và doctor; nhịp tim cho trường hợp không chạy; README theo kiểu "thấy gì thì làm gì"; sang máy mới, lên phiên bản Python mới và so kết quả cũ với mới; phụ lục đủ bộ test của dự án.',
  lead: ['A program is finished when somebody else can look after it. How to train the people and hold the handover meeting is taught in the course for Forward Deployed Engineers. Here you write the part inside the program that makes this possible: it says how it feels.', 'Một chương trình chỉ xong khi người khác trông được nó. Đào tạo người ta ra sao, họp bàn giao thế nào thì khoá Forward Deployed Engineer dạy. Ở đây bạn viết phần nằm trong chương trình để chuyện đó làm được: nó tự nói mình đang khoẻ hay không.'],
  khoi: [
    h('1. Who notices?', '1. Ai nhận ra?'),
    bang([['What happens', 'Chuyện gì xảy ra'], ['Who tells it', 'Ai báo'], ['In our program', 'Trong chương trình này']],
      [['it runs, all is well', 'chạy, mọi thứ ổn'], ['the report itself', 'chính bản báo cáo'], ['mail to accounting, a line in the log', 'thư cho kế toán, một dòng nhật ký']],
      [['it runs, something is wrong', 'chạy, có thứ hỏng'], ['the program', 'chương trình'], ['mail to `alarm_to`, exit code 1 or 2', 'thư tới `alarm_to`, mã thoát 1 hoặc 2']],
      [['**it does not run at all**', '**không chạy chút nào**'], ['somebody **else** has to miss it', 'phải có **người khác** thấy thiếu'], ['heartbeat, `codcheck status` from a second place', 'nhịp tim, `codcheck status` gọi từ nơi thứ hai']]),
    p('The third row is the one that is forgotten. A dead program sends no mail about its death. In February somebody notices that since the update in December no report has come, and everybody had thought that all was well.', 'Dòng thứ ba là dòng hay bị quên. Chương trình đã chết thì không gửi thư báo mình chết. Tháng Hai có người nhận ra từ bản cập nhật hồi tháng 12 chẳng có báo cáo nào, mà ai cũng tưởng là mọi thứ ổn.'),
    p('A **heartbeat** turns it round: after each good run the program calls an address (`heartbeat_url`), and a service on another computer raises the alarm when the call does **not** come. There are free services for this, for example healthchecks.io; a second scheduled task that calls `codcheck status` does it, too, as long as it does not live on the same computer.', '**Nhịp tim** đảo chuyện này lại: sau mỗi lượt chạy tốt, chương trình gọi một địa chỉ (`heartbeat_url`), và một dịch vụ ở máy khác báo động khi lời gọi đó **không** tới. Có dịch vụ miễn phí cho việc này, ví dụ healthchecks.io; một việc đặt lịch thứ hai gọi `codcheck status` cũng được, miễn là nó không nằm trên cùng một máy.'),
    h('2. What does it say about itself?', '2. Nó nói gì về mình?'),
    chay({ id: '12-5-tu-kiem', tep: TAT_CA, an: TEN, lenh: ['uv sync -q', 'uv run python make_template.py', 'python3 make_day.py', 'uv run codcheck status; echo "exit code $?"', 'uv run python practice_bank.py codcheck doctor; echo "exit code $?"', 'uv run --env-file .env python practice_bank.py codcheck doctor; echo "exit code $?"', 'uv run --env-file .env python practice_bank.py codcheck run --today 2026-12-23 2> screen.txt', 'uv run --env-file .env python practice_bank.py codcheck run --today 2026-12-23 2> screen.txt', 'cat data/codcheck.log', 'uv run codcheck status; echo "exit code $?"'], win: ['uv sync -q', 'uv run python make_template.py', 'python make_day.py', 'uv run codcheck status; echo "exit code $LASTEXITCODE"', 'uv run python practice_bank.py codcheck doctor; echo "exit code $LASTEXITCODE"', 'uv run --env-file .env python practice_bank.py codcheck doctor; echo "exit code $LASTEXITCODE"', 'uv run --env-file .env python practice_bank.py codcheck run --today 2026-12-23 2> screen.txt', 'uv run --env-file .env python practice_bank.py codcheck run --today 2026-12-23 2> screen.txt', 'cat data/codcheck.log', 'uv run codcheck status; echo "exit code $LASTEXITCODE"'] }),
    p('(The project of 12.4, unchanged: `pyproject.toml`, `README.md`, `src/codcheck/__init__.py`, `src/codcheck/check.py`, `src/codcheck/state.py`, `src/codcheck/inbox.py`, `src/codcheck/bank.py`, `src/codcheck/report.py`, `src/codcheck/mail.py`, `src/codcheck/config.py`, `src/codcheck/app.py`, `src/codcheck/cli.py`, `make_template.py`, `make_day.py`, `practice_bank.py`, `codcheck.toml`, `.env`.)', '(Dự án của 12.4, giữ nguyên: `pyproject.toml`, `README.md`, `src/codcheck/__init__.py`, `src/codcheck/check.py`, `src/codcheck/state.py`, `src/codcheck/inbox.py`, `src/codcheck/bank.py`, `src/codcheck/report.py`, `src/codcheck/mail.py`, `src/codcheck/config.py`, `src/codcheck/app.py`, `src/codcheck/cli.py`, `make_template.py`, `make_day.py`, `practice_bank.py`, `codcheck.toml`, `.env`.)'),
    ul(['**`status`** answers one question: when did it last go **well**? Not: when did it last run. 26 hours are a day plus some patience.', '**`status`** trả lời một câu: lần gần nhất chạy **tốt** là khi nào? Không phải: lần gần nhất chạy là khi nào. 26 giờ là một ngày cộng chút kiên nhẫn.'], ['**`doctor`** is for the new computer: it tries everything that can be missing and reports **all** of it, not only the first.', '**`doctor`** dành cho máy mới: thử mọi thứ có thể thiếu và báo **hết**, không chỉ cái đầu tiên.'], ['**The log** says what, how much, and what was refused. It contains no amounts and no names of customers: logs are copied into chats and tickets.', '**Nhật ký** nói đã làm gì, bao nhiêu, và từ chối gì. Trong đó không có số tiền, không có tên khách: nhật ký hay bị chép vào phòng chat và phiếu hỗ trợ.']),
    h('3. A README that is read at 06:45', '3. README cho người đọc lúc 06:45'),
    ma('markdown', C.README, 'README.md'),
    p('The table in the middle is the part that counts: on the left the sentence that stands **in the mail**, literally, so that it can be searched; on the right what to do. A sentence of your program that has no row there is a call to you on holiday.', 'Bảng ở giữa là phần đáng giá nhất: bên trái là câu ghi **trong thư**, đúng từng chữ để còn tìm được; bên phải là việc cần làm. Câu nào của chương trình mà không có dòng tương ứng ở đó thì sẽ thành một cuộc gọi cho bạn giữa kỳ nghỉ.'),
    h('4. New computer, new Python', '4. Máy mới, Python mới'),
    ol(['`uv sync --locked` installs exactly the versions of `uv.lock` and stops if `pyproject.toml` does not fit to it (Lesson 6.7).', '`uv sync --locked` cài đúng các phiên bản trong `uv.lock`, và dừng nếu `pyproject.toml` không khớp với nó (Bài 6.7).'], ['For an upgrade: a branch, `uv python pin 3.15`, `uv lock --upgrade`, tests.', 'Muốn nâng cấp: mở một nhánh, `uv python pin 3.15`, `uv lock --upgrade`, chạy test.'], ['Then let the **old and the new** program calculate the same ten past days and compare the results cell by cell. Tests know what you thought of; ten real days know the rest. You write this comparison in the exercise.', 'Sau đó cho **bản cũ và bản mới** tính cùng mười ngày đã qua rồi so kết quả từng ô. Test biết những gì bạn đã nghĩ tới; mười ngày thật biết phần còn lại. Bạn viết phép so này trong phần thực hành.'], ['On the first two mornings both run, the new one without sending.', 'Hai buổi sáng đầu, cả hai cùng chạy, bản mới không gửi.']),
    js(['`pm2 logs`', '`codcheck.log`', ''], ['`/health`', '`codcheck status`', ['The same idea without a server.', 'Cùng ý tưởng, nhưng không cần máy chủ.']]),
    bay(['the alarm that rings every day', 'chuông báo ngày nào cũng kêu'], 'Three weeks long the mail “codcheck needs help” comes each morning because of the same price list. In the fourth week it is filtered into a folder, and in the fifth the bank key expires. An alarm must mean: somebody has to do something **today**. Therefore a refused file is moved away and reported once, not every morning.', 'Ba tuần liền sáng nào cũng có thư “codcheck needs help” vì cùng một tệp bảng giá. Tuần thứ tư thư bị lọc vào một thư mục, tuần thứ năm khoá ngân hàng hết hạn. Báo động phải có nghĩa là: **hôm nay** ai đó phải làm gì. Vì vậy tệp bị từ chối được dời đi và báo một lần, không báo mỗi sáng.'),
    kexau('An alarm by mail is a list of your weak points: “bank: status 401, key …”. Whoever reads along in the mailbox knows when the check is blind and takes money on this day.\nDefence: no keys, no addresses with keys and no personal data in logs and alarms (Lesson 8.3); send alarms only to people who can act; and look at the days on which the check did **not** run especially carefully afterwards.', 'Thư báo động là danh sách điểm yếu của bạn: “bank: status 401, key …”. Ai đọc ké được hộp thư thì biết hôm nào phép kiểm bị mù, và lấy tiền đúng hôm đó.\nCách phòng: không để khoá, địa chỉ có khoá hay dữ liệu cá nhân trong nhật ký và báo động (Bài 8.3); chỉ gửi báo động cho người xử lý được; và những ngày phép kiểm **không** chạy thì về sau phải xem lại đặc biệt kỹ.'),
    h('Appendix: the tests', 'Phụ lục: bộ test'),
    p('Sixty-six tests together with those of 12.1. They need neither network nor mail server and take about a second. Compare them with your own: which case had you not thought of?', 'Sáu mươi sáu test, tính cả test của 12.1. Chúng không cần mạng, không cần máy chủ thư, và chạy khoảng một giây. Hãy so với bộ test của bạn: ca nào bạn chưa nghĩ tới?'),
    ma('python', C.TEST_INBOX, 'tests/test_inbox.py'),
    ma('python', C.TEST_BANK, 'tests/test_bank.py'),
    ma('python', C.TEST_REPORT, 'tests/test_report.py'),
    ma('python', C.TEST_APP, 'tests/test_app.py'),
    chay({ id: '12-5-test', tep: { ...TAT_CA, 'tests/test_check.py': C.TEST_CHECK, 'tests/test_inbox.py': C.TEST_INBOX, 'tests/test_bank.py': C.TEST_BANK, 'tests/test_report.py': C.TEST_REPORT, 'tests/test_app.py': C.TEST_APP }, an: [...TEN, 'tests/test_check.py', 'tests/test_inbox.py', 'tests/test_bank.py', 'tests/test_report.py', 'tests/test_app.py'], lenh: ['uv sync -q', 'uv run python make_template.py', 'uv run ruff check', 'uv run pyright', 'uv run pytest -q'] }),
    p('(With `tests/test_check.py` of 12.1.)', '(Có cả `tests/test_check.py` của 12.1.)'),
  ],
  lab: { phut: 75, viec: [
    ['Give the project with README to somebody, delete `.env`, and say only: “It does not run any more.” Watch without helping. Improve the README where he hesitated.', 'Đưa dự án kèm README cho một người, xoá `.env`, và chỉ nói: “Nó không chạy nữa.” Ngồi nhìn, không giúp. Sửa README ở chỗ người ấy ngập ngừng.'],
    ['Write `differences(old, new)` for two reports (`Workbook` objects of openpyxl): sentences in the order of the sheets of `old`, inside by row and column. A sheet that `new` does not have: `sheet COD is missing`. A different value: `COD!C8: 200000 -> 150000`; empty cells count as `None`, also outside the smaller of the two tables. Sheets that only `new` has come last: `sheet Extra is new`.', 'Viết `differences(old, new)` cho hai báo cáo (đối tượng `Workbook` của openpyxl): các câu theo thứ tự trang của `old`, bên trong thì theo dòng rồi cột. Trang mà `new` không có: `sheet COD is missing`. Giá trị khác: `COD!C8: 200000 -> 150000`; ô trống tính là `None`, kể cả khi nằm ngoài bảng nhỏ hơn. Trang chỉ `new` có thì để cuối: `sheet Extra is new`.'],
  ], dat: ['the other person has repaired it with the README alone, and `differences` gives the output below.', 'người kia tự sửa được chỉ nhờ README, và `differences` ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '12-5-lab', tep: { 'pyproject.toml': C.TOML, 'README.md': '# codcheck', 'src/codcheck/__init__.py': C.INIT, 'differences.py': `
from openpyxl import Workbook


def differences(old: Workbook, new: Workbook) -> list[str]:
    found = []
    for name in old.sheetnames:
        if name not in new.sheetnames:
            found.append(f"sheet {name} is missing")
            continue
        a, b = old[name], new[name]
        for row in range(1, max(a.max_row, b.max_row) + 1):
            for column in range(1, max(a.max_column, b.max_column) + 1):
                before, after = a.cell(row, column), b.cell(row, column)
                if before.value != after.value:
                    found.append(f"{name}!{before.coordinate}: "
                                 f"{before.value} -> {after.value}")
    found += [f"sheet {name} is new" for name in new.sheetnames
              if name not in old.sheetnames]
    return found


#---
def book(**sheets):
    result = Workbook()
    result.remove(result.active)
    for name, rows in sheets.items():
        sheet = result.create_sheet(name)
        for row in rows:
            sheet.append(row)
    return result


old = book(COD=[["An", 300000], ["Binh", 200000]], Notes=[["x"]])
print(differences(old, old))
for line in differences(old, book(COD=[["An", 300000], ["Binh", 150000, "short"],
                                       ["Chi", 1]], Extra=[])):
    print(line)
` }, an: ['pyproject.toml', 'README.md', 'src/codcheck/__init__.py'], lenh: ['uv sync -q', 'uv run python differences.py'] }), p('(In the project, with `pyproject.toml`, `README.md` and `src/codcheck/__init__.py`.) Looking at the smaller table only is the classic mistake: an additional driver in the new report would not be noticed.', '(Trong dự án, có `pyproject.toml`, `README.md` và `src/codcheck/__init__.py`.) Chỉ xét theo bảng nhỏ hơn là lỗi kinh điển: báo cáo mới có thêm một tài xế mà không ai nhận ra.')] },
  tu: [['heartbeat', 'A regular sign of life; its absence is the alarm.', 'Tín hiệu còn sống đều đặn; vắng nó là báo động.', 'nhịp tim'], ['runbook', 'What you see, what you do.', 'Thấy gì thì làm gì.', 'sổ tay vận hành'], ['parallel run', 'Old and new work side by side for some days.', 'Bản cũ và bản mới chạy song song vài ngày.', 'chạy song song']],
  chot: [['Silence is not success: somebody else must miss the program.', 'Im lặng không phải là thành công: phải có người khác thấy thiếu nó.'], ['`status` for the last good run, `doctor` for the new computer.', '`status` cho lượt chạy tốt gần nhất, `doctor` cho máy mới.'], ['Each message of the program has a row in the README.', 'Mỗi câu chương trình báo có một dòng trong README.'], ['Compare old and new on real days before you change over.', 'So bản cũ với bản mới trên ngày thật trước khi chuyển.']],
  nguon: [['Google SRE: monitoring', ['What an alarm must be.', 'Một báo động cần phải thế nào.'], 'https://sre.google/sre-book/monitoring-distributed-systems/'], ['healthchecks.io', ['A heartbeat for scheduled jobs.', 'Nhịp tim cho việc chạy theo lịch.'], 'https://healthchecks.io/docs/']],
});

export default [B4, B5];
