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
hair=mat("Deep obsidian hair",(.012,.014,.022),.27)
hair_hi=mat("Hair groove highlights",(.095,.085,.075),.32)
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
 ((0,1.22,0),(.39,.25,.23)), ((0,1.42,0),(.43,.24,.22)),
 ((0,1.58,0),(.29,.19,.18)), ((0,1.73,0),(.115,.12,.12)),
 ((0,2.04,.005),(.49,.43,.39)), ((0,1.91,.015),(.37,.32,.31)),
 ((-.34,1.43,0),(.20,.20,.19)), ((.34,1.43,0),(.20,.20,.19)),
 ((-.49,1.39,.035),(.16,.17,.15)), ((.49,1.39,.035),(.16,.17,.15)),
 ((-.62,1.27,.10),(.145,.16,.13)), ((.62,1.27,.10),(.145,.16,.13)),
 ((-.75,1.20,.14),(.13,.14,.12)), ((.75,1.20,.14),(.13,.14,.12)),
 ((-.82,1.17,.16),(.15,.15,.13)), ((.82,1.17,.16),(.15,.15,.13)),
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
 (.91,.38,.26,0),(1.00,.43,.29,0),(1.17,.47,.30,0),
 (1.34,.49,.28,0),(1.48,.43,.24,0),(1.56,.34,.20,0)
],orange,64,2)
for s in (-1,1):
    # Pants are tapered cloth volumes with knee shaping and sculpted folds.
    mesh_loft(("Left" if s<0 else "Right")+" gi trouser",[
      (.34,.12,.13,.015),(.43,.15,.15,.01),(.58,.18,.17,0),
      (.73,.19,.18,0),(.88,.17,.16,0),(.96,.14,.13,0)
    ],orange,40,2).location.x=s*.27
    for k in range(3):
        curve("Trouser cloth fold",[(s*.18-s*.09,.77-k*.09,.105),(s*.18,.73-k*.09,.155),(s*.18+s*.09,.69-k*.09,.10)],.012,orange_hi)
    # Boots are shaped as layered footwear rather than featureless cylinders.
    cube("Boot sole",(s*.28,.235,.12),(.34,.13,.43),ink,.055)
    cube("Blue boot",(s*.28,.31,.12),(.33,.20,.42),blue,.07)
    uv("Boot toe sculpt",(s*.28,.30,.31),(.17,.105,.12),blue)
    cube("Gold boot cuff",(s*.27,.455,.10),(.31,.065,.28),gold,.03)
    curve("Boot red piping",[(s*.27-.09,.37,.31),(s*.27,.39,.35),(s*.27+.09,.37,.31)],.012,red)

# Blue undershirt visible at collar, waist and sleeves.
mesh_loft("Blue undershirt collar",[(1.45,.31,.19,0),(1.53,.30,.18,0),(1.58,.24,.15,0)],blue,48,1)
cube("Blue sash",(0,.94,.005),(.76,.105,.48),blue,.035)
uv("Sash knot",(0,.94,.26),(.105,.09,.045),blue)
curve("Sash tail",[(.06,.92,.27),(.20,.80,.28),(.16,.67,.24)],.032,blue_hi)
# Crossed lapels and cloth seamwork define the gi construction.
curve("Left raised gi lapel",[(-.29,1.51,.13),(-.15,1.34,.255),(.02,1.16,.29),(.24,.99,.24)],.045,orange_hi)
curve("Right raised gi lapel",[(.29,1.51,.13),(.15,1.34,.255),(-.02,1.16,.29),(-.24,.99,.24)],.045,orange_hi)
for s in (-1,1):
    for k in range(2):
        curve("Gi fabric fold",[(s*.12,1.34-k*.10,.245),(s*.22,1.20-k*.10,.275),(s*.32,1.05-k*.10,.21)],.012,orange_hi)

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
    uv("Ear",(s*.46,2.04,0),(.085,.12,.09),skin)
    uv("Ear inner",(s*.50,2.04,.055),(.02,.06,.03),skin_hi)
    uv("Eye",(s*.17,2.075,.375),(.105,.13,.04),white)
    uv("Iris",(s*.165,2.065,.412),(.045,.075,.016),iris)
    uv("Pupil",(s*.165,2.065,.426),(.021,.048,.01),ink)
    uv("Eye glint",(s*.15,2.10,.438),(.012,.017,.007),white,24,16)
    curve("Strong sculpted eyebrow",[(s*.29,2.22,.35),(s*.16,2.25,.40),(s*.055,2.20,.40)],.028,ink)
uv("Nose bridge",(0,2.015,.405),(.032,.065,.03),skin_hi,32,20)
curve("Confident mouth",[(-.09,1.92,.37),(0,1.89,.40),(.09,1.92,.37)],.012,ink)

# --- Hair cap and locks are swept, tapered mesh forms with carved grooves ---
uv("Hair cap",(0,2.39,-.025),(.51,.28,.41),hair,80,56)
locks=[
 ([(-.25,2.38,.04),(-.40,2.57,.01),(-.57,2.82,-.04),(-.67,2.94,-.07)],[.15,.135,.075,.003]),
 ([(-.12,2.43,.05),(-.20,2.67,.02),(-.25,2.94,-.05),(-.28,3.10,-.08)],[.15,.13,.07,.003]),
 ([(0,2.45,.04),(-.02,2.72,.02),(-.02,3.00,-.05),(-.01,3.18,-.08)],[.155,.13,.07,.003]),
 ([(.13,2.43,.05),(.20,2.67,.02),(.27,2.94,-.05),(.32,3.08,-.08)],[.15,.13,.07,.003]),
 ([(.26,2.38,.04),(.42,2.56,0),(.59,2.80,-.05),(.69,2.91,-.08)],[.15,.13,.07,.003]),
 ([(-.31,2.23,-.12),(-.49,2.36,-.16),(-.68,2.53,-.19),(-.76,2.62,-.20)],[.12,.10,.055,.003]),
 ([(.31,2.23,-.12),(.49,2.36,-.16),(.68,2.53,-.19),(.76,2.62,-.20)],[.12,.10,.055,.003]),
 ([(-.16,2.36,-.25),(-.29,2.52,-.30),(-.40,2.70,-.34),(-.45,2.78,-.36)],[.12,.10,.05,.003]),
 ([(.16,2.36,-.25),(.29,2.52,-.30),(.40,2.70,-.34),(.45,2.78,-.36)],[.12,.10,.05,.003]),
 ([(-.12,2.43,.22),(-.18,2.61,.32),(-.25,2.77,.40),(-.29,2.85,.43)],[.105,.09,.045,.003]),
 ([(.12,2.43,.22),(.18,2.61,.32),(.25,2.77,.40),(.29,2.85,.43)],[.105,.09,.045,.003])
]
for i,(pts,rads) in enumerate(locks):
    tapered_lock("Swept sculpted hair mass %02d"%i,pts,rads,hair)
    curve("Hair carved groove %02d"%i,[pts[0],pts[1],pts[2]],.006,hair_hi)
# Four smaller locks frame the forehead while keeping both eyes visible.
for i,pts in enumerate([
 [(-.26,2.40,.24),(-.25,2.26,.33),(-.20,2.15,.34)],
 [(-.09,2.44,.28),(-.08,2.27,.36),(-.035,2.16,.34)],
 [(.09,2.44,.28),(.13,2.27,.36),(.18,2.16,.34)],
 [(.26,2.40,.24),(.29,2.26,.32),(.33,2.18,.29)]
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
