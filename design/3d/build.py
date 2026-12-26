import sys, os, math, json, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector
from lib import *
HERE=os.path.dirname(os.path.abspath(__file__))

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def mats():
    m={}
    m['alu']=material('alu',srgb('#43464d'),1.0,0.32)
    m['deck']=material('deck',srgb('#43464d'),1.0,0.36)
    m['well']=material('well',srgb('#0b0c0e'),0.0,0.7)
    m['black']=material('black',srgb('#060607'),0.0,0.55)
    m['glass']=material('glass',srgb('#050506'),0.0,0.08,coat=1.0)
    m['rubber']=material('rubber',srgb('#101113'),0.0,0.8)
    m['keys']=material('keys',(1,1,1),0.0,0.52,img=HERE+'/../../public/textures/keys.webp')
    m['lift']=material('lift',(1,1,1),0.0,0.42,img=HERE+'/../../public/textures/keycaps.webp')
    m['scissor']=material('scissor',srgb('#26282d'),0.0,0.45)
    m['logo']=material('logo',srgb('#aeb4bb'),1.0,0.12)
    m['pcb']=material('pcb',srgb('#0d1f6b'),0.1,0.45)
    m['chip']=material('chip',srgb('#121316'),0.0,0.42)
    m['die']=material('die',srgb('#9aa3ad'),1.0,0.10)
    m['gold']=material('gold',srgb('#d9a441'),1.0,0.28)
    m['copper']=material('copper',srgb('#c4703f'),1.0,0.26)
    m['cell']=material('cell',srgb('#17181b'),0.0,0.36)
    m['label']=material('label',srgb('#e8eaec'),0.0,0.6)
    m['line']=material('line',(1,1,1),0.0,1.0)
    m['screen']=material('screen',(0,0,0),0.0,0.3,emit=(0,0,0))
    return m

planar=lambda co,i:(co.x*2,co.y*2)

def topcase(M):
    p=Part('topcase'); o=ring(0,0,W,D,R,8)
    # side walls: small chamfer below, crisp bevel above
    prof=[(0.030,0.0),(0.012,0.006),(0.003,0.018),(0.0,0.034),(0.0,T-0.010),(0.0025,T-0.0035),(0.010,T)]
    rs=[p.add_ring(ring(0,0,W-2*i,D-2*i,R-i,8),z) for i,z in prof]
    for a,b in zip(rs,rs[1:]): p.bridge(a,b)
    p.cap(rs[0],False)
    def pocket(cx,cy,w,d,r,dep):
        e=p.add_ring(ring(cx,cy,w+0.006,d+0.006,r+0.003,5),T); a=p.add_ring(ring(cx,cy,w,d,r,5),T-0.003); f=p.add_ring(ring(cx,cy,w,d,r,5),T-dep)
        p.bridge(a,e); p.bridge(f,a); return e
    wl=pocket(*WELL[:2],WELL[2],WELL[3],0.030,WELL_Z); pd=pocket(*PAD,0.045,0.006)
    p.capholes(rs[-1],[wl,pd])
    p.loop_lines(o,T); p.loop_lines(ring(0,0,W-0.02,D-0.02,R-.01,8),0.012); p.loop_lines(ring(*WELL,0.03,5),T); p.loop_lines(ring(*PAD,0.045,5),T)
    for sx in (-1,1):
        for sy in (-1,1): 
            q=R*(1-math.sqrt(.5)); x,y=sx*(W/2-q),sy*(D/2-q); p.lines.append(((x,y,0.012),(x,y,T)))
    top=p.mesh(M['deck'],planar)
    # dark floor of the keyboard well
    f=Part('well'); f.cap(f.add_ring(ring(*WELL,0.03,5),T-WELL_Z+0.0003)); 
    # speaker holes, ports, feet
    for sx in (-1,1):
        cx=sx*(WELL[2]/2+(W-WELL[2])/4)
        for a in range(5):
            for b in range(56):
                f.disc(cx+(a-2)*0.0185,WELL[1]+(b-27.5)*0.0192+(0.0096 if a%2 else 0),T+0.0004,0.0056,8)
    def slot(side,y,w,h,z=0.050):
        i=len(f.v); pts=ring(0,0,w,h,h/2-1e-4,5); x=side*(W/2+0.0006)
        for a,b in pts: f.v.append((x,y+a*side,z+b))
        f.face(range(i,i+len(pts)))
    for y in (0.78,0.60): slot(-1,y,0.092,0.030)
    slot(-1,0.40,0.036,0.0359); slot(1,0.78,0.092,0.030); slot(1,0.56,0.150,0.044); slot(1,0.30,0.235,0.018)
    well=f.mesh(M['well'],planar,smooth=False)
    t=Part('trackpad'); t.prism(PAD[0],PAD[1],T-0.0058,T-0.0012,PAD[2]-0.007,PAD[3]-0.007,0.042,0.0012,0,5,1,line=False)
    tp=t.mesh(M['deck'],planar)
    return [top,well,tp],p

