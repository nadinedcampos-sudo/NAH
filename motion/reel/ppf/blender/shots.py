"""Cenas 3D do reel PPF (Blender/Cycles). uso: python shots.py CENA [--res 720x1280] [--n quadros espaçados | --all] [--out dir]"""
import sys,time,json,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib_extra import *
from bpy_extras.object_utils import world_to_camera_view
FPS,BEAT=30,0.625
CUT={'A':(0,6),'B':(6,10),'C':(10,17),'D':(17,23),'E':(23,27),'F':(27,32)}
sm=lambda x:(lambda t:t*t*(3-2*t))(max(0,min(1,x)))
ease=lambda x:1-(1-max(0,min(1,x)))**3
lp=lambda a,b,t:tuple(p+(q-p)*t for p,q in zip(a,b)) if isinstance(a,tuple) else a+(b-a)*t
BLUE=(.0065,.019,.052,1); WARM=(1,.66,.34); IV=(1,.95,.88)

def scene(shot,w,h,spp=10):
    s,cam=setup(w,h,spp); c=s.cycles; c.adaptive_threshold=.06; c.max_bounces=3; c.glossy_bounces=3; c.transparent_max_bounces=8
    c.denoising_quality='FAST'; c.denoising_prefilter='FAST'
    S={'s':s,'cam':cam}
    if shot=='D': return layers(S)
    S['paint']=paint=car()
    for o in list(bpy.data.objects):
        if o.name.startswith(('BodyWindshieldWipers','Engine')): bpy.data.objects.remove(o)
    b=paint.node_tree.nodes['Principled BSDF']; S['b']=b
    b.inputs['Base Color'].default_value=BLUE; b.inputs['Metallic'].default_value=.6; b.inputs['Roughness'].default_value=.36
    g=bpy.data.materials['dglass'].node_tree.nodes['Principled BSDF']; g.inputs['Coat Weight'].default_value=0; g.inputs['IOR'].default_value=1.05; g.inputs['Specular IOR Level'].default_value=.15
    if shot in 'BC': weld('BodyHood')
    subsurf(['BodyHood','BodyPanels','BodyRear','BodyPillars','BodyDoor'],1)
    if shot in 'EF': floor(.12)
    if shot in 'AB': wear(paint,shot)
    if shot=='C': film(S); WARM_=IV
    else: WARM_=WARM
    S['top']=softbox('top',(0,-.2,3.2),(.8,6),(0,0,0),10,IV); S['L']=softbox('L',(3.6,-.5,1.6),(.5,5.5),(0,-.5,.7),8,IV)
    S['R']=softbox('R',(-3.8,-1,1.4),(.5,5),(0,-1,.7),9,WARM_); S['F']=softbox('F',(0,-6,2.4),(5,.4),(0,-2,.6),4,IV)
    if shot in 'ABC':
        for o in bpy.data.objects:
            if o.type=='MESH' and o.name.startswith(('Body','Wheel','Mesh_','ppf')) and not o.name.startswith('BodyHeadl') and not (shot!='B' and o.name.startswith('BodyPanels')): o.visible_glossy=False; o.visible_shadow=o.visible_shadow and shot!='B'   # sem autorreflexo: ele recorta quinas na faixa de luz
    S['hl']=bpy.data.materials['hl'].node_tree.nodes['Principled BSDF']
    return S

def weld(name):
    """o glTF chega com vértices separados e normais travadas por face, o que recorta quinas no reflexo: solda e recalcula"""
    import bmesh
    o=bpy.data.objects[name]; me=o.data; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=2e-5)
    for f in bm.faces: f.smooth=True
    for e in bm.edges: e.smooth=not(e.is_manifold and e.calc_face_angle(0)>.6)
    bm.to_mesh(me); bm.free()
    for n in ('custom_normal',):
        if n in me.attributes: me.attributes.remove(me.attributes[n])
    me.update(); print('Z weld',name,len(me.vertices),me.has_custom_normals)

