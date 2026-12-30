export const loginForm = `from pydantic import BaseModel

class Login(BaseModel):
    user: str
    password: str
`;

export const passwords = loginForm + `from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError

hasher = PasswordHasher(time_cost=1, memory_cost=8192, parallelism=1)
users = {"An": hasher.hash("tea")}
dummy = hasher.hash("nothing")
log = []
`;

export const verifyPassword = `    known = users.get(form.user, dummy)
    try:
        ok = hasher.verify(known, form.password)
    except VerifyMismatchError:
        ok = False
    if not ok or form.user not in users:
        raise HTTPException(401, "invalid")
`;
