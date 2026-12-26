"""Three keycaps, B R M, close up: the picture of the About section. Alpha background, soft shadow on the page."""
import sys, os, math, time, json
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
import bpy
from mathutils import Matrix, Vector
import build as B
from lib import *
a=dict(x.split('=') for x in sys.argv[1:]); VW,VH=15,17; W=int(a.get('w',900)); H=round(W*VH/VW); samples=int(a.get('s',16)); out=a.get('out','brm_out.png')
B.reset(); S=bpy.context.scene
M=material('brm',(1,1,1),0.0,0.47,img=HERE+'/brm-legends.png')
KEYS=[(0,(-1.15,2.95,3.0),(58,-20,16)),(1,(1.45,-0.15,4.6),(66,15,-11)),(2,(-1.05,-3.05,3.7),(66,-17,9))]; scale=22
for i,pos,rot in KEYS:
    c=Part(f'key{i}'); w=0.166
    c.prism(0,0,-0.026,0.026,w,w,0.026,0.010,0.004,20,12,taper=0.008,dish=0.0036,line=False)
    half=w/2+0.004
    uv=lambda co,_,i=i,half=half:((i+min(max((co.x+half)/(2*half),.02),.98))/3,1-(1-min(max((co.y+half)/(2*half),.02),.98)))
    o=c.mesh(M,uv); x,y,z=[math.radians(v) for v in rot]
    o.matrix_world=Matrix.Translation(pos)@Matrix.Rotation(x,4,'X')@Matrix.Rotation(y,4,'Y')@Matrix.Rotation(z,4,'Z')@Matrix.Scale(scale,4)@Matrix.Rotation(math.radians(-90),4,'X')
fov=2*math.atan(math.tan(math.radians(13))*VH/12.5); Z=12.5/2/math.tan(math.radians(13)); cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); S.collection.objects.link(co); S.camera=co; cam.sensor_fit='VERTICAL'; cam.angle=fov; co.location=(0,0,Z)
if a.get('dof','1')=='1': cam.dof.use_dof=True; cam.dof.focus_distance=Z-6.0; cam.dof.aperture_fstop=float(a.get('n',0.16))
def plane(n,z,s=80):
    me=bpy.data.meshes.new(n); s/=2; me.from_pydata([(-s,-s,z),(s,-s,z),(s,s,z),(-s,s,z)],[],[(0,1,2,3)]); o=bpy.data.objects.new(n,me); S.collection.objects.link(o); return o
pc=plane('catcher',0); pc.is_shadow_catcher=True; pc.data.materials.append(material('w',(1,1,1),0,1)); pc.visible_glossy=False; pc.visible_diffuse=False
pb=plane('bounce',-.01); pb.data.materials.append(material('b',srgb('#1a3fd6'),0,1)); pb.visible_camera=False; pb.visible_shadow=False
def area(loc,size,p,col=(1,1,1),to=(0,0,3)):
    d=bpy.data.lights.new('l','AREA'); d.shape='RECTANGLE'; d.size,d.size_y=size; d.energy=p; d.color=col; o=bpy.data.objects.new('l',d); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False
area((-9,10,15),(6,6),3100); area((0,14,7),(14,5),1500,(.95,.97,1)); area((11,1,5),(3,12),1500,(.8,.88,1)); area((-2,-12,12),(12,4),420,(.88,.92,1))
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=(*srgb('#2a3040'),1); bg.inputs[1].default_value=.7
S.render.resolution_x,S.render.resolution_y=W,H; S.render.film_transparent=True; S.render.engine='CYCLES'; cy=S.cycles; cy.samples=samples; cy.use_denoising=True; cy.use_adaptive_sampling=True; cy.max_bounces=5
S.view_settings.view_transform='Khronos PBR Neutral'; S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'; S.render.filepath=os.path.abspath(out); t=time.time(); bpy.ops.render.render(write_still=True); print('rendered',out,round(time.time()-t,1),'s')
