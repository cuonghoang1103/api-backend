import json, sys
from tra_don import tra_don

CONG_CU = [{'name': 'tra_don', 'description': 'Look up ONE parcel by its order code: depot, promised date, last scan.',
            'inputSchema': {'type': 'object', 'properties': {'ma': {'type': 'string'}, 'luc': {'type': 'string'}}, 'required': ['ma', 'luc']}}]

def tra_loi(yc):
    if yc['method'] == 'initialize':
        return {'protocolVersion': yc['params']['protocolVersion'], 'capabilities': {'tools': {}}, 'serverInfo': {'name': 'co-trang', 'version': '1'}}
    if yc['method'] == 'ping':
        return {}
    if yc['method'] == 'tools/list':
        return {'tools': CONG_CU}
    if yc['method'] == 'tools/call' and yc['params']['name'] == 'tra_don':
        return {'content': [{'type': 'text', 'text': json.dumps(tra_don(**yc['params']['arguments']), ensure_ascii=False)}]}
    raise KeyError(yc['method'])

for dong in sys.stdin:                                    # mỗi dòng là một tin JSON-RPC
    yc = json.loads(dong)
    if 'id' not in yc:                                    # thông báo thì không cần trả lời
        continue
    try:
        ra = {'result': tra_loi(yc)}
    except KeyError:
        ra = {'error': {'code': -32601, 'message': 'Method not found'}}
    except TypeError:                                     # thiếu hoặc thừa tham số: báo lỗi, đừng chết
        ra = {'error': {'code': -32602, 'message': 'Invalid params'}}
    print(json.dumps({'jsonrpc': '2.0', 'id': yc['id'], **ra}, ensure_ascii=False), flush=True)
