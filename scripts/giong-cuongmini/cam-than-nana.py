"""Tiếng cảm thán ngắn bằng giọng Nana (VOICEVOX mã 54): đặt tay cao độ (log Hz) và độ dài từng âm, vì máy đọc từ cảm thán rất phẳng. python nana.py <thư mục ra> [id…]"""
import json, os, sys, urllib.parse, urllib.request
G = 'http://127.0.0.1:50121'; V = 54; ra = sys.argv[1]; chon = sys.argv[2:]; os.makedirs(ra, exist_ok=True)
goi = lambda d, t=None: urllib.request.urlopen(urllib.request.Request(G + d, data=json.dumps(t).encode() if t is not None else b'', headers={'Content-Type': 'application/json'}), timeout=300).read()
# id: (kana có dấu trọng âm, [(cao độ, độ dài) từng âm; None = âm ngắt ッ], nghỉ giữa hai cụm)
B = {
 'chao-1': ("ヤ'ッホオ", [(5.95,.13),(0,.06),(6.28,.12),(6.05,.26)]), 'chao-2': ("ヤッホ'オオ", [(5.8,.11),(0,.05),(6.1,.1),(6.35,.14),(6.18,.2)]),
 'phanKhich-1': ("ワ'アアイ", [(5.95,.1),(6.3,.14),(6.38,.12),(6.05,.22)]), 'phanKhich-2': ("ワア'イイ", [(6.1,.08),(6.36,.16),(6.2,.12),(5.95,.14)]),
 'cuoiTit-1': ("エヘヘ'", [(6.05,.08),(6.25,.07),(6.0,.16)]), 'cuoiTit-2': ("エヘ'ヘヘ", [(5.92,.07),(6.22,.06),(6.1,.06),(5.9,.15)]),
 'hoi-1': ("ンン'ン？", [(5.7,.1),(5.74,.1),(6.2,.16)]), 'hoi-2': ("ナニ'ナニ？", [(5.7,.07),(5.98,.06),(6.1,.08),(6.35,.16)]),
 'ngacNhien-1': ("ワ'ッ", [(6.4,.14),(0,.1)]), 'ngacNhien-2': ("ワ'アッ", [(6.1,.08),(6.45,.17),(0,.08)]),
 'tuHao-1': ("エッヘ'エン", [(5.8,.12),(0,.08),(6.15,.1),(6.2,.16),(5.95,.18)]), 'tuHao-2': ("エ'ッヘン", [(6.0,.1),(0,.07),(6.25,.17),(6.0,.24)]),
 'ngai-1': ("エヘ'エ", [(5.9,.1),(6.05,.1),(5.7,.26)]), 'ngai-2': ("エ'ヘ", [(6.1,.09),(5.75,.24)]),
 'ngap-1': ("フワ'アアア", [(5.6,.07),(5.9,.16),(6.1,.2),(5.85,.17),(5.5,.19)]), 'ngap-2': ("ファ'アア", [(5.72,.18),(6.02,.26),(5.58,.32)]),
 'tiec-1': ("アララ'ア", [(6.0,.11),(5.95,.1),(5.8,.12),(5.5,.22)]), 'tiec-2': ("アラ'ア", [(5.75,.1),(6.1,.12),(5.62,.28)]),
 'coVu-1': ("ファ'イト", [(6.2,.1),(6.4,.14),(6.05,.14)]), 'coVu-2': ("ファイ'トオ", [(5.95,.09),(6.25,.14),(6.36,.1),(6.15,.2)]),
 'dangNghi-1': ("ウウ'ウン", [(5.75,.14),(5.95,.16),(5.9,.16),(5.65,.2)]), 'dangNghi-2': ("ウ'ウン", [(5.92,.12),(5.68,.18),(5.95,.22)]),
 'nghiRa-1': ("ア'ッ、ソ'ッカア", [(6.3,.09),(0,.06),(6.1,.1),(0,.06),(6.2,.1),(5.9,.18)]), 'nghiRa-2': ("ア'ッ、ソッカ'", [(6.1,.1),(0,.06),(5.85,.1),(0,.06),(6.3,.2)]),
 'dung-1': ("セイカイ'", [(5.95,.1),(6.2,.11),(6.27,.1),(6.12,.2)]), 'dung-2': ("ピ'ンポオン", [(6.36,.09),(6.36,.1),(6.07,.1),(6.07,.17),(6.02,.15)]),
 'xongBai-1': ("ヤッタ'アア", [(5.9,.1),(0,.07),(6.4,.12),(6.35,.16),(6.1,.16)]), 'xongBai-2': ("ヤ'ッタア", [(6.12,.1),(0,.06),(6.2,.1),(6.45,.24)]),
 # tiếng Việt gần âm: dấu thanh nằm ở đường cao độ (huyền xuống, sắc lên, hỏi võng xuống, nặng thấp và ngắn, ngang giữ đều)
 'viet-chao': ("シ'ン/チャ'オ", [(6.08,.1),(6.08,.1),(5.98,.12),(5.66,.24)]), 'viet-gioi': ("ゾ'イ/クア'", [(5.95,.12),(5.74,.14),(5.95,.03),(6.32,.26)]),
 'viet-coLen': ("コ'オ/レ'ン", [(6.0,.08),(6.28,.14),(6.05,.12),(6.05,.18)]), 'viet-tamBiet': ("タ'ム/ビ'エッ", [(5.78,.07),(5.7,.08),(5.85,.07),(5.62,.12),(0,.08)]),
}
for i, (kana, am) in B.items():
    if chon and i not in chon: continue
    q = json.loads(goi(f'/audio_query?speaker={V}&text=' + urllib.parse.quote('あ'))); q['accent_phrases'] = json.loads(goi(f'/accent_phrases?speaker={V}&is_kana=true&text=' + urllib.parse.quote(kana)))
    m = [x for p in q['accent_phrases'] for x in p['moras']]; assert len(m) == len(am), (i, len(m), len(am))
    for x, (c, d) in zip(m, am): x['pitch'] = c; x['vowel_length'] = d; x['consonant_length'] = min(x['consonant_length'], .085) if x['consonant_length'] else x['consonant_length']
    for p in q['accent_phrases']:
        if p.get('pause_mora'): p['pause_mora']['vowel_length'] = .07
    q.update(speedScale=1, pitchScale=0, intonationScale=1, volumeScale=1, prePhonemeLength=.04, postPhonemeLength=.1, outputSamplingRate=24000)
    open(f'{ra}/{i}.wav', 'wb').write(goi(f'/synthesis?speaker={V}&enable_interrogative_upspeak=false', q)); print(i, round(sum(d + (x['consonant_length'] or 0) for x, (c, d) in zip(m, am)), 2), flush=True)
