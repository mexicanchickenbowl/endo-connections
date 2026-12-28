# python3 kit2/posting.py  -> POSTING.md: caption, sources and pre-post checks for every finished video
import json,glob,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));o=['# Posting notes','','One section per video: the caption to paste, then what to check first. Music is left for you to add in Instagram.','']
for f in sorted(glob.glob(R+'/*/script.json')):
    d=os.path.dirname(f)
    if not os.path.exists(d+'/scene.js'):continue
    s=json.load(open(f));c=s['ig_caption'];t=d+'/timing.json';sec=json.load(open(t)).get('duration') if os.path.exists(t) else None
    e=json.load(open(d+'/evidence.json'));src=e.get('sources',[])
    o+=[f"## {os.path.basename(d)}: {s.get('cover_headline')}",'',(f"{sec:.0f} seconds. " if sec else '')+f"Caption {len(c)} of 2,200 characters.",'','### Caption','','```text',c,'```','','### Check before posting','']
    o+=['- '+x for x in s.get('check_before_posting',[])]
    o+=['','### Sources','']+['- '+x.get('full',x.get('short','')).rstrip('.')+(f". https://doi.org/{x['doi']}" if x.get('doi') else (f". {x['url']}" if x.get('url') else '')) for x in src]+['']
    if len(c)>2200:print('TOO LONG',d,len(c))
open(R+'/POSTING.md','w').write('\n'.join(o));print(len(o),'lines')
