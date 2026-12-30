import b1 from './s04-1-nguon-su-co.mjs';
import b2 from './s04-2-blue-green.mjs';
import b3 from './s04-3-canary.mjs';
import b4 from './s04-4-migration.mjs';
import b5 from './s04-5-cau-hinh.mjs';
import quiz from './s04-quiz.mjs';

export default {
  title: "Chapter 4 — Safe change: zero-downtime deploys and rollbacks|||Chương 4 — Thay đổi an toàn: deploy không downtime và lùi bản",
  description: "Phần lớn sự cố bắt đầu từ một thay đổi — hãy làm thay đổi nhỏ, chậm và lùi được.",
  lessons: [b1, b2, b3, b4, b5, quiz],
};
