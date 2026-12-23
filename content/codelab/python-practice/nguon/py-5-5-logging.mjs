/** 5.5 — module logging. */
import { ham, modun } from './_py.mjs';

const LOG = `import logging

log = logging.getLogger(__name__)


def run_all(tasks):
    failed = 0
    for name, task in tasks:
        try:
            rows = task()
        except Exception:
            failed += 1
            log.exception("task %s failed", name)
            continue
        if rows == 0:
            log.warning("task %s found nothing", name)
        else:
            log.info("task %s: %d rows", name, rows)
    if failed:
        log.error("%d of %d tasks failed", failed, len(tasks))
        return 1
    log.info("all %d tasks done", len(tasks))
    return 0
`;
const BAT = 'import logging\n\n\nclass Keep(logging.Handler):\n    def __init__(self):\n        super().__init__()\n        self.records = []\n\n    def emit(self, record):\n        self.records.append(record)\n\n\nkeep = Keep()\nlogging.getLogger().addHandler(keep)\nlogging.getLogger().setLevel(logging.DEBUG)\n\n\ndef boom():\n    raise KeyError("HUE")\n\n\ndef lines():\n    return [(r.levelname, r.getMessage()) for r in keep.records]\n';
const D1 = ham({
  ten: ['The night shift writes its diary', 'Ca đêm tự ghi nhật ký'], kho: 'MEDIUM', phut: 20,
  mo: ['Ten tasks run at night, one after the other. In the morning somebody reads the log and must see within ten seconds whether to worry. A failing task must not stop the others.', 'Ban đêm có mười việc chạy lần lượt. Sáng ra có người đọc log và phải thấy trong mười giây là có cần lo không. Một việc hỏng không được làm dừng các việc khác.'],
  yeu: [['`run_all(tasks)`: `tasks` is a list of `(name, function)`; each function returns a number of rows.', '`run_all(tasks)`: `tasks` là list các `(tên, hàm)`; mỗi hàm trả về một số dòng.'], ['Log with `logging.getLogger(__name__)`, no `print`, no configuration in this module.', 'Ghi log bằng `logging.getLogger(__name__)`, không `print`, không cấu hình trong module này.'], ['Per task: INFO `task hn: 12 rows`; WARNING `task hue found nothing` for 0 rows; ERROR `task dn failed` **with the traceback** when it raises.', 'Mỗi việc: INFO `task hn: 12 rows`; WARNING `task hue found nothing` khi 0 dòng; ERROR `task dn failed` **kèm traceback** khi nó ném lỗi.'], ['At the end INFO `all 3 tasks done` and return value 0, or ERROR `1 of 3 tasks failed` and return value 1.', 'Cuối cùng là INFO `all 3 tasks done` và trả về 0, hoặc ERROR `1 of 3 tasks failed` và trả về 1.'], ['Hand names and numbers over as arguments, not inside an f-string.', 'Tên và con số đưa vào dạng đối số, không nằm trong f-string.']],
  dau: `import logging


def run_all(tasks):
    logging.basicConfig(level=logging.INFO)
    for name, task in tasks:
        rows = task()
        print(f"task {name}: {rows} rows")
    return 0
`,
  giai: LOG,
  ca: [['(run_all([("hn", lambda: 12), ("dn", lambda: 5)]), lines())', null, { truoc: BAT, mong: "(0, [('INFO', 'task hn: 12 rows'), ('INFO', 'task dn: 5 rows'), ('INFO', 'all 2 tasks done')])" }], ['(run_all([("hue", boom), ("hn", lambda: 3)]), lines())', ['one task fails', 'một việc hỏng'], { truoc: BAT, mong: "(1, [('ERROR', 'task hue failed'), ('INFO', 'task hn: 3 rows'), ('ERROR', '1 of 2 tasks failed')])" }], ['(run_all([("hue", lambda: 0)]), lines())', ['nothing found is strange, not wrong', 'không tìm thấy gì là lạ, chưa phải sai'], { truoc: BAT }], ['[bool(r.exc_info) for r in keep.records]', ['the traceback is there, once', 'có traceback, đúng một lần'], { truoc: BAT + 'run_all([("hue", boom)])' }], ['[(r.name, isinstance(r.args, tuple) and len(r.args)) for r in keep.records]', ['own logger, values as arguments', 'logger riêng, giá trị là đối số'], { truoc: BAT + 'run_all([("hn", lambda: 1)])' }], ['(len(logging.getLogger().handlers), run_all([("a", boom), ("b", boom)]), len(logging.getLogger().handlers), lines()[-1])', ['the module configures nothing', 'module không tự cấu hình gì'], { truoc: BAT }]],
  an: 3,
  ma: { cam: ['call:print', 'call:basicConfig'] },
  goiY: [['`log.exception(...)` inside `except` writes ERROR and adds the traceback.', '`log.exception(...)` trong `except` ghi mức ERROR và tự thêm traceback.'], ['`log.info("task %s: %d rows", name, rows)`: the values follow behind the text.', '`log.info("task %s: %d rows", name, rows)`: giá trị đứng sau chuỗi.'], ['`continue` after a failed task, so that the rows are not used.', '`continue` sau việc hỏng, để không dùng tới số dòng.']],
  loi: [['`log.error("... %s", e)`: the text of the error alone (`\'HUE\'`) says nothing about the place.', '`log.error("... %s", e)`: riêng lời báo lỗi (`\'HUE\'`) không nói được gì về chỗ hỏng.'], ['`basicConfig` in a module: whoever imports it loses control over the output.', '`basicConfig` trong module: ai import nó cũng mất quyền quyết định log ghi đi đâu.']],
  gt: ['Three levels, three readers: INFO for the curious, WARNING for the one who has time, ERROR for the one who must act. `except Exception` is right at this place: it is the edge between independent tasks, and nothing is hidden, because the complete traceback is written down.', 'Ba mức cho ba người đọc: INFO cho người tò mò, WARNING cho người rảnh, ERROR cho người phải ra tay. `except Exception` đặt ở đây là đúng: đây là ranh giới giữa các việc độc lập, và không giấu gì vì traceback được ghi đủ.'],
  kn: ['logging', 'levels', 'exception'],
  sai: [['không traceback', LOG.replace('log.exception(', 'log.error(')], ['f-string', LOG.replace('log.info("task %s: %d rows", name, rows)', 'log.info(f"task {name}: {rows} rows")')], ['0 dòng là INFO', LOG.replace('if rows == 0', 'if rows is None')], ['luôn trả 0', LOG.replace('return 1', 'return 0')], ['logger gốc', LOG.replace('logging.getLogger(__name__)', 'logging.getLogger()')], ['dừng ở lỗi đầu', LOG.replace('            continue', '            break')]],
  dung: [['đếm bằng list', `import logging\n\nlogger = logging.getLogger(__name__)\n\n\ndef _one(name, task):\n    try:\n        rows = task()\n    except Exception:\n        logger.error("task %s failed", name, exc_info=True)\n        return False\n    if rows:\n        logger.info("task %s: %s rows", name, rows)\n    else:\n        logger.warning("task %s found nothing", name)\n    return True\n\n\ndef run_all(tasks):\n    bad = [ok for ok in [_one(n, t) for n, t in tasks] if not ok]\n    if not bad:\n        logger.info("all %s tasks done", len(tasks))\n        return 0\n    logger.error("%s of %s tasks failed", len(bad), len(tasks))\n    return 1\n`]],
});
export default modun('py-5-5-logging', '5.5 Logging', [D1]);
