"""The machine opened up, for the Skills section. Same numbers as src/scenes/poses.js (EXPLODED)."""
import sys, os, math, time, json
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
import bpy
from mathutils import Matrix, Vector
import build as B
from lib import *
a=dict(x.split('=',1) for x in sys.argv[1:]); C=json.load(open(HERE+'/exploded.json')); vw,vh=C['view']; W=int(a.get('w',900)); H=round(W*vh/vw); samples=int(a.get('s',10)); out=a.get('out','ex.png')
B.reset(); S=bpy.context.scene; M=B.mats()
img=bpy.data.images.load(HERE+'/../../public/textures/editor.webp'); nt=M['screen'].node_tree; bs=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); t=nt.nodes.new('ShaderNodeTexImage'); t.image=img; nt.links.new(t.outputs['Color'],bs.inputs['Emission Color']); bs.inputs['Emission Strength'].default_value=1; bs.inputs['Roughness'].default_value=.12; bs.inputs['Specular IOR Level'].default_value=.03; gl=next(n for n in M['glass'].node_tree.nodes if n.type=='BSDF_PRINCIPLED'); gl.inputs['Coat Weight'].default_value=0; gl.inputs['Specular IOR Level'].default_value=.12
base,_=B.topcase(M); kb,_=B.keyboard(M); case=bpy.data.objects.new('case',None); S.collection.objects.link(case)
for o in base+kb: o.parent=case
g=B.internals(M); groups=g if isinstance(g,dict) else {o.name:o for o in bpy.data.objects if o.type=='EMPTY' and o.name.startswith('L_')}
for o in bpy.data.objects:
    if o.name.endswith('_lines'): o.hide_render=True
p=C['pose']; rx,ry,rz=[math.radians(v) for v in p['rot']]
pose=bpy.data.objects.new('pose',None); S.collection.objects.link(pose)
pose.matrix_world=Matrix.Translation(p['pos'])@Matrix.Rotation(rx,4,'X')@Matrix.Rotation(ry,4,'Y')@Matrix.Rotation(rz,4,'Z')@Matrix.Scale(p['scale'],4)@Matrix.Rotation(math.radians(-90),4,'X')
def place(o,xyz): o.parent=pose; x,y,z=xyz; o.location=(x,-z,y)
place(case,C['layers']['case'])
for n in ('display','board','ssd','battery','bottom'): place(groups['L_'+n],C['layers'][n])
fov=math.radians(26); Z=vh/200/math.tan(fov/2); cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); S.collection.objects.link(co); S.camera=co; cam.sensor_fit='VERTICAL'; cam.angle=fov; co.location=(0,0,Z); cam.clip_end=200
def plane(n,z,s=80):
    me=bpy.data.meshes.new(n); s/=2; me.from_pydata([(-s,-s,z),(s,-s,z),(s,s,z),(-s,s,z)],[],[(0,1,2,3)]); o=bpy.data.objects.new(n,me); S.collection.objects.link(o); return o
pb=plane('bounce',C['pageZ']-.01); pb.data.materials.append(material('b',srgb('#1a3fd6'),0,1)); pb.visible_camera=False; pb.visible_shadow=False
pc=plane('catcher',C['pageZ']); pc.is_shadow_catcher=True; pc.data.materials.append(material('w',(1,1,1),0,1)); pc.visible_glossy=False; pc.visible_diffuse=False
def area(loc,size,pw,col=(1,1,1),to=(0,0,0)):
    d=bpy.data.lights.new('l','AREA'); d.shape='RECTANGLE'; d.size,d.size_y=size; d.energy=pw; d.color=col; o=bpy.data.objects.new('l',d); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False
for l in C['lights']: area(l['at'],l['size'],l['w'],l.get('c',(1,1,1)))
if a.get('shadow'):
    for o in bpy.data.objects:
        if o.type=='MESH' and o.name not in ('catcher','bounce'): o.visible_camera=False
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=(*srgb('#2a3040'),1); bg.inputs[1].default_value=.8
S.render.resolution_x,S.render.resolution_y=W,H; S.render.film_transparent=True; S.render.engine='CYCLES'; cy=S.cycles; cy.samples=samples; cy.use_denoising=True; cy.use_adaptive_sampling=True; cy.max_bounces=5
S.view_settings.view_transform='Khronos PBR Neutral'; S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'; S.render.filepath=os.path.abspath(out); t=time.time(); bpy.ops.render.render(write_still=True); print('rendered',out,round(time.time()-t,1),'s')
