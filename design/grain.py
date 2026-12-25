import sys,numpy as np
from PIL import Image,ImageFilter
# pencil on paper: ink lands on the raised parts of the paper, so coverage depends on grain and pressure
def noise(h,w,s,seed,sx=None):
    r=np.random.default_rng(seed);a=r.random((int(h/s)+3,int(w/(sx or s))+3)).astype('f4')
    return np.asarray(Image.fromarray(a).resize((w,h),Image.BICUBIC))
def go(src,dst,text=None,k=1.0,paper=(245,236,217)):
    im=np.asarray(Image.open(src).convert('RGBA')).astype('f4');h,w=im.shape[:2]
    tooth=.62*noise(h,w,1.25,1)+.28*noise(h,w,2.4,2)+.10*noise(h,w,6,3)
    tooth=(tooth-tooth.min())/(tooth.max()-tooth.min())
    press=.75+.5*(noise(h,w,46,4)-.5)+.35*(noise(h,w,15,5)-.5)
    a=im[...,3]/255
    t=np.clip((tooth-.5)/tooth.std()*.2+.5,-.2,1.2)
    P=a*np.where(a>.93,1.13,1)*(.80+.34*(press-.75)*k)
    cov=np.clip((P-t)*2.3+.16,0,1)
    cov=np.where(a<.03,0,cov*(.80+.17*a))
    fibre=(noise(h,w,2.2,8)-.5)*7+(noise(h,w,90,9)-.5)*7+(noise(h,w,3,11,16)-.5)*4
    bg=np.array(paper,'f4')[None,None]+fibre[...,None]
    out=bg*(1-cov[...,None])+im[...,:3]*cov[...,None]
    if text:
        tx=np.asarray(Image.open(text).convert('RGBA')).astype('f4');ta=tx[...,3]/255
        tc=np.clip(ta*np.clip(1.16-1.05*np.clip(t-.44,0,1),0,1),0,1)
        out=out*(1-tc[...,None])+tx[...,:3]*tc[...,None]
    Image.fromarray(np.clip(out,0,255).astype('u1')).save(dst)
if __name__=='__main__':go(*sys.argv[1:])
