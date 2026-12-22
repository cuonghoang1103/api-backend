import { NextRequest, NextResponse } from "next/server";
import { headerIpKhach, headerNoiBoOAuth } from "@/lib/backendServer";

const BACKEND_URL = "http://cuonghoangdev_backend:3001";

/**
 * POST /api/auth/refresh
 *
 * Refreshes the backend JWT for credentials users by issuing a NEW token.
 * Sets the new token as an httpOnly cookie.
 * For OAuth users, NextAuth handles its own token refresh via its built-in mechanism.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    // Read the current backend_token from the cookie
    const currentToken = request.cookies.get("backend_token")?.value;

    if (!currentToken) {
      return NextResponse.json(
        { success: false, message: "No active session to refresh" },
        { status: 401 }
      );
    }

    // Call the backend refresh endpoint with the current token
    const res = await fetch(`${BACKEND_URL}/api/v1/auth/refresh`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${currentToken}`,
        // Chữ ký nội bộ ⇒ bỏ qua authLimiter: làm mới cần token ký hợp lệ nên không phải đường dò mật khẩu, mà cả site từng
        // chung 10 lượt/phút ở đây (giờ cao điểm: 429 ⇒ người đang học bị đăng xuất).
        ...headerNoiBoOAuth(),
        ...headerIpKhach(request),
      },
      credentials: "include",
    });

    if (!res.ok) {
      // Chỉ 401/403 là phiên CHẾT THẬT (lib/hetPhien.ts › lamMoiPhien đăng xuất người dùng). 429/5xx là trục trặc tạm —
      // trước 22/12/2026 cũng trả 401 ⇒ backend hụt một nhịp là người đang học bị đá ra trang đăng nhập.
      const chet = res.status === 401 || res.status === 403;
      const tra = NextResponse.json(
        { success: false, message: chet ? "Session expired. Please log in again." : "Could not refresh the session right now." },
        { status: chet ? 401 : 503 }
      );
      // Cookie chết mà để lại thì mọi trang khoá học công khai trả 401 (optionalAuthConHan) ⇒ xoá để người này là khách bình thường.
      if (chet) tra.cookies.set("backend_token", "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge: 0, path: "/" });
      return tra;
    }

    const data = await res.json();
    const { token, userId, email, role } = data.data ?? {};

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Refresh failed" },
        { status: 500 }
      );
    }

    // Set the NEW token as an httpOnly cookie (30 days)
    const response = NextResponse.json({
      success: true,
      data: { userId, username: data.data?.username, email, role, token },
    });

    response.cookies.set("backend_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30, // 30 ngày (08/11/2026), gia hạn trượt: lib/hetPhien.ts
      path: "/",
    });

    return response;
  } catch (err) {
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}
