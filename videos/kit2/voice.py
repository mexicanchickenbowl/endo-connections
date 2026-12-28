"""Free local narration (Chatterbox Turbo, open source). No paid service.
/opt/tts/cb/bin/python kit2/voice.py <dir> [<dir> ...] [--force]
Reads script.json (tts per beat), records every beat, checks each take against the script with speech recognition,
retakes bad ones, then writes narration.flac and timing.json (start and end of every word) into the video folder."""
import sys,json,os,re,time,hashlib,difflib,warnings,logging
warnings.filterwarnings('ignore');logging.disable(logging.WARNING)
import numpy as np,soundfile as sf,torch
TH=int(os.environ.get('VTH','4'));torch.set_num_threads(TH)
from num2words import num2words
SR=24000;GAP=.30;LEAD=.32;TAIL=1.9
def norm(s):
    s=s.lower().replace('%',' percent').replace('-',' ').replace('–',' ').replace('—',' ').replace('&',' and ')
    s=re.sub(r'(\d),(\d)',r'\1\2',s)
    def n(m):
        v=m.group()
        if re.fullmatch(r'(19|20)\d\d',v):return num2words(int(v),to='year')
        return num2words(float(v) if '.' in v else int(v))
    s=re.sub(r'\d+(\.\d+)?',lambda m:' '+n(m)+' ',s).replace('-',' ')
    return [w for w in re.sub(r"[^a-z' ]",' ',s.replace("’","'")).replace("'",'').split() if w not in('and','a')]
def trim(a,th=.012):
    e=np.convolve(np.abs(a),np.ones(480)/480,'same');i=np.where(e>th*max(.3,e.max()/.12))[0]
    return a[max(0,i[0]-900):min(len(a),i[-1]+2400)] if len(i) else a
def align(words,ws,dur):
    A=[];own=[]
    for i,w in enumerate(words):
        for t in (norm(w) or ['']):A.append(t);own.append(i)
    B=[];tm=[]
    for w in ws:
        q=norm(w.word)
        for k,t in enumerate(q):B.append(t);d=(w.end-w.start)/max(1,len(q));tm.append((w.start+k*d,w.start+(k+1)*d))
    got={}
    for op,a0,a1,b0,b1 in difflib.SequenceMatcher(None,A,B,autojunk=False).get_opcodes():
        if op in('equal','replace') and b1>b0:
            for k in range(a0,a1):
                j=b0+min(b1-b0-1,int((k-a0)*(b1-b0)/(a1-a0)));o=own[k];s,e=tm[j];got[o]=(min(got.get(o,(9e9,0))[0],s),max(got.get(o,(0,0))[1],e))
    n=len(words);S=[got.get(i,(None,None))[0] for i in range(n)]
    if S[0] is None:S[0]=.03
    i=0
    while i<n:
        if S[i] is None:
            j=i
            while j<n and S[j] is None:j+=1
            a=S[i-1];b=S[j] if j<n else dur
            for k in range(i,j):S[k]=a+(b-a)*(k-i+1)/(j-i+1)
            i=j
        else:i+=1
    for i in range(1,n):S[i]=max(S[i],S[i-1]+.04)
    return [{'w':w,'t0':S[i],'t1':(min(S[i+1]-.02,max(got.get(i,(0,0))[1],S[i]+.12)) if i+1<n else max(S[i]+.15,min(dur,got.get(i,(0,dur))[1])))} for i,w in enumerate(words)]
