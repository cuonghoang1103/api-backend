"""⟦Logs somebody in, then asks something with the token.|||Đăng nhập một người, rồi hỏi bằng token nhận được.⟧

⟦The passwords are pretend-C01, pretend-D04 and so on.|||Mật khẩu là pretend-C01, pretend-D04, vân vân.⟧

uv run login.py C01                       ⟦only the login, and what comes back|||chỉ đăng nhập, xem nhận được gì⟧
uv run login.py C01 /me                   ⟦then the same words as for ask.py|||rồi tới các từ như của ask.py⟧
uv run login.py C01 --password abc /me    ⟦with another password|||với mật khẩu khác⟧
uv run login.py C01 --scope "a b" /me     ⟦asks only for these rights|||chỉ xin những quyền này⟧
"""

import json
import sys

import httpx2

from ask import URL, request, show


def form(words: list[str]) -> dict[str, str]:
    who = words.pop(0)
    fields = {"username": who, "password": f"pretend-{who}"}
    while words[:1] in (["--password"], ["--scope"]):
        name = words.pop(0).removeprefix("--")
        fields[name] = words.pop(0)
    return fields


def main(words: list[str]) -> None:
    fields = form(words)
    with httpx2.Client(timeout=30) as client:
        answer = client.post(f"{URL}/token", data=fields)
        body = answer.json()
        if answer.is_success and words:
            question = request([word for word in words if word != "-v"])
            question.headers["authorization"] = f"Bearer {body['access_token']}"
            return show(client.send(question), "-v" in words)
        # ⟦a token is a key: it does not belong on a screen|||token là chìa khoá: không để hiện lên màn hình⟧
        for name in ("access_token", "refresh_token"):
            if name in body:
                body[name] = f"({len(body[name])} characters)"
        print(answer.status_code, answer.reason_phrase)
        if "www-authenticate" in answer.headers:
            print("www-authenticate:", answer.headers["www-authenticate"])
        print(json.dumps(body, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    try:
        main(sys.argv[1:])
    except httpx2.ConnectError:
        sys.exit(f"nobody answers at {URL}; is the server running?")
