# Adds pencil grain, then splits each drawing into layers: m (main colour), c (second colour), s (the sun, always yellow).
import glob,os,json,numpy as np
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__))+'/';OUT=D+'../art/';IN='/tmp/rnn-art/'
def noise(h,w,s,seed,sx=None,wrap=False):
    r=np.random.default_rng(seed);sx=sx or s
    if wrap:
        a=np.tile(r.random((round(h/s),round(w/sx))).astype('f4'),(3,3));return np.asarray(Image.fromarray(a).resize((w*3,h*3),Image.BICUBIC))[h:2*h,w:2*w]
    a=r.random((int(h/s)+3,int(w/sx)+3)).astype('f4');return np.asarray(Image.fromarray(a).resize((w,h),Image.BICUBIC))
def tooth(h,w,wrap=False):
    t=.62*noise(h,w,1.25,1,wrap=wrap)+.28*noise(h,w,2.4,2,wrap=wrap)+.10*noise(h,w,6,3,wrap=wrap);t=(t-t.min())/(t.max()-t.min());return np.clip((t-.5)/t.std()*.2+.5,-.2,1.2)
def save(name,alpha,rgb=None):
    al=np.round(np.clip(alpha,0,1)*15)/15*255;h,w=al.shape;o=np.zeros((h,w,4),'u1');o[...,3]=al
    if rgb is not None:o[...,:3]=np.where(al[...,None]>0,np.clip(rgb,0,255),0)
    Image.fromarray(o).save(OUT+name+'.webp',lossless=True,quality=100,method=6)
for f in glob.glob(OUT+'*'):os.remove(f)
W={}
for f in sorted(glob.glob(IN+'*-a.png')):
    n=os.path.basename(f)[:-6];im=np.asarray(Image.open(f).convert('RGBA')).astype('f4');b=np.asarray(Image.open(IN+n+'-b.png').convert('RGBA')).astype('f4')
    if im.shape[1]==810: # day names: trim the empty right side
        x=np.nonzero(im[...,3].max(0)>8)[0].max()+9;im=im[:,:x];b=b[:,:x];W[n]=round(x/3)
    h,w=im.shape[:2];a=im[...,3]/255;t=tooth(h,w);press=.75+.5*(noise(h,w,46,4)-.5)+.35*(noise(h,w,15,5)-.5)
    P=a*np.where(a>.93,1.13,1)*(.80+.34*(press-.75));cov=np.where(a<.03,0,np.clip((P-t)*2.3+.16,0,1)*(.80+.17*a))
    m,c,s=[im[...,i]/255*cov for i in range(3)]
    # layers are stacked sun, second, main; undo what the ones above will hide
    c2=c/np.maximum(1-m,.02);s2=s/np.maximum((1-m)*(1-np.clip(c2,0,1)),.02)
    if m.max()>.05:save(n+'-m',m)
    if c.max()>.05:save(n+'-c',c2)
    if s.max()>.05:save(n+'-s',s2,b[...,:3]/np.maximum(im[...,2:3]/255,.05))
# paper, and paper-coloured specks laid over live text so it looks pencilled; both repeat seamlessly
N=600;f=(noise(N,N,2.2,8,wrap=True)-.5)*7+(noise(N,N,100,9,wrap=True)-.5)*7+(noise(N,N,3,11,15,wrap=True)-.5)*4
Image.fromarray(np.clip(np.array([245,236,217],'f4')+f[...,None],0,255).astype('u1')).save(OUT+'paper.webp',quality=82,method=6)
sp=1-np.clip(1.16-1.05*np.clip(tooth(N,N,True)-.44,0,1),0,1);save('specks',sp,np.broadcast_to(np.array([245,236,217],'f4'),(N,N,3)))
open(D+'../js/art.js','w').write('// Made by design/art.py: how wide each drawn day name is.\nexport const DAY_WIDTH = '+json.dumps(W)+';\n')
ic=Image.open(D+'icon.png').convert('RGB')
for n,s in (('icon-512',512),('icon-192',192),('apple-touch-icon',180)):ic.resize((s,s),Image.LANCZOS).quantize(256,dither=0).save(D+'../icons/'+n+'.png',optimize=True)
