/** Mã và dữ liệu dùng lại ở nhiều bài (1.4, 1.5, 2.3, 2.4): một bản duy nhất để các bài không lệch nhau. */
/** Đọc số tiền: chỉ nhận dạng rõ ràng, thứ mơ hồ trả None. */
export const DOC_TIEN = `def amount_of(text):
    """⟦'1.250.000 đ' -> 1250000; None if it is not clearly an amount|||'1.250.000 đ' -> 1250000; không rõ là số tiền thì trả None⟧"""
    text = text.lower()
    for unit in ("vnđ", "vnd", "đ", "₫"):
        text = text.replace(unit, "")
    text = text.strip()
    if "." in text and "," in text:
        return None
    groups = text.replace(",", ".").split(".")
    for group in groups:
        if not group.isdecimal():
            return None
    for group in groups[1:]:
        if len(group) != 3:
            return None
    if len(groups) > 1 and len(groups[0]) > 3:
        return None
    return int("".join(groups))`;
/** Lý do đầu tiên để loại một dòng (lab 1.5). */
export const LY_DO = `def problem(fields, seen):
    """⟦the first reason to reject a line, or None|||lý do đầu tiên để loại một dòng, hoặc None⟧"""
    if len(fields) != 4:
        return "fields"
    code, city, amount, state = fields
    if not code.upper().startswith("SM-"):
        return "code"
    if not city:
        return "city"
    if amount_of(amount) is None:
        return "amount"
    if state.lower() not in ("ok", "late", "cancelled"):
        return "state"
    if code.upper() in seen:
        return "duplicate"
    return None`;
export const TO_GHI = `SM-001; HN ; 135.000 ; ok
SM-002;hn;45,000đ;OK
sm-003 ; DN; 220000; late
SM-004;;90.000;ok
SM-005; HCM ; abc ; ok

SM-006 ; DN ; 0 ; cancelled
SM-007;HN;1.250.000 VND;late
SM-007;HN;1.250.000 VND;late
SM-008; HCM; 80.000
sm-009;HCM; 310.000;Ok`;
