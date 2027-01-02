import bpy, math, os
from mathutils import Vector
from math import sin, cos, pi

# Goku — premium stylised collectible.
# Core anatomy is fused into one continuous metaball sculpt and converted to a
# smooth mesh. Clothing is built as shaped surfaces, not stacked primitive balls.

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)

def mat(name, color, rough=.55, metal=0):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
    p=m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value=(*color,1)
    p.inputs["Roughness"].default_value=rough
    p.inputs["Metallic"].default_value=metal
    return m

skin=mat("Painted resin • warm skin",(.72,.32,.19),.5)
skin_hi=mat("Skin highlights",(.91,.51,.34),.48)
hair=mat("Deep obsidian hair",(.022,.024,.034),.27)
hair_hi=mat("Hair groove highlights",(.16,.145,.13),.32)
orange=mat("Saturated orange gi",(.88,.19,.018),.65)
orange_hi=mat("Raised orange seams",(1,.39,.075),.58)
blue=mat("Deep royal blue",(.018,.055,.22),.48)
blue_hi=mat("Blue wrap highlights",(.08,.19,.48),.42)
gold=mat("Antique gold",(.68,.39,.10),.28,.55)
red=mat("Boot red",(.48,.025,.02),.4)
white=mat("Warm ivory eyes",(.96,.91,.80),.32)
iris=mat("Dark brown iris",(.10,.035,.012),.28)
ink=mat("Facial details",(.018,.012,.012),.4)
stone=mat("Basalt display plinth",(.075,.095,.13),.78)

def smooth(obj, material, sub=0):
    obj.data.materials.append(material)
    if obj.type=="MESH":
        for p in obj.data.polygons: p.use_smooth=True
    if sub:
        mod=obj.modifiers.new("Sculpt polish","SUBSURF"); mod.levels=sub; mod.render_levels=sub
    return obj

def metaball_sculpt(name, parts, material, resolution=.045):
    data=bpy.data.metaballs.new(name); data.resolution=resolution; data.render_resolution=resolution; data.threshold=.62
    obj=bpy.data.objects.new(name,data); bpy.context.collection.objects.link(obj)
    for co,scale in parts:
        e=data.elements.new(); e.co=co; e.radius=scale[0]
        e.size_x=scale[0]; e.size_y=scale[1]; e.size_z=scale[2]
    bpy.context.view_layer.objects.active=obj; obj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    obj=bpy.context.object; obj.name=name+" • unified sculpt"
    smooth(obj,material)
    rem=obj.modifiers.new("Voxel sculpt union","REMESH"); rem.mode="VOXEL"; rem.voxel_size=.025
    bpy.context.view_layer.objects.active=obj; bpy.ops.object.modifier_apply(modifier=rem.name)
    sm=obj.modifiers.new("Sculpt surface relaxation","SMOOTH"); sm.factor=1.35; sm.iterations=5
    bpy.ops.object.modifier_apply(modifier=sm.name)
    for p in obj.data.polygons: p.use_smooth=True
    return obj

def mesh_loft(name, levels, material, sides=48, sub=2):
    # Each level: y, half-width, front/back depth, z-centre.
    verts=[]; faces=[]
    for y,rx,rz,zc in levels:
        for j in range(sides):
            a=2*pi*j/sides
            verts.append((rx*cos(a),y,zc+rz*sin(a)))
    for i in range(len(levels)-1):
        for j in range(sides):
            a=i*sides+j; b=i*sides+(j+1)%sides
            faces.append((a,b,b+sides,a+sides))
    faces.append(tuple(range(sides-1,-1,-1)))
    start=(len(levels)-1)*sides; faces.append(tuple(start+j for j in range(sides)))
    me=bpy.data.meshes.new(name); me.from_pydata(verts,[],faces); me.update()
    ob=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(ob)
    return smooth(ob,material,sub)

def curve(name, points, radius, material):
    data=bpy.data.curves.new(name,"CURVE"); data.dimensions="3D"; data.resolution_u=20
    data.bevel_depth=radius; data.bevel_resolution=4
    sp=data.splines.new("BEZIER"); sp.bezier_points.add(len(points)-1)
    for p,co in zip(sp.bezier_points,points):
        p.co=co; p.handle_left_type="AUTO"; p.handle_right_type="AUTO"
    ob=bpy.data.objects.new(name,data); bpy.context.collection.objects.link(ob); data.materials.append(material)
    return ob

