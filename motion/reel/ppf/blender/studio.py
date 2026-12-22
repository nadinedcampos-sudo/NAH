import bpy, math
import os
from mathutils import Vector
GRAPH=(0.012,0.0135,0.017)
def mat(name,base,rough=0.4,metal=0,coat=0,coatr=0.03,emit=None,es=1,ior=1.5):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*base,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=coatr; b.inputs['IOR'].default_value=ior
    if emit: b.inputs['Emission Color'].default_value=(*emit,1); b.inputs['Emission Strength'].default_value=es
    return m
def setup(w=540,h=960,spp=32):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.device='CPU'; c.samples=spp; c.use_adaptive_sampling=True; c.adaptive_threshold=0.04
    c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=5; c.glossy_bounces=4; c.diffuse_bounces=1; c.transmission_bounces=4; c.caustics_reflective=False; c.caustics_refractive=False
    c.sample_clamp_indirect=3; s.render.use_persistent_data=True
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.resolution_percentage=100
    s.view_settings.view_transform='AgX'; 
    try: s.view_settings.look='AgX - Medium High Contrast'
    except Exception as e: print(e)
    s.world=bpy.data.worlds.new('w'); s.world.use_nodes=True; s.world.node_tree.nodes['Background'].inputs[0].default_value=(0.004,0.0045,0.006,1)
    cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); s.collection.objects.link(cam); s.camera=cam
    return s,cam
def car():
    bpy.ops.import_scene.gltf(filepath=os.path.join(os.path.dirname(os.path.abspath(__file__)),'model','CarConcept.glb'))
    paint=mat('hpaint',GRAPH,0.35,0.55,1,0.02); trim=mat('trim',(0.01,0.01,0.011),0.32,0,0.4,0.1); blk=mat('blk',(0.004,0.004,0.005),0.6)
    glass=mat('dglass',(0.002,0.0025,0.003),0.02,0,1,0.0); rim=mat('rim',(0.05,0.05,0.053),0.28,1); tire=mat('tire',(0.008,0.008,0.008),0.75)
    disc=mat('disc',(0.2,0.2,0.2),0.35,1); hl=mat('hl',(0,0,0),0.4,emit=(1,0.93,0.82),es=14); tl=mat('tl',(0,0,0),0.4,emit=(1,0.05,0.02),es=4)
    M={'Paint 1':paint,'Paint 2':paint,'Glass':glass,'Rim':rim,'Tire':tire,'Disc':disc,'Brake':trim,'Headlight':hl,'Brakelight':tl,'Signallight':trim,'Material_2':trim}
    for o in list(bpy.data.objects):
        if o.type!='MESH': continue
        if o.name.startswith('Interior') or o.name.startswith('License') : bpy.data.objects.remove(o); continue
        for sl in o.material_slots:
            n=sl.material.name if sl.material else ''
            sl.material=next((v for k,v in M.items() if n.startswith(k)),blk)
    for n in ('Brakelight',): pass
    return paint
def box(name,loc,size,target,strength,color=(1,.97,.92),cam=False):
    me=bpy.data.meshes.new(name); x,y=size[0]/2,size[1]/2; me.from_pydata([(-x,-y,0),(x,-y,0),(x,y,0),(-x,y,0)],[],[(0,1,2,3)])
    o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    m=mat(name,(0,0,0),1,emit=color,es=strength); me.materials.append(m); o.visible_camera=cam; return o
def floor(rough=0.18):
    me=bpy.data.meshes.new('fl'); me.from_pydata([(-30,-30,0),(30,-30,0),(30,30,0),(-30,30,0)],[],[(0,1,2,3)]); o=bpy.data.objects.new('fl',me); bpy.context.scene.collection.objects.link(o)
    o.location.z=-0.02
    me.materials.append(mat('fl',(0.012,0.012,0.014),rough)); return o
def look(cam,loc,tgt,lens,roll=0,fstop=None,focus=None):
    cam.location=loc; q=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y'); cam.rotation_mode='QUATERNION'
    from mathutils import Quaternion
    cam.rotation_quaternion=q@Quaternion((0,0,1),roll); cam.data.lens=lens; cam.data.sensor_fit='VERTICAL'; cam.data.sensor_height=36; cam.data.clip_start=0.005
    if fstop: cam.data.dof.use_dof=True; cam.data.dof.aperture_fstop=fstop; cam.data.dof.focus_distance=focus or (Vector(tgt)-Vector(loc)).length
    else: cam.data.dof.use_dof=False