def main():
    dirs=[a for a in sys.argv[1:] if not a.startswith('--')];force='--force' in sys.argv
    from chatterbox.tts_turbo import ChatterboxTurboTTS
    from faster_whisper import WhisperModel
    m=ChatterboxTurboTTS.from_local('/opt/tts/turbo','cpu');m.prepare_conditionals('/opt/tts/ref_fenrir.wav')
    wm=WhisperModel('small.en',device='cpu',compute_type='int8',cpu_threads=TH)
    import librosa
    def queue():
        if '--watch' not in sys.argv:yield from dirs;return
        # --watch <root> <list file>: record each folder named in the list file as it is added; stop at the line END
        root,lf=dirs;done=set();i,n=map(int,os.environ.get('VPART','0/1').split('/'))  # VPART=0/2 takes every second line
        while True:
            L=[l.strip() for l in open(lf)] if os.path.exists(lf) else []
            new=[l for k,l in enumerate(L) if l and l!='END' and k%n==i and l not in done]
            if new:done.add(new[0]);yield from ([] if all(os.path.exists(f'{root}/{new[0]}/{f}') for f in('narration.flac','timing.json')) else [root+'/'+new[0].split()[0]])
            elif 'END' in L:return
            else:time.sleep(5)
    import ctypes,gc
    for d in queue():
        gc.collect();ctypes.CDLL('libc.so.6').malloc_trim(0)
        d=os.path.abspath(d);sc=json.load(open(d+'/script.json'));cache=d+'/out/voice';os.makedirs(cache,exist_ok=True);t0=time.time();out=[np.zeros(int(LEAD*SR),np.float32)];pos=LEAD;beats=[];bad=[]
        for b in sc['beats']:
            txt=(b.get('tts') or b['say']).strip();say=b['say'].split();h=hashlib.md5(txt.encode()).hexdigest()[:10];f=f'{cache}/{h}.wav'
            want=norm(txt)
            def hear(a):
                r,_=wm.transcribe(librosa.resample(a,orig_sr=SR,target_sr=16000),language='en',word_timestamps=True,beam_size=3,initial_prompt='Endodontics. '+b['say'],condition_on_previous_text=False);w=[x for s in r for x in (s.words or [])]
                g=norm(' '.join(x.word for x in w));sm=difflib.SequenceMatcher(None,want,g,autojunk=False).ratio();return w,1-sm
            if force or not os.path.exists(f):
                best=None
                for k in range(5):
                    torch.manual_seed(100+k*17+len(txt));a=trim(m.generate(txt,temperature=.7 if k<3 else .6).squeeze().numpy().astype(np.float32));w,er=hear(a);wps=len(want)/(len(a)/SR)
                    score=er+(.15 if wps>3.9 or wps<1.7 else 0)
                    if best is None or score<best[0]:best=(score,a,w,er)
                    if score<=.05:break
                sf.write(f,best[1],SR);a,w,er=best[1:]
            else:a,_=sf.read(f,dtype='float32');w,er=hear(a)
            if er>.08:bad.append({'beat':b['id'],'mismatch':round(er,2),'heard':' '.join(x.word.strip() for x in w)})
            rms=np.sqrt(np.mean(a[np.abs(a)>.01]**2));a=a*(.085/max(rms,1e-4));dur=len(a)/SR
            fd=int(.012*SR);a[:fd]*=np.linspace(0,1,fd);a[-fd:]*=np.linspace(1,0,fd)
            ww=align(say,w,dur);beats.append({'id':b['id'],'t0':round(pos,3),'t1':round(pos+dur,3),'words':[{'w':x['w'],'t0':round(pos+x['t0'],3),'t1':round(pos+x['t1'],3)} for x in ww]})
            g=GAP+(b.get('pause') or 0);out+=[a,np.zeros(int(g*SR),np.float32)];pos+=len(a)/SR+int(g*SR)/SR
        out.append(np.zeros(int((TAIL-GAP)*SR),np.float32));full=np.concatenate(out);sf.write(d+'/narration.flac',full,SR)
        json.dump({'duration':round(len(full)/SR,3),'voice':'Chatterbox Turbo, local, open source','beats':beats},open(d+'/timing.json','w'),indent=1)
        print(json.dumps({'video':os.path.basename(d),'seconds':round(len(full)/SR,1),'took':round(time.time()-t0),'check':bad}),flush=True)
main()