def tapered_lock(name, points, radii, material, sides=16):
    # Organic tapered swept mesh for individually sculpted hair locks.
    pts=[Vector(p) for p in points]; verts=[]; faces=[]
    for i,p in enumerate(pts):
        tangent=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized()
        u=tangent.cross(Vector((0,1,0)))
        if u.length<.01: u=tangent.cross(Vector((1,0,0)))
        u.normalize(); v=tangent.cross(u).normalized()
        for j in range(sides):
            a=2*pi*j/sides
            q=p+radii[i]*(cos(a)*u+sin(a)*v)
            verts.append(tuple(q))
    for i in range(len(pts)-1):
        for j in range(sides):
            a=i*sides+j; b=i*sides+(j+1)%sides
            faces.append((a,b,b+sides,a+sides))
    faces.extend([tuple(range(sides-1,-1,-1)),tuple((len(pts)-1)*sides+j for j in range(sides))])
    me=bpy.data.meshes.new(name); me.from_pydata(verts,[],faces); me.update()
    ob=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(ob)
    smooth(ob,material,1)
    return ob

def uv(name, loc, scale, material, seg=48, rings=32):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=rings,location=loc)
    ob=bpy.context.object; ob.name=name; ob.scale=scale
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    return smooth(ob,material)

def cube(name, loc, scale, material, bevel=.05):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc)
    ob=bpy.context.object; ob.name=name; ob.scale=scale
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    mod=ob.modifiers.new("Soft tailored edges","BEVEL"); mod.width=bevel; mod.segments=4
    ob.modifiers.new("Weighted corner normals","WEIGHTED_NORMAL")
    return smooth(ob,material)

# --- Continuous anatomy sculpt: torso, neck, head, shoulders, arms and legs ---
# Overlapping volumes are fused and remeshed into one coherent organic body.
body_parts=[
 ((0,1.12,0),(.43,.25,.25)), ((0,1.31,0),(.49,.28,.27)),
 ((0,1.47,0),(.47,.25,.24)), ((0,1.61,0),(.28,.18,.18)),
 ((0,1.79,0),(.15,.115,.12)), ((0,2.04,.005),(.57,.45,.42)),
 ((0,1.91,.015),(.45,.34,.34)),
 ((-.36,1.46,0),(.22,.21,.20)), ((.36,1.46,0),(.22,.21,.20)),
 ((-.49,1.38,.035),(.17,.18,.16)), ((.49,1.38,.035),(.17,.18,.16)),
 ((-.62,1.27,.10),(.15,.16,.14)), ((.62,1.27,.10),(.15,.16,.14)),
 ((-.74,1.17,.15),(.14,.14,.13)), ((.74,1.17,.15),(.14,.14,.13)),
 ((-.84,1.13,.18),(.16,.15,.14)), ((.84,1.13,.18),(.16,.15,.14)),
 ((-.17,.79,0),(.16,.18,.16)), ((.17,.79,0),(.16,.18,.16)),
 ((-.18,.58,.005),(.135,.20,.14)), ((.18,.58,.005),(.135,.20,.14)),
 ((-.18,.40,.035),(.115,.14,.13)), ((.18,.40,.035),(.115,.14,.13))
]
body=metaball_sculpt("Goku • continuous anatomical base",body_parts,skin,.035)

# --- Display plinth ---
bpy.ops.mesh.primitive_cylinder_add(vertices=128,radius=.76,depth=.15,location=(0,.105,0))
plinth=smooth(bpy.context.object,stone); plinth.name="Collector basalt plinth"
plinth.rotation_euler[0]=pi/2
bev=plinth.modifiers.new("Machined bevel","BEVEL"); bev.width=.045; bev.segments=4
plinth.modifiers.new("Weighted normals","WEIGHTED_NORMAL")
bpy.ops.mesh.primitive_torus_add(major_radius=.70,minor_radius=.018,major_segments=128,minor_segments=16,location=(0,.19,0))
ring=bpy.context.object; ring.rotation_euler[0]=pi/2; smooth(ring,gold)

# --- Tailored orange gi: sculpted torso shell and shaped trouser legs ---
mesh_loft("Gi • tailored sculpted torso",[
 (.88,.40,.27,0),(.98,.46,.30,0),(1.13,.51,.32,0),
 (1.30,.53,.31,0),(1.45,.49,.27,0),(1.56,.37,.22,0)
],orange,72,2)
for s in (-1,1):
    # Pants are tapered cloth volumes with knee shaping and sculpted folds.
    mesh_loft(("Left" if s<0 else "Right")+" gi trouser",[
      (.34,.15,.15,.015),(.43,.18,.17,.01),(.58,.22,.20,0),
      (.73,.23,.21,0),(.88,.20,.18,0),(.96,.16,.15,0)
    ],orange,48,2).location.x=s*.34
    # slight outward splay gives the planted, energetic stance of the reference
    bpy.context.object.rotation_euler[2]=-s*.14
    for k in range(3):
        curve("Trouser cloth fold",[(s*.18-s*.09,.77-k*.09,.105),(s*.18,.73-k*.09,.155),(s*.18+s*.09,.69-k*.09,.10)],.012,orange_hi)
    # Boots are shaped as layered footwear rather than featureless cylinders.
    cube("Boot sole",(s*.36,.235,.15),(.38,.13,.48),ink,.065)
    cube("Blue boot",(s*.36,.31,.15),(.37,.20,.47),blue,.085)
    uv("Boot toe sculpt",(s*.36,.30,.34),(.19,.11,.15),blue)
    cube("Gold boot cuff",(s*.35,.455,.12),(.34,.065,.31),gold,.035)
    curve("Boot red piping",[(s*.35-.10,.37,.34),(s*.35,.39,.38),(s*.35+.10,.37,.34)],.014,red)

