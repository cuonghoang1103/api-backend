/**
 * Câu tiếng Nhật (N5, giọng thân mật như nói với bạn nhỏ) và tiếng Trung giản thể (HSK 1). Soát tay 24/12/2026: ngữ pháp, cách đọc, độ tự nhiên.
 * Tiếng Nhật cách ra theo cụm như sách cho người mới. Romaji theo Hepburn. Pinyin ghi theo cách đọc thật như khoá CH của web: 一起 yìqǐ, 一个 yí ge.
 * Bảng đưa đi thu tiếng: scripts/cuongmini/cau.json (test giữ hai bên khớp nhau).
 */
import type { CauNoi, NhomCau } from './cauNoi';
type Mat = CauNoi['mat'];
const lam = (tieng: 'ja' | 'zh') => (id: string, nhom: NhomCau, chu: string, latin: string, vi: string, en: string, mat: Mat = 'vui'): CauNoi => ({ id, nhom, tieng, chu, latin, vi, en, mat });
const j = lam('ja'); const z = lam('zh');

export const CAU_NHAT_TRUNG: readonly CauNoi[] = [
  j('ja-1', 'ja', '{日本語|にほんご}？ いっしょに がんばろう！', 'Nihongo? Issho ni ganbarō!', 'Tiếng Nhật à? Mình cùng cố gắng nhé!', "Japanese? Let's do our best together!", 'mung'),
  j('ja-2', 'ja', 'こんにちは！ {電車|でんしゃ}が {来|き}たよ。', 'Konnichiwa! Densha ga kita yo.', 'Chào bạn! Tàu đến rồi nè.', 'Hello! The train is here.', 'vay'),
  j('ja-3', 'ja', 'ここは {日本語|にほんご}の {駅|えき}だよ。', 'Koko wa Nihongo no eki da yo.', 'Đây là ga tiếng Nhật đó.', 'This is the Japanese station.'),
  j('ja-4', 'ja', '{日本語|にほんご}は {楽|たの}しいよ。', 'Nihongo wa tanoshii yo.', 'Tiếng Nhật vui lắm đó.', 'Japanese is fun.'),
  j('ja-5', 'ja', 'いっしょに {日本語|にほんご}を {話|はな}そう！', 'Issho ni Nihongo o hanasō!', 'Mình cùng nói tiếng Nhật nào!', "Let's speak Japanese together!"),
  j('ja-6', 'ja', 'ひらがなから {始|はじ}めよう。', 'Hiragana kara hajimeyō.', 'Mình bắt đầu từ hiragana nhé.', "Let's start with hiragana."),
  j('ja-7', 'ja', 'きょうは {何|なに}を {勉強|べんきょう}する？', 'Kyō wa nani o benkyō suru?', 'Hôm nay bạn học gì?', 'What will you study today?', 'nghe'),
  j('ja-8', 'ja', '{電車|でんしゃ}に {乗|の}って、{日本|にほん}へ {行|い}こう！', 'Densha ni notte, Nihon e ikō!', 'Lên tàu, mình đi Nhật nào!', "Get on the train and let's go to Japan!", 'mung'),
  j('ja-vao-1', 'vaoJa', 'さあ、{行|い}こう！', 'Sā, ikō!', 'Nào, đi thôi!', "Come on, let's go!", 'vay'),
  j('ja-vao-2', 'vaoJa', 'どうぞ、{入|はい}って！', 'Dōzo, haitte!', 'Mời bạn vào!', 'Please, come in!', 'vay'),
  j('ja-vao-3', 'vaoJa', 'こっちだよ！', 'Kotchi da yo!', 'Lối này nè!', 'This way!', 'vay'),
  j('ja-vao-4', 'vaoJa', '{出発進行|しゅっぱつしんこう}！', 'Shuppatsu shinkō!', 'Tàu khởi hành!', 'All clear, departing!', 'vay'),
  j('ja-chao-1', 'chaoJa', 'ようこそ！ いっしょに {勉強|べんきょう}しよう。', 'Yōkoso! Issho ni benkyō shiyō.', 'Chào mừng bạn! Mình cùng học nhé.', "Welcome! Let's study together.", 'vay'),
  j('ja-chao-2', 'chaoJa', 'こんにちは！ ぼくは ロボットの {友|とも}だちだよ。', 'Konnichiwa! Boku wa robotto no tomodachi da yo.', 'Chào bạn! Mình là bạn robot của bạn đây.', 'Hello! I am your robot friend.', 'vay'),
  j('ja-chao-3', 'chaoJa', '{来|き}てくれて、ありがとう！', 'Kite kurete, arigatō!', 'Cảm ơn bạn đã đến!', 'Thank you for coming!', 'vay'),
  j('ja-chao-4', 'chaoJa', 'きょうも がんばろうね。', 'Kyō mo ganbarō ne.', 'Hôm nay cũng cố gắng nhé.', "Let's do our best today too."),
  j('ja-chao-5', 'chaoJa', 'ゆっくりで いいよ。', 'Yukkuri de ii yo.', 'Cứ từ từ thôi.', 'Take your time.'),
  j('ja-chao-6', 'chaoJa', '{間違|まちが}えても、だいじょうぶ！', 'Machigaete mo, daijōbu!', 'Sai cũng không sao!', 'It is okay to make mistakes!'),
  j('ja-chao-7', 'chaoJa', '{毎日|まいにち} {少|すこ}しずつ やろう。', 'Mainichi sukoshi zutsu yarō.', 'Mỗi ngày mình làm một chút nhé.', "Let's do a little every day."),
  j('ja-chao-8', 'chaoJa', '{準備|じゅんび}は いい？ {始|はじ}めるよ！', 'Junbi wa ii? Hajimeru yo!', 'Sẵn sàng chưa? Bắt đầu nha!', 'Ready? Here we go!', 'mung'),

  z('zh-1', 'zh', '你好！我们一起学吧！', 'Nǐ hǎo! Wǒmen yìqǐ xué ba!', 'Chào bạn! Mình cùng học nhé!', "Hello! Let's learn together!", 'mung'),
  z('zh-2', 'zh', '你想学中文吗？', 'Nǐ xiǎng xué Zhōngwén ma?', 'Bạn muốn học tiếng Trung không?', 'Do you want to learn Chinese?', 'nghe'),
  z('zh-3', 'zh', '这里是中文小店。', 'Zhèlǐ shì Zhōngwén xiǎodiàn.', 'Đây là tiệm tiếng Trung.', 'This is the Chinese shop.'),
  z('zh-4', 'zh', '学中文很有意思！', 'Xué Zhōngwén hěn yǒu yìsi!', 'Học tiếng Trung thú vị lắm!', 'Learning Chinese is fun!'),
  z('zh-5', 'zh', '来，我们打开一个抽屉！', 'Lái, wǒmen dǎkāi yí ge chōuti!', 'Lại đây, mình mở một ngăn tủ nào!', "Come, let's open a drawer!"),
  z('zh-6', 'zh', '今天你想学什么？', 'Jīntiān nǐ xiǎng xué shénme?', 'Hôm nay bạn muốn học gì?', 'What do you want to learn today?', 'nghe'),
  z('zh-7', 'zh', '每个抽屉里都有一个新词。', 'Měi ge chōuti li dōu yǒu yí ge xīn cí.', 'Ngăn nào cũng có một từ mới.', 'Every drawer has a new word.'),
  z('zh-8', 'zh', '我们一起说中文吧！', 'Wǒmen yìqǐ shuō Zhōngwén ba!', 'Mình cùng nói tiếng Trung nào!', "Let's speak Chinese together!"),
  z('zh-vao-1', 'vaoZh', '请进！', 'Qǐng jìn!', 'Mời vào!', 'Please come in!', 'vay'),
  z('zh-vao-2', 'vaoZh', '走吧！', 'Zǒu ba!', 'Đi thôi!', "Let's go!", 'vay'),
  z('zh-vao-3', 'vaoZh', '快来快来！', 'Kuài lái kuài lái!', 'Nhanh lên, lại đây!', 'Come on, come on!', 'vay'),
  z('zh-vao-4', 'vaoZh', '跟我来！', 'Gēn wǒ lái!', 'Theo mình nhé!', 'Follow me!', 'vay'),
  z('zh-chao-1', 'chaoZh', '欢迎你！我们开始吧！', 'Huānyíng nǐ! Wǒmen kāishǐ ba!', 'Chào mừng bạn! Mình bắt đầu nhé!', "Welcome! Let's begin!", 'vay'),
  z('zh-chao-2', 'chaoZh', '你好！我是你的机器人朋友。', 'Nǐ hǎo! Wǒ shì nǐ de jīqìrén péngyou.', 'Chào bạn! Mình là bạn robot của bạn.', 'Hello! I am your robot friend.', 'vay'),
  z('zh-chao-3', 'chaoZh', '见到你真高兴！', 'Jiàndào nǐ zhēn gāoxìng!', 'Gặp bạn vui quá!', 'So happy to see you!', 'vay'),
  z('zh-chao-4', 'chaoZh', '今天也要加油哦！', 'Jīntiān yě yào jiāyóu o!', 'Hôm nay cũng cố lên nha!', 'Do your best today too!'),
  z('zh-chao-5', 'chaoZh', '慢慢来，别着急。', 'Mànmàn lái, bié zháojí.', 'Cứ từ từ, đừng vội.', 'Take your time, no rush.'),
  z('zh-chao-6', 'chaoZh', '说错了也没关系！', 'Shuōcuò le yě méi guānxi!', 'Nói sai cũng không sao!', 'It is okay to say it wrong!'),
  z('zh-chao-7', 'chaoZh', '每天学一点儿就好。', 'Měi tiān xué yìdiǎnr jiù hǎo.', 'Mỗi ngày học một chút là được.', 'A little every day is enough.'),
  z('zh-chao-8', 'chaoZh', '准备好了吗？开始喽！', 'Zhǔnbèi hǎo le ma? Kāishǐ lou!', 'Sẵn sàng chưa? Bắt đầu nha!', 'Ready? Here we go!', 'mung'),
];