def keyboard(M,all_in_one=False):
    out=[]; x0=WELL[0]-15*P/2; yb=WELL[1]-6*P/2; ks=Part('keys'); sc=Part('scissors')
    z0,z1=T-WELL_Z+0.003,T+0.0045
    for k in keys():
        lift=k['code'] in LIFT and not all_in_one
        r=0.018
        if not lift:
            ks.prism(k['cx'],k['cy'],z0,z1,k['w'],k['d'],r,0.005,0.0,3,2,taper=0.003,at=k['i'],dish=0.0010 if k['code']!='Space' else 0,capb=False)
            ks.lines=ks.lines  # outlines kept for the drawing
        else:
            i=LIFT.index(k['code']); c=Part('lift_'+k['code']); w=k['w']+0.002
            c.prism(k['cx'],k['cy'],z1-0.050,z1+0.001,w,w,0.024,0.009,0.004,6,4,taper=0.007,dish=0.0030,line=False)
            half=w/2+0.006; col,row=i%4,i//4
            uv=lambda co,_,k=k,half=half,col=col,row=row:((col+min(max((co.x-k['cx']+half)/(2*half),.02),.98))/4,1-(row+1-min(max((co.y-k['cy']+half)/(2*half),.02),.98))/2)
            out.append(c.mesh(M['lift'],uv,origin=(k['cx'],k['cy'],z1-0.025)))
            # what is left behind in the well: a scissor clip and a dome
            f0=T-WELL_Z+0.001
            for a,b,ww,dd in ((-.045,0,.012,.112),(.045,0,.012,.112),(0,-.05,.10,.012),(0,.05,.10,.012)): sc.prism(k['cx']+a,k['cy']+b,f0,f0+0.006,ww,dd,0.004,0.001,0,2,1,line=False)
            sc.cyl(k['cx'],k['cy'],f0,f0+0.010,0.026,16,False,0.006)
    uvk=lambda co,_:((co.x-x0)/(15*P),(co.y-yb)/(6*P))
    out.append(ks.mesh(M['keys'],uvk,keyattr=True))
    if sc.v: out.append(sc.mesh(M['scissor'],planar))
    return out,ks

