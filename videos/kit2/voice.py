"""Free local narration (Chatterbox Turbo, open source). No paid service.
/opt/tts/cb/bin/python kit2/voice.py <dir> [<dir> ...] [--force]
Reads script.json (tts per beat), records every beat, checks each take against the script with speech recognition,
retakes bad ones (VSTRICT=1 also retakes lines that are unclear to a listener without the script), then writes narration.flac and timing.json (start and end of every word) into the video folder."""
import sys,json,os,re,time,copy,hashlib,difflib,warnings,logging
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
def fast_cache(pkv):
    """write new keys and values into a spare buffer in place of copying the whole cache at every token"""
    from transformers.cache_utils import DynamicLayer
    class Lay(DynamicLayer):
        def update(self,k,v,*a,**kw):
            n=self.keys.shape[-2];t=k.shape[-2];b=self.__dict__.get('buf')
            if b is None or b[0].shape[0]!=self.keys.shape[0] or n+t>b[0].shape[2]:
                sh=list(self.keys.shape);sh[2]=n+t+320;b=self.buf=(self.keys.new_empty(sh),self.keys.new_empty(sh));b[0][:,:,:n]=self.keys;b[1][:,:,:n]=self.values
            b[0][:,:,n:n+t]=k;b[1][:,:,n:n+t]=v;self.keys,self.values=b[0][:,:,:n+t],b[1][:,:,:n+t]
            return self.keys,self.values
    for l in pkv.layers:l.__class__=Lay
    return pkv
def sample(m,texts,temps,seed,cap=520):
    """speech tokens for several lines at once (left-padded batch); same sampling settings as the library's one-line version"""
    from transformers.generation.logits_process import TopKLogitsWarper,TopPLogitsWarper,RepetitionPenaltyLogitsProcessor
    from chatterbox.tts_turbo import punc_norm
    import torch.nn.functional as F
    t3=m.t3;torch.manual_seed(seed);K,P,R=TopKLogitsWarper(1000),TopPLogitsWarper(.95),RepetitionPenaltyLogitsProcessor(1.2);E=[]
    with torch.inference_mode():
        for t in texts:
            ids=m.tokenizer(punc_norm(t),return_tensors='pt').input_ids
            e,C=t3.prepare_input_embeds(t3_cond=m.conds.t3,text_tokens=ids,speech_tokens=t3.hp.start_speech_token*torch.ones_like(ids[:,:1]),cfg_weight=0.0);E.append(e[0,C:])
        # the voice reference is the same prefix for every line: read it once and reuse its cache
        if not hasattr(m,'_prefix'):m._prefix=t3.tfmr(inputs_embeds=e[:,:C],use_cache=True).past_key_values
        pkv=copy.deepcopy(m._prefix);pkv.batch_repeat_interleave(len(E));fast_cache(pkv)
        n=len(E);L=max(len(e) for e in E);x=torch.zeros(n,L,E[0].shape[1]);mask=torch.zeros(n,L,dtype=torch.long)
        for i,e in enumerate(E):x[i,L-len(e):]=e;mask[i,L-len(e):]=1
        mask=torch.cat([torch.ones(n,C,dtype=torch.long),mask],1);pos=(mask.cumsum(1)-1).clamp(min=0)[:,C:];T=torch.tensor(temps)[:,None];rows=list(range(n));hist=torch.full((n,1),t3.hp.start_speech_token);done=[None]*n
        for step in range(cap):
            o=t3.tfmr(inputs_embeds=x,attention_mask=mask,position_ids=pos,past_key_values=pkv,use_cache=True);pkv=o.past_key_values
            lg=t3.speech_head(o.last_hidden_state[:,-1:])[:,-1,:]/T
            nx=torch.multinomial(F.softmax(R(hist,P(None,K(None,lg))),dim=-1),1);hist=torch.cat([hist,nx],1)
            stop=(nx[:,0]==t3.hp.stop_speech_token).tolist()
            if any(stop) or step==cap-1:
                for i,q in enumerate(stop):
                    if q or step==cap-1:done[rows[i]]=hist[i,1:-1 if q else None].clone()
                keep=[i for i,q in enumerate(stop) if not q]
                if not keep or step==cap-1:break
                k=torch.tensor(keep);rows=[rows[i] for i in keep];hist,nx,T,mask,pos=hist[k],nx[k],T[k],mask[k],pos[k];pkv.batch_select_indices(k)
            mask=torch.cat([mask,torch.ones(len(rows),1,dtype=torch.long)],1);pos=pos[:,-1:]+1;x=t3.speech_emb(nx)
    return done
