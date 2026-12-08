#!/bin/bash
# quay.sh <ma> <nn> [giay] — quay một ván bot chơi trên iPhone ảo
U=029FF512-6420-4138-93F3-6F6132F92780; B=com.cuongthai.ctlanguage
ma=$1; nn=$2; giay=${3:-50}
out=${HD_DIR:-$PWD}/quay/$ma-$nn.mp4
xcrun simctl terminate $U $B 2>/dev/null; sleep 1
SIMCTL_CHILD_CT_XEM_MAN=game-choi-vuot-chang SIMCTL_CHILD_CT_GAME_MA=$ma SIMCTL_CHILD_CT_NN_THU=$nn SIMCTL_CHILD_CT_GAME_BOT=1 SIMCTL_CHILD_CT_GAME_BOT_NHIP=0.34 \
  xcrun simctl launch $U $B >/dev/null
sleep 1.5
rm -f "$out"
xcrun simctl io $U recordVideo --codec h264 --force "$out" >/dev/null 2>&1 &
p=$!
sleep "$giay"
kill -INT $p; wait $p 2>/dev/null
ls -la "$out" | awk '{print $5, $9}'
