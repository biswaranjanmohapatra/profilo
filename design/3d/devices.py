"""Laptop and phone with the real screenshots, for the two case studies. Same numbers as src/scenes/poses.js (STAGE)."""
import sys, os, math, time, json, subprocess
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
import bpy
from mathutils import Matrix, Vector
import build as B
from lib import *
a=dict(x.split('=',1) for x in sys.argv[2:]); C=json.load(open(sys.argv[1])); vw,vh=C['view']; W=int(a.get('w',900)); H=round(W*vh/vw); samples=int(a.get('s',10)); out=a.get('out','dv.png')
B.reset(); S=bpy.context.scene; M=B.mats()
def display(name,path):
    m=material(name,(0,0,0),0,.14,emit=(0,0,0)); nt=m.node_tree; bs=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(path); nt.links.new(t.outputs['Color'],bs.inputs['Emission Color']); bs.inputs['Emission Strength'].default_value=C.get('gain',1); bs.inputs['Specular IOR Level'].default_value=.07; return m
def root(p):
    o=bpy.data.objects.new('r',None); S.collection.objects.link(o); x,y,z=[math.radians(v) for v in p['rot']]
    o.matrix_world=Matrix.Translation(p['pos'])@Matrix.Rotation(x,4,'X')@Matrix.Rotation(y,4,'Y')@Matrix.Rotation(z,4,'Z')@Matrix.Scale(p['scale'],4)@Matrix.Rotation(math.radians(-90),4,'X'); return o
gl=next(n for n in M['glass'].node_tree.nodes if n.type=='BSDF_PRINCIPLED'); gl.inputs['Coat Weight'].default_value=.3
base,_=B.topcase(M); kb,_=B.keyboard(M); L=B.lid(M); r=root(C['laptop'])
for o in base+kb+[L]: o.parent=r
L.rotation_euler=(-math.radians(C['laptop']['lid']),0,0)
S1=display('s1',HERE+'/'+C['screens'][0]); S2=display('s2',HERE+'/'+C['screens'][1])
for o in list(bpy.data.objects):
    if o.name.startswith('screen') and o.type=='MESH': o.data.materials.clear(); o.data.materials.append(S1)
before=set(bpy.data.objects); ph=B.phone(M); new=[o for o in bpy.data.objects if o not in before]; r2=root(C['phone'])
for o in new:
    if o.parent is None: o.parent=r2
    if o.name.startswith('phonescreen'): o.data.materials.clear(); o.data.materials.append(S2)
fov=math.radians(26); Z=vh/200/math.tan(fov/2); cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); S.collection.objects.link(co); S.camera=co; cam.sensor_fit='VERTICAL'; cam.angle=fov; co.location=(0,0,Z); cam.clip_end=200
def plane(n,z,s=90):
    me=bpy.data.meshes.new(n); s/=2; me.from_pydata([(-s,-s,z),(s,-s,z),(s,s,z),(-s,s,z)],[],[(0,1,2,3)]); o=bpy.data.objects.new(n,me); S.collection.objects.link(o); return o
PZ=C.get('pageZ',0); pb=plane('bounce',PZ-.01); pb.data.materials.append(material('b',srgb(C['paper']),0,1)); pb.visible_camera=False; pb.visible_shadow=False
pc=plane('catcher',PZ); pc.is_shadow_catcher=True; pc.data.materials.append(material('w',(1,1,1),0,1)); pc.visible_glossy=False; pc.visible_diffuse=False
def area(loc,size,pw,col=(1,1,1),to=(0,0,2)):
    d=bpy.data.lights.new('l','AREA'); d.shape='RECTANGLE'; d.size,d.size_y=size; d.energy=pw; d.color=col; o=bpy.data.objects.new('l',d); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False
for l in C['lights']: area(l['at'],l['size'],l['w'],l.get('c',(1,1,1)))
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=(*srgb(C.get('world','#2a3040')),1); bg.inputs[1].default_value=.8
S.render.resolution_x,S.render.resolution_y=W,H; S.render.film_transparent=True; S.render.engine='CYCLES'; cy=S.cycles; cy.samples=samples; cy.use_denoising=True; cy.use_adaptive_sampling=True; cy.max_bounces=5
S.view_settings.view_transform=C.get('view_transform','Khronos PBR Neutral'); S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'; S.render.filepath=os.path.abspath(out); t=time.time(); bpy.ops.render.render(write_still=True); print('rendered',out,round(time.time()-t,1),'s')
