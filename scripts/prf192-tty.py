"""Chạy một chương trình trong terminal giả (pty) rồi in nguyên màn hình ra JSON. Dùng bởi scripts/prf192-chay-c.mjs.
argv[1] = JSON { cmd: [...], cwd, nhap: [dòng gõ], dong: dừng sau N dòng }. Dòng gõ vào được bọc ⟦…⟧; '^D' = kết thúc nhập."""
import json, os, pty, select, signal, sys, termios, time
j = json.loads(sys.argv[1])
pid, fd = pty.fork()
if pid == 0:
    a = termios.tcgetattr(0); a[3] &= ~termios.ECHO; termios.tcsetattr(0, termios.TCSANOW, a)
    os.chdir(j['cwd'])
    os.environ.update(ASAN_OPTIONS='color=never', UBSAN_OPTIONS='color=never:print_stacktrace=0', LC_ALL='en_US.UTF-8', TERM='dumb')
    os.execvp(j['cmd'][0], j['cmd'])
ra = b''; nhap = list(j.get('nhap') or []); dong = j.get('dong'); bat = time.time(); cuoi = bat; moi = False; giet = False
while time.time() - bat < 20:
    r, _, _ = select.select([fd], [], [], 0.02)
    if r:
        try: d = os.read(fd, 65536)
        except OSError: break
        if not d: break
        ra += d; cuoi = time.time(); moi = True
        if dong and ra.count(b'\n') >= dong:
            os.kill(pid, signal.SIGKILL); giet = True; break
    elif nhap and time.time() - cuoi > (0.08 if moi else 0.8 if cuoi == bat else 0.2):
        s = nhap.pop(0); os.write(fd, b'\x04' if s == '^D' else s.encode() + b'\n')
        if s != '^D': ra += f'⟦{s}⟧\n'.encode()
        cuoi = time.time(); moi = False
else:
    os.kill(pid, signal.SIGKILL); ra += '\n⟪QUÁ GIỜ⟫'.encode()
_, st = os.waitpid(pid, 0); ma = os.waitstatus_to_exitcode(st)
s = ra.decode('utf8', 'replace').replace('\r\n', '\n')
if giet: s = '\n'.join(s.split('\n')[:dong]) + '\n⟪cat⟫'; ma = 0
print(json.dumps({'ra': s, 'ma': ma, 'ten': signal.strsignal(-ma).split(':')[0] if ma < 0 else '', 'con': len(nhap)}))