def wear(paint,shot):
    """marcas finas no verniz: só aparecem dentro do reflexo, como na vida real"""
    a=scratch_img(4096 if shot=='B' else 4096,7); im=np_image('scr',a); nt=paint.node_tree; N=nt.nodes.new; L=nt.links.new; b=nt.nodes['Principled BSDF']
    g=N('ShaderNodeNewGeometry'); mp=N('ShaderNodeMapping'); k=2.6 if shot=='A' else 3.4; mp.inputs['Scale'].default_value=(k,k,k); L(g.outputs['Position'],mp.inputs[0])
    t=N('ShaderNodeTexImage'); t.image=im; t.interpolation='Cubic'; L(mp.outputs[0],t.inputs[0])
    bu=N('ShaderNodeBump'); bu.inputs['Strength'].default_value=.5 if shot=='A' else .9; bu.inputs['Distance'].default_value=.0006; bu.invert=True; L(t.outputs[0],bu.inputs['Height'])
    L(bu.outputs[0],b.inputs['Coat Normal'])

def schlick(nt,f0):
    N=nt.nodes.new; L=nt.links.new; lw=N('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.5
    p=N('ShaderNodeMath'); p.operation='POWER'; p.inputs[1].default_value=5; L(lw.outputs['Facing'],p.inputs[0])
    m=N('ShaderNodeMath'); m.operation='MULTIPLY_ADD'; m.inputs[1].default_value=1-f0; m.inputs[2].default_value=f0; L(p.outputs[0],m.inputs[0]); return m
def film(S):
    src=bpy.data.objects['BodyHood']; dg=bpy.context.evaluated_depsgraph_get(); ev=src.evaluated_get(dg); me=bpy.data.meshes.new_from_object(ev)
    me.transform(src.matrix_world); o=bpy.data.objects.new('ppf',me); bpy.context.scene.collection.objects.link(o); me.materials.clear()
    n=len(me.vertices); P=np.empty(n*3,np.float32); me.vertices.foreach_get('co',P); Nn=np.empty(n*3,np.float32); me.vertices.foreach_get('normal',Nn)
    S['P']=P.reshape(-1,3); S['N']=Nn.reshape(-1,3); at=me.attributes.new('q','FLOAT','POINT'); S['me']=me; o.visible_shadow=False; o.visible_diffuse=False
    m=bpy.data.materials.new('ppf'); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); N=nt.nodes.new; L=nt.links.new
    q=N('ShaderNodeAttribute'); q.attribute_name='q'
    def rng(a,b,c=0,d=1):
        r=N('ShaderNodeMapRange'); r.interpolation_type='SMOOTHSTEP'; r.inputs['From Min'].default_value=a; r.inputs['From Max'].default_value=b; r.inputs['To Min'].default_value=c; r.inputs['To Max'].default_value=d; L(q.outputs['Fac'],r.inputs['Value']); return r.outputs[0]
    gl=N('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=.03; gl.inputs['Color'].default_value=(1,.99,.97,1)
    tr=N('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value=(.985,.985,.98,1)
    fr=schlick(nt,.09)
    mx=N('ShaderNodeMixShader'); L(fr.outputs[0],mx.inputs[0]); L(tr.outputs[0],mx.inputs[1]); L(gl.outputs[0],mx.inputs[2])
    em=N('ShaderNodeEmission'); em.inputs[0].default_value=(1,.88,.70,1); em.inputs[1].default_value=1.5
    lw=N('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.35; sh=N('ShaderNodeEmission'); sh.inputs[0].default_value=(.80,.90,1,1); mu=N('ShaderNodeMath'); mu.operation='MULTIPLY'; L(lw.outputs['Facing'],mu.inputs[0]); L(rng(-.02,LIP,.006,.085),mu.inputs[1]); L(mu.outputs[0],sh.inputs[1])
    ad=N('ShaderNodeAddShader'); L(mx.outputs[0],ad.inputs[0]); L(sh.outputs[0],ad.inputs[1])
    li=N('ShaderNodeMath'); li.operation='MULTIPLY'; L(rng(-.004,0),li.inputs[0]); L(rng(.0,.004,1,0),li.inputs[1]); l2=N('ShaderNodeMath'); l2.operation='MULTIPLY'; l2.inputs[1].default_value=.2; L(li.outputs[0],l2.inputs[0]); mxl=N('ShaderNodeMixShader'); L(l2.outputs[0],mxl.inputs[0]); L(ad.outputs[0],mxl.inputs[1]); L(em.outputs[0],mxl.inputs[2]); mx=mxl
    e=rng(LIP-.0038,LIP-.0022); mx2=N('ShaderNodeMixShader'); L(e,mx2.inputs[0]); L(mx.outputs[0],mx2.inputs[1]); L(em.outputs[0],mx2.inputs[2])
    t2=N('ShaderNodeBsdfTransparent'); mx3=N('ShaderNodeMixShader'); ou=N('ShaderNodeMath'); ou.operation='ADD'; ou.use_clamp=True; L(rng(LIP,LIP+.0005),ou.inputs[0]); L(rng(-.0045,-.004,1,0),ou.inputs[1]); L(ou.outputs[0],mx3.inputs[0]); L(mx2.outputs[0],mx3.inputs[1]); L(t2.outputs[0],mx3.inputs[2])
    out=N('ShaderNodeOutputMaterial'); L(mx3.outputs[0],out.inputs[0]); me.materials.append(m)
LIP=.34
def lay(S,f):
    P,Nn=S['P'],S['N']; d=np.array([.82,.57,0]); q=(P@d)-f
    k=np.clip(q,0,None); lift=.0015+.42*k**1.5+.006*np.sin(P[:,1]*17+f*5)*np.clip(k/.2,0,1)
    off=np.zeros_like(P); off[:,2]=lift; off-=d*(k**2.4*.5)[:,None]
    co=(P+Nn*.0015+off).astype(np.float32); S['me'].vertices.foreach_set('co',co.ravel()); S['me'].attributes['q'].data.foreach_set('value',q.astype(np.float32)); S['me'].update()

def slab(name,z0,th,m,nx=64,ny=64,inset=0.):
    W,Dp=1.5,1.5; V=[];F=[];T=[]
    hf=lambda x,y:-.10*x*x-.07*y*y
    xs=np.linspace(-W+inset,W-inset,nx);ys=np.linspace(-Dp+inset,Dp-inset,ny)
    for t in (0,1):
        for y in ys:
            for x in xs: V.append((x,y,z0+t*th+hf(x,y))); T.append(float(t))
    i=lambda t,a,b:t*nx*ny+b*nx+a
    for b in range(ny-1):
        for a in range(nx-1): F+= [(i(1,a,b),i(1,a+1,b),i(1,a+1,b+1),i(1,a,b+1)),(i(0,a,b),i(0,a,b+1),i(0,a+1,b+1),i(0,a+1,b))]
    for a in range(nx-1): F+=[(i(0,a,0),i(0,a+1,0),i(1,a+1,0),i(1,a,0)),(i(0,a+1,ny-1),i(0,a,ny-1),i(1,a,ny-1),i(1,a+1,ny-1))]
    for b in range(ny-1): F+=[(i(0,0,b+1),i(0,0,b),i(1,0,b),i(1,0,b+1)),(i(0,nx-1,b),i(0,nx-1,b+1),i(1,nx-1,b+1),i(1,nx-1,b))]
    me=bpy.data.meshes.new(name); me.from_pydata(V,[],F); me.attributes.new('t','FLOAT','POINT').data.foreach_set('value',T); o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o)
    bv=o.modifiers.new('b','BEVEL'); bv.width=.012; bv.segments=3; bv.limit_method='ANGLE'; bv.angle_limit=.9
    for p in me.polygons: p.use_smooth=True
    wn=o.modifiers.new('w','WEIGHTED_NORMAL'); me.materials.append(m); return o
def clear(name,tint,edge,es,ior=1.5):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); N=nt.nodes.new; L=nt.links.new
    tr=N('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value=(*tint,1); gl=N('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=.04
    fr=schlick(nt,.05); mx=N('ShaderNodeMixShader'); L(fr.outputs[0],mx.inputs[0]); L(tr.outputs[0],mx.inputs[1]); L(gl.outputs[0],mx.inputs[2])
    g=N('ShaderNodeNewGeometry'); sp=N('ShaderNodeSeparateXYZ'); L(g.outputs['Normal'],sp.inputs[0]); r=N('ShaderNodeMapRange'); r.inputs['From Min'].default_value=.9; r.inputs['From Max'].default_value=.3; r.inputs['To Max'].default_value=.55; L(sp.outputs[2],r.inputs['Value'])
    ab=N('ShaderNodeMath'); ab.operation='ABSOLUTE'; L(sp.outputs[2],ab.inputs[0]); L(ab.outputs[0],r.inputs['Value'])
    em=N('ShaderNodeEmission'); em.inputs[0].default_value=(*edge,1); 
    at=N('ShaderNodeAttribute'); at.attribute_name='t'; a1=N('ShaderNodeMath'); a1.operation='MULTIPLY_ADD'; a1.inputs[1].default_value=2; a1.inputs[2].default_value=-1; L(at.outputs['Fac'],a1.inputs[0])
    a2=N('ShaderNodeMath'); a2.operation='ABSOLUTE'; L(a1.outputs[0],a2.inputs[0]); a3=N('ShaderNodeMath'); a3.operation='POWER'; a3.inputs[1].default_value=5; L(a2.outputs[0],a3.inputs[0]); a4=N('ShaderNodeMath'); a4.operation='MULTIPLY_ADD'; a4.inputs[1].default_value=es*1.3; a4.inputs[2].default_value=es*.22; L(a3.outputs[0],a4.inputs[0]); L(a4.outputs[0],em.inputs[1])
    if name=='f':
        im=np_image('sf',scratch_img(2048,9)); g2=N('ShaderNodeNewGeometry'); mp=N('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.55,.55,.55); L(g2.outputs['Position'],mp.inputs[0]); ti=N('ShaderNodeTexImage'); ti.image=im; L(mp.outputs[0],ti.inputs[0]); bu=N('ShaderNodeBump'); bu.invert=True; bu.inputs['Strength'].default_value=.8; bu.inputs['Distance'].default_value=.0014; L(ti.outputs[0],bu.inputs['Height']); L(bu.outputs[0],gl.inputs['Normal'])
    m2=N('ShaderNodeMixShader'); L(r.outputs[0],m2.inputs[0]); L(mx.outputs[0],m2.inputs[1]); L(em.outputs[0],m2.inputs[2]); o=N('ShaderNodeOutputMaterial'); L(m2.outputs[0],o.inputs[0]); return m
def layers(S):
    metal=mat('metal',(.30,.31,.33),.5,.55); pt=mat('pt',BLUE[:3],.42,.35,0); pt.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.025,.11,.36,1)
    S['chapa']=slab('chapa',-.30,.24,metal); S['pint']=slab('pint',-.05,.10,pt); S['vern']=slab('vern',.06,.13,clear('v',(.86,.92,1),(.10,.17,.30),.55))
    S['film']=slab('film',.20,.11,clear('f',(1,.97,.92),(1,.70,.36),.8,1.6))
    S['top']=softbox('top',(0,1.6,3.2),(1.0,6),(0,0,0),7,IV,roll=0); S['L']=softbox('L',(4.2,-1.5,1.7),(.6,5),(0,0,0),7,IV); S['R']=softbox('R',(-4,-2,1.4),(.6,5),(0,0,0),7,WARM); softbox('amb',(0,.5,6),(9,9),(0,0,0),.55,(.8,.9,1)); S['F']=softbox('F',(0,-5,.7),(6,2.2),(0,0,0),7,IV)
    return S

def pose(shot,S,p,u):
    cam=S['cam']; R=None
    if shot=='A':
        k=sm(p); aim(S['top'],(-1.5+2.7*k,-.6,3.0),(0,-1.5,.7)); strength(S['L'],3+3*k); strength(S['R'],7)
        look(cam,lp((1.02,-3.35,1.42),(.80,-3.12,1.30),p),lp((.42,-1.80,.74),(.38,-1.75,.76),p),52); S['hl'].inputs['Emission Strength'].default_value=0.35+13*sm((p-.80)/.12)
    if shot=='B':
        aim(S['top'],(.05+.75*p,-.9,3.0),(.6,-1.5,.7)); strength(S['top'],11); strength(S['L'],5); S['hl'].inputs['Emission Strength'].default_value=0
        look(cam,lp((1.25,-2.62,1.36),(1.02,-2.30,1.36),p),lp((.78,-1.75,.80),(.66,-1.52,.82),p),62,roll=lp(-.30,-.16,p),fstop=4.5,focus=lp(1.05,1.0,p))
    if shot=='C':
        pp=min(1,p/.94); f=lp(-1.74,-.42,.45*pp+.55*sm(pp)); lay(S,f); aim(S['top'],(-.5+.9*p,-.6,3.0),(0,-1.5,.7)); strength(S['L'],6); strength(S['R'],0); S['hl'].inputs['Emission Strength'].default_value=13   # R apagada: na película ela desenhava um gancho
        look(cam,lp((1.0,-3.42,1.50),(.70,-3.30,1.56),sm(p)),lp((.30,-1.86,.72),(.20,-1.84,.72),sm(p)),50)
    if shot=='D':
        sh=1-sm((u-21.4)/1.0); g=.17*sh; Z={'chapa':-g*1.2,'pint':0,'vern':g,'film':2*g+.60*(1-ease((u-16.7)/2.4))}
        for k_,z_ in Z.items(): S[k_].location.z=z_
        aim(S['top'],(-1.0+2.5*sm(p),1.4,3.0),(0,0,0)); look(cam,lp((2.7,-5.2,1.75),(2.1,-5.5,1.45),sm(p)),(.12,-.35,.10),50)
        cs=lambda x,y,z:[round(v,4) for v in (lambda c:(c.x,1-c.y))(world_to_camera_view(S['s'],cam,Vector((x,y,z-.10*x*x-.07*y*y))))]
        bpy.context.view_layer.update(); R={k:cs(-.12,-1.5,z)+cs(.35,-1.5,z) for k,z in (('pelicula',.31+Z['film']),('verniz',.19+Z['vern']),('pintura',.05+Z['pint']),('chapa',-.06+Z['chapa']))}
    if shot=='E':
        k=sm(p); aim(S['top'],(0,-3.6+3.2*k,3.2),(0,-.6,.6)); S['hl'].inputs['Emission Strength'].default_value=13; strength(S['L'],10); strength(S['R'],11)
        strength(S['top'],24); strength(S['L'],20); strength(S['R'],18); look(cam,lp((3.5,-6.0,1.15),(2.75,-6.5,1.0),p),lp((.42,-1.1,.72),(.26,-1.1,.70),p),66)
    if shot=='F':
        k=sm(p/.35); S['hl'].inputs['Emission Strength'].default_value=13; strength(S['top'],lp(10,2.2,k)); strength(S['L'],lp(8,5,k)); strength(S['R'],lp(9,7,k)); strength(S['F'],lp(4,1.2,k))
        look(cam,(0,-8.1,.80),(0,0,1.02),58)
    return R
if __name__=='__main__':
    a=sys.argv; shot=a[1]; g=lambda n,d:a[a.index(n)+1] if n in a else d
    w,h=map(int,g('--res','720x1280').split('x')); out=g('--out','plates'); os.makedirs(out,exist_ok=True)
    u0,u1=CUT[shot]; f0=int(np.ceil(u0*BEAT*FPS-.01)); f1=int(np.ceil(u1*BEAT*FPS-.01))
    if shot=='F': f1=min(f1,f0+34)
    fr=list(range(f0,f1)); n=int(g('--n',0)); 
    if n: fr=[fr[int(i)] for i in np.linspace(0,len(fr)-1,n)]
    st=int(g('--step',1)); fr=[f for i,f in enumerate(fr) if i%st==0 or f==fr[-1] or (shot=='C' and 206<=f<=300)]
    if '--part' in a: i,k=map(int,g('--part','0/1').split('/')); fr=fr[len(fr)*i//k:len(fr)*(i+1)//k]
    S=scene(shot,w,h,int(g('--spp',10))); s=S['s']; s.render.image_settings.file_format='JPEG'; s.render.image_settings.quality=95; tr={}
    for f in fr:
        p=(f/FPS/BEAT-u0)/(u1-u0); fn=f'{out}/{f:04d}.jpg'
        r=pose(shot,S,p,f/FPS/BEAT); 
        if r: tr[f]=r
        if os.path.exists(fn) and '--force' not in a: continue
        t=time.time(); s.render.filepath=fn; bpy.ops.render.render(write_still=True); print('F',shot,f,round(time.time()-t,1),flush=True)
    if tr: json.dump(tr,open(f'{out}/track_{shot}.json','w'))