def lid(M,logo=True):
    root=bpy.data.objects.new('lid',None); bpy.context.collection.objects.link(root); root.location=(0,AXIS_Y,AXIS_Z)
    def child(o): o.parent=root; return o
    s=Part('lidshell'); s.prism(0,-LID_D/2,-0.012,0.030,W,LID_D,R,0.014,0.003,8,4); child(s.mesh(M['alu'],planar))
    g=Part('lidglass'); g.prism(0,-LID_D/2,-0.0140,-0.0115,W-0.024,LID_D-0.024,R-0.012,0,0.0012,8,1,line=False); child(g.mesh(M['glass'],planar))
    c=Part('screen'); y0,y1=-0.165,-0.165-SCR_H; x=SCR_W/2; c.v=[(-x,y0,-0.01425),(x,y0,-0.01425),(x,y1,-0.01425),(-x,y1,-0.01425)]; c.f=[(3,2,1,0)][:1]; c.f=[(0,3,2,1)] ; c.fa=[None]
    # normal must point down (-Z) while closed
    n=(Vector(c.v[c.f[0][1]])-Vector(c.v[c.f[0][0]])).cross(Vector(c.v[c.f[0][2]])-Vector(c.v[c.f[0][0]]))
    if n.z>0: c.f=[c.f[0][::-1]]
    child(c.mesh(M['screen'],lambda co,_:((co.x+x)/SCR_W,(y0-co.y)/SCR_H),smooth=False))
    k=Part('webcam'); k.v=[]; pts=[(0.012*math.cos(a*math.pi/6),0.012*math.sin(a*math.pi/6)) for a in range(12)]
    k.v=[(px,-LID_D+0.047+py,-0.01430) for px,py in pts]; k.f=[tuple(range(11,-1,-1))]; k.fa=[None]; child(k.mesh(M['chip'],planar,smooth=False))
    h=Part('hinge'); n=14; L=2.56
    for kx in (-L/2,L/2): h.v+=[(kx,0.030*math.cos(2*math.pi*a/n),-0.004+0.030*math.sin(2*math.pi*a/n)) for a in range(n)]
    for a in range(n): b=(a+1)%n; h.f.append((a,b,n+b,n+a)); h.fa.append(None)
    h.f+= [tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]; h.fa+=[None,None]; child(h.mesh(M['rubber'],planar))
    if logo:
        f=bpy.data.fonts.load(HERE+'/out/mona-sans-black.ttf'); cu=bpy.data.curves.new('logo','FONT'); cu.body='BRM'; cu.font=f; cu.size=0.30; cu.align_x='CENTER'; cu.align_y='CENTER'; cu.extrude=0.0006; cu.space_character=0.96
        ob=bpy.data.objects.new('logo',cu); bpy.context.collection.objects.link(ob); ob.rotation_euler=(0,0,math.pi); ob.location=(0,-LID_D/2,0.0302)
        dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(ob.evaluated_get(dg)); nb=bpy.data.objects.new('logo',me); nb.matrix_world=ob.matrix_world.copy(); bpy.data.objects.remove(ob); bpy.context.collection.objects.link(nb); me.materials.clear(); me.materials.append(M['logo']); nb.name='logo'; child(nb)
    return root

def phone(M):
    root=bpy.data.objects.new('phone',None); bpy.context.collection.objects.link(root)
    b=Part('phonebody'); b.prism(0,0,-0.039,0.039,0.72,1.506,0.115,0.012,0.012,10,3,line=False); b=b.mesh(M['alu'],planar); b.parent=root
    g=Part('phoneglass'); g.prism(0,0,0.0385,0.0405,0.704,1.490,0.108,0.0015,0,10,1,line=False); g=g.mesh(M['glass'],planar); g.parent=root
    s=Part('phonescreen'); w,h=0.676,1.463; pts=ring(0,0,w,h,0.096,10); s.v=[(x,y,0.0409) for x,y in pts]; s.f=[tuple(range(len(pts)))]; s.fa=[None]
    s=s.mesh(M['screen'],lambda co,_:((co.x+w/2)/w,(co.y+h/2)/h),smooth=False); s.parent=root
    return root

