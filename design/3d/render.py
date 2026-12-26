"""Path-traced stills. Page space: the web page is the plane z=0, 1 unit = 100 css px, the camera looks straight down -Z.
Three.js uses the very same numbers, so still and live scene line up."""
import sys, os, math, json, time
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
import bpy
from mathutils import Matrix, Vector
import build as B
from lib import *

def cfg(argv):
    c=json.load(open(argv[0])); 
    for a in argv[1:]:
        k,v=a.split('='); 
        try: v=json.loads(v)
        except Exception: pass
        c[k]=v
    return c

def setup(c):
    B.reset(); M=B.mats(); S=bpy.context.scene
    img=bpy.data.images.load(c.get('screen',HERE+'/../../public/textures/editor.webp')); m=M['screen']; nt=m.node_tree
    bs=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); t=nt.nodes.new('ShaderNodeTexImage'); t.image=img
    nt.links.new(t.outputs['Color'],bs.inputs['Emission Color']); bs.inputs['Emission Strength'].default_value=c.get('screenGain',1.0)
    bs.inputs['Coat Weight'].default_value=0.0; bs.inputs['Roughness'].default_value=0.12; bs.inputs['Specular IOR Level'].default_value=0.35
    base,_=B.topcase(M); kb,_=B.keyboard(M); L=B.lid(M)
    # bottom feet are never seen; the pose root converts Z-up geometry to the page's Y-up space
    pose=bpy.data.objects.new('pose',None); S.collection.objects.link(pose)
    p=c['pose']; rx,ry,rz=[math.radians(a) for a in p['rot']]
    mat=Matrix.Translation(p['pos'])@Matrix.Rotation(rx,4,'X')@Matrix.Rotation(ry,4,'Y')@Matrix.Rotation(rz,4,'Z')@Matrix.Scale(p['scale'],4)
    pose.matrix_world=mat@Matrix.Rotation(math.radians(-90),4,'X')
    for o in base+kb+[L]: o.parent=pose
    L.rotation_euler=(-math.radians(p['lid']),0,0)
    for o in kb:
        if o.name.startswith('lift_'):
            k=o.name[5:]; q=c['keys'].get(k)
            if not q: continue
            # offsets are given in the page's Y-up deck space: x right, y up from the deck, z towards the user
            # page space: where the key floats, how it is turned, in the same units as everything else
            a,b,g=[math.radians(v) for v in q['rot']]
            R=Matrix.Translation(q['pos'])@Matrix.Rotation(a,4,'X')@Matrix.Rotation(b,4,'Y')@Matrix.Rotation(g,4,'Z')@Matrix.Scale(p['scale']*q.get('s',1),4)
            o.parent=None; o.matrix_world=R@Matrix.Rotation(math.radians(-90),4,'X')
    # camera
    W,H=c['size']; vw,vh=c['view']; fov=math.radians(c['fov']); Z=(vh/100/2)/math.tan(fov/2)
    cam=bpy.data.cameras.new('cam'); co=bpy.data.objects.new('cam',cam); S.collection.objects.link(co); S.camera=co
    cam.sensor_fit='VERTICAL'; cam.angle=fov; co.location=(0,0,Z); cam.clip_end=200
    if c.get('shift'): cam.shift_x,cam.shift_y=c['shift']
    S.render.resolution_x,S.render.resolution_y=W,H; S.render.resolution_percentage=100
    # page: catches the shadow; a second, camera-hidden sheet bounces the page colour into the metal
    def plane(name,z,size=60):
        me=bpy.data.meshes.new(name); s=size/2; me.from_pydata([(-s,-s,z),(s,-s,z),(s,s,z),(-s,s,z)],[],[(0,1,2,3)]); o=bpy.data.objects.new(name,me); S.collection.objects.link(o); return o
    if c.get('shadow',True):
        pc=plane('catcher',0.0); pc.is_shadow_catcher=True; pc.data.materials.append(material('white',(1,1,1),0,1)); pc.visible_glossy=False; pc.visible_diffuse=False
    if c.get('bounce'):
        pb=plane('bounce',-0.01); mm=material('bounce',srgb(c['bounce']),0,1); pb.data.materials.append(mm); pb.visible_camera=False; pb.visible_shadow=False
    # lights
    def area(name,loc,target,size,power,color=(1,1,1),spread=180,shadow=True,glossy=True):
        d=bpy.data.lights.new(name,'AREA'); d.shape='RECTANGLE'; d.size,d.size_y=size; d.energy=power; d.color=color; d.spread=math.radians(spread); d.use_shadow=shadow
        o=bpy.data.objects.new(name,d); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; o.visible_glossy=glossy; return o
    T=Vector(p['pos'])
    for l in c['lights']: area(l['n'],Vector(l['at'])+(T if l.get('rel') else Vector()),Vector(l.get('to',(0,0,0)))+T,l['size'],l['w'],l.get('c',(1,1,1)),l.get('spread',180),l.get('shadow',True),l.get('glossy',True))
    w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=(*srgb(c.get('world','#20242c')),1); bg.inputs[1].default_value=c.get('worldGain',0.6)
    S.render.film_transparent=True; S.render.engine='CYCLES'; cy=S.cycles; cy.device='CPU'; cy.samples=c.get('samples',48); cy.use_denoising=True
    try: cy.denoiser='OPENIMAGEDENOISE'
    except Exception as e: print('no oidn',e)
    cy.use_adaptive_sampling=True; cy.adaptive_threshold=c.get('noise',0.03); cy.max_bounces=6; cy.glossy_bounces=4; cy.diffuse_bounces=3; cy.caustics_reflective=False; cy.caustics_refractive=False
    S.render.threads_mode='AUTO'; S.view_settings.view_transform=c.get('view_transform','Khronos PBR Neutral'); S.view_settings.look='None'; S.view_settings.exposure=c.get('exposure',0.0)
    S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'; S.render.image_settings.color_depth='8'
    return S,pose

