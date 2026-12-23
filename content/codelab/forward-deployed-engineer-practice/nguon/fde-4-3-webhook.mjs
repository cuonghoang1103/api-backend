/** FDE 4.3 — sự kiện tới trùng và sai thứ tự. */
import { bai, mod, tn } from './_chung.mjs';

export default mod('fde-4-3-webhook', '4.3 Events that come twice or late', [
  bai({
    ten: 'Which events are really new?', kho: 'MEDIUM', phut: 12, ham: 'newEvents', kieu: '(int[] done, int[] received) -> int[]', kn: ['sets', 'sorting'],
    en: '<p><code>done</code> holds the numbers of all events you have handled. <code>received</code> is what the server sent now: some old, some twice, some in the wrong order. Return the new ones, each once, from small to large.</p>',
    vi: '<p><code>done</code> chứa số của mọi sự kiện bạn đã làm. <code>received</code> là những gì máy chủ vừa gửi: có cái cũ, có cái hai lần, có cái sai thứ tự. Trả về những sự kiện mới, mỗi cái một lần, từ nhỏ tới lớn.</p>',
    yc: [['A late event counts as new, although larger numbers are already done.', 'Sự kiện tới muộn vẫn là mới, dù những số lớn hơn đã làm xong.']],
    goiY: [['Put <code>done</code> into a set.', 'Đưa <code>done</code> vào một tập hợp.'], ['Add each accepted event to the same set, then duplicates disappear.', 'Nhận sự kiện nào thì thêm luôn vào tập đó, bản trùng tự biến mất.']],
    loi: [['Keeping only events larger than the last one: event 3 after event 4 is lost for ever.', 'Chỉ giữ sự kiện lớn hơn số cuối: sự kiện 3 tới sau sự kiện 4 thì mất luôn.'], ['Sorting numbers as text in JavaScript: 10 comes before 9.', 'Sắp xếp số như chữ trong JavaScript: 10 đứng trước 9.']],
    gt: ['<p>"Larger than the last one" is a guess about the order. "Not in the set" is a fact.</p>', '<p>"Lớn hơn số cuối" là đoán về thứ tự. "Chưa có trong tập" là sự thật.</p>'],
    tns: [tn('out of order', 'sai thứ tự')],
    dau: "/** done, received: event numbers. Returns the new ones, sorted, without duplicates */\nfunction newEvents(done, received) {\n  // Write your solution here\n  return received;\n}\n",
    giai: "function newEvents(done, received) {\n  const known = new Set(done);\n  const fresh = [];\n  for (const id of received) {\n    if (known.has(id)) continue;     // handled before, or twice in this delivery\n    known.add(id);\n    fresh.push(id);\n  }\n  return fresh.sort((a, b) => a - b);   // numbers, not text\n}\n",
    cases: [{ args: [[], [1, 2, 4, 3, 4, 5]] }, { args: [[1, 2, 4], [2, 3, 4, 5]] }, { args: [[1, 2, 3], [1, 2, 3]], an: true }, { args: [[], [10, 9, 100]], an: true }],
  }),
]);
