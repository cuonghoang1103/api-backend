"""Hai thợ cùng lấy một việc trên PostgreSQL thật. Chạy tay, trên một CSDL TẠM của riêng mình:
    python3 hai-tho.py <thư mục có psql> <thư mục socket>      Kết quả lần chạy 23/12/2026, PostgreSQL 18.4: hai-tho.txt"""
import subprocess, sys, time
P, D = sys.argv[1:3]
PSQL = [P + '/psql', '-h', D, '-U', 'thu', '-d', 'postgres', '-qAt']
mot = lambda s: subprocess.run(PSQL + ['-c', s], capture_output=True, text=True).stdout.split()
for ten, khoa in (('không khoá', ''), ('FOR UPDATE', ' FOR UPDATE'), ('FOR UPDATE SKIP LOCKED', ' FOR UPDATE SKIP LOCKED')):
    mot("DROP TABLE IF EXISTS jobs; CREATE TABLE jobs(id int primary key, state text, tries int); INSERT INTO jobs VALUES (1,'waiting',0),(2,'waiting',0)")
    lay = f"UPDATE jobs SET state='doing', tries=tries+1 WHERE id=(SELECT id FROM jobs WHERE state='waiting' ORDER BY tries, id LIMIT 1{khoa}) RETURNING id"
    a = subprocess.Popen(PSQL, stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
    a.stdin.write(f'BEGIN;\n{lay};\n'); a.stdin.flush(); time.sleep(.5)                 # thợ 1 lấy việc, chưa COMMIT
    b = subprocess.Popen(PSQL + ['-c', lay], stdout=subprocess.PIPE, text=True); time.sleep(1); cho = b.poll() is None
    a.stdin.write('COMMIT;\n'); a.stdin.close()
    print(f"{ten}: thợ 1 cầm việc {a.stdout.read().split()[0]}, thợ 2 cầm việc {b.communicate()[0].split()[0]}, thợ 2 {'phải đợi' if cho else 'không phải đợi'}")
