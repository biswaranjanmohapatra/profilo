import sys, json
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
SRC=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../../public/fonts/mona-sans-latin.woff2'
cache={}
def font(wd,w=900):
    if (wd,w) not in cache:
        f=instancer.instantiateVariableFont(TTFont(SRC),{'wght':w,'wdth':wd},overlap=instancer.OverlapMode.REMOVE); cache[(wd,w)]=f
    return cache[(wd,w)]
def layout(text,f,track):
    gs=f.getGlyphSet(); cm=f.getBestCmap(); hm=f['hmtx']; x=0; out=[]; first=last=None
    for i,ch in enumerate(text):
        g=cm[ord(ch)]; bp=BoundsPen(gs); gs[g].draw(bp); out.append((ch,g,x,bp.bounds)); x+=hm[g][0]+track
    xs=[(x0+b[0],x0+b[2]) for _,_,x0,b in out if b]; return out,min(a for a,_ in xs),max(b for _,b in xs)
def line(text,wd,track,width,y,own=False):
    '''own: every letter starts at its own left edge, for the parts that move on their own'''
    f=font(wd); out,a,b=layout(text,f,track); k=width/(b-a); gs=f.getGlyphSet(); caph=729*k; gl=[]
    for ch,g,x,bb in out:
        if not bb: continue
        p=SVGPathPen(gs,ntos=lambda v:('%.1f'%v).rstrip('0').rstrip('.')); x0=(x+bb[0]-a)*k; dx=-bb[0]*k if own else (x-a)*k
        gs[g].draw(TransformPen(p,(k,0,0,-k,dx,y+caph))); gl.append(dict(ch=ch,x=round(x0,1),width=round((bb[2]-bb[0])*k,1),d=p.getCommands()))
    return gl,caph
def fit(text,width,cap,track=-14):
    """find the width-axis value whose fitted line has the wanted cap height"""
    lo,hi=75.0,125.0
    for _ in range(14):
        mid=(lo+hi)/2; _,h=line(text,mid,track,width,0)
        if h>cap: lo=mid
        else: hi=mid
    return round((lo+hi)/2,2)
if __name__=='__main__':
    for t in ('BISWA RANJAN','MOHAPATRA','BISWA','RANJAN'): print(t,{wd:round(line(t,wd,-14,1000,0)[1],1) for wd in (75,100,125)})
