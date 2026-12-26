# The handwritten "a" of the headline as mesh, clay and glossy tube. blender -b --factory-startup --python scripts/letter-a.py -- art-src/swaps
import bpy, math, sys
out=sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
def hexc(h): return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 if int(h[i:i+2],16)>10 else int(h[i:i+2],16)/255/12.92 for i in (0,2,4))+(1,)
# a handwritten "a": round the bowl, up to the stem, down and out to the right
key=[(.46,.30),(.30,.47),(.02,.52),(-.27,.38),(-.43,.08),(-.40,-.24),(-.20,-.46),(.06,-.44),(.28,-.22),(.44,.10),(.54,.42),(.57,.56),(.50,.30),(.43,-.02),(.42,-.28),(.54,-.46),(.74,-.44),(.90,-.28)]
def cr(p,n):
    q=[p[0]]+p+[p[-1]]; o=[]
    for i in range(1,len(q)-2):
        for t in [j/n for j in range(n)]:
            o.append(tuple(.5*(2*q[i][a]+(q[i+1][a]-q[i-1][a])*t+(2*q[i-1][a]-5*q[i][a]+4*q[i+1][a]-q[i+2][a])*t*t+(3*q[i][a]-q[i-1][a]-3*q[i+1][a]+q[i+2][a])*t**3) for a in (0,1)))
    return o+[p[-1]]
def tube(n,res,r=.165):
    c=bpy.data.curves.new('a','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=res; c.use_fill_caps=True
    pts=cr(key,n); s=c.splines.new('POLY'); s.points.add(len(pts)-1); L=len(pts)
    for i,(x,y) in enumerate(pts):
        z=.10*math.sin(i/L*math.pi*2.2); s.points[i].co=(x,y,z,1)
    o=bpy.data.objects.new('a',c); sc.collection.objects.link(o); bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.convert(target='MESH'); o=bpy.context.object
    for p in o.data.polygons: p.use_smooth=True
    for e in (pts[0],pts[-1]): # round ends
        i=0 if e is pts[0] else L-1; bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=32 if res>3 else 12,ring_count=16 if res>3 else 8,location=(e[0],e[1],.10*math.sin(i/L*math.pi*2.2))); b=bpy.context.object
        for p in b.data.polygons: p.use_smooth=True
        o.select_set(True); b.select_set(True); bpy.context.view_layer.objects.active=o; bpy.ops.object.join()
    o.select_set(False); return o
def mat(name,col,rough,metal=0,coat=0,emit=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); I=b.inputs
    I['Base Color'].default_value=hexc(col); I['Roughness'].default_value=rough; I['Metallic'].default_value=metal; I['Coat Weight'].default_value=coat; I['Coat Roughness'].default_value=.03
    if emit: I['Emission Color'].default_value=hexc(col); I['Emission Strength'].default_value=emit
    return m
hi=tube(12,8); lo=tube(3,2); wire=lo.copy(); wire.data=lo.data.copy(); sc.collection.objects.link(wire)
w=wire.modifiers.new('w','WIREFRAME'); w.thickness=.022; w.offset=1
lo.data.materials.clear(); lo.data.materials.append(mat('grey','d9dbe2',.9,emit=.25)); wire.data.materials.clear(); wire.data.materials.append(mat('line','2b2d38',1))
clay=mat('clay','45cfa3',.75); gloss=mat('gloss','14c98f',.12,coat=1)
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=1.86; co=bpy.data.objects.new('c',cam); co.location=(.235,.05,6); sc.collection.objects.link(co); sc.camera=co
def area(loc,size,e,col=(1,1,1),sy=None):
    l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=size; l.color=col
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=bpy.data.objects.new('l',l); o.location=loc; import mathutils; o.rotation_euler=(mathutils.Vector((.2,0,0))-o.location).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
area((-1.8,2.6,3.2),1.4,95,sy=.5); area((2.8,.6,2.6),.5,45,sy=2.4); area((0,-3,2),2.4,30,(.75,.9,1)); area((0,0,6.5),3,40)
wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; bg=next(n for n in wd.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=(.55,.6,.7,1); bg.inputs[1].default_value=.55
r=sc.render; r.engine='CYCLES'; sc.cycles.samples=48; sc.cycles.use_denoising=True; r.film_transparent=True; r.resolution_x=r.resolution_y=360; r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Standard'; r.threads_mode='FIXED'; r.threads=4
for name,vis,m in (('mesh',(lo,wire),None),('clay',(hi,),clay),('gloss',(hi,),gloss)):
    for o in (hi,lo,wire): o.hide_render=o not in vis
    if m: hi.data.materials.clear(); hi.data.materials.append(m)
    r.filepath=f'{out}/a-{name}.png'; bpy.ops.render.render(write_still=True)