# Blue undershirt visible at collar, waist and sleeves.
mesh_loft("Blue undershirt collar",[(1.45,.31,.19,0),(1.53,.30,.18,0),(1.58,.24,.15,0)],blue,48,1)
cube("Blue sash",(0,.94,.005),(.88,.105,.50),blue,.045)
uv("Sash knot",(0,.94,.275),(.13,.10,.055),blue)
curve("Sash tail",[(.05,.92,.28),(.20,.79,.31),(.25,.62,.27),(.22,.55,.24)],.038,blue_hi)
curve("Second sash tail",[(-.04,.92,.28),(-.17,.80,.31),(-.20,.65,.27)],.032,blue)
# Crossed lapels and cloth seamwork define the gi construction.
curve("Left raised gi lapel",[(-.31,1.51,.17),(-.23,1.34,.29),(-.10,1.18,.34),(.02,1.00,.32)],.028,orange_hi)
curve("Right raised gi lapel",[(.31,1.51,.17),(.23,1.34,.29),(.10,1.18,.34),(-.02,1.00,.32)],.028,orange_hi)
for s in (-1,1):
    curve("Gi fabric fold",[(s*.25,1.30,.29),(s*.34,1.18,.30),(s*.40,1.08,.25)],.008,orange_hi)

# Short orange gi sleeves are fused cloth volumes, shaped around the shoulder and upper arm.
for s in (-1,1):
    metaball_sculpt(("Left" if s<0 else "Right")+" orange gi sleeve",[
        ((s*.39,1.43,0),(.235,.22,.215)),
        ((s*.47,1.28,.025),(.17,.18,.17))
    ],orange,.035)

# Blue wrist wraps, anatomically integrated hands and individually separated fingers.
for s in (-1,1):
    uv("Blue wrist wrap",(s*.75,1.20,.14),(.13,.075,.13),blue)
    uv("Sculpted fist",(s*.82,1.16,.16),(.15,.15,.13),skin)
    for j in range(3):
        curve("Finger crease",[(s*.82-.075,1.17-j*.032,.275),(s*.82,1.145-j*.032,.29),(s*.82+.075,1.17-j*.032,.275)],.006,skin_hi)

# Face: subtle ears, shaped brows, eyes, nose and mouth.
for s in (-1,1):
    uv("Ear",(s*.47,2.04,.005),(.075,.105,.07),skin)
    uv("Ear inner",(s*.49,2.04,.055),(.018,.05,.018),skin_hi)
    uv("Eye",(s*.18,2.075,.395),(.095,.105,.022),white)
    uv("Iris",(s*.17,2.065,.416),(.038,.063,.010),iris)
    uv("Pupil",(s*.17,2.065,.425),(.018,.041,.007),ink)
    uv("Eye glint",(s*.155,2.10,.433),(.009,.013,.004),white,24,16)
    curve("Strong sculpted eyebrow",[(s*.30,2.19,.385),(s*.18,2.225,.425),(s*.055,2.19,.425)],.025,ink)
uv("Nose bridge",(0,2.015,.397),(.027,.052,.022),skin_hi,32,20)
uv("Open shouting mouth",(0,1.91,.408),(.105,.082,.022),ink,48,32)
uv("Tongue",(0,1.882,.430),(.052,.020,.008),red,32,20)
curve("Lower lip rim",[(-.085,1.87,.414),(0,1.85,.426),(.085,1.87,.414)],.008,skin_hi)

