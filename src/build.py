"""Build a streaming single-file trial. Requires only Python 3."""
from pathlib import Path
import base64,re
ROOT=Path(__file__).resolve().parent
def load(name):
    p=ROOT/name
    if not p.is_file(): p=ROOT/'sets'/name
    if p.suffix in {'.avif','.jpg','.webp','.ttf','.mp3'}:return base64.b64encode(p.read_bytes()).decode('ascii')
    return re.sub(r'@@([.\w]+)@@',lambda m:load(m[1]),p.read_text(encoding='utf-8'))
def build():
    shell=load('page.html')
    # Move large audio, texture and model literals to parser-sized chunks ahead of the game scripts.
    parts=['data:image/webp;base64,'+load('inktitle.webp')]
    def store(m):
        parts.append(m[2])
        return 'Ferry.items[%d]'%(len(parts)-1)
    head,body=shell.split('<!--BEGIN GAME-->')
    body=re.sub(r"""(["'])(?:)((?:data:image/webp;base64,)?[a-zA-Z0-9+/=]{2048,})\1""",store,body)
    n=sum(map(len,parts))
    assert n>19000000 and len(parts)>65
    head=head.replace('__PAYLOAD_BYTES__',str(n))
    chunks=[]
    for i,value in enumerate(parts):
        for start in range(0,len(value),98304):
            chunks.append("<script>Ferry.take(%d,'%s')</script>"%(i,value[start:start+98304]))
    html=head+'\n'.join(chunks)+body
    assert '@@' not in html and '__PAYLOAD' not in html
    (ROOT.parent/'index.html').write_bytes(html.encode('utf-8'))
    print(len(parts),'resources',n,'bytes',len(chunks),'chunks')
if __name__=='__main__':build()