# ---------------------------------------------------------------- internals, for the exploded drawing
def internals(M):
    rnd=random.Random(7); groups={}
    def grp(n): o=bpy.data.objects.new(n,None); bpy.context.collection.objects.link(o); groups[n]=o; return o
    def put(part,mat,parent,smooth=True):
        ob=part.mesh(mat,planar,smooth=smooth); ob.parent=parent; return ob
    def lines(parts,name,parent):
        p=Part(name); 
        for q in parts: p.lines+=q.lines
        ob=p.linemesh(M['line']); ob.parent=parent; ob.name=name; return ob
    # display
    g=grp('L_display'); a=Part('panel'); a.prism(0,0,0,0.030,W,2.12,R,0.006,0.004,8,2); b=Part('panelglass'); b.prism(0,0,0.030,0.0325,W-0.03,2.09,R-0.015,0,0,8,1,line=False)
    put(a,M['alu'],g); put(b,M['glass'],g)
    s=Part('panelscreen'); x,y=SCR_W/2,SCR_H/2; oy=0.055; s.v=[(-x,-y+oy,0.0329),(x,-y+oy,0.0329),(x,y+oy,0.0329),(-x,y+oy,0.0329)]; s.f=[(0,1,2,3)]; s.fa=[None]; ob=s.mesh(M['screen'],lambda co,_:((co.x+x)/SCR_W,(co.y-oy+y)/SCR_H),smooth=False); ob.parent=g
    s.lines=[(s.v[i],s.v[(i+1)%4]) for i in range(4)]; lines([a,s],'L_display_lines',g)
    # logic board
    g=grp('L_board'); cy=0.0; pc=Part('pcb'); fans=[(-1.03,0.02),(1.03,0.02)]; fr=0.335
    def circ(c,r,n=40): return [(c[0]+r*math.cos(2*math.pi*k/n),c[1]+r*math.sin(2*math.pi*k/n)) for k in range(n)]
    out=[(-1.44,-.50),(-0.62,-.50),(-0.56,-.56),(0.52,-.56),(0.58,-.50),(1.44,-.50),(1.44,.50),(0.70,.50),(0.64,.44),(-0.40,.44),(-0.46,.50),(-1.44,.50)]
    zt=0.016; t=pc.add_ring(out,zt); bt=pc.add_ring(out,0.0); pc.bridge(bt,t); hs=[]
    for c in fans:
        h=pc.add_ring(circ(c,fr),zt); hb=pc.add_ring(circ(c,fr),0.0); pc.bridge(h,hb); hs.append(h); pc.loop_lines(circ(c,fr),zt)
    pc.capholes(t,hs); pc.loop_lines(out,zt); pc.loop_lines(out,0.0); 
    for q in out: pc.lines.append(((*q,0),(*q,zt)))
    put(pc,M['pcb'],g,smooth=False)
    ch=Part('chips'); dies=Part('dies'); al=Part('metalbits'); gold=Part('goldbits'); taken=[]
    def box(p,x,y,w,d,h,r=0.006,line=True,z=zt,bt=0.002): p.prism(x,y,z,z+h,w,d,r,bt,0,2,1,line=line); taken.append((x,y,w,d))
    box(ch,-0.20,0.06,0.40,0.32,0.014); box(dies,-0.20,0.06,0.20,0.16,0.010,z=zt+0.014)
    box(ch,0.30,0.08,0.24,0.24,0.012); box(dies,0.30,0.08,0.12,0.12,0.008,z=zt+0.012)
    for x in (-0.36,-0.19,-0.02,0.15): box(ch,x,-0.26,0.135,0.10,0.012)
    for i in range(9): box(al,-0.40+i*0.088,0.335,0.066,0.066,0.030)
    for x,y,w,d in ((-0.30,-0.47,0.30,0.05),(0.10,-0.47,0.22,0.05),(0.40,-0.40,0.16,0.06),(-1.30,-0.42,0.20,0.05),(1.28,-0.42,0.22,0.05),(0.47,-0.24,0.10,0.14)): box(al,x,y,w,d,0.026)
    for x in (-0.50,-0.505): pass
    n=0; tries=0
    while n<96 and tries<4000:
        tries+=1; x=rnd.uniform(-1.40,1.40); y=rnd.uniform(-0.46,0.46); w,d=((0.022,0.012),(0.012,0.022),(0.034,0.018),(0.05,0.04))[rnd.randrange(4)]
        x=round(x/0.02)*0.02; y=round(y/0.02)*0.02
        if any(math.hypot(x-c[0],y-c[1])<fr+0.04 for c in fans): continue
        if (x<-0.56 or x>0.52) and y<-0.46: continue
        if any(abs(x-a)<(w+c)/2+0.012 and abs(y-b)<(d+e)/2+0.012 for a,b,c,e in taken): continue
        if y>0.41 and -0.5<x<0.74: continue
        box(ch if w>0.03 else gold,x,y,w,d,0.010 if w<0.03 else 0.012,0.002,line=w>0.03); n+=1
    put(ch,M['chip'],g); put(dies,M['die'],g); put(al,M['die'],g); put(gold,M['gold'],g)
    fan=Part('fans'); hub=Part('hubs')
    for c in fans:
        fan_h=0.052; o=fan.add_ring(circ(c,0.318,48),-0.004); o2=fan.add_ring(circ(c,0.318,48),fan_h); i2=fan.add_ring(circ(c,0.300,48),fan_h); i1=fan.add_ring(circ(c,0.300,48),0.0)
        fan.bridge(o,o2); fan.bridge(o2,i2); fan.bridge(i2,i1); fan.cap(fan.add_ring(circ(c,0.300,48),0.002)); fan.loop_lines(circ(c,0.318,48),fan_h); fan.loop_lines(circ(c,0.300,48),fan_h); fan.loop_lines(circ(c,0.318,48),-0.004)
        hub.cyl(c[0],c[1],0.0,0.050,0.088,32)
        for k in range(29):
            a=2*math.pi*k/29; prev=None
            for st in range(5):
                r=0.092+(0.288-0.092)*st/4; an=a+0.55*(st/4)**1.4; q=(c[0]+r*math.cos(an),c[1]+r*math.sin(an))
                if prev:
                    i=len(fan.v); fan.v+=[(*prev,0.006),(*q,0.006),(*q,0.044),(*prev,0.044)]; fan.face((i,i+1,i+2,i+3)); fan.face((i+3,i+2,i+1,i)); fan.lines.append(((*prev,0.044),(*q,0.044)))
                prev=q
    put(fan,M['chip'],g,smooth=False); put(hub,M['die'],g)
    pipe=Part('pipes')
    def smooth(pts,n=7):
        o=[]; q=[pts[0]]+pts+[pts[-1]]
        for i in range(1,len(q)-2):
            a,b,c,d=[Vector(v) for v in q[i-1:i+3]]
            for k in range(n):
                t=k/n; o.append(tuple(0.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t)))
        o.append(tuple(pts[-1])); return o
    z=0.050
    pipe.tube(smooth([(0.40,0.135,z),(-0.10,0.155,z),(-0.42,0.20,z),(-0.60,0.35,z),(-0.80,0.43,z),(-1.30,0.435,z)]),0.034,0.013)
    pipe.tube(smooth([(-0.36,0.205,z),(0.10,0.215,z),(0.46,0.215,z),(0.62,0.33,z),(0.80,0.43,z),(1.30,0.435,z)]),0.034,0.013)
    for c in fans:
        for k in range(26): 
            pipe.prism(c[0]-0.25+k*0.02,0.468,0.004,0.062,0.004,0.075,0.001,0,0,1,1,line=False)
    put(pipe,M['copper'],g); lines([pc,ch,dies,al,fan,hub,pipe],'L_board_lines',g)
    # storage
    g=grp('L_ssd'); a=Part('ssdpcb'); a.prism(0,0,0,0.014,0.86,0.24,0.012,0.001,0,3,1); c=Part('ssdchips')
    for x,w,d in ((-0.24,0.20,0.17),(-0.01,0.20,0.17),(0.17,0.11,0.11),(0.295,0.09,0.15)): c.prism(x,0,0.014,0.030,w,d,0.004,0.002,0,2,1)
    f=Part('ssdgold')
    for k in range(20):
        if k in (5,): continue
        f.prism(0.402,-0.105+k*0.011,0.0138,0.0150,0.044,0.007,0.0008,0,0,1,1,line=False)
    put(a,M['pcb'],g); put(c,M['chip'],g); put(f,M['gold'],g); 
    f.lines=[((0.378,-0.112,0.0142),(0.378,0.112,0.0142))]; lines([a,c,f],'L_ssd_lines',g)
    # battery
    g=grp('L_battery'); c=Part('cells'); lb=Part('celllabels'); x=-1.40
    for w in (0.46,0.52,0.80,0.52,0.46):
        c.prism(x+w/2,0,0,0.052,w-0.014,0.80,0.035,0.014,0.010,5,3); lb.prism(x+w/2,0.27,0.0515,0.0526,w*0.62,0.10,0.004,0,0,2,1,line=False); x+=w+0.01
    c.prism(0,0.44,0.012,0.032,1.30,0.07,0.006,0.002,0,2,1)
    put(c,M['cell'],g); put(lb,M['label'],g); lines([c],'L_battery_lines',g)
    # bottom cover
    g=grp('L_bottom'); a=Part('cover'); a.prism(0,0,0,0.026,W,D,R,0.004,0.012,8,3); a.loop_lines(ring(0,0,W-.05,D-.05,R-.025,8),0.026)
    sc=Part('screws')
    for sx in (-1,1):
        for sy in (-0.98,-0.33,0.33,0.98): sc.cyl(sx*1.46 if abs(sy)<.9 else sx*1.42,sy,0.026,0.032,0.020,14)
    v=Part('vents')
    for k in range(34): 
        for sx in (-1,1): v.prism(sx*(0.52+k*0.026),0.62,0.0262,0.0268,0.010,0.30,0.004,0,0,2,1,line=(k%2==0))
    put(a,M['alu'],g); put(sc,M['die'],g); put(v,M['well'],g); lines([a,sc,v],'L_bottom_lines',g)
    return groups