FRONT=0
def mode_pass(S,c,mode):
    '''display = white mask of the visible display; front = only the keys that fly in front of the surname, with their shadow on it'''
    if mode=='display':
        for o in bpy.data.objects:
            if o.type!='MESH': continue
            if o.name in('catcher','bounce'): o.hide_render=True; continue
            on=o.name.startswith('screen'); me=o.data; me.materials.clear(); me.materials.append(material('m_'+o.name,(0,0,0),0,1,emit=(1,1,1) if on else (0,0,0)))
            b=next(n for n in me.materials[0].node_tree.nodes if n.type=='BSDF_PRINCIPLED'); b.inputs['Specular IOR Level'].default_value=0
        for o in bpy.data.objects:
            if o.type=='LIGHT': o.hide_render=True
        S.world.node_tree.nodes['Background'].inputs[1].default_value=0; S.cycles.samples=16; S.cycles.use_denoising=False; S.render.film_transparent=False; S.view_settings.view_transform='Standard'
    if mode=='shadow':
        # only what the machine and its keys throw on the page
        for o in bpy.data.objects:
            if o.type=='MESH' and o.name not in('catcher','bounce'): o.visible_camera=False
    if mode=='front':
        names=['lift_'+k for k in c['front']]
        for o in bpy.data.objects:
            if o.type!='MESH': continue
            if o.name=='catcher': o.location.z=c['frontZ']; continue
            if o.name=='bounce': continue
            if o.name not in names: o.hide_render=True

if __name__=='__main__':
    c=cfg(sys.argv[1:]); t=time.time(); S,_=setup(c); mode_pass(S,c,c.get('mode','')); S.render.filepath=os.path.abspath(c['out']); bpy.ops.render.render(write_still=True); print('rendered',c['out'],round(time.time()-t,1),'s')