def decode(m,tk):
    from chatterbox.tts_turbo import S3GEN_SIL
    tk=torch.cat([tk[tk<6561],torch.tensor([S3GEN_SIL]*3)]).long()
    with torch.inference_mode():w,_=m.s3gen.inference(speech_tokens=tk,ref_dict=m.conds.gen,n_cfm_timesteps=2)
    return m.watermarker.apply_watermark(w.squeeze(0).detach().cpu().numpy(),sample_rate=m.sr).squeeze().astype(np.float32)
STRICT=os.environ.get('VSTRICT')=='1'
def main():
    dirs=[a for a in sys.argv[1:] if not a.startswith('--')];force='--force' in sys.argv
    from chatterbox.tts_turbo import ChatterboxTurboTTS
    from faster_whisper import WhisperModel
    m=ChatterboxTurboTTS.from_local('/opt/tts/turbo','cpu');m.prepare_conditionals('/opt/tts/ref_fenrir.wav')
    if os.environ.get('VBF16','1')=='1': # token model as plain linear layers in bf16: 40% faster on this processor, half the memory, same output (KL .0005)
        from transformers.pytorch_utils import Conv1D
        def swap(mod):
            for n,c in list(mod.named_children()):
                if isinstance(c,Conv1D):
                    l=torch.nn.Linear(c.weight.shape[0],c.weight.shape[1]);l.weight=torch.nn.Parameter(c.weight.data.t().contiguous(),requires_grad=False);l.bias=torch.nn.Parameter(c.bias.data,requires_grad=False);setattr(mod,n,l)
                else:swap(c)
        swap(m.t3.tfmr);tf=m.t3.tfmr.to(torch.bfloat16);fw=tf.forward
        def fwd(*a,inputs_embeds=None,**k):
            r=fw(*a,inputs_embeds=inputs_embeds.to(torch.bfloat16),**k);r.last_hidden_state=r.last_hidden_state.float();return r
        tf.forward=fwd
    # four seconds of reference is enough for the decoder: same voice (speaker match .90 v .92), about 40% less work per line
    g=m.conds.gen;g['prompt_token']=g['prompt_token'][:,-100:];g['prompt_token_len']=torch.tensor([100]);g['prompt_feat']=g['prompt_feat'][:,-200:]
    # the parts that only read a voice sample are done with; then fork, so all workers share one copy of the models
    import gc;m.ve=None;m.s3gen.tokenizer=torch.nn.Linear(1,1);m.s3gen.speaker_encoder=None;sample(m,['Ready.'],[.7],1,cap=2);gc.collect();gc.freeze()
    for i in range(1,int(os.environ.get('VFORK','1'))):
        if os.fork()==0:os.environ['VPART']=f"{i}/{os.environ['VFORK']}";break
    else:
        if 'VFORK' in os.environ:os.environ['VPART']=f"0/{os.environ['VFORK']}"
    if 'VFORK' in os.environ:os.sched_setaffinity(0,{int(os.environ['VPART'].split('/')[0])})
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
        def hear(b,a,want):
            r,_=wm.transcribe(librosa.resample(a,orig_sr=SR,target_sr=16000),language='en',word_timestamps=True,beam_size=3,initial_prompt='Endodontics. '+b['say'],condition_on_previous_text=False);w=[x for s in r for x in (s.words or [])]
            g=norm(' '.join(x.word for x in w));sm=difflib.SequenceMatcher(None,want,g,autojunk=False).ratio();return w,1-sm
        def blind(a,want): # VSTRICT=1: is it clear to a listener who has not read the script?
            if not STRICT:return 0.
            r,_=wm.transcribe(librosa.resample(a,orig_sr=SR,target_sr=16000),language='en',beam_size=5,condition_on_previous_text=False);g=norm(' '.join(s.text for s in r))
            return 0. if ''.join(g)==''.join(want) else 1-difflib.SequenceMatcher(None,want,g,autojunk=False).ratio()
        Q=[]
        for b in sc['beats']:
            txt=(b.get('tts') or b['say']).strip();f=f"{cache}/{hashlib.md5(txt.encode()).hexdigest()[:10]}.wav";q={'b':b,'txt':txt,'f':f,'want':norm(txt),'best':None,'bl':0.};Q.append(q)
            if not force and os.path.exists(f):a,_=sf.read(f,dtype='float32');q['bl']=blind(a,q['want']);q['best']=(.6*q['bl'],a,*hear(b,a,q['want']))
        for k in range(5):  # all missing lines together; then only the ones that were not read cleanly
            todo=[q for q in Q if q['best'] is None or (k<4 if STRICT else True) and q['best'][0]>(.012 if STRICT and k<3 else .05)]
            if not todo:break
            VB=int(os.environ.get('VBATCH','5'))
            for q,tk in ((q,t) for z in range(0,len(todo),VB) for q,t in zip(todo[z:z+VB],sample(m,[q['txt'] for q in todo[z:z+VB]],[.7 if k<3 else .6]*len(todo[z:z+VB]),(700 if STRICT else 100)+k*17+len(todo)+z))):
                if len(tk)<8:continue
                a=trim(decode(m,tk));w,er=hear(q['b'],a,q['want']);wps=len(q['want'])/(len(a)/SR);bl=blind(a,q['want']);score=er+.6*bl+(.15 if wps>3.9 or wps<1.7 else 0)
                if q['best'] is None or score<q['best'][0]:q['best']=(score,a,w,er);q['new']=True;q['bl']=bl
                if score<=.05:sf.write(q['f'],a,SR)
        for q in Q:
            b=q['b'];say=b['say'].split()
            if q['best'] is None:raise SystemExit('no usable take for '+d+' '+b['id'])
            _,a,w,er=q['best']
            if not os.path.exists(q['f']) or force or q.get('new'):sf.write(q['f'],a,SR)
            if er>.08:bad.append({'beat':b['id'],'mismatch':round(er,2),'heard':' '.join(x.word.strip() for x in w)})
            rms=np.sqrt(np.mean(a[np.abs(a)>.01]**2));a=a*(.085/max(rms,1e-4));dur=len(a)/SR
            fd=int(.012*SR);a[:fd]*=np.linspace(0,1,fd);a[-fd:]*=np.linspace(1,0,fd)
            ww=align(say,w,dur);beats.append({'id':b['id'],'t0':round(pos,3),'t1':round(pos+dur,3),'words':[{'w':x['w'],'t0':round(pos+x['t0'],3),'t1':round(pos+x['t1'],3)} for x in ww]})
            g=GAP+(b.get('pause') or 0);out+=[a,np.zeros(int(g*SR),np.float32)];pos+=len(a)/SR+int(g*SR)/SR
        out.append(np.zeros(int((TAIL-GAP)*SR),np.float32));full=np.concatenate(out);sf.write(d+'/narration.flac',full,SR)
        json.dump({'duration':round(len(full)/SR,3),'voice':'Chatterbox Turbo, local, open source','beats':beats},open(d+'/timing.json','w'),indent=1)
        print(json.dumps({'video':os.path.basename(d),'seconds':round(len(full)/SR,1),'took':round(time.time()-t0),'check':bad,**({'unclear':[q['b']['id'] for q in Q if q['bl']>.02]} if STRICT else {})}),flush=True)
main()