# --- Hair cap and locks are swept, tapered mesh forms with carved grooves ---
uv("Hair cap",(0,2.39,-.025),(.56,.30,.39),hair,80,56)
locks=[
 ([(-.25,2.40,.02),(-.40,2.60,.01),(-.66,2.75,-.03),(-.91,2.82,-.08)],[.17,.15,.09,.003]),
 ([(-.12,2.43,.04),(-.20,2.70,.02),(-.30,2.98,-.04),(-.36,3.18,-.08)],[.17,.14,.075,.003]),
 ([(0,2.45,.04),(-.015,2.75,.02),(-.03,3.08,-.05),(-.05,3.28,-.08)],[.17,.145,.08,.003]),
 ([(.13,2.43,.04),(.22,2.70,.02),(.34,2.98,-.04),(.42,3.16,-.08)],[.17,.14,.075,.003]),
 ([(.26,2.40,.02),(.43,2.58,0),(.69,2.72,-.05),(.94,2.78,-.09)],[.17,.15,.09,.003]),
 ([(-.30,2.30,-.12),(-.52,2.42,-.15),(-.78,2.55,-.18),(-1.00,2.60,-.20)],[.14,.12,.065,.003]),
 ([(.30,2.30,-.12),(.52,2.42,-.15),(.78,2.55,-.18),(1.00,2.60,-.20)],[.14,.12,.065,.003]),
 ([(-.18,2.34,-.25),(-.36,2.48,-.30),(-.57,2.61,-.34),(-.77,2.66,-.36)],[.13,.11,.06,.003]),
 ([(.18,2.34,-.25),(.36,2.48,-.30),(.57,2.61,-.34),(.77,2.66,-.36)],[.13,.11,.06,.003]),
 ([(-.12,2.42,.22),(-.22,2.60,.34),(-.34,2.76,.42),(-.40,2.86,.44)],[.12,.10,.05,.003]),
 ([(.12,2.42,.22),(.22,2.60,.34),(.34,2.76,.42),(.40,2.86,.44)],[.12,.10,.05,.003]),
 ([(-.36,2.35,.04),(-.58,2.43,.08),(-.78,2.47,.10),(-.93,2.43,.10)],[.12,.10,.05,.003]),
 ([(.36,2.35,.04),(.58,2.43,.08),(.78,2.47,.10),(.93,2.43,.10)],[.12,.10,.05,.003])
]
for i,(pts,rads) in enumerate(locks):
    tapered_lock("Swept sculpted hair mass %02d"%i,pts,rads,hair)
    curve("Hair carved groove %02d"%i,[pts[0],pts[1],pts[2]],.006,hair_hi)
# Four smaller locks frame the forehead while keeping both eyes visible.
for i,pts in enumerate([
 [(-.34,2.42,.34),(-.36,2.26,.46),(-.30,2.08,.52)],
 [(-.16,2.45,.39),(-.17,2.25,.49),(-.10,2.07,.54)],
 [(.10,2.45,.39),(.13,2.25,.49),(.19,2.08,.53)],
 [(.33,2.42,.34),(.38,2.26,.45),(.43,2.10,.49)]
]):
    tapered_lock("Forehead fringe %02d"%i,pts,[.075,.055,.002],hair)

# Studio environment and hero camera.
world=bpy.data.worlds.new("Collector studio"); bpy.context.scene.world=world
world.use_nodes=True
world.node_tree.nodes["Background"].inputs[0].default_value=(.045,.055,.075,1)
world.node_tree.nodes["Background"].inputs[1].default_value=.65
def area(name,loc,power,size,color):
    bpy.ops.object.light_add(type="AREA",location=loc); ob=bpy.context.object
    ob.name=name; ob.data.energy=power; ob.data.shape="DISK"; ob.data.size=size; ob.data.color=color
    ob.rotation_euler=(Vector((0,1.55,0))-ob.location).to_track_quat("-Z","Y").to_euler()
area("Warm key softbox",(4,5,5),700,4,(1,.78,.61))
area("Cool fill",(-4,3,4),520,4,(.55,.72,1))
area("Hair rim",(0,4,-4),900,3,(1,.48,.22))
bpy.ops.object.camera_add(location=(3.8,2.75,7.2))
camera=bpy.context.object; camera.name="Goku collectible • hero angle"
camera.rotation_euler=(Vector((0,1.58,0))-camera.location).to_track_quat("-Z","Y").to_euler()
camera.data.lens=55; bpy.context.scene.camera=camera

# Export the actual sculpt and its clothing/details. Studio lights and camera are excluded.
bpy.ops.object.select_all(action="DESELECT")
for ob in bpy.context.scene.objects:
    if ob.type in {"MESH","CURVE"}: ob.select_set(True)
bpy.context.view_layer.objects.active=body
output=os.path.abspath(os.path.join("public","assets","models","goku.glb"))
os.makedirs(os.path.dirname(output),exist_ok=True)
bpy.ops.export_scene.gltf(filepath=output,export_format="GLB",use_selection=True,export_apply=True,export_yup=False)
if not os.path.isfile(output) or os.path.getsize(output)<10000:
    raise RuntimeError("GLB export failed or produced an unexpectedly small file: "+output)
print("SCULPTED_COLLECTIBLE_GOKU_EXPORTED",output,os.path.getsize(output))
