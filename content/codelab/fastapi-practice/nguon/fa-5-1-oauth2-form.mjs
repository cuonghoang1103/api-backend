import { loginForm, passwords, verifyPassword } from './_password.mjs';
import { lesson, make, error, action } from './_short.mjs';
const q=make('auth');
const login = passwords + `@app.post("/login")
def login(form: Login):
` + verifyPassword + `    log.append(form.user)
    return {"ok":True}
`;
const good='POST /login {"user":"An","password":"tea"}';
const bad='POST /login {"user":"An","password":"x"}';
const unknown='POST /login {"user":"B","password":"nothing"}';
const calls=[[good,[200,{ok:true}]],error(bad,401,"invalid"),error(unknown,401,"invalid")];
const observe=`seen = []
real_verify = hasher.verify
class Tracker:
    def verify(self, encoded, password):
        seen.append(encoded == dummy)
        return real_verify(encoded, password)
hasher = Tracker()
client.post("/login",json={"user":"B","password":"x"})`;
export default lesson('fa-5-1-oauth2-form', '5.1 Login', [
  q("Ba lượt ở quầy|Three attempts",
    login,
    [good,bad,unknown].map((x,i)=>[action(x).slice(6,-1)+".status_code",i?401:200]),
    null,
    {sample:good}),
  q("Dấu vân tay vé|Ticket fingerprints",
    loginForm+`import hashlib, hmac
tickets={"An":hashlib.sha256(b"tea").digest()}
@app.post("/check")
def check(form:Login):
    fingerprint=hashlib.sha256(form.password.encode()).digest()
    if not hmac.compare_digest(fingerprint,tickets.get(form.user,b"")):
        raise HTTPException(401,"invalid")
    return {"ok":True}
`,
    [...calls.map(([x,v])=>[x.replace("/login","/check"),v]),error('POST /check {"user":"B","password":"tea"}',401,"invalid")],
    [["tickets.get(form.user,b\"\")","tickets[\"An\"]"],["form.password.encode()","b\"tea\""],["return {\"ok\":True}","return dict(ok=True)"]]),
  q("Cửa kho trà|Tea warehouse",
    login,
    [...calls,["[client.post('/login',json={'user':'An','password':'tea'}).status_code,log]",[200,["An"]]],["seen",[true],observe]],
    [["or form.user not in users",""],["log.append(form.user)","log.append(form.password)"],["users.get(form.user, dummy)","users.get(form.user) or dummy"]]),
  q("Quầy vé đêm|Night desk",
    login.replace("@app.post","attempts={}\n@app.post").replace("    known =",`    if attempts.get(form.user,0)>=2:raise HTTPException(429,"slow")
    known =`).replace("        raise HTTPException(401",`        attempts[form.user]=attempts.get(form.user,0)+1
        raise HTTPException(401`).replace("    log.append","    attempts.pop(form.user,None)\n    log.append"),
    [...calls,error(bad,429,"slow",'for _ in range(2): client.post("/login",json={"user":"An","password":"x"})'),[good,[200,{ok:true}],'client.post("/login",json={"user":"An","password":"x"})']],
    [[">=2",">2"],["attempts.get(form.user,0)+1","0"],["attempts.pop(form.user,None)","attempts[form.user]=0"]],
    {fix:true})
]);
