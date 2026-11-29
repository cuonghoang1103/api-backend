/**
 * 🖼️ Hình minh hoạ từ vựng Bài 1–10 cho tab "📚 Từ của bài" của khối Luyện câu 2 chiều (28/11/2026).
 *
 * Khoá = chữ của từ như trong danh sách từ của bài (bỏ furigana, bỏ ［thể từ điển］) — LuyenCau.tsx tra theo đó.
 * Phần lớn lấy lại đúng hình của thẻ từ có hình đã có (hinhB14/hinhB57/hinhB810 — Fluent Emoji); từ còn thiếu hình
 * dùng ảnh vẽ AI `ai-*` (prompt ở scripts/hinh/ai/dekiru.json, người điều phối vẽ + đẩy R2 bằng scripts/hinh/ve-ai.mts).
 * Ảnh chưa có trên R2 thì thẻ tự ẩn ảnh (không vỡ trang).
 */
export const ANH_TU: { w: string; anh: string }[] = [
  // Bài 1
  { w: '（お）名前', anh: 'name-badge' },
  { w: '（お）国', anh: 'world-map' },
  { w: '日本', anh: 'map-of-japan' },
  { w: 'アメリカ', anh: 'statue-of-liberty' },
  { w: 'イタリア', anh: 'pizza' },
  { w: 'オーストラリア', anh: 'kangaroo' },
  { w: 'タイ', anh: 'elephant' },
  { w: '中国', anh: 'panda' },
  { w: 'ロシア', anh: 'nesting-dolls' },
  { w: 'どちら', anh: 'balance-scale' },
  { w: '高校', anh: 'school' },
  { w: '大学', anh: 'graduation-cap' },
  { w: '（お）仕事', anh: 'briefcase' },
  { w: '学生', anh: 'student' },
  { w: '先生', anh: 'teacher' },
  { w: '教師', anh: 'man-teacher' },
  { w: '会社員', anh: 'office-worker' },
  { w: '社員', anh: 'woman-office-worker' },
  { w: 'はじめまして', anh: 'handshake' },
  { w: '（どうぞ）よろしくお願いします', anh: 'person-bowing' },
  { w: 'すみません', anh: 'person-raising-hand' },
  { w: 'はい', anh: 'hollow-red-circle' },
  { w: 'いいえ', anh: 'cross-mark' },
  { w: '誕生日', anh: 'birthday-cake' },
  { w: 'スポーツ', anh: 'sports-medal' },
  { w: 'サッカー', anh: 'soccer-ball' },
  { w: 'テニス', anh: 'tennis' },
  { w: '水泳', anh: 'person-swimming' },
  { w: '映画', anh: 'clapper-board' },
  { w: '音楽', anh: 'musical-notes' },
  { w: '読書', anh: 'open-book' },
  { w: '旅行', anh: 'luggage' },
  { w: '料理', anh: 'cooking' },
  { w: 'こんにちは', anh: 'waving-hand' },
  { w: '韓国', anh: 'ai-flag-south-korea' },
  { w: 'ブラジル', anh: 'ai-flag-brazil' },
  { w: 'ベトナム', anh: 'ai-flag-vietnam' },
  { w: '日本語学校', anh: 'ai-japanese-language-school' },
  { w: '趣味', anh: 'ai-hobbies' },
  // Bài 2
  { w: 'インフォメーション', anh: 'information' },
  { w: 'ATM', anh: 'atm-sign' },
  { w: 'エレベーター', anh: 'elevator' },
  { w: 'トイレ', anh: 'restroom' },
  { w: 'スーパー', anh: 'shopping-cart' },
  { w: 'レストラン', anh: 'fork-and-knife-with-plate' },
  { w: 'カメラ', anh: 'camera' },
  { w: '携帯電話', anh: 'mobile-phone' },
  { w: 'パソコン', anh: 'laptop' },
  { w: 'くつ', anh: 'mans-shoe' },
  { w: 'ペン', anh: 'pen' },
  { w: 'トイレットペーパー', anh: 'roll-of-paper' },
  { w: '本', anh: 'closed-book' },
  { w: 'かばん', anh: 'handbag' },
  { w: 'ズボン', anh: 'jeans' },
  { w: 'Tシャツ', anh: 't-shirt' },
  { w: '時計', anh: 'watch' },
  { w: '財布', anh: 'purse' },
  { w: 'ケーキ', anh: 'shortcake' },
  { w: '卵', anh: 'egg' },
  { w: 'パン', anh: 'bread' },
  { w: '水', anh: 'droplet' },
  { w: '魚', anh: 'fish' },
  { w: '肉', anh: 'cut-of-meat' },
  { w: '鶏肉', anh: 'poultry-leg' },
  { w: '野菜', anh: 'leafy-green' },
  { w: 'イチゴ', anh: 'strawberry' },
  { w: 'リンゴ', anh: 'red-apple' },
  { w: 'カレー', anh: 'curry-rice' },
  { w: 'ご飯', anh: 'cooked-rice' },
  { w: 'ジュース', anh: 'beverage-box' },
  { w: 'コーヒー', anh: 'hot-beverage' },
  { w: '（お）茶', anh: 'teacup-without-handle' },
  { w: 'ビール', anh: 'beer-mug' },
  { w: 'ワイン', anh: 'wine-glass' },
  { w: '～円', anh: 'yen-banknote' },
  { w: 'エスカレーター', anh: 'ai-escalator' },
  { w: 'レジ', anh: 'ai-cash-register' },
  { w: 'きっさてん', anh: 'ai-coffee-shop' },
  { w: '消しゴム', anh: 'ai-eraser' },
  { w: '米', anh: 'ai-bag-of-rice' },
  { w: '牛肉', anh: 'ai-beef-slices' },
  { w: '豚肉', anh: 'ai-pork-slices' },
  { w: 'スープ', anh: 'ai-bowl-of-soup' },
  { w: 'とんかつ', anh: 'ai-tonkatsu' },
  { w: 'ハンバーグ', anh: 'ai-hamburg-steak' },
  { w: '紅茶', anh: 'ai-cup-of-black-tea' },
  { w: '店員', anh: 'ai-shop-clerk' },
  { w: '電子辞書', anh: 'ai-electronic-dictionary' },
  { w: '地下', anh: 'ai-basement-floor' },
  { w: '100円ショップ', anh: 'ai-100-yen-shop' },
  { w: '油', anh: 'ai-cooking-oil' },
  { w: 'インド', anh: 'ai-flag-india' },
  { w: 'ドイツ', anh: 'ai-flag-germany' },
  { w: 'フランス', anh: 'ai-flag-france' },
  // Bài 3
  { w: '昼', anh: 'sun' },
  { w: '朝', anh: 'sunrise' },
  { w: '夜', anh: 'night-with-stars' },
  { w: '銀行', anh: 'bank' },
  { w: '図書館', anh: 'books' },
  { w: '病院', anh: 'hospital' },
  { w: '郵便局', anh: 'japanese-post-office' },
  { w: '海', anh: 'water-wave' },
  { w: '公園', anh: 'national-park' },
  { w: '家', anh: 'house' },
  { w: '会社', anh: 'office-building' },
  { w: '学校', anh: 'school' },
  { w: 'コンビニ', anh: 'convenience-store' },
  { w: 'スケジュール', anh: 'spiral-calendar' },
  { w: 'スキー', anh: 'skier' },
  { w: 'パーティー', anh: 'party-popper' },
  { w: '花火', anh: 'fireworks' },
  { w: '桜', anh: 'cherry-blossom' },
  { w: 'バス', anh: 'bus' },
  { w: '春', anh: 'blossom' },
  { w: '夏', anh: 'beach-with-umbrella' },
  { w: '秋', anh: 'maple-leaf' },
  { w: '冬', anh: 'snowman' },
  { w: '（お）酒', anh: 'sake' },
  { w: '（お）すし', anh: 'sushi' },
  { w: '（お）弁当', anh: 'bento-box' },
  { w: '牛乳', anh: 'glass-of-milk' },
  { w: '果物', anh: 'grapes' },
  { w: 'サラダ', anh: 'green-salad' },
  { w: 'チーズ', anh: 'cheese-wedge' },
  { w: 'インターネット', anh: 'globe-with-meridians' },
  { w: '新聞', anh: 'newspaper' },
  { w: 'テレビ', anh: 'television' },
  { w: 'CD', anh: 'optical-disk' },
  { w: 'DVD', anh: 'dvd' },
  { w: '行きます', anh: 'person-walking' },
  { w: '飲みます', anh: 'cup-with-straw' },
  { w: '食べます', anh: 'face-savoring-food' },
  { w: '見ます', anh: 'eyes' },
  { w: '買います', anh: 'shopping-bags' },
  { w: '聞きます', anh: 'headphone' },
  { w: '読みます', anh: 'open-book' },
  { w: '起きます', anh: 'alarm-clock' },
  { w: '寝ます', anh: 'person-in-bed' },
  { w: '勉強します', anh: 'writing-hand' },
  { w: '体育館', anh: 'ai-school-gymnasium' },
  { w: '授業', anh: 'ai-classroom-lesson' },
  { w: 'テスト', anh: 'ai-exam-paper' },
  { w: 'アルバイト', anh: 'ai-part-time-job' },
  { w: '留学生', anh: 'ai-international-student' },
  { w: 'バーベキュー', anh: 'ai-barbecue' },
  { w: '花見', anh: 'ai-hanami-picnic' },
  { w: 'ホームステイ', anh: 'ai-homestay' },
  { w: '祭り', anh: 'ai-japanese-festival' },
  { w: '朝ご飯', anh: 'ai-breakfast' },
  { w: '昼ごはん', anh: 'ai-lunch' },
  { w: '働きます', anh: 'ai-working-at-desk' },
  // Bài 4
  { w: '北', anh: 'up-arrow' },
  { w: '南', anh: 'down-arrow' },
  { w: '東', anh: 'right-arrow' },
  { w: '西', anh: 'left-arrow' },
  { w: '真ん中', anh: 'bullseye' },
  { w: '車', anh: 'automobile' },
  { w: '新幹線', anh: 'bullet-train' },
  { w: '電車', anh: 'train' },
  { w: '飛行機', anh: 'airplane' },
  { w: '駅', anh: 'station' },
  { w: '町', anh: 'cityscape' },
  { w: '歩いて', anh: 'person-walking' },
  { w: '温泉', anh: 'hot-springs' },
  { w: '山', anh: 'mountain' },
  { w: '教会', anh: 'church' },
  { w: '（お）城', anh: 'japanese-castle' },
  { w: '神社', anh: 'shinto-shrine' },
  { w: 'ビル', anh: 'office-building' },
  { w: '人', anh: 'person-standing' },
  { w: '緑', anh: 'deciduous-tree' },
  { w: '高い', anh: 'money-with-wings' },
  { w: 'きれい（な）', anh: 'sparkles' },
  { w: '静か（な）', anh: 'shushing-face' },
  { w: '雨', anh: 'cloud-with-rain' },
  { w: '雪', anh: 'snowflake' },
  { w: '暖かい', anh: 'sun-with-face' },
  { w: '涼しい', anh: 'leaf-fluttering-in-wind' },
  { w: '暑い', anh: 'hot-face' },
  { w: '寒い', anh: 'cold-face' },
  { w: '天気がいい', anh: 'sun' },
  { w: '天気がわるい', anh: 'cloud-with-lightning-and-rain' },
  { w: 'メロン', anh: 'melon' },
  { w: '熱い', anh: 'hot-beverage' },
  { w: '冷たい', anh: 'ice' },
  { w: 'おいしい', anh: 'face-savoring-food' },
  { w: '甘い', anh: 'candy' },
  { w: '辛い', anh: 'hot-pepper' },
  { w: 'すっぱい', anh: 'lemon' },
  { w: '川', anh: 'ai-river' },
  { w: '寺', anh: 'ai-japanese-temple' },
  // Bài 5
  { w: '今朝', anh: 'sunrise' },
  { w: '今晩', anh: 'night-with-stars' },
  { w: '部屋', anh: 'couch-and-lamp' },
  { w: 'デパート', anh: 'department-store' },
  { w: '美術館', anh: 'classical-building' },
  { w: '恋人', anh: 'heart-with-arrow' },
  { w: '友達', anh: 'people-hugging' },
  { w: '一人で', anh: 'bust-in-silhouette' },
  { w: '会います', anh: 'handshake' },
  { w: '作ります', anh: 'cooking' },
  { w: '買い物します', anh: 'shopping-bags' },
  { w: '食事します', anh: 'fork-and-knife-with-plate' },
  { w: '掃除します', anh: 'broom' },
  { w: '登ります', anh: 'person-climbing' },
  { w: '入ります', anh: 'door' },
  { w: '撮ります', anh: 'camera-with-flash' },
  { w: 'ゲーム', anh: 'video-game' },
  { w: '風邪', anh: 'face-with-thermometer' },
  { w: '天気', anh: 'sun-behind-small-cloud' },
  { w: '晩ご飯', anh: 'cooked-rice' },
  { w: '服', anh: 't-shirt' },
  { w: '絵', anh: 'framed-picture' },
  { w: '景色', anh: 'sunrise-over-mountains' },
  { w: '自転車', anh: 'bicycle' },
  { w: 'おもしろい', anh: 'face-with-tears-of-joy' },
  { w: '気持ちがいい', anh: 'relieved-face' },
  { w: '安い', anh: 'japanese-bargain-button' },
  { w: '楽しい', anh: 'partying-face' },
  { w: '難しい', anh: 'confused-face' },
  { w: '大変（な）', anh: 'weary-face' },
  { w: '暇（な）', anh: 'yawning-face' },
  { w: 'ほしい', anh: 'pleading-face' },
  { w: '好き（な）', anh: 'smiling-face-with-heart-eyes' },
  { w: '嫌い（な）', anh: 'thumbs-down' },
  { w: 'どうして', anh: 'red-question-mark' },
  { w: '家族', anh: 'ai-family' },
  { w: '写真', anh: 'ai-photo' },
  { w: 'アニメ', anh: 'ai-anime-tv' },
  { w: 'ルームメイト', anh: 'ai-roommates' },
  { w: '洗濯します', anh: 'ai-doing-laundry' },
  // Bài 6
  { w: 'カラオケ', anh: 'microphone' },
  { w: 'コンサート', anh: 'violin' },
  { w: '試合', anh: 'stadium' },
  { w: '野球', anh: 'baseball' },
  { w: 'セール', anh: 'japanese-discount-button' },
  { w: 'ドライブ', anh: 'automobile' },
  { w: 'ジャズ', anh: 'saxophone' },
  { w: 'コメディー', anh: 'clown-face' },
  { w: '歌手', anh: 'woman-singer' },
  { w: 'チケット', anh: 'admission-tickets' },
  { w: '地図', anh: 'world-map' },
  { w: '水着', anh: 'one-piece-swimsuit' },
  { w: '食べ物', anh: 'fork-and-knife-with-plate' },
  { w: '飲み物', anh: 'cup-with-straw' },
  { w: '焼き肉', anh: 'cut-of-meat' },
  { w: 'ラーメン', anh: 'steaming-bowl' },
  { w: '居酒屋', anh: 'red-paper-lantern' },
  { w: 'すき焼き', anh: 'pot-of-food' },
  { w: '映画館', anh: 'cinema' },
  { w: '地下鉄', anh: 'metro' },
  { w: '残念（な）', anh: 'disappointed-face' },
  { w: 'いちばん', anh: '1st-place-medal' },
  { w: '一緒に', anh: 'busts-in-silhouette' },
  { w: 'お好み焼き', anh: 'ai-okonomiyaki' },
  { w: '食べ放題', anh: 'ai-buffet' },
  { w: 'ツアー', anh: 'ai-tour-group' },
  // Bài 7
  { w: '上', anh: 'up-arrow' },
  { w: '下', anh: 'down-arrow' },
  { w: '隣', anh: 'houses' },
  { w: '木', anh: 'deciduous-tree' },
  { w: '交番', anh: 'man-police-officer' },
  { w: 'バス停', anh: 'bus-stop' },
  { w: 'ポスト', anh: 'postbox' },
  { w: '花', anh: 'tulip' },
  { w: '犬', anh: 'dog' },
  { w: 'もしもし', anh: 'telephone-receiver' },
  { w: 'いす', anh: 'chair' },
  { w: '塩', anh: 'salt' },
  { w: 'コップ', anh: 'tumbler-glass' },
  { w: '（お）皿', anh: 'fork-and-knife-with-plate' },
  { w: 'スプーン', anh: 'spoon' },
  { w: 'ナイフ', anh: 'kitchen-knife' },
  { w: 'はし', anh: 'chopsticks' },
  { w: '洗います', anh: 'soap' },
  { w: '書きます', anh: 'writing-hand' },
  { w: '切ります', anh: 'scissors' },
  { w: 'わかります', anh: 'light-bulb' },
  { w: '教えます', anh: 'woman-teacher' },
  { w: '歌', anh: 'musical-notes' },
  { w: 'ギター', anh: 'guitar' },
  { w: 'たばこ', anh: 'cigarette' },
  { w: '電話', anh: 'telephone' },
  { w: 'ピザ', anh: 'pizza' },
  { w: '窓', anh: 'window' },
  { w: '歌います', anh: 'woman-singer' },
  { w: '話します', anh: 'speaking-head' },
  { w: '言います', anh: 'speaking-head' },
  { w: 'テーブル', anh: 'ai-dining-table' },
  { w: '電子レンジ', anh: 'ai-microwave-oven' },
  { w: '冷蔵庫', anh: 'ai-refrigerator' },
  { w: '砂糖', anh: 'ai-sugar-bowl' },
  { w: 'しょうゆ', anh: 'ai-soy-sauce' },
  { w: 'フォーク', anh: 'ai-fork' },
  { w: '台所', anh: 'ai-kitchen' },
  { w: '自動販売機', anh: 'ai-vending-machine' },
  { w: '改札', anh: 'ai-ticket-gate' },
  { w: '田んぼ', anh: 'ai-rice-paddy' },
  // Bài 8
  { w: '父', anh: 'man-feeding-baby' },
  { w: '母', anh: 'woman-feeding-baby' },
  { w: '兄', anh: 'man' },
  { w: '姉', anh: 'woman' },
  { w: '弟', anh: 'boy' },
  { w: '妹', anh: 'girl' },
  { w: '夫', anh: 'man-in-tuxedo' },
  { w: '妻', anh: 'woman-with-veil' },
  { w: '子ども', anh: 'child' },
  { w: 'ペット', anh: 'paw-prints' },
  { w: '猫', anh: 'cat' },
  { w: 'ピアノ', anh: 'musical-keyboard' },
  { w: '医者', anh: 'health-worker' },
  { w: '高校生', anh: 'student' },
  { w: '大学生', anh: 'graduation-cap' },
  { w: '住みます', anh: 'house-with-garden' },
  { w: 'うさぎ', anh: 'rabbit' },
  { w: '体', anh: 'person-standing' },
  { w: '足', anh: 'foot' },
  { w: '顔', anh: 'slightly-smiling-face' },
  { w: '髪', anh: 'person-getting-haircut' },
  { w: '口', anh: 'mouth' },
  { w: '鼻', anh: 'nose' },
  { w: '目', anh: 'eye' },
  { w: '耳', anh: 'ear' },
  { w: '頭がいい', anh: 'brain' },
  { w: 'かっこいい', anh: 'smiling-face-with-sunglasses' },
  { w: 'かわいい', anh: 'teddy-bear' },
  { w: '背が高い', anh: 'giraffe' },
  { w: '長い', anh: 'snake' },
  { w: '優しい', anh: 'smiling-face-with-halo' },
  { w: '黒い', anh: 'black-circle' },
  { w: '白い', anh: 'white-circle' },
  { w: '茶色い', anh: 'brown-circle' },
  { w: '元気（な）', anh: 'flexed-biceps' },
  { w: '親切（な）', anh: 'heart-hands' },
  { w: 'まじめ（な）', anh: 'nerd-face' },
  { w: '上手（な）', anh: 'clapping-hands' },
  { w: '下手（な）', anh: 'downcast-face-with-sweat' },
  { w: 'カード', anh: 'identification-card' },
  { w: '傘', anh: 'closed-umbrella' },
  { w: '（お）金', anh: 'yen-banknote' },
  { w: '靴下', anh: 'socks' },
  { w: '辞書', anh: 'closed-book' },
  { w: 'チョコレート', anh: 'chocolate-bar' },
  { w: '手紙', anh: 'envelope' },
  { w: 'ノート', anh: 'notebook' },
  { w: 'プレゼント', anh: 'wrapped-gift' },
  { w: 'メール', anh: 'e-mail' },
  { w: '祖母', anh: 'old-woman' },
  { w: 'クリスマス', anh: 'christmas-tree' },
  { w: '結婚式', anh: 'wedding' },
  { w: 'バレンタインデー', anh: 'heart-with-ribbon' },
  { w: '送ります', anh: 'envelope-with-arrow' },
  { w: '電話します', anh: 'telephone-receiver' },
  { w: '結婚します', anh: 'ring' },
  { w: '両親', anh: 'ai-parents-2' },
  { w: '息子', anh: 'boy' },
  { w: '娘', anh: 'girl' },
  { w: '兄弟', anh: 'ai-siblings' },
  { w: 'ネックレス', anh: 'ai-necklace' },
  // Bài 9
  { w: '（お）菓子', anh: 'cookie' },
  { w: 'クラシック', anh: 'musical-score' },
  { w: 'ポップス', anh: 'musical-notes' },
  { w: '小説', anh: 'open-book' },
  { w: '釣り', anh: 'fishing-pole' },
  { w: 'ドラマ', anh: 'television' },
  { w: '～回', anh: 'repeat-button' },
  { w: '～冊', anh: 'books' },
  { w: '～杯', anh: 'hot-beverage' },
  { w: '～本', anh: 'pencil' },
  { w: '泳ぎます', anh: 'person-swimming' },
  { w: '描きます', anh: 'artist-palette' },
  { w: '運転します', anh: 'oncoming-automobile' },
  { w: 'イベント', anh: 'confetti-ball' },
  { w: 'コンテスト', anh: 'trophy' },
  { w: '書道', anh: 'paintbrush' },
  { w: 'ダイビング', anh: 'diving-mask' },
  { w: 'ダンス', anh: 'woman-dancing' },
  { w: '乗ります', anh: 'person-biking' },
  { w: '申し込みます', anh: 'memo' },
  { w: 'できます', anh: 'check-mark-button' },
  { w: '参加します', anh: 'person-raising-hand' },
  { w: 'すごい', anh: 'star-struck' },
  { w: '受付', anh: 'bellhop-bell' },
  { w: '住所', anh: 'round-pushpin' },
  { w: '宿題', anh: 'writing-hand' },
  { w: '電話番号', anh: 'telephone' },
  { w: '～番', anh: 'keycap-3' },
  { w: '払います', anh: 'credit-card' },
  { w: '降ります', anh: 'bus-stop' },
  { w: '予約します', anh: 'japanese-reserved-button' },
  { w: '切手', anh: 'ai-postage-stamps' },
  { w: '漫画', anh: 'ai-comic-books' },
  { w: 'プール', anh: 'ai-swimming-pool' },
  // Bài 10
  { w: '右', anh: 'right-arrow' },
  { w: '左', anh: 'left-arrow' },
  { w: '信号', anh: 'vertical-traffic-light' },
  { w: '橋', anh: 'bridge-at-night' },
  { w: '道', anh: 'motorway' },
  { w: 'まっすぐ', anh: 'up-arrow' },
  { w: '曲がります', anh: 'right-arrow-curving-up' },
  { w: '渡ります', anh: 'children-crossing' },
  { w: '探します', anh: 'magnifying-glass-tilted-left' },
  { w: '音', anh: 'speaker-high-volume' },
  { w: '声', anh: 'megaphone' },
  { w: '見えます', anh: 'telescope' },
  { w: '聞こえます', anh: 'ear' },
  { w: '薬', anh: 'pill' },
  { w: 'ごみ', anh: 'wastebasket' },
  { w: '手', anh: 'raised-hand' },
  { w: '荷物', anh: 'luggage' },
  { w: '（お）土産', anh: 'wrapped-gift' },
  { w: '押します', anh: 'rightwards-pushing-hand' },
  { w: '座ります', anh: 'seat' },
  { w: '立ちます', anh: 'person-standing' },
  { w: '持って帰ります', anh: 'takeout-box' },
  { w: '遅れます', anh: 'hourglass-done' },
  { w: '捨てます', anh: 'litter-in-bin-sign' },
  { w: '集合します', anh: 'triangular-flag' },
  { w: '危ない', anh: 'warning' },
  { w: '大切（な）', anh: 'gem-stone' },
  { w: '動物園', anh: 'paw-prints' },
  { w: 'クマ', anh: 'bear' },
  { w: 'コアラ', anh: 'koala' },
  { w: 'サル', anh: 'monkey' },
  { w: 'ゾウ', anh: 'elephant' },
  { w: '鳥', anh: 'bird' },
  { w: 'パンダ', anh: 'panda' },
  { w: 'ペンギン', anh: 'penguin' },
  { w: '観覧車', anh: 'ferris-wheel' },
  { w: 'バナナ', anh: 'banana' },
  { w: 'ボール', anh: 'volleyball' },
  { w: '疲れます', anh: 'tired-face' },
  { w: '痛い', anh: 'face-with-head-bandage' },
  { w: '暗い', anh: 'new-moon' },
  { w: '歩きます', anh: 'person-walking' },
  { w: '飛びます', anh: 'airplane' },
  { w: 'カーテン', anh: 'ai-curtains' },
  { w: '交差点', anh: 'ai-intersection' },
  { w: '入り口', anh: 'ai-entrance' },
  { w: '出口', anh: 'ai-exit-door' },
  { w: 'えさ', anh: 'ai-animal-feed' },
  { w: 'おなか', anh: 'ai-hungry-stomach' },
  { w: 'パンフレット', anh: 'ai-pamphlet' },
  // Ảnh AI vẽ bằng app Gemini 29/11 (scripts/hinh/ai/dekiru.json · gemini-web-len.mts)
  { w: '私', anh: 'ai-dk1-watashi' }, // B1
  { w: '〜さん', anh: 'ai-dk1-san' }, // B1
  { w: 'お国はどちらですか。', anh: 'ai-dk1-o-kuni-wa-dochira-desu-ka' }, // B1
  { w: 'こちらこそ', anh: 'ai-dk1-kochira-koso' }, // B1
  { w: 'あのう', anh: 'ai-dk1-ano' }, // B1
  { w: 'あのう、すみません。', anh: 'ai-dk1-ano-sumimasen' }, // B1
  { w: 'そうですか', anh: 'ai-dk1-so-desu-ka' }, // B1
  { w: '〜月', anh: 'ai-dk1-gatsu' }, // B1
  { w: '〜日', anh: 'ai-dk1-nichi-ka' }, // B1
  { w: '〜歳', anh: 'ai-dk1-sai' }, // B1
  { w: 'いつ', anh: 'ai-dk1-itsu' }, // B1
  { w: '私の趣味は料理です。', anh: 'ai-dk1-watashi-no-shumi-wa-ryori-desu' }, // B1
  { w: '何', anh: 'ai-dk1-nan-nani' }, // B1
  { w: 'あ（っ）', anh: 'ai-dk1-a' }, // B1
  { w: '何歳', anh: 'ai-dk1-nansai' }, // B1
  { w: '二十歳', anh: 'ai-dk1-hatachi' }, // B1
  { w: 'わあ', anh: 'ai-dk1-wa' }, // B1
  { w: '同じですね', anh: 'ai-dk1-onaji-desu-ne' }, // B1
  { w: 'ここ／こちら', anh: 'ai-dk2-koko-kochira' }, // B2
  { w: 'そこ／そちら', anh: 'ai-dk2-soko-sochira' }, // B2
  { w: 'あそこ／あちら', anh: 'ai-dk2-asoko-achira' }, // B2
  { w: 'どこ', anh: 'ai-dk2-doko' }, // B2
  { w: 'きつえんじょ', anh: 'ai-dk2-kitsuenjo' }, // B2
  { w: '～階', anh: 'ai-dk2-kai-gai' }, // B2
  { w: '～屋（例：本屋）', anh: 'ai-dk2-ya-rei-hon-ya' }, // B2
  { w: 'ライス', anh: 'ai-dk2-raisu' }, // B2
  { w: 'いらっしゃいませ', anh: 'ai-dk2-irasshaimase' }, // B2
  { w: '（どうも）ありがとうございます', anh: 'ai-dk2-doumo-arigatou-gozaimasu' }, // B2
  { w: 'いくら', anh: 'ai-dk2-ikura' }, // B2
  { w: 'じゃ', anh: 'ai-dk2-ja' }, // B2
  { w: '～つ', anh: 'ai-dk2-tsu' }, // B2
  { w: '注文をお願いします', anh: 'ai-dk2-chuumon-o-onegai-shimasu' }, // B2
  { w: 'どうぞ', anh: 'ai-dk2-douzo' }, // B2
  { w: 'これ', anh: 'ai-dk2-kore' }, // B2
  { w: 'それ', anh: 'ai-dk2-sore' }, // B2
  { w: 'あれ', anh: 'ai-dk2-are' }, // B2
  { w: 'この～', anh: 'ai-dk2-kono' }, // B2
  { w: 'その～', anh: 'ai-dk2-sono' }, // B2
  { w: 'あの～', anh: 'ai-dk2-ano' }, // B2
  { w: '英語', anh: 'ai-dk2-eigo' }, // B2
  { w: '～語', anh: 'ai-dk2-go' }, // B2
  { w: 'だれ（誰）', anh: 'ai-dk2-dare' }, // B2
  { w: '今', anh: 'ai-dk3-ima' }, // B3
  { w: '午前', anh: 'ai-dk3-gozen' }, // B3
  { w: '午後', anh: 'ai-dk3-gogo' }, // B3
  { w: '時間', anh: 'ai-dk3-jikan' }, // B3
  { w: '～時', anh: 'ai-dk3-ji' }, // B3
  { w: '～分', anh: 'ai-dk3-fun-pun' }, // B3
  { w: '～時半', anh: 'ai-dk3-ji-han' }, // B3
  { w: '～曜日', anh: 'ai-dk3-yobi' }, // B3
  { w: '毎日', anh: 'ai-dk3-mainichi' }, // B3
  { w: '毎朝', anh: 'ai-dk3-maiasa' }, // B3
  { w: '毎晩', anh: 'ai-dk3-maiban' }, // B3
  { w: '1年', anh: 'ai-dk3-ichinen' }, // B3
  { w: '休み', anh: 'ai-dk3-yasumi' }, // B3
  { w: 'ゴールデンウイーク', anh: 'ai-dk3-goruden-uiku' }, // B3
  { w: '何も', anh: 'ai-dk3-nanimo' }, // B3
  { w: 'どこ（へ）も', anh: 'ai-dk3-doko-e-mo' }, // B3
  { w: '帰ります［帰る］', anh: 'ai-dk3-kaerimasu-kaeru' }, // B3
  { w: 'します［する］', anh: 'ai-dk3-shimasu-suru' }, // B3
  { w: '来ます［来る］', anh: 'ai-dk3-kimasu-kuru' }, // B3
  { w: 'いいですね', anh: 'ai-dk3-ii-desu-ne' }, // B3
  { w: 'えっ', anh: 'ai-dk3-e' }, // B3
  { w: 'へえ', anh: 'ai-dk3-he' }, // B3
  { w: '～時間半', anh: 'ai-dk4-jikan-han' }, // B4
  { w: '～くらい', anh: 'ai-dk4-kurai' }, // B4
  { w: 'どのくらい', anh: 'ai-dk4-dono-kurai' }, // B4
  { w: 'ところ', anh: 'ai-dk4-tokoro' }, // B4
  { w: 'あります［ある］1', anh: 'ai-dk4-arimasu-aru' }, // B4
  { w: '新しい', anh: 'ai-dk4-atarashii' }, // B4
  { w: '古い', anh: 'ai-dk4-furui' }, // B4
  { w: 'いい', anh: 'ai-dk4-ii' }, // B4
  { w: '（～が）多い', anh: 'ai-dk4-ga-ooi' }, // B4
  { w: '（～が）少ない', anh: 'ai-dk4-ga-sukunai' }, // B4
  { w: '大きい', anh: 'ai-dk4-ookii' }, // B4
  { w: '小さい', anh: 'ai-dk4-chiisai' }, // B4
  { w: '低い', anh: 'ai-dk4-hikui' }, // B4
  { w: 'にぎやか（な）', anh: 'ai-dk4-nigiyaka-na' }, // B4
  { w: '有名（な）', anh: 'ai-dk4-yuumei-na' }, // B4
  { w: 'そして', anh: 'ai-dk4-soshite' }, // B4
  { w: '温かい', anh: 'ai-dk4-atatakai' }, // B4
  { w: '苦い', anh: 'ai-dk4-nigai' }, // B4
  { w: 'あまり', anh: 'ai-dk4-amari' }, // B4
  { w: '少し', anh: 'ai-dk4-sukoshi' }, // B4
  { w: 'とても', anh: 'ai-dk4-totemo' }, // B4
  { w: 'どう', anh: 'ai-dk4-dou' }, // B4
  { w: 'そうですね。', anh: 'ai-dk4-sou-desu-ne' }, // B4
  { w: '今日', anh: 'ai-dk5-kyou' }, // B5
  { w: '明日', anh: 'ai-dk5-ashita' }, // B5
  { w: 'あさって', anh: 'ai-dk5-asatte' }, // B5
  { w: '昨日', anh: 'ai-dk5-kinou' }, // B5
  { w: 'おととい', anh: 'ai-dk5-ototoi' }, // B5
  { w: '先週', anh: 'ai-dk5-senshuu' }, // B5
  { w: '週末', anh: 'ai-dk5-shuumatsu' }, // B5
  { w: '先月', anh: 'ai-dk5-sengetsu' }, // B5
  { w: '去年', anh: 'ai-dk5-kyonen' }, // B5
  { w: '今度', anh: 'ai-dk5-kondo' }, // B5
  { w: '今年', anh: 'ai-dk5-kotoshi' }, // B5
  { w: '来年', anh: 'ai-dk5-rainen' }, // B5
  { w: 'どこか（へ）', anh: 'ai-dk5-dokoka-e' }, // B5
  { w: '借ります［借りる］2', anh: 'ai-dk5-karimasu-kariru' }, // B5
  { w: '忙しい', anh: 'ai-dk5-isogashii' }, // B5
  { w: '簡単（な）', anh: 'ai-dk5-kantan-na' }, // B5
  { w: 'それから', anh: 'ai-dk5-sorekara' }, // B5
  { w: '後ろ', anh: 'ai-dk5-ushiro' }, // B5
  { w: '見学します', anh: 'ai-dk5-kengaku-shimasu' }, // B5
  { w: '飲食', anh: 'ai-dk5-inshoku' }, // B5
  { w: '毎週', anh: 'ai-dk5-maishuu' }, // B5
  { w: '後で', anh: 'ai-dk5-ato-de' }, // B5
  { w: '今週', anh: 'ai-dk6-konshuu' }, // B6
  { w: '来週', anh: 'ai-dk6-raishuu' }, // B6
  { w: '今月', anh: 'ai-dk6-kongetsu' }, // B6
  { w: '来月', anh: 'ai-dk6-raigetsu' }, // B6
  { w: '約束', anh: 'ai-dk6-yakusoku' }, // B6
  { w: '用事', anh: 'ai-dk6-youji' }, // B6
  { w: '季節', anh: 'ai-dk6-kisetsu' }, // B6
  { w: '～枚', anh: 'ai-dk6-mai' }, // B6
  { w: 'コース', anh: 'ai-dk6-koosu' }, // B6
  { w: '近い', anh: 'ai-dk6-chikai' }, // B6
  { w: '遠い', anh: 'ai-dk6-tooi' }, // B6
  { w: '早い', anh: 'ai-dk6-hayai' }, // B6
  { w: '広い', anh: 'ai-dk6-hiroi' }, // B6
  { w: 'どちらも', anh: 'ai-dk6-dochira-mo' }, // B6
  { w: '全部', anh: 'ai-dk6-zenbu' }, // B6
  { w: '遊びます［遊ぶ］', anh: 'ai-dk6-asobimasu-asobu' }, // B6
  { w: 'ぜひ', anh: 'ai-dk6-zehi' }, // B6
  { w: 'まだ', anh: 'ai-dk6-mada' }, // B6
  { w: 'もう', anh: 'ai-dk6-mou' }, // B6
  { w: 'ああ', anh: 'ai-dk6-aa' }, // B6
  { w: 'また今度', anh: 'ai-dk6-mata-kondo' }, // B6
  { w: 'そうですねえ', anh: 'ai-dk6-sou-desu-nee' }, // B6
  { w: 'そうしましょう', anh: 'ai-dk6-sou-shimashou' }, // B6
  { w: 'わかりました', anh: 'ai-dk6-wakarimashita' }, // B6
  { w: '来日します', anh: 'ai-dk6-rainichi-shimasu' }, // B6
  { w: '帰国します', anh: 'ai-dk6-kikoku-shimasu' }, // B6
  { w: '社会', anh: 'ai-dk6-shakai' }, // B6
  { w: '会話', anh: 'ai-dk6-kaiwa' }, // B6
  { w: '中', anh: 'ai-dk7-naka' }, // B7
  { w: '外', anh: 'ai-dk7-soto' }, // B7
  { w: '前', anh: 'ai-dk7-mae' }, // B7
  { w: '横', anh: 'ai-dk7-yoko' }, // B7
  { w: '近く', anh: 'ai-dk7-chikaku' }, // B7
  { w: '間', anh: 'ai-dk7-aida' }, // B7
  { w: '迎えに行きます［迎えに行く］', anh: 'ai-dk7-mukae-ni-ikimasu-mukae-ni-iku' }, // B7
  { w: 'います［いる］', anh: 'ai-dk7-imasu-iru' }, // B7
  { w: '漢字', anh: 'ai-dk7-kanji' }, // B7
  { w: 'どれ', anh: 'ai-dk7-dore' }, // B7
  { w: 'どの～', anh: 'ai-dk7-dono' }, // B7
  { w: 'たくさん', anh: 'ai-dk7-takusan' }, // B7
  { w: 'すみませんが', anh: 'ai-dk7-sumimasen-ga' }, // B7
  { w: 'いいですよ', anh: 'ai-dk7-ii-desu-yo' }, // B7
  { w: '置きます［置く］', anh: 'ai-dk7-okimasu-oku' }, // B7
  { w: '貸します［貸す］', anh: 'ai-dk7-kashimasu-kasu' }, // B7
  { w: '使います［使う］', anh: 'ai-dk7-tsukaimasu-tsukau' }, // B7
  { w: '手伝います［手伝う］', anh: 'ai-dk7-tetsudaimasu-tetsudau' }, // B7
  { w: '取ります［取る］', anh: 'ai-dk7-torimasu-toru' }, // B7
  { w: '持って行きます［持って行く］', anh: 'ai-dk7-motte-ikimasu-motte-iku' }, // B7
  { w: '出します［出す］', anh: 'ai-dk7-dashimasu-dasu' }, // B7
  { w: '入れます［入れる］', anh: 'ai-dk7-iremasu-ireru' }, // B7
  { w: '吸います［吸う］', anh: 'ai-dk7-suimasu-suu' }, // B7
  { w: '弾きます［弾く］', anh: 'ai-dk7-hikimasu-hiku' }, // B7
  { w: '持ちます［持つ］', anh: 'ai-dk7-mochimasu-motsu' }, // B7
  { w: '開けます［開ける］', anh: 'ai-dk7-akemasu-akeru' }, // B7
  { w: '閉めます［閉める］', anh: 'ai-dk7-shimemasu-shimeru' }, // B7
  { w: 'かけます［かける］', anh: 'ai-dk7-kakemasu-kakeru' }, // B7
  { w: '持って来ます［持って来る］', anh: 'ai-dk7-motte-kimasu-motte-kuru' }, // B7
  { w: 'お寺', anh: 'ai-dk7-otera' }, // B7
  { w: '半分', anh: 'ai-dk7-hanbun' }, // B7
  { w: '小学生', anh: 'ai-dk7-shougakusei' }, // B7
  { w: '力', anh: 'ai-dk7-chikara' }, // B7
  { w: 'お父さん', anh: 'ai-dk8-otousan' }, // B8
  { w: 'お母さん', anh: 'ai-dk8-okaasan' }, // B8
  { w: 'お兄さん', anh: 'ai-dk8-oniisan' }, // B8
  { w: 'お姉さん', anh: 'ai-dk8-oneesan' }, // B8
  { w: '弟さん', anh: 'ai-dk8-otoutosan' }, // B8
  { w: '妹さん', anh: 'ai-dk8-imoutosan' }, // B8
  { w: 'お子さん', anh: 'ai-dk8-okosan' }, // B8
  { w: '～匹', anh: 'ai-dk8-hiki' }, // B8
  { w: 'ご主人', anh: 'ai-dk8-goshujin' }, // B8
  { w: '奥さん', anh: 'ai-dk8-okusan' }, // B8
  { w: '先輩', anh: 'ai-dk8-senpai' }, // B8
  { w: '後輩', anh: 'ai-dk8-kouhai' }, // B8
  { w: '短い', anh: 'ai-dk8-mijikai' }, // B8
  { w: '何か', anh: 'ai-dk8-nanika' }, // B8
  { w: 'もらいます［もらう］', anh: 'ai-dk8-moraimasu-morau' }, // B8
  { w: 'あげます［あげる］', anh: 'ai-dk8-agemasu-ageru' }, // B8
  { w: 'くれます［くれる］', anh: 'ai-dk8-kuremasu-kureru' }, // B8
  { w: 'もうすぐ', anh: 'ai-dk8-mousugu' }, // B8
  { w: 'よかったですね', anh: 'ai-dk8-yokatta-desu-ne' }, // B8
  { w: '経済', anh: 'ai-dk8-keizai' }, // B8
  { w: '素敵（な）', anh: 'ai-dk8-suteki-na' }, // B8
  { w: 'アクション', anh: 'ai-dk9-akushon' }, // B9
  { w: '～週間', anh: 'ai-dk9-shuukan' }, // B9
  { w: '～か月', anh: 'ai-dk9-kagetsu' }, // B9
  { w: '～年', anh: 'ai-dk9-nen' }, // B9
  { w: '集めます［集める］2', anh: 'ai-dk9-atsumemasu-atsumeru' }, // B9
  { w: '最近', anh: 'ai-dk9-saikin' }, // B9
  { w: '特に', anh: 'ai-dk9-toku-ni' }, // B9
  { w: 'いつも', anh: 'ai-dk9-itsumo' }, // B9
  { w: 'よく', anh: 'ai-dk9-yoku' }, // B9
  { w: 'ときどき', anh: 'ai-dk9-tokidoki' }, // B9
  { w: '全然', anh: 'ai-dk9-zenzen' }, // B9
  { w: 'でも', anh: 'ai-dk9-demo' }, // B9
  { w: 'だけ', anh: 'ai-dk9-dake' }, // B9
  { w: '～クラブ', anh: 'ai-dk9-kurabu' }, // B9
  { w: '～教室', anh: 'ai-dk9-kyoushitsu' }, // B9
  { w: '習います［習う］1', anh: 'ai-dk9-naraimasu-narau' }, // B9
  { w: 'いろいろ（な）', anh: 'ai-dk9-iroiro-na' }, // B9
  { w: '上手に', anh: 'ai-dk9-jouzu-ni' }, // B9
  { w: '外国人登録証', anh: 'ai-dk9-gaikokujin-tourokushou' }, // B9
  { w: '見せます［見せる］2', anh: 'ai-dk9-misemasu-miseru' }, // B9
  { w: 'どうやって', anh: 'ai-dk9-dou-yatte' }, // B9
  { w: '角', anh: 'ai-dk10-kado' }, // B10
  { w: '～つ目', anh: 'ai-dk10-tsume' }, // B10
  { w: 'ちょっと', anh: 'ai-dk10-chotto' }, // B10
  { w: 'ええと', anh: 'ai-dk10-eeto' }, // B10
  { w: '（お）客（さん）', anh: 'ai-dk10-o-kyaku-san' }, // B10
  { w: '他', anh: 'ai-dk10-hoka' }, // B10
  { w: '皆さん', anh: 'ai-dk10-minasan' }, // B10
  { w: 'なくします［なくす］1', anh: 'ai-dk10-nakushimasu-nakusu' }, // B10
  { w: '迷惑（な）', anh: 'ai-dk10-meiwaku-na' }, // B10
  { w: '～たち', anh: 'ai-dk10-tachi' }, // B10
  { w: 'おなかがすきます［すく］1', anh: 'ai-dk10-onaka-ga-sukimasu-suku' }, // B10
  { w: 'のどがかわきます［かわく］1', anh: 'ai-dk10-nodo-ga-kawakimasu-kawaku' }, // B10
  { w: 'なります［なる］1', anh: 'ai-dk10-narimasu-naru' }, // B10
  { w: '休みます［休む］1', anh: 'ai-dk10-yasumimasu-yasumu' }, // B10
  { w: 'やります［やる］1', anh: 'ai-dk10-yarimasu-yaru' }, // B10
  { w: 'そろそろ', anh: 'ai-dk10-sorosoro' }, // B10
  { w: '本当だ', anh: 'ai-dk10-hontou-da' }, // B10
  // Ảnh AI vẽ bằng app Gemini 29/11 (scripts/hinh/ai/dekiru.json · gemini-web-len.mts)
  { w: 'どんな', anh: 'ai-dk4-donna' }, // B4
  { w: '一年中', anh: 'ai-dk4-ichinenjuu' }, // B4
];
