import base64, json, os, urllib.error, urllib.request

GOC = f"http://127.0.0.1:{os.environ.get('FDE_CONG', '8099')}"

def gui(duong, than, xac_thuc):
    yc = urllib.request.Request(GOC + duong, data=json.dumps(than).encode(), method='POST', headers={'Content-Type': 'application/json', 'Authorization': xac_thuc})
    try:
        with urllib.request.urlopen(yc, timeout=5) as r:
            return r.status, json.loads(r.read())
    except urllib.error.HTTPError as loi:
        return loi.code, json.loads(loi.read())

def odoo(model, method, **tham_so):
    return gui(f'/json/2/{model}/{method}', tham_so, 'bearer ' + os.environ.get('ODOO_KHOA', 'khoa-tap-odoo'))

def jira_tao(du_an, tom_tat, chi_tiet):
    the = base64.b64encode(f"{os.environ.get('JIRA_EMAIL', 'ban@vi-du.test')}:{os.environ.get('JIRA_TOKEN', 'token-tap')}".encode()).decode()
    doan = {'type': 'doc', 'version': 1, 'content': [{'type': 'paragraph', 'content': [{'type': 'text', 'text': chi_tiet}]}]}
    return gui('/rest/api/3/issue', {'fields': {'project': {'key': du_an}, 'issuetype': {'name': 'Task'}, 'summary': tom_tat, 'description': doan}}, 'Basic ' + the)

if __name__ == '__main__':
    ma, ds = odoo('res.partner', 'search_read', domain=[['name', 'ilike', 'vy']], fields=['name', 'phone', 'comment'])
    print((ma, ds))
    if not ds[0]['comment']:                              # ô còn trống mới ghi; đã có chữ thì hỏi người viết ra nó
        print(odoo('res.partner', 'write', ids=[ds[0]['id']], vals={'comment': 'Trễ thì nhắn trước, đừng để shop hỏi'}))
    print(odoo('account.move', 'search_read', domain=[], fields=['name']))
    ma, o = jira_tao('CT', 'Đơn CT120750 trả lời sai hai lần', 'Không có lượt quét từ 21/11. Nhân viên trả lời "chiều nay".')
    print((ma, o['key']))
    print(jira_tao('CT', '', 'thiếu tiêu đề'))
