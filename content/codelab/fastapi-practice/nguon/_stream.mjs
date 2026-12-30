export * from './_pack.mjs';
export const base=`import asyncio,json
from fastapi.responses import StreamingResponse
log=[]
`;
export const pieces=(path,expected,options='',setup='')=>[
  '[[int(t) if t.is_integer() else t, s] for t, s in client.pieces("GET",'+JSON.stringify(path)+options+')]',
  expected, setup, undefined, 'client.pieces("GET", ' + JSON.stringify(path) + options + ')'
];
export const chunks=(path,expected,options='',setup='')=>[
  '[text for _, text in client.pieces("GET",'+JSON.stringify(path)+options+')]',
  expected, setup, undefined, 'client.pieces("GET", ' + JSON.stringify(path) + options + ')'
];
export const streamOpt=(url,example)=>({
  sample:'GET '+url,
  tryIt:'Trên máy mình, lưu main.py, chạy fastapi dev, mở /docs rồi thử GET '+url+' để thấy 200 và '+example[0]+'.|Save main.py, run fastapi dev, open /docs and try GET '+url+' for 200 and '+example[1]+'.',
});
export const sse=(data,id)=>'id: '+id+'\ndata: '+data+'\n\n';
export const wire=`def frame(event_id,word):
    return f"id: {event_id}\\ndata: {word}\\n\\n"
`;
