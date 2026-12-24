"""Đọc câu tiếng Nhật bằng VOICEVOX (container riêng, chỉ nghe máy này). python voicevox.py <thư mục ra> <mã giọng> [id câu…]
In ra cách đọc và trọng âm từng câu (dấu ' đứng ngay sau âm cao cuối cùng) để soát. Giọng và điều kiện dùng: DIEU-KHOAN.md."""
import json, sys, urllib.parse, urllib.request, os
G = 'http://127.0.0.1:50121'; ra, giong = sys.argv[1], int(sys.argv[2]); chon = sys.argv[3:]; os.makedirs(ra, exist_ok=True)
# Soát 24/12/2026 bằng từ điển trọng âm kanjium (github.com/mifunetoshiro/kanjium) và luật chia động từ. Máy đọc lệch thì ghi thẳng cách đọc:
#   日本 đọc にほん, trọng âm 2 · 入る là 1 nên 入って là ハ'イッテ · ひらがな là 3 · 少しずつ là 4 hoặc 3, máy đọc 2
#   thể rủ rê (-よう, -おう) luôn hạ giọng ở âm áp chót: ガンバロ'ー, ハナソ'ー, ハジメヨ'ー, イコ'ー, シヨ'ー, ヤロ'ー
#   間違える (4) ở thể て lùi một âm: マチガ'エテ, như 食べる → タ'ベテ
SUA = {'ja-1': "ニホンゴ'？、イッショニ'/ガンバロ'オ", 'ja-5': "イッショニ'/ニホンゴオ'/ハナソ'オ", 'ja-6': "ヒラガ'ナカラ/ハジメヨ'オ", 'ja-8': "デンシャニ'/ノッテ'、ニホ'ンエ/イコ'オ", 'ja-vao-1': "サ'ア、イコ'オ", 'ja-vao-2': "ド'オゾ、ハ'イッテ",
       'ja-chao-1': "ヨ'オコソ、イッショニ'/ベンキョオ'/シヨ'オ", 'ja-chao-4': "キョ'オモ/ガンバロ'オネ", 'ja-chao-6': "マチガ'エテモ、ダイジョ'オブ", 'ja-chao-7': "マ'イニチ/スコシズ'ツ/ヤロ'オ",
       # câu lúc rảnh: 日本 máy đọc にっぽん · 会える 2 nên 会えて, 会えた là 1 · お水 0 · đuôi だった sau danh từ bằng thì hạ sau だ · trong ngoặc 「」 không nghỉ
       'ja-ranh-1': "キョ'オモ/ア'エテ、ウレシ'イ", 'ja-ranh-6': "オミズオ'/ノ'ンデネ", 'ja-ranh-7': "オ'ンガクオ/キクノガ'/スキ'ダヨ", 'ja-ranh-8': "アタラシ'イ/コトバ'オ/オボエヨ'オ", 'ja-ranh-12': "アリ'ガトオガ/スキ'",
       'ja-ranh-14': "ワカラ'ナイ/トキ'ワ、キイテネ'", 'ja-ranh-13': "ニホ'ンノ/ウタ'モ/タノシ'イヨ", 'ja-ranh-16': "キョ'オワ/ド'ンナ/ヒダ'ッタ？", 'ja-ranh-17': "シンコ'キュウ/シテ'、ハジメヨ'オ", 'ja-ranh-18': "マタ'/ア'エタネ", 'ja-ranh-21': "ア'サワ、オハヨオダヨ'", 'ja-ranh-22': "ヨ'ルワ、コンバンワ'ダネ", 'ja-ranh-23': "イッショニ'/ウタオ'オ"}
def goi(d, than=None): return urllib.request.urlopen(urllib.request.Request(G + d, data=than if than is not None else b'', headers={'Content-Type': 'application/json'}), timeout=300).read()
for c in json.load(open('cau.json')):
    if c['tieng'] != 'ja' or (chon and c['id'] not in chon): continue
    q = json.loads(goi(f"/audio_query?speaker={giong}&text={urllib.parse.quote(c['doc'])}"))
    if c['id'] in SUA: q['accent_phrases'] = json.loads(goi(f"/accent_phrases?speaker={giong}&is_kana=true&text={urllib.parse.quote(SUA[c['id']])}")); q['kana'] = SUA[c['id']] + ' (đã sửa tay)'
    if c['id'] == 'ja-1': # nghỉ dài hơn sau câu hỏi, không thì nghe như có を
        for p in q['accent_phrases']:
            if p.get('pause_mora'): p['pause_mora']['vowel_length'] *= 1.8
    q.update(speedScale=.94, prePhonemeLength=.05, postPhonemeLength=.12, outputSamplingRate=24000)
    print(c['id'], q['kana']); open(f"{ra}/{c['id']}.wav", 'wb').write(goi(f'/synthesis?speaker={giong}', json.dumps(q).encode()))