def export(path,objs):
    bpy.ops.object.select_all(action='DESELECT')
    def sel(o): o.select_set(True); [sel(c) for c in o.children]
    for o in objs: sel(o)
    bpy.ops.export_scene.gltf(filepath=path,use_selection=True,export_format='GLB',export_yup=True,export_apply=True,export_attributes=True,export_materials='EXPORT',export_image_format='NONE',export_texcoords=True,export_normals=True,export_animations=False,use_mesh_edges=True,export_extras=False)

if __name__=='__main__':
    import addon_utils; addon_utils.enable('io_scene_gltf2'); os.makedirs(HERE+'/out',exist_ok=True)
    reset(); M=mats()
    base,tp=topcase(M); kb,kp=keyboard(M); L=lid(M); ph=phone(M); ph.location=(3,0,0)
    ph.location=(0,0,0)
    export(HERE+'/out/laptop_raw.glb',base+kb+[L,ph])
    tris=lambda o:sum(len(p.vertices)-2 for p in o.data.polygons) if o.type=='MESH' else 0
    print('laptop tris',{o.name:tris(o) for o in bpy.data.objects if o.type=='MESH'})
    reset(); M=mats(); g=internals(M)
    base,tp=topcase(M); [bpy.data.objects.remove(o) for o in base]; kb,kp=keyboard(M,True); [bpy.data.objects.remove(o) for o in kb]
    a=tp.linemesh(M['line']); a.name='L_case_lines'
    # keycap drawing: only the top outline of each cap
    kk=Part('kl'); 
    for k in keys(): kk.loop_lines(ring(k['cx'],k['cy'],k['w']-0.006,k['d']-0.006,0.016,3),T+0.0045); kk.loop_lines(ring(k['cx'],k['cy'],k['w'],k['d'],0.018,3),T-0.017)
    b=kk.linemesh(M['line']); b.name='L_keys_lines'
    export(HERE+'/out/internals_raw.glb',list(g.values())+[a,b])
    print('internals tris',{o.name:tris(o) for o in bpy.data.objects if o.type=='MESH' and not o.name.endswith('_lines')})
    for f in ('laptop_raw.glb','internals_raw.glb'): print(f,os.path.getsize(HERE+'/out/'+f)//1024,'KB')
