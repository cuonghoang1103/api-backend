#!/usr/bin/env bash
# dung-nen.sh — dựng trạng thái cuối một chương từ repo lab gốc + lời giải, để học tiếp mà không phải làm lại mọi lab.
# Builds the end-of-chapter state of a lab repo from the original zip + these solutions.
#
#   bash loi-giai/dung-nen.sh java ch8     # legacy-thu-vien  : ch4 | ch5 | ch6 | ch7 | ch8
#   bash loi-giai/dung-nen.sh node ch8     # legacy-express   : ch3 | ch5 | ch6 | ch7 | ch8
#
# Đặt thư mục loi-giai/ CẠNH legacy-thu-vien/ và legacy-express/ (đã giải nén). Mỗi chương một nhánh git: ch4, ch5…
# Put loi-giai/ NEXT TO legacy-thu-vien/ and legacy-express/. One git branch per chapter. Needs only git and bash.
set -euo pipefail
G="$(cd "$(dirname "$0")" && pwd)"; NHA="$(dirname "$G")"; LOAI="${1:-}"; DEN="${2:-ch8}"
dung() { echo "✗ $1" >&2; exit 1; }
so() { echo "${1#ch}"; }
[[ "$DEN" =~ ^ch[3-8]$ ]] || dung "Chương phải là ch3…ch8 / chapter must be ch3…ch8"
va() { git -c core.autocrlf=false am -q --keep-cr "$@"; }   # một tệp .patch = một commit / one patch = one commit
nhanh() { git switch -q -c "$1" || dung "Nhánh $1 đã có — dùng bản giải nén mới / branch $1 exists, start from a fresh unzip"; }
case "$LOAI" in
  java)
    cd "$NHA/legacy-thu-vien" 2>/dev/null || dung "Không thấy legacy-thu-vien/ cạnh loi-giai/"
    [ -z "$(git status --porcelain)" ] || dung "Repo còn thay đổi chưa commit / uncommitted changes"
    git config user.name >/dev/null || git config user.name hocvien; git config user.email >/dev/null || git config user.email hocvien@example.com
    [ "$(so "$DEN")" -ge 4 ] || DEN=ch4
    nhanh ch4
    cp -R "$G/ch3/legacy-thu-vien/." .; rm -rf seam src/test/java/com/thuvien/servlet/BookServletTraSachTest.java   # hai thứ này vào ở patch đầu của ch5
    cp "$G/ch4/pom-ch4.xml" pom.xml; mkdir -p tools; cp "$G"/ch4/{smell-pmd.xml,do-phuc-tap.xml,diem-nong.py} tools/
    printf '*.received.*\nC:*\n' >> .gitignore   # tệp nháp của ApprovalTests · tệp "C:\\…" mà ExportServlet cũ ghi ra trên Mac/Linux
    git add -A; git commit -q -m "test: luoi an toan Chuong 3 + PMD Chuong 4"
    if [ "$(so "$DEN")" -ge 5 ]; then nhanh ch5; va "$G"/ch5/legacy-thu-vien/ch5/*.patch; fi
    if [ "$(so "$DEN")" -ge 6 ]; then nhanh ch6; va "$G"/ch6/java/*.patch; fi
    if [ "$(so "$DEN")" -ge 7 ]; then nhanh ch7; va "$G"/ch7/java/ch7/*.patch; fi
    if [ "$(so "$DEN")" -ge 8 ]; then
      nhanh ch8; va "$G"/ch8/java/ch8-quy-uoc/*.patch; goc=$(git rev-parse HEAD)
      for t in tv-108 tv-96 tv-109; do git switch -q -c "$t" "$goc"; va "$G"/ch8/java/$t/*.patch; done
      git switch -q ch8; for t in tv-108 tv-96 tv-109; do git merge -q --no-ff -m "Merge $t" "$t"; done
      va "$G"/ch8/java/ch8-sau-merge/*.patch
    fi ;;
  node)
    cd "$NHA/legacy-express" 2>/dev/null || dung "Không thấy legacy-express/ cạnh loi-giai/"
    [ -d .git ] || { git init -q; git add -A; git -c user.name=hocvien -c user.email=hocvien@example.com commit -q -m "legacy-express goc"; }
    [ -z "$(git status --porcelain)" ] || dung "Repo còn thay đổi chưa commit / uncommitted changes"
    git config user.name >/dev/null || git config user.name hocvien; git config user.email >/dev/null || git config user.email hocvien@example.com
    nhanh ch3; cp -R "$G/ch3/legacy-express/." .; git add -A; git commit -q -m "test: luoi an toan Chuong 3"
    if [ "$(so "$DEN")" -ge 5 ]; then nhanh ch5; va "$G"/ch5/legacy-express/ch5/*.patch; fi
    if [ "$(so "$DEN")" -ge 6 ]; then nhanh ch6; va "$G"/ch6/node/*.patch; fi
    if [ "$(so "$DEN")" -ge 7 ]; then nhanh ch7; va "$G"/ch7/node/ch7/*.patch; fi
    if [ "$(so "$DEN")" -ge 8 ]; then nhanh ch8; va "$G"/ch8/node/tv-98/*.patch; fi ;;
  *) dung "Dùng: bash loi-giai/dung-nen.sh java|node ch8" ;;
esac
echo "✓ $(basename "$PWD") đang ở nhánh $(git branch --show-current), $(git rev-list --count HEAD) commit."
