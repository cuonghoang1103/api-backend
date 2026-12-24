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


class Desk:
    async def verify_token(self, token: str) -> AccessToken | None:
        known = PEOPLE.get(sha256(token.encode()).hexdigest())
        if known is None:
            return None
        who, scopes = known
        return AccessToken(token=token, client_id=who, scopes=scopes)


def offer() -> list[Tool]:
    """⟦asked again for every single request|||được hỏi lại ở từng yêu cầu một⟧"""
    person = get_access_token()
    if person and "change" in person.scopes:
        return TOOLS
    return [tool for tool in TOOLS if tool.name in LOOKS]


if __name__ == "__main__":
    port = int(sys.argv[1])
    settings = AuthSettings(
        issuer_url="https://login.saomai.example",
        resource_server_url=f"http://127.0.0.1:{port}/mcp",
        required_scopes=["look"],
        validate_token_resource=False,
    )
    app = build(shared_night(), offer).streamable_http_app(
        json_response=True, token_verifier=Desk(), auth=settings
    )
    uvicorn.run(app, port=port, log_level="error")
