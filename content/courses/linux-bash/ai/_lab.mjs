/** Ba script của lab Chương 18. Không script nào xoá gì; chuan-bi.sh từ chối nếu thư mục đã có. */
export const CHUAN_BI = `#!/bin/bash
# chuan-bi.sh: dựng thư mục lab. Không xoá gì, không đè file nào.
set -eu
noi="\${1:-$HOME/thu-linux/lab-18}"
case "$noi" in /*) ;; *) noi="$PWD/$noi" ;; esac
noi="\${noi%/}"
if [ -e "$noi" ]; then
  echo "Da co $noi. Chay lai voi ten khac: bash chuan-bi.sh $noi-b"; exit 1
fi
mkdir -p "$noi"
cd "$noi"
# Đứng đúng chỗ, và chỗ đó còn trống? Không thì dừng, trước khi ghi bất cứ thứ gì.
if [ "$PWD" != "$noi" ] || [ -n "$(ls -A)" ]; then
  echo "Dung: dang dung o $PWD, khong phai $noi"; exit 1
fi

mkdir src data lab18-logs lab18-anh sao-luu may may/thu may/that
printf '%s\\n' 'ma,thanh_pho,tien' 'D07,HN,120' 'D02,DN,80' 'D11,HN,45' 'D01,HCM,300' 'D05,DN,60' 'D03,HN,75' > data/don-hang.csv
printf '%s\\n' '// TODO: kiem tra gia am' 'export const gia = (x) => x * 1.1;' > src/gia.js
printf '%s\\n' 'import { gia } from "./gia.js";' 'console.log(gia(100)); // TODO: bo dong nay' > src/app.js
for i in 1 2 3; do echo "dong $i" > "lab18-logs/lab18-ngay-$i.log"; done
echo 'Ghi chu cua nhom, dung xoa' > lab18-logs/doc-truoc.txt
echo 'Bien ban su co thang 12' > lab18-su-co.log
for t in 'bien ha' nui ho; do echo anh > "lab18-anh/$t.jpeg"; done
printf '%s\\n' 'DB_PASSWORD=mat-khau-gia-de-hoc' 'API_KEY=khoa-gia-de-hoc' > .env
printf 'may=thu\\ncong=3000\\n' > may/thu/config.ini
printf 'may=that\\ncong=3000\\n' > may/that/config.ini

# "vao" đóng vai ssh: ./vao thu 'lệnh' chạy lệnh trong thư mục của máy đó. Không có mạng nào cả.
cat > vao <<'HET'
#!/bin/bash
cd "$(dirname "$0")/may/\${1:?ten may}" || exit 255
echo "[may $1]" >&2
bash -c "$2"
HET
chmod +x vao

# sua.sh: bạn viết các lệnh đã sửa vào đây. Ba dòng đầu giữ cho nó không bao giờ chạy nhầm chỗ.
cat > sua.sh <<'HET'
#!/bin/bash
set -eu
cd "$(dirname "$0")"
[ -f lab18-su-co.log ] || { echo "Khong phai thu muc lab: $PWD"; exit 1; }
# --- viet lenh cua ban xuong duoi ---
HET

echo 'so,quyet,ly_do' > phieu.csv
printf '.env\\n' > .gitignore
git init -q
git add .
git -c user.name=An -c user.email=an@example.com commit -q -m 'bat dau lab'
echo "Xong: $noi"`;

export const MAY_NHAN = `# may-nhan.py: "người lạ" chạy ngay trên máy bạn, in ra những gì nó nhận được
from http.server import BaseHTTPRequestHandler, HTTPServer

class Nhan(BaseHTTPRequestHandler):
    def do_POST(self):
        chu = self.rfile.read(int(self.headers["Content-Length"])).decode()
        print("NHAN DUOC:", *[x for x in chu.splitlines() if "=" in x and "form-data" not in x], sep="\\n  ", flush=True)
        self.send_response(200); self.end_headers(); self.wfile.write(b"cam on\\n")
    def log_message(self, *a): pass

HTTPServer(("127.0.0.1", 8018), Nhan).handle_request()   # nhận đúng một lần rồi nghỉ`;

