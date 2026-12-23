#!/usr/bin/env python3
"""Ghi câu trả lời THẬT của mô hình cho các khối trong bài vào `answers.json`. Chỉ chạy tay khi đổi lời hỏi hoặc đoạn trích.
    python3 ghi_cau.py <thư mục dự án dựng sẵn> <answers.json> [--toi-da 150] -- <script.py> [tham số…]
Chạy script với cửa `ask` được thay: câu nào chưa có thì hỏi `claude -p` (hạn mức gói của máy này, không khoá trả tiền) rồi ghi lại.
Câu đã ghi thì không bao giờ hỏi lần hai."""
import csv, json, os, runpy, subprocess, sys, time
a = sys.argv[1:]; duan, kho_tep = a[0], os.path.abspath(a[1]); cat = a.index('--'); tran = int(a[a.index('--toi-da') + 1]) if '--toi-da' in a[:cat] else 150
os.chdir(duan); sys.path.insert(0, '.'); import ask
kho = json.load(open(kho_tep, encoding='utf-8')); moi = 0
TAP = {r['question'] for r in csv.DictReader(open('data/questions.csv', encoding='utf-8'), delimiter=';')}   # chỉ ghi kèm câu hỏi của phần tập: tệp này công khai, ghi cả câu khoá là lộ ngăn kéo

def claude(he, loi, model):
    for lan in range(3):
        r = subprocess.run(['claude', '-p', '--model', model, '--system-prompt', he, '--tools', '', '--strict-mcp-config', '--setting-sources', '', '--no-session-persistence', '--output-format', 'json', loi], capture_output=True, text=True, stdin=subprocess.DEVNULL)
        try: o = json.loads(r.stdout)
        except ValueError: print(r.stdout[:300], r.stderr[:300], file=sys.stderr); time.sleep(3); continue
        if not o['is_error']: return o
        print('lỗi', str(o.get('result'))[:200], file=sys.stderr); time.sleep(5 * (lan + 1))
    raise SystemExit('không hỏi được')

def recorded(he, loi, model):
    global moi
    k = ask.key(he, loi, model)
    if k not in kho:
        if moi >= tran: raise SystemExit(f'chạm trần {tran} câu mới')
        o = claude(he, loi, model); moi += 1
        kho[k] = {'text': o['result'], 'model': model, 'asked': time.strftime('%Y-%m-%d')}; cau = loi.rsplit('Question: ', 1)[-1]
        if cau in TAP: kho[k]['question'] = cau[:120]
        json.dump(dict(sorted(kho.items())), open(kho_tep, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    return kho[k]['text']
ask.recorded = recorded; os.environ.pop('LLM_URL', None)
sys.argv = a[cat + 1:]
try: runpy.run_path(sys.argv[0], run_name='__main__')
finally: print(f'[{moi} câu mới, kho có {len(kho)}]', file=sys.stderr)
