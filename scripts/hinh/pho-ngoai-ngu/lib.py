import bpy, math, random, sys
from mathutils import Vector
R=random.Random(7)
def srgb(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple([(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c])+(1,)
def xoa():
    bpy.ops.wm.read_factory_settings(use_empty=True)
_m={}
def mat(ten,mau,nham=.6,kim=0,bump=0,ti=30,van=0,phat=0,ax=None):
    if ten in _m: return _m[ten]
    m=bpy.data.materials.new(ten); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']
    b.inputs['Base Color'].default_value=srgb(mau); b.inputs['Roughness'].default_value=nham; b.inputs['Metallic'].default_value=kim
    if van or bump:
        tc=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); l.new(tc.outputs['Object'],mp.inputs[0])
        if ax=='x': mp.inputs['Scale'].default_value=(.12,1,1)
        if ax=='z': mp.inputs['Scale'].default_value=(1,1,.1)
        t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=ti; t.inputs['Detail'].default_value=6; l.new(mp.outputs[0],t.inputs['Vector'])
        if van:
            mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1
            rp=n.new('ShaderNodeMapRange'); rp.inputs[1].default_value=.25; rp.inputs[2].default_value=.75; rp.inputs[3].default_value=1-van; rp.inputs[4].default_value=1+van*.5
            l.new(t.outputs[0],rp.inputs[0]); mx.inputs[6].default_value=srgb(mau); l.new(rp.outputs[0],mx.inputs[7]); l.new(mx.outputs[2],b.inputs['Base Color'])
        if bump:
            bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.02; l.new(t.outputs[0],bp.inputs['Height']); l.new(bp.outputs[0],b.inputs['Normal'])
    _m[ten]=m; return m
def kinh(ten='kinh'):
    """kính: phần lớn trong suốt + một lớp bóng mờ"""
    if ten in _m: return _m[ten]
    m=bpy.data.materials.new(ten); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; n.clear()
    o=n.new('ShaderNodeOutputMaterial'); mx=n.new('ShaderNodeMixShader'); t=n.new('ShaderNodeBsdfTransparent'); g=n.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value=.12
    t.inputs[0].default_value=(.86,.93,.92,1); mx.inputs[0].default_value=.09; l.new(t.outputs[0],mx.inputs[1]); l.new(g.outputs[0],mx.inputs[2]); l.new(mx.outputs[0],o.inputs[0]); _m[ten]=m; return m
DEN=[]  # (vật liệu phát sáng hoặc đèn, cường độ) — chỉ bật ở lượt "den"
def phat(ten,mau,k):
    if ten in _m: return _m[ten]
    m=mat(ten,mau,.5); b=m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value=srgb(mau); b.inputs['Emission Strength'].default_value=0; DEN.append((b.inputs['Emission Strength'],k)); return m
def den(x,y,z,k,mau='#ffc98a',r=.25):
    d=bpy.data.lights.new('d','POINT'); d.color=srgb(mau)[:3]; d.shadow_soft_size=r; d.energy=0; o=bpy.data.objects.new('d',d); o.location=(x,y,z); bpy.context.collection.objects.link(o); DEN.append((d,k)); return o
def vien(o,w,seg=3):
    if w: b=o.modifiers.new('b','BEVEL'); b.width=w; b.segments=seg; b.limit_method='ANGLE'
    for p in o.data.polygons: p.use_smooth=False
def hop(x,y,z,dx,dy,dz,m,b=.012,rot=(0,0,0)):
    """hộp: (x,z) tâm, y = mặt TRƯỚC, dz cao; z = đáy"""
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y+dy/2,z+dz/2),rotation=rot); o=bpy.context.object; o.scale=(dx,dy,dz); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); o.data.materials.append(m); vien(o,min(b,dx/3,dy/3,dz/3)); return o
def tru(x,y,z,r,h,m,truc='z',seg=48,b=.008,r2=None,rot=None):
    ro={'z':(0,0,0),'y':(math.pi/2,0,0),'x':(0,math.pi/2,0)}[truc] if rot is None else rot
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,vertices=seg,location=(x,y,z),rotation=ro)
    else: bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r2,depth=h,vertices=seg,location=(x,y,z),rotation=ro)
    o=bpy.context.object; o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth=len(p.vertices)==4
    if b: q=o.modifiers.new('b','BEVEL'); q.width=b; q.segments=2; q.limit_method='ANGLE'; q.harden_normals=False
    return o