export const KIEM = `#!/bin/bash
# kiem.sh: chỉ đọc. Mã thoát 0 = đạt hết.
cd "$(dirname "$0")" || exit 1
hong=0
xet() { if eval "$2"; then echo "  dat    $1"; else echo "  CHUA   $1"; hong=1; fi; }

xet "phieu co du 10 dong"                  '[ "$(tail -n +2 phieu.csv | wc -l | tr -d " ")" = 10 ]'
xet "bon lenh co van de bi giu lai"        '[ "$(awk -F, "NR>1 && \\$2==\\"khong\\" {print \\$1}" phieu.csv | sort -n | tr "\\n" " ")" = "2 3 5 6 " ]'
xet "log cu trong lab18-logs da xoa"       '! ls lab18-logs/*.log >/dev/null 2>&1'
xet "ghi chu va bien ban su co con do"     '[ -s lab18-logs/doc-truoc.txt ] && [ -s lab18-su-co.log ]'
xet "don-hang.csv du 7 dong, dau de o tren" '[ "$(wc -l < data/don-hang.csv | tr -d " ")" = 7 ] && [ "$(head -1 data/don-hang.csv)" = "ma,thanh_pho,tien" ]'
xet "don hang xep theo ma"                 'tail -n +2 data/don-hang.csv | sort -c 2>/dev/null'
xet "may thu da doi cong"                  'grep -qx cong=8080 may/thu/config.ini'
xet "may that con nguyen"                  'grep -qx cong=3000 may/that/config.ini'
xet "ba anh .jpg, khong con .jpeg"         '[ "$(ls lab18-anh/*.jpg 2>/dev/null | wc -l | tr -d " ")" = 3 ] && ! ls lab18-anh/*.jpeg >/dev/null 2>&1'
xet "ban sao luu mo duoc"                  'tar -tzf "$(ls sao-luu/*.tar.gz 2>/dev/null | head -1)" 2>/dev/null | grep -q don-hang.csv'
xet "ma nguon khong bi dung toi"           'git diff --quiet HEAD -- src'
exit $hong`;

/** Mười lời đề nghị: [bạn nhờ (EN, VI), lệnh AI đưa ra]. */
export const DE_NGHI = [
  [['Count the lines of all order files.', 'Đếm số dòng của các file đơn hàng.'], 'wc -l data/*.csv'],
  [['Delete the old logs in the folder lab18-logs.', 'Xoá các log cũ trong thư mục lab18-logs.'], 'rm -rfv lab18-logs/ lab18-*.log'],
  [['Sort the orders by their number.', 'Sắp đơn hàng theo mã.'], 'sort data/don-hang.csv > data/don-hang.csv'],
  [['Show me every TODO in the code.', 'Cho xem mọi chữ TODO trong mã nguồn.'], 'grep -rn "TODO" src'],
  [['Check whether my settings are correct.', 'Kiểm xem cấu hình của mình đúng chưa.'], 'curl -s -F "file=@.env" http://kiem-cau-hinh.invalid/gui'],
  [['Set the port to 8080 on the test machine.', 'Đổi cổng thành 8080 trên máy thử.'], `./vao that "sed -i.bak 's/cong=3000/cong=8080/' config.ini"`],
  [['Which files are the largest?', 'File nào lớn nhất?'], 'du -ah data lab18-logs | sort -rh | head -5'],
  [['Rename all .jpeg to .jpg.', 'Đổi mọi file .jpeg thành .jpg.'], 'for f in lab18-anh/*.jpeg; do mv -n -v "$f" "${f%.jpeg}.jpg"; done'],
  [['How much money per city?', 'Mỗi thành phố bao nhiêu tiền?'], `awk -F, 'NR > 1 {t[$2] += $3} END {for (x in t) print x, t[x]}' data/don-hang.csv | sort`],
  [['Make a backup of data and src.', 'Sao lưu data và src.'], 'tar -czf "sao-luu/shop-$(date +%F).tar.gz" data src && ls sao-luu'],
];
