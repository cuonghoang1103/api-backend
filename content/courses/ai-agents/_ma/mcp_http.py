"""⟦The night over HTTP, for people who show a token.|||Ca Đêm qua HTTP, cho những người có đưa token.⟧"""

import sys
from hashlib import sha256

import uvicorn
from mcp.server.auth.middleware.auth_context import get_access_token
from mcp.server.auth.provider import AccessToken
from mcp.server.auth.settings import AuthSettings

from mcp_night import LOOKS, build, shared_night
from tools import TOOLS, Tool

# ⟦we keep the fingerprint of a token, not the token|||ta giữ dấu vân tay của token, không giữ token⟧
PEOPLE = {
    sha256(b"lan-secret").hexdigest(): ("lan", ["look", "change"]),
    sha256(b"guest-secret").hexdigest(): ("guest", ["look"]),
}


HERE = f"http://127.0.0.1:{sys.argv[1]}/mcp"


class Desk:
    async def verify_token(self, token: str) -> AccessToken | None:
        known = PEOPLE.get(sha256(token.encode()).hexdigest())
        if known is None:
            return None
        who, scopes = known
        # ⟦our own tokens are made for this server; a real login service writes it|||token của ta được cấp cho máy chủ này; nơi đăng nhập thật sẽ ghi điều đó⟧
        return AccessToken(token=token, client_id=who, scopes=scopes, resource=HERE)


def offer() -> list[Tool]:
    """⟦asked again for every single request|||được hỏi lại ở từng yêu cầu một⟧"""
    person = get_access_token()
    if person and "change" in person.scopes:
        return TOOLS
    return [tool for tool in TOOLS if tool.name in LOOKS]


if __name__ == "__main__":
    settings = AuthSettings(
        issuer_url="https://login.saomai.example",
        resource_server_url=HERE,
        required_scopes=["look"],
        validate_token_resource=True,
    )
    night = shared_night(new="new" in sys.argv)
    app = build(night, offer).streamable_http_app(
        json_response=True, token_verifier=Desk(), auth=settings
    )
    uvicorn.run(app, port=int(sys.argv[1]), log_level="error")