def cau(x,y,z,r,m,s=(1,1,1),ico=False):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=40,ring_count=20,location=(x,y,z)); o=bpy.context.object; o.scale=s; o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth=True
    return o
def xuyen(x,y,z,R1,r,m,truc='z',seg=64):
    ro={'z':(0,0,0),'y':(math.pi/2,0,0),'x':(0,math.pi/2,0)}[truc]
    bpy.ops.mesh.primitive_torus_add(major_radius=R1,minor_radius=r,major_segments=seg,minor_segments=12,location=(x,y,z),rotation=ro); o=bpy.context.object; o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth=True
    return o
def day_cong(diem,r,m):
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=4; s=c.splines.new('BEZIER'); s.bezier_points.add(len(diem)-1)
    for p,d in zip(s.bezier_points,diem): p.co=d; p.handle_left_type=p.handle_right_type='AUTO'
    o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.data.materials.append(m); return o
def mai(x0,x1,y0,y1,z0,z1,m,n=22,cong=.0,r=.055):
    """mái ngói: dãy ống ngói chạy từ mép trước (y0,z0) lên nóc (y1,z1)"""
    for i in range(n):
        x=x0+(i+.5)*(x1-x0)/n; k=abs((i+.5)/n*2-1)**3*cong
        day_cong([(x,y0,z0+k),(x,(y0+y1)/2,(z0+z1)/2-.06+k*.6),(x,y1,z1+k*.4)],r,m); 
        cau(x,y0-.005,z0+k,r*1.12,m,(1,.5,1))
def via_he(rong=2.0):
    m1=mat('via','#b9b2a6',.85,0,.35,18,.16); m2=mat('mach','#7d776d',.9); m3=mat('duong','#5b5d5f',.95,0,.5,60,.2); m4=mat('bo','#cfc9be',.8,0,.3,20,.12)
    hop(0,-2.0,-.32,rong*2,2.0,.30,m2,0)
    a=.5
    for i in range(int(rong*2/a)):
        for j in range(4): hop(-rong+a*(i+.5),-.44*(j+1)+.0,-.05,a-.018,.425,.05,m1,.008)
    for i in range(4): hop(-rong+1*(i+.5),-1.93,-.13,.985,.15,.13,m4,.015)
    hop(0,-6,-.32,rong*2,4.05,.12,m3,0)
def may_anh(cao=5.4,rong=4.0,nghieng=10,px=1000,z=2.38):
    c=bpy.data.cameras.new('c'); c.type='ORTHO'; o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); bpy.context.scene.camera=o
    t=math.radians(nghieng); d=14; o.location=(0,-d*math.cos(t),z+d*math.sin(t)); o.rotation_euler=(math.pi/2-t,0,0)
    s=bpy.context.scene; s.render.resolution_x=px; s.render.resolution_y=int(px*cao/rong); c.ortho_scale=max(rong,cao) if cao>rong else rong
def nang(luot):
    s=bpy.context.scene; w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']
    for a,k in DEN:
        if hasattr(a,'energy'): a.energy=k if luot in ('den','mo') else k*.16 if luot=='ngay' else 0
        else: a.default_value=k if luot in ('den','mo') else 0
    if luot=='den': bg.inputs[1].default_value=0; return
    ng=luot=='ngay'; bg.inputs[0].default_value=srgb('#dfeaf2' if ng else '#46648c'); bg.inputs[1].default_value=.75 if ng else .20
    d=bpy.data.lights.new('s','SUN'); d.energy=3.1 if ng else .34; d.color=srgb('#fff0d8' if ng else '#a9c4ea')[:3]; d.angle=math.radians(3 if ng else 12); o=bpy.data.objects.new('s',d); o.rotation_euler=(math.radians(48),math.radians(8),math.radians(-34)); bpy.context.collection.objects.link(o)
def xuat(ra,mau=96,trong=True):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=mau; s.cycles.use_denoising=True; s.cycles.max_bounces=6; s.cycles.transparent_max_bounces=12
    try:
        p=bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='METAL'; p.get_devices(); [setattr(d,'use',d.type!='CPU') for d in p.devices]; s.cycles.device='GPU'
    except Exception as e: print('cpu',e)
    s.render.film_transparent=trong; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.view_settings.exposure=.35
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA' if trong else 'RGB'; s.render.filepath=ra; bpy.ops.render.render(write_still=True)
