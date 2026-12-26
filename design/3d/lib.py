"""Geometry helpers. Units: 1 = 10 cm. Blender axes: X right, Y away from the user, Z up."""
import bpy, math, json
from mathutils import Vector, geometry

P = 0.183            # key pitch (18.3 mm)
GAP = 0.021
W, D, T = 3.12, 2.18, 0.098
R = 0.125
WELL = (0.0, 0.30, 15*P+0.024, 6*P+0.024)     # cx, cy, w, d
PAD  = (0.0, -0.672, 1.32, 0.735)
WELL_Z = 0.020
AXIS_Y, AXIS_Z = D/2-0.045, T+0.018
LID_D = 2.135
SCR_W, SCR_H = 3.0, 1.875

ROWS = [
 [('Escape','esc',1.5)]+[(f'F{i}',f'F{i}',1) for i in range(1,13)]+[('Power','',1.5)],
 [('Backquote','~\n`',1)]+[(f'Digit{c}',f'{s}\n{c}',1) for c,s in zip('1234567890','!@#$%^&*()')]+[('Minus','_\n-',1),('Equal','+\n=',1),('Backspace','delete',2)],
 [('Tab','tab',1.5)]+[(f'Key{c}',c,1) for c in 'QWERTYUIOP']+[('BracketLeft','{\n[',1),('BracketRight','}\n]',1),('Backslash','|\n\\',1.5)],
 [('CapsLock','caps lock',1.75)]+[(f'Key{c}',c,1) for c in 'ASDFGHJKL']+[('Semicolon',':\n;',1),('Quote','"\n\'',1),('Enter','return',2.25)],
 [('ShiftLeft','shift',2.25)]+[(f'Key{c}',c,1) for c in 'ZXCVBNM']+[('Comma','<\n,',1),('Period','>\n.',1),('Slash','?\n/',1),('ShiftRight','shift',2.75)],
 [('Fn','fn',1),('ControlLeft','control',1),('AltLeft','option',1),('MetaLeft','command',1.25),('Space','',5.5),('MetaRight','command',1.25),('AltRight','option',1),('ArrowLeft','◂',1),('ArrowUp','▴',1),('ArrowRight','▸',1)],
]
LIGHT = {'BracketLeft','BracketRight','Semicolon','Comma','Period','Slash','Equal','Quote','Backslash','Minus','Backquote'}
LIFT  = ['BracketLeft','BracketRight','Semicolon','Comma','Period','Slash','Equal']

def keys():
    """yield dicts: code, label, cx, cy, w, d (cap size) in deck coordinates"""
    x0 = WELL[0]-15*P/2; y0 = WELL[1]+6*P/2; i=0
    for r,row in enumerate(ROWS):
        x=x0; cy=y0-(r+.5)*P
        for code,lab,u in row:
            w=u*P-GAP; cx=x+u*P/2; x+=u*P
            if code=='ArrowUp':      # up/down share one slot
                h=(P-GAP)/2-0.003
                yield dict(i=i,code='ArrowUp',label='▴',cx=cx,cy=cy+h/2+0.003,w=w,d=h); i+=1
                yield dict(i=i,code='ArrowDown',label='▾',cx=cx,cy=cy-h/2-0.003,w=w,d=h); i+=1
                continue
            yield dict(i=i,code=code,label=lab,cx=cx,cy=cy,w=w,d=P-GAP); i+=1

def ring(cx,cy,w,d,r,seg=6):
    r=max(min(r,w/2-1e-4,d/2-1e-4),1e-4); out=[]
    for (sx,sy,a0) in ((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)):
        ox,oy=cx+sx*(w/2-r), cy+sy*(d/2-r)
        for k in range(seg+1):
            a=math.radians(a0+90*k/seg); out.append((ox+r*math.cos(a), oy+r*math.sin(a)))
    return out

