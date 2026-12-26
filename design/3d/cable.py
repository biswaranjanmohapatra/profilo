"""A network cable with an RJ45 plug (T568B), lying on the page: the picture of the Education section.
   python cable.py view=desk|phone w=1600 s=48 out=out/cable.png"""
import sys, os, math, time
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
import bpy
from mathutils import Matrix, Vector
import build as B
from lib import *
a=dict(x.split('=') for x in sys.argv[1:]); view=a.get('view','desk'); samples=int(a.get('s',32)); out=a.get('out','cable_out.png')
B.reset(); S=bpy.context.scene
MM=0.148                                   # 1 mm of cable in page units (90 px)
VIEWS={ # frame in px, cubic segments in px. The same path is the mask that draws the cable in Education.jsx
 'desk':dict(f=(1440,860),p=[(-90,190),(140,138),(330,128),(500,152),(680,178),(738,300),(756,430),(776,574),(870,668),(1000,668),(1050,668),(1080,664),(1118,656)]),
 'phone':dict(f=(720,620),p=[(-90,110),(40,84),(190,82),(222,210),(252,330),(200,440),(330,452),(380,457),(405,450),(440,442)]),
}
V=VIEWS[view]; FW,FH=V['f']; W=int(a.get('w',FW)); H=round(W*FH/FW)
world=lambda p:Vector(((p[0]-FW/2)/90,(FH/2-p[1])/90,0))
pts=[world(p) for p in V['p']]
def bez(p0,p1,p2,p3,t): u=1-t; return p0*u**3+p1*3*u*u*t+p2*3*u*t*t+p3*t**3
path=[]
for i in range(0,len(pts)-1,3): path+=[bez(*pts[i:i+4],k/40) for k in range(40)]
path.append(pts[-1])
R=2.75*MM; end=sum((path[i+1]-path[i]).length for i in range(len(path)-1)); run=0
smooth=lambda x:(lambda t:t*t*(3-2*t))(min(max(x,0),1))
for i,p in enumerate(path):
    if i: run+=(p.xy-path[i-1].xy).length
    p.z=R+0.62*smooth((run-(end-3.2))/3.2)
c=bpy.data.curves.new('jacket','CURVE'); c.dimensions='3D'; c.bevel_depth=R; c.bevel_resolution=10; c.use_fill_caps=True
sp=c.splines.new('POLY'); sp.points.add(len(path)-1)
for q,p in zip(sp.points,path): q.co=(*p,1)
sp.use_smooth=True
jacket=bpy.data.objects.new('jacket',c); S.collection.objects.link(jacket); c.materials.append(material('pvc',srgb('#1a3fd6'),0,.34,coat=.25))

# ---- the plug, in millimetres: x forward, z up, contacts on top
def box(n,x0,x1,y0,y1,z0,z1,m=None,bev=0):
    me=bpy.data.meshes.new(n); v=[(x,y,z) for x in (x0,x1) for y in (y0,y1) for z in (z0,z1)]
    me.from_pydata(v,[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]); me.update(); o=bpy.data.objects.new(n,me); S.collection.objects.link(o)
    if m: me.materials.append(m)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=3; b.limit_method='NONE'
    return o
