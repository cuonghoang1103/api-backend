"""Đọc câu tiếng Nhật bằng VOICEVOX (container riêng, chỉ nghe máy này). python voicevox.py <thư mục ra> <mã giọng> [id câu…]
In ra cách đọc và trọng âm từng câu (dấu ' đứng ngay sau âm cao cuối cùng) để soát. Giọng và điều kiện dùng: DIEU-KHOAN.md."""
import json, sys, urllib.parse, urllib.request, os
G = 'http://127.0.0.1:50121'; ra, giong = sys.argv[1], int(sys.argv[2]); chon = sys.argv[3:]; os.makedirs(ra, exist_ok=True)
# Máy đọc lệch thì ghi thẳng cách đọc và trọng âm: 日本 là にほん; 入って là ハ'イッテ; ひらがな là ヒラガ'ナ; thể rủ rê luôn hạ giọng ở âm áp chót (イコ'ー, シヨ'ー).
SUA = {'ja-6': "ヒラガ'ナカラ/ハジメヨ'オ", 'ja-8': "デンシャニ'/ノッテ'、ニホ'ンエ/イコ'オ", 'ja-vao-1': "サ'ア、イコ'オ", 'ja-vao-2': "ド'オゾ、ハ'イッテ", 'ja-chao-1': "ヨ'オコソ、イッショニ'/ベンキョオ'/シヨ'オ", 'ja-chao-7': "マ'イニチ/スコ'シズツ/ヤロ'オ"}
def goi(d, than=None): return urllib.request.urlopen(urllib.request.Request(G + d, data=than if than is not None else b'', headers={'Content-Type': 'application/json'}), timeout=300).read()
for c in json.load(open('cau.json')):
    if c['tieng'] != 'ja' or (chon and c['id'] not in chon): continue
    q = json.loads(goi(f"/audio_query?speaker={giong}&text={urllib.parse.quote(c['doc'])}"))
    if c['id'] in SUA: q['accent_phrases'] = json.loads(goi(f"/accent_phrases?speaker={giong}&is_kana=true&text={urllib.parse.quote(SUA[c['id']])}")); q['kana'] = SUA[c['id']] + ' (đã sửa tay)'
    q.update(speedScale=.94, prePhonemeLength=.05, postPhonemeLength=.12, outputSamplingRate=24000)
    print(c['id'], q['kana']); open(f"{ra}/{c['id']}.wav", 'wb').write(goi(f'/synthesis?speaker={giong}', json.dumps(q).encode()))
