from studio import *
import numpy as np, random
def softbox(name,loc,size,target,strength,color=(1,.96,.9),pw=1.0,cam=False,roll=0):
    """emissive plane whose brightness falls off to its edges, like a real diffused softbox"""
    o=box(name,loc,size,target,strength,color,cam); m=o.data.materials[0]; nt=m.node_tree; nt.nodes.clear()
    uv=o.data.uv_layers.new(); 
    for i,c in enumerate([(0,0),(1,0),(1,1),(0,1)]): uv.data[i].uv=c
    N=nt.nodes.new; L=nt.links.new
    tc=N('ShaderNodeTexCoord'); sx=N('ShaderNodeSeparateXYZ'); L(tc.outputs['UV'],sx.inputs[0])
    def edge(out,w):
        a=N('ShaderNodeMath'); a.operation='SUBTRACT'; a.inputs[1].default_value=.5; L(out,a.inputs[0])
        b=N('ShaderNodeMath'); b.operation='ABSOLUTE'; L(a.outputs[0],b.inputs[0])
        r=N('ShaderNodeMapRange'); r.interpolation_type='SMOOTHERSTEP'; r.inputs['From Min'].default_value=.5; r.inputs['From Max'].default_value=.5-w; L(b.outputs[0],r.inputs['Value']); return r.outputs['Result']
    ex=edge(sx.outputs[0],.5*pw); ey=edge(sx.outputs[1],.25)
    mu=N('ShaderNodeMath'); mu.operation='MULTIPLY'; L(ex,mu.inputs[0]); L(ey,mu.inputs[1])
    st=N('ShaderNodeMath'); st.operation='MULTIPLY'; st.inputs[1].default_value=strength; L(mu.outputs[0],st.inputs[0]); st.name='STR'
    em=N('ShaderNodeEmission'); em.inputs[0].default_value=(*color,1); L(st.outputs[0],em.inputs[1])
    geo=N('ShaderNodeNewGeometry'); mix=N('ShaderNodeMixShader'); tr=N('ShaderNodeBsdfTransparent')
    L(geo.outputs['Backfacing'],mix.inputs[0]); L(tr.outputs[0],mix.inputs[1]); L(em.outputs[0],mix.inputs[2])
    out=N('ShaderNodeOutputMaterial'); L(mix.outputs[0],out.inputs[0]); return o
def aim(o,loc,target):
    o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
def strength(o,v): o.data.materials[0].node_tree.nodes['STR'].inputs[1].default_value=v
def scratch_img(n=2048,seed=4):
    """height map of hairline swirls + a handful of small chips. drawn with PIL-free numpy lines"""
    rnd=np.random.default_rng(seed); a=np.zeros((n,n),np.float32)
    for k in range(1300):
        cx,cy=rnd.uniform(0,n,2); r=rnd.uniform(300,2600); th=rnd.uniform(0,6.283); ln=min(rnd.uniform(60,520)/r,1.2); m=int(r*ln*1.6)
        t=np.linspace(th,th+ln,m); x=(cx+r*np.cos(t)).astype(int)%n; y=(cy+r*np.sin(t)).astype(int)%n
        a[y,x]=np.maximum(a[y,x],rnd.uniform(.15,.8)*np.sin(np.linspace(0,3.1416,m)))
    return a
def subsurf(names,lv=2):
    for o in bpy.data.objects:
        if any(o.name.startswith(n) for n in names):
            m=o.modifiers.new('s','SUBSURF'); m.levels=m.render_levels=lv
            for p in o.data.polygons: p.use_smooth=True
def np_image(name,a):
    im=bpy.data.images.new(name,a.shape[1],a.shape[0],float_buffer=False); im.colorspace_settings.name='Non-Color'
    px=np.ones((*a.shape,4),np.float32); px[...,:3]=a[...,None]; im.pixels.foreach_set(px.ravel()); im.update(); im.pack(); return im
