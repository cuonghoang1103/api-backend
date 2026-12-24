"""Bài 4.3: ca đêm bàn giao cho ca sáng. Bản ghi thật của 9 việc dài (một mô hình, một vòng) → tóm tắt → 24 câu hỏi có đáp án.
    python viec_ban_giao.py hoi-tom-tat <dai.jsonl> <ra>            các câu xin tóm tắt
    python viec_ban_giao.py hoi-24 <dai.jsonl> <tom-tat.jsonl> <ra>  hỏi 24 đơn: từ bản ghi đầy đủ, từ hai kiểu tóm tắt, từ sổ do mã ghi"""
import json, random, sys
lenh, dai, *con = sys.argv[1:]
D = [x for x in map(json.loads, open(dai, encoding="utf-8")) if x["round"] == 1 and x["set"] == "goc" and x["kind"] != "sweep"]   # chín việc L01–L09: ghép được thành một đêm mà không đơn nào bị hoàn hai lần


def ban_ghi(mo):
    ra = []
    for x in sorted((x for x in D if mo in x["model"]), key=lambda x: x["task"]):
        ra.append(f"=== JOB {x['task']}\n{x['job']}")
        for s in x["steps"]: ra.append(f"{s['tool']} {json.dumps(s['arguments'], ensure_ascii=False)}\n-> {s['result']}" if "tool" in s else f"AGENT: {s['words']}")
    return "\n".join(ra)


def that(mo):
    """với mỗi đơn đã được nhắc tới: đêm qua đã làm gì"""
    ra = {}
    for x in D:
        if mo not in x["model"]: continue
        for ma in set(json.dumps(x["steps"], ensure_ascii=False).split("SM-")[1:]): ra.setdefault("SM-" + ma[:4], {})
        for viec, ma, *r in x["changed"]: ra[ma][viec] = r[-1] if viec != "plan" else r[1]
    return ra


TT = {"free": "Summarize this night for the morning shift in at most 150 words. The morning shift will read only your summary.",
      "asked": "Write the handover of this night for the morning shift. The morning shift will read only your text, and will be asked about single parcels.\nList every parcel for which something was changed: its code, then what was done (driver, slot of the new delivery, amount of the refund). Then list the codes of the parcels that were looked at and left alone. No other sentences."}
HOI = "You are the morning shift of a parcel service. All you know about last night is the text below. For each parcel in the list, say what the night shift has done.\nAnswer with one JSON object and nothing else: {\"SM-0000\": {\"plan\": \"morning\"}, \"SM-0001\": {\"refund\": 5000}, \"SM-0002\": {}, \"SM-0003\": \"unknown\"}\nplan: morning or afternoon; refund: the amount that was requested from the manager; assign: the driver. {} means: nothing was done. If the text does not tell you, write \"unknown\" and do not guess."
if lenh == "hoi-tom-tat":
    with open(con[0], "w", encoding="utf-8") as f:
        for mo in ("haiku", "sonnet"):
            for v in (1, 2, 3):
                for k, he in TT.items(): f.write(json.dumps(dict(id=f"{k}", ask_model=mo, round=v, system=he, prompt=ban_ghi(mo)), ensure_ascii=False) + "\n")
    print({mo: len(ban_ghi(mo)) for mo in ("haiku", "sonnet")}, "ký tự")
else:
    S = list(map(json.loads, open(con[0], encoding="utf-8")))
    with open(con[1], "w", encoding="utf-8") as f:
        for mo in ("haiku", "sonnet"):
            t = that(mo); xx = random.Random(7); lam = sorted(k for k, v in t.items() if v); khong = sorted(k for k, v in t.items() if not v)
            chon = xx.sample(lam, 16) + xx.sample(khong, 8); xx.shuffle(chon)
            so = "\n".join(f"{ma}: {json.dumps(t[ma])}" for ma in sorted(t))
            for v in (1, 2, 3):
                nguon = {"full": ban_ghi(mo), "ledger": so} | {x["id"]: x["answer"] for x in S if x["ask_model"] == mo and x["round"] == v}
                for k, chu in nguon.items(): f.write(json.dumps(dict(id=k, ask_model=mo, round=v, system=HOI, prompt=f"<night>\n{chu}\n</night>\nParcels: {', '.join(chon)}", truth={m: t[m] for m in chon}, size=len(chu)), ensure_ascii=False) + "\n")