class Part:
    """collects triangles/quads, UVs (planar by default) and drawing lines"""
    def __init__(s,name): s.name=name; s.v=[]; s.f=[]; s.uv={}; s.lines=[]; s.fa=[]; s.attr=None
    def add_ring(s,pts,z): i=len(s.v); s.v+= [(x,y,z) for x,y in pts]; return list(range(i,i+len(pts)))
    def face(s,idx,a=None): s.f.append(tuple(idx)); s.fa.append(a)
    def bridge(s,a,b,at=None):
        n=len(a)
        for k in range(n): s.face((a[k],a[(k+1)%n],b[(k+1)%n],b[k]),at)
    def cap(s,ring_idx,up=True,at=None): s.face(ring_idx if up else ring_idx[::-1],at)
    def capholes(s,outer,holes,at=None):
        """top cap with pockets cut out"""
        loops=[outer]+[h[::-1] for h in holes]
        tris=geometry.tessellate_polygon([[Vector(s.v[i]) for i in l] for l in loops])
        flat=[i for l in loops for i in l]
        for t in tris:
            a,b,c=(flat[k] for k in t)
            n=(Vector(s.v[b])-Vector(s.v[a])).cross(Vector(s.v[c])-Vector(s.v[a]))
            s.face((a,b,c) if n.z>0 else (a,c,b),at)
    def loop_lines(s,pts,z): 
        n=len(pts)
        for k in range(n): s.lines.append(((*pts[k],z),(*pts[(k+1)%n],z)))
    def prism(s,cx,cy,z0,z1,w,d,r,bt=0.004,bb=0.004,seg=6,bs=2,line=True,taper=0.0,at=None,dish=0.0,capb=True):
        """rounded box with rounded top/bottom edges"""
        rs=[]
        def rr(ins,z): 
            f=(z-z0)/max(z1-z0,1e-6)*taper
            return s.add_ring(ring(cx,cy,w-2*(ins+f),d-2*(ins+f),r-ins,seg),z)
        if bb>0:
            for k in range(bs+1):
                a=math.radians(90*k/bs); rs.append(rr(bb*(1-math.sin(a)),z0+bb*(1-math.cos(a))))
        else: rs.append(rr(0,z0))
        if bt>0:
            for k in range(bs+1):
                a=math.radians(90*k/bs); rs.append(rr(bt*(1-math.cos(a)),z1-bt*(1-math.sin(a))))
        else: rs.append(rr(0,z1))
        for a,b in zip(rs,rs[1:]): s.bridge(a,b,at)
        if capb: s.cap(rs[0],False,at)
        if dish>0:
            prev=rs[-1]
            for q in (0.5,):
                f=taper; m=min(w,d)*0.5*q
                cur=s.add_ring(ring(cx,cy,w-2*(bt+f+m*.6),d-2*(bt+f+m*.6),r,seg),z1-dish*.8); s.bridge(prev,cur,at); prev=cur
            c=len(s.v); s.v.append((cx,cy,z1-dish)); n=len(prev)
            for k in range(n): s.face((prev[k],prev[(k+1)%n],c),at)
        else: s.cap(rs[-1],True,at)
        if line:
            s.loop_lines(ring(cx,cy,w-2*taper,d-2*taper,r,seg),z1); s.loop_lines(ring(cx,cy,w,d,r,seg),z0)
            for sx in (-1,1):
                for sy in (-1,1): 
                    px,py=cx+sx*(w/2-r*(1-math.sqrt(.5))), cy+sy*(d/2-r*(1-math.sqrt(.5))); s.lines.append(((px,py,z0),(px,py,z1)))
        return rs
    def disc(s,cx,cy,z,r,n=10,at=None):
        s.cap(s.add_ring([(cx+r*math.cos(2*math.pi*k/n),cy+r*math.sin(2*math.pi*k/n)) for k in range(n)],z),True,at)
    def cyl(s,cx,cy,z0,z1,r,n=28,line=True,b=0.003,at=None):
        def c(rr): return [(cx+rr*math.cos(2*math.pi*k/n),cy+rr*math.sin(2*math.pi*k/n)) for k in range(n)]
        a=s.add_ring(c(r),z0); m=s.add_ring(c(r),z1-b); t=s.add_ring(c(r-b),z1)
        s.bridge(a,m,at); s.bridge(m,t,at); s.cap(t,True,at); s.cap(a,False,at)
        if line: s.loop_lines(c(r),z1); s.loop_lines(c(r),z0)
    def tube(s,pts,rx,rz,n=10,line=True,at=None):
        """flattened tube along XY points (x,y,z)"""
        rings=[]
        for i,p in enumerate(pts):
            a=Vector(pts[max(i-1,0)]); b=Vector(pts[min(i+1,len(pts)-1)]); t=(b-a); t.z=0; t.normalize(); nrm=Vector((-t.y,t.x,0))
            idx=len(s.v)
            for k in range(n):
                q=2*math.pi*k/n; c=Vector(p)+nrm*(rx*math.cos(q))+Vector((0,0,rz*math.sin(q))); s.v.append(tuple(c))
            rings.append(list(range(idx,idx+n)))
        for a,b in zip(rings,rings[1:]):
            for k in range(n): s.face((a[k],b[k],b[(k+1)%n],a[(k+1)%n]),at)
        s.cap(rings[0],True,at); s.cap(rings[-1][::-1],True,at)
        if line:
            for side in (0,n//2):
                for a,b in zip(rings,rings[1:]): s.lines.append((s.v[a[side]],s.v[b[side]]))
    def mesh(s,mat,uv=None,origin=(0,0,0),smooth=True,keyattr=None):
        me=bpy.data.meshes.new(s.name); o=Vector(origin)
        me.from_pydata([tuple(Vector(p)-o) for p in s.v],[],s.f); me.update()
        if uv is not None:
            l=me.uv_layers.new(name='UVMap')
            for poly in me.polygons:
                for li in poly.loop_indices:
                    co=Vector(s.v[me.loops[li].vertex_index]); l.data[li].uv=uv(co,poly.index)
        if keyattr:
            at=me.attributes.new('_KEY','FLOAT','POINT')
            for poly,a in zip(me.polygons,s.fa):
                for vi in poly.vertices: at.data[vi].value=float(a if a is not None else -1)
        ob=bpy.data.objects.new(s.name,me); bpy.context.collection.objects.link(ob); ob.location=o
        me.materials.append(mat)
        if smooth:
            me.shade_smooth()
            m=ob.modifiers.new('wn','WEIGHTED_NORMAL'); m.mode='FACE_AREA'; m.weight=100; m.keep_sharp=True
            me.set_sharp_from_angle(angle=math.radians(50))
        return ob
    def linemesh(s,mat,origin=(0,0,0)):
        if not s.lines: return None
        idx={}; vs=[]; es=set(); o=Vector(origin)
        def vid(p):
            k=tuple(round(c,5) for c in p)
            if k not in idx: idx[k]=len(vs); vs.append(tuple(Vector(p)-o))
            return idx[k]
        for a,b in s.lines:
            i,j=vid(a),vid(b)
            if i!=j: es.add((min(i,j),max(i,j)))
        me=bpy.data.meshes.new(s.name+'_lines'); me.from_pydata(vs,list(es),[]); me.update(); me.materials.append(mat)
        ob=bpy.data.objects.new(s.name+'_lines',me); bpy.context.collection.objects.link(ob); ob.location=o; return ob

def material(name,color,metal=0.0,rough=0.5,emit=None,coat=0.0,img=None,spec=0.5):
    m=bpy.data.materials.new(name); 
    m.use_nodes=True
    b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value=(*color,1); b.inputs['Metallic'].default_value=metal; b.inputs['Roughness'].default_value=rough
    if 'Coat Weight' in b.inputs: b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=0.12
    if emit: b.inputs['Emission Color'].default_value=(*emit,1); b.inputs['Emission Strength'].default_value=1
    if img:
        t=m.node_tree.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(img); m.node_tree.links.new(t.outputs['Color'],b.inputs['Base Color'])
    return m

def srgb(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(x/12.92 if x<=0.04045 else ((x+0.055)/1.055)**2.4 for x in c)
