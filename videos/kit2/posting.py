# python3 kit2/posting.py  -> POSTING.md: caption, sources and pre-post checks for every finished video
import json,glob,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));o=['# Posting notes','','One section per video: the caption to paste, then what to check first. Music is left for you to add in Instagram.','']
# suggested order: a judgement from the two November reels that did best (deep caries: guideline against trial; obturation), not a forecast
ORDER=[('41','sequel to the obturation reel, your best performer'),('13','an emergency every dentist fears, with the first steps'),('02','guideline against trial, like the deep caries reel'),('37','the question patients ask before every root canal'),('10','a prescription decision made every day'),('21','bioceramic against resin, another obturation debate'),
('11','MB2 and what missing it really costs'),('40','a claim patients bring in from social media'),('03','same abscess, two right answers'),('26','the sealer puff argument'),('06','three cracks, three plans'),('38','who still needs prophylaxis'),('05','retreat or implant'),('24','a CBCT line that is often not a fracture'),('07','one visit or two'),
('36','a wisdom tooth in place of an implant'),('39','perforation is not an automatic extraction'),('12','ninja access tested'),('09','cold or EPT'),('27','pain after a good root canal'),('14','the tooth under a cloudy sinus'),('23','1% or 5% hypochlorite'),('33','the 94% figure in context'),('20','who gets a flare-up'),('22','treatment in pregnancy'),
('04','how long the crown can wait'),('01','where the canal ends'),('32','patency'),('35','apical size'),('18','what regeneration really grows'),('17','intentional replantation'),('16','when a lesion that remains is still healing'),('19','cold saline'),('08','are root-filled teeth brittle'),('29','cyst or granuloma'),
('31','calcified yellow tooth'),('25','crown against root filling'),('34','calcium hydroxide and root strength'),('28','E. faecalis'),('30','lateral canals'),('15','apical lesions and the heart')]
# status.json: {"41": "ready"}: the finished file was checked and sent. "older": checked and sent, but drawn before the rule to show the real thing. Everything else still has open picture fixes in REVIEW.md
ST=json.load(open(R+'/kit2/status.json')) if os.path.exists(R+'/kit2/status.json') else {}
MARK={'ready':'Ready to post.','older':'Facts and sound checked, but several pictures still use stand-in objects.','next':'Being finished: do not post an older copy.'};st=lambda k:MARK.get(ST.get(k),'Not ready: pictures still need fixes.')
N={}
for f in sorted(glob.glob(R+'/*/script.json')):
    d=os.path.dirname(f)
    if not os.path.exists(d+'/scene.js'):continue
    s=json.load(open(f));c=s['ig_caption'];t=d+'/timing.json';sec=json.load(open(t)).get('duration') if os.path.exists(t) else None
    e=json.load(open(d+'/evidence.json'));src=e.get('sources',[])
    o+=[f"## {os.path.basename(d)}: {s.get('cover_headline')}",'',f"**{st(os.path.basename(d)[:2])}** "+(f"{sec:.0f} seconds. " if sec else '')+f"Caption {len(c)} of 2,200 characters.",'','### Caption','','```text',c,'```','','### Check before posting','']
    o+=['- '+x for x in s.get('check_before_posting',[])]
    o+=['','### Sources','']+['- '+x.get('full',x.get('short','')).rstrip('.')+(f". https://doi.org/{x['doi']}" if x.get('doi') else (f". {x['url']}" if x.get('url') else '')) for x in src]+['']
    if len(c)>2200:print('TOO LONG',d,len(c))
    N[os.path.basename(d)[:2]]=(os.path.basename(d),s.get('cover_headline'))
L=['## Suggested order','','Based on which of your November reels did best (deep caries, obturation). It is a judgement, not a forecast.','']+[f"{i+1}. {N[k][1]} (`{N[k][0]}`): {w}. {st(k)}" for i,(k,w) in enumerate([q for q in ORDER if q[0] in N])]+['']
o[4:4]=L
miss=[k for k in N if k not in dict(ORDER)]
if miss:print('not in the order list:',miss)
open(R+'/POSTING.md','w').write('\n'.join(o));print(len(o),'lines')
