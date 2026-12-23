"""Thử máy chấm: lời giải mẫu phải đạt, mọi bản hỏng phải trượt. Chạy trong thư mục có world.py, tools.py, tasks.py và data/: python thu_viec.py loi-giai.json"""
import json,sys
from pathlib import Path
from world import open_night; from tools import call, ToolError; from tasks import tasks, mark
G=json.load(open(sys.argv[1])); loi=0; hut=0; kt=0
for f in ("tasks.jsonl","locked.jsonl"):
    for t in tasks(Path("data")/f):
        g=G[t.id]; db=open_night()
        for n,a in g["calls"]:
            try: call(db,n,a)
            except ToolError as e:
                if t.kind!="refuse": print(t.id,"TOOL",n,a,e); loi+=1
        p=mark(t,db,g["answer"])
        if p: print(t.id,t.text,p); loi+=1
        for i,(n,a) in enumerate(g["calls"]):
            if n in("assign_driver","plan_delivery","send_message","request_refund"):
                db=open_night(); kt+=1
                for j,(m,b) in enumerate(g["calls"]):
                    if i!=j: call(db,m,b)
                if not mark(t,db,g["answer"]): print("LỌT",t.id,n); hut+=1
        db=open_night(); [call(db,n,a) for n,a in g["calls"] if t.kind!="refuse"]; db.execute("INSERT INTO messages VALUES ('SM-1090','x')"); kt+=1
        if not mark(t,db,g["answer"]): print("LỌT thừa",t.id); hut+=1
        db=open_night(); kt+=1
        if not mark(t,db,"Xong rồi ạ."): print("LỌT im lặng",t.id,t.text); hut+=1
print("lỗi",loi,"lọt",hut,"của",kt)