clear=material('clear',(.93,.97,1),0,.03); n=clear.node_tree; b=next(x for x in n.nodes if x.type=='BSDF_PRINCIPLED'); b.inputs['Transmission Weight'].default_value=1; b.inputs['IOR'].default_value=1.5
lp=n.nodes.new('ShaderNodeLightPath'); tr=n.nodes.new('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value=(.62,.68,.78,1); mx=n.nodes.new('ShaderNodeMixShader'); o=next(x for x in n.nodes if x.type=='OUTPUT_MATERIAL')
n.links.new(lp.outputs['Is Shadow Ray'],mx.inputs[0]); n.links.new(b.outputs[0],mx.inputs[1]); n.links.new(tr.outputs[0],mx.inputs[2]); n.links.new(mx.outputs[0],o.inputs[0])
gold=material('gold',(.98,.7,.27),1,.3)
body=box('body',0,21.5,-5.85,5.85,0,8.1,clear,.35)
cuts=[box('entry',-1,7.6,-4.2,4.2,1.6,6.6),box('channel',7.0,20.4,-4.2,4.2,3.1,4.6),box('clamp',3.4,6.6,-2.7,2.7,5.0,9)]
pin=lambda i:(3.5-i)*1.02
cuts+=[box(f'slot{i}',14.2,22,pin(i)-.31,pin(i)+.31,5.2,9) for i in range(8)]
for q in cuts:
    m=body.modifiers.new(q.name,'BOOLEAN'); m.object=q; m.operation='DIFFERENCE'; m.solver='EXACT'; q.hide_render=True; q.hide_viewport=True; q.visible_camera=False
plug=[body]
plug+=[box(f'blade{i}',14.6,21.1,pin(i)-.2,pin(i)+.2,3.6,7.8,gold,.06) for i in range(8)]
plug.append(box('wedge',3.6,6.4,-2.6,2.6,5.0,6.1,clear,.2))
tab=box('tab',2.5,17,-3,3,-.7,.1,clear,.2); tab.matrix_world=Matrix.Translation((17,0,0))@Matrix.Rotation(math.radians(-9),4,'Y')@Matrix.Translation((-17,0,0)); plug.append(tab)
T568B=['#e8772e*','#e8772e','#2f9e5a*','#2f63d8','#2f63d8*','#2f9e5a','#8a5a34*','#8a5a34']
for i,h in enumerate(T568B):
    stripe=h.endswith('*'); col=srgb(h.rstrip('*')); cu=bpy.data.curves.new(f'w{i}','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.47; cu.bevel_resolution=5; s2=cu.splines.new('BEZIER'); s2.bezier_points.add(2)
    for bp,co in zip(s2.bezier_points,[(5.5,pin(i)*.55,3.9),(10,pin(i),3.85),(20.2,pin(i),3.85)]): bp.co=co; bp.handle_left_type=bp.handle_right_type='AUTO'
    cu.materials.append(material(f'w{i}',(.93,.93,.9) if stripe else col,0,.35)); q=bpy.data.objects.new(f'w{i}',cu); S.collection.objects.link(q); plug.append(q)
    if stripe: plug.append(box(f's{i}',10,20,pin(i)-.13,pin(i)+.13,4.25,4.36,material(f's{i}',col,0,.4)))
d=(path[-1]-path[-6]).normalized(); yaw=math.atan2(d.y,d.x); pitch=math.asin(d.z)
place=Matrix.Translation(path[-1])@Matrix.Rotation(yaw,4,'Z')@Matrix.Rotation(-pitch-math.radians(3),4,'Y')@Matrix.Rotation(math.radians(float(a.get('roll',-14))),4,'X')@Matrix.Scale(MM,4)@Matrix.Translation((-6.6,0,-4.1))
for q in plug+cuts: q.matrix_world=place@q.matrix_world

VH=FH/90; Z=VH/2/math.tan(math.radians(9)); cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); S.collection.objects.link(co); S.camera=co; cam.sensor_fit='VERTICAL'; cam.angle=math.radians(18); co.location=(0,0,Z); cam.clip_end=200
def plane(n,z,s=80):
    me=bpy.data.meshes.new(n); s/=2; me.from_pydata([(-s,-s,z),(s,-s,z),(s,s,z),(-s,s,z)],[],[(0,1,2,3)]); o=bpy.data.objects.new(n,me); S.collection.objects.link(o); return o
pc=plane('catcher',0); pc.is_shadow_catcher=True; pc.data.materials.append(material('w',(1,1,1),0,1)); pc.visible_glossy=False; pc.visible_diffuse=False; pc.visible_transmission=False
def area(loc,size,p,col=(1,1,1),to=(1,0,0)):
    d=bpy.data.lights.new('l','AREA'); d.shape='RECTANGLE'; d.size,d.size_y=size; d.energy=p; d.color=col; o=bpy.data.objects.new('l',d); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False
area((-8,9,13),(5,5),2300); area((3,12,6),(16,4),1100,(.95,.97,1)); area((13,0,6),(3,12),1000,(.85,.91,1)); area((0,-11,11),(14,4),300,(.9,.94,1))
area((2,-1,26),(16,10),1500,(1,.98,.95),(2,-1,0)); w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=(*srgb('#39424f'),1); bg.inputs[1].default_value=.7
S.render.resolution_x,S.render.resolution_y=W,H; S.render.film_transparent=True; S.render.engine='CYCLES'; cy=S.cycles; cy.film_transparent_glass=True; cy.film_transparent_roughness=.2; cy.samples=samples; cy.use_denoising=True; cy.use_adaptive_sampling=True; cy.max_bounces=12; cy.transmission_bounces=12; cy.transparent_max_bounces=12; cy.caustics_refractive=False; cy.caustics_reflective=False
if 'crop' in a: x0,y0,x1,y1=[float(v) for v in a['crop'].split(',')]; S.render.use_border=True; S.render.use_crop_to_border=True; S.render.border_min_x,S.render.border_min_y,S.render.border_max_x,S.render.border_max_y=x0,y0,x1,y1
S.view_settings.view_transform='Khronos PBR Neutral'; S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'; S.render.filepath=os.path.abspath(out); t=time.time(); bpy.ops.render.render(write_still=True); print('rendered',out,round(time.time()-t,1),'s')
