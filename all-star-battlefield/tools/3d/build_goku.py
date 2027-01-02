import bpy, math, os
from mathutils import Vector
from math import sin, cos, pi

# Goku — stylised premium tabletop collectible.
# The silhouette is deliberately designed as a miniature, not assembled from oversized balls.
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)

def mat(name, color, rough=.58, metal=0):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
    p=m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value=(*color,1); p.inputs["Roughness"].default_value=rough; p.inputs["Metallic"].default_value=metal
    return m

skin=mat("Warm painted resin • skin",(0.79,.39,.24),.48)
skin_hi=mat("Skin highlights",(1,.66,.46),.5)
hair=mat("Obsidian hair",(0.012,.012,.018),.28)
hair_edge=mat("Hair sculpt highlights",(.10,.085,.075),.32)
orange=mat("Saturated orange gi",(.88,.16,.012),.68)
orange_light=mat("Raised cloth seams",(1,.34,.045),.6)
blue=mat("Deep blue undershirt",(.012,.045,.16),.58)
blue2=mat("Boots and wrist wraps",(.018,.11,.36),.42)
gold=mat("Antique gold trim",(.67,.37,.075),.28,.65)
red=mat("Boot accents",(.48,.025,.018),.45)
white=mat("Ivory eye whites",(.96,.88,.72),.34)
iris=mat("Dark eyes",(.12,.035,.012),.28)
ink=mat("Facial ink",(.025,.014,.012),.45)
stone=mat("Basalt plinth",(.095,.12,.16),.82)

def finish(o,m,sub=0):
    o.data.materials.append(m)
    for p in o.data.polygons:p.use_smooth=True
    if sub:
        mod=o.modifiers.new("Sculpted smooth surface","SUBSURF"); mod.levels=sub; mod.render_levels=sub
    return o

def uv(name,loc,scale,m,seg=48,rings=32,sub=1):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=rings,location=loc)
    o=bpy.context.object;o.name=name;o.scale=scale
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    return finish(o,m,sub)

def ring_mesh(name, levels, material, sides=32, sub=1):
    # levels: y, radius-x, radius-z, z-centre
    verts=[];faces=[]
    for y,rx,rz,zc in levels:
        for j in range(sides):
            a=2*pi*j/sides
            verts.append((rx*cos(a),y,zc+rz*sin(a)))
    for i in range(len(levels)-1):
        for j in range(sides):
            a=i*sides+j;b=i*sides+(j+1)%sides
            faces.append((a,b,b+sides,a+sides))
    faces.append(tuple(range(sides-1,-1,-1)))
    start=(len(levels)-1)*sides;faces.append(tuple(start+j for j in range(sides)))
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
    o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o)
    return finish(o,material,sub)

def limb(name,a,b,r1,r2,material,verts=32):
    a=Vector(a);b=Vector(b);d=b-a
    bpy.ops.mesh.primitive_cone_add(vertices=verts,radius1=r1,radius2=r2,depth=d.length,location=(a+b)/2)
    o=bpy.context.object;o.name=name
    o.rotation_euler=d.to_track_quat("Z","Y").to_euler()
    bevel=o.modifiers.new("Soft sculpted edges","BEVEL");bevel.width=min(r1,r2)*.35;bevel.segments=4
    o.modifiers.new("Weighted normals","WEIGHTED_NORMAL")
    return finish(o,material,1)

def spike(name,base,tip,radius,material):
    a=Vector(base);b=Vector(tip);d=b-a
    bpy.ops.mesh.primitive_cone_add(vertices=12,radius1=radius,radius2=.006,depth=d.length,location=(a+b)/2)
    o=bpy.context.object;o.name=name;o.rotation_euler=d.to_track_quat("Z","Y").to_euler()
    bevel=o.modifiers.new("Rounded sculpted spike root","BEVEL");bevel.width=.025;bevel.segments=3
    return finish(o,material,1)

def curve(name,pts,radius,material):
    c=bpy.data.curves.new(name,"CURVE");c.dimensions="3D";c.resolution_u=16;c.bevel_depth=radius;c.bevel_resolution=4
    s=c.splines.new("BEZIER");s.bezier_points.add(len(pts)-1)
    for p,co in zip(s.bezier_points,pts):p.co=co;p.handle_left_type="AUTO";p.handle_right_type="AUTO"
    o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);o.data.materials.append(material);return o

def cube(name,loc,scale,material,bevel=.06):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.scale=scale
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    b=o.modifiers.new("Rounded miniature edges","BEVEL");b.width=bevel;b.segments=4
    o.modifiers.new("Weighted corner normals","WEIGHTED_NORMAL")
    return finish(o,material,1)

# Premium collector plinth: layered bevelled base and metallic inlay.
cyl=None
bpy.ops.mesh.primitive_cylinder_add(vertices=128,radius=.78,depth=.16,location=(0,.10,0))
base=finish(bpy.context.object,stone,1);base.name="Octagonal basalt display plinth"
bev=base.modifiers.new("Machined bevel","BEVEL");bev.width=.055;bev.segments=4
base.modifiers.new("Weighted normals","WEIGHTED_NORMAL")
bpy.ops.mesh.primitive_torus_add(major_radius=.72,minor_radius=.025,major_segments=128,minor_segments=20,location=(0,.19,0))
finish(bpy.context.object,gold,1).name="Gold plinth inlay"
for i in range(8):
    a=2*pi*i/8
    uv("Plinth rivet",(.68*cos(a),.19,.68*sin(a)),(.035,.025,.035),gold,24,16,1)

# Feet and boots — compact, clearly separated, with shaped toes and soles.
for s in (-1,1):
    x=s*.205
    cube("Boot sole",(x,.235,.12),(.32,.16,.48),ink,.065)
    cube("Blue boot",(x,.315,.13),(.31,.22,.46),blue2,.075)
    uv("Boot toe cap",(x,.31,.34),(.155,.12,.13),blue2,40,28,1)
    cube("Gold boot cuff",(x,.48,.105),(.30,.075,.29),gold,.035)
    for j in range(2):
        curve("Red boot stitching",[(x-.09,.37,.29+j*.055),(x,.39,.34+j*.055),(x+.09,.37,.29+j*.055)],.009,red)
    # Trouser legs taper visibly into the boots.
    limb("Orange gi lower leg",(x,.52,.02),(x,.83,.0),.125,.17,orange)
    uv("Knee cloth fold",(x,.70,.105),(.145,.14,.12),orange,40,28,1)
    for k in range(2):
        curve("Trouser crease",[(x-s*.09,.79-k*.10,.11),(x,.73-k*.10,.15),(x+s*.08,.68-k*.10,.11)],.012,orange_light)

# Tapered torso: broad shoulders, narrow waist; cloth is layered over a visible undershirt.
ring_mesh("Blue undershirt • fitted torso",[
 (.82,.27,.20,.0),(.94,.34,.23,0),(1.18,.39,.24,0),(1.42,.43,.23,0),(1.57,.31,.19,0)
],blue,40,2)
ring_mesh("Orange gi • sculpted body",[
 (.83,.34,.245,0),(.94,.40,.265,0),(1.17,.43,.275,0),(1.40,.46,.25,0),(1.55,.34,.21,0)
],orange,40,2)
# Crossed gi lapels, cloth folds, belt and knot.
curve("Left gi lapel",[( -.28,1.52,.13),(-.12,1.34,.285),(.04,1.16,.29),(.24,.98,.24)],.055,orange_light)
curve("Right gi lapel",[( .28,1.52,.13),(.12,1.34,.285),(-.04,1.16,.29),(-.24,.98,.24)],.055,orange_light)
for s in (-1,1):
    for k in range(2):
        curve("Gi sculpted fold",[(s*.12,1.35-k*.10,.24),(s*.22,1.20-k*.10,.28),(s*.31,1.05-k*.10,.22)],.014,orange_light)
cube("Blue sash",(0,.91,.015),(.73,.115,.48),blue2,.035)
uv("Sash knot",(0,.91,.265),(.12,.105,.055),blue2,40,28,1)
curve("Sash tail",[(.06,.90,.27),(.20,.78,.28),(.17,.65,.25)],.035,blue2)

# Arms: asymmetric heroic pose, with clear upper arm, forearm, wraps and fists.
for s in (-1,1):
    shoulder=(s*.39,1.39,0);elbow=(s*.56,1.17,.10);wrist=(s*.57,.99,.24)
    uv("Blue undersleeve",(s*.39,1.39,.015),(.19,.20,.20),blue2,40,28,1)
    uv("Orange gi sleeve",shoulder,(.235,.22,.22),orange,48,32,1)
    limb("Forearm",(elbow),(wrist),.105,.13,skin)
    uv("Wrist wrap",(s*.57,1.00,.24),(.145,.09,.145),blue2,40,28,1)
    uv("Fist",(s*.57,.84,.27),(.135,.145,.13),skin,48,32,1)
    for j in range(3):
        curve("Finger sculpt line",[(s*.57-.075,.84-j*.035,.385),(s*.57,.81-j*.035,.402),(s*.57+.075,.84-j*.035,.385)],.008,skin_hi)

# Neck and compact head: smaller than the earlier bobble-head attempt.
limb("Neck",(0,1.48,0),(0,1.72,0),.115,.13,skin)
uv("Head • shaped jaw",(0,1.99,.015),(.385,.43,.335),skin,80,56,2)
for s in (-1,1):
    uv("Ear",(s*.37,2.00,.0),(.085,.125,.09),skin,40,28,1)
    uv("Ear inner",(s*.405,2.00,.07),(.025,.065,.035),skin_hi,32,20,1)
# Large, readable eyes with thick eyebrows and small nose/mouth.
for s in (-1,1):
    uv("Eye",(s*.135,2.035,.304),(.095,.125,.045),white,48,32,1)
    uv("Iris",(s*.13,2.025,.343),(.047,.075,.018),iris,40,28,1)
    uv("Pupil",(s*.13,2.025,.357),(.022,.048,.012),ink,32,20,1)
    uv("Eye sparkle",(s*.115,2.065,.369),(.012,.017,.008),white,24,16,1)
    curve("Expressive eyebrow",[(s*.24,2.19,.29),(s*.14,2.23,.33),(s*.055,2.19,.33)],.026,ink)
uv("Nose",(0,1.98,.35),(.035,.045,.025),skin_hi,32,20,1)
curve("Confident smile",[(-.075,1.88,.315),(0,1.86,.34),(.075,1.88,.315)],.009,ink)

# Hair cap and deliberately separated swept spikes — the signature Goku silhouette.
uv("Hair cap",(0,2.30,-.025),(.405,.235,.36),hair,80,56,2)
hair_spikes=[
 ((-.29,2.38,.05),(-.55,2.62,.02),(-.68,2.91,-.02),.15),
 ((-.16,2.45,.06),(-.28,2.76,.04),(-.31,3.10,-.04),.145),
 ((-.035,2.48,.04),(-.08,2.82,.02),(-.04,3.20,-.06),.15),
 ((.10,2.46,.06),(.17,2.75,.04),(.28,3.10,-.04),.15),
 ((.27,2.39,.04),(.52,2.61,.01),(.69,2.90,-.05),.15),
 ((-.34,2.24,-.12),(-.58,2.38,-.16),(-.78,2.59,-.19),.12),
 ((.34,2.24,-.12),(.58,2.38,-.16),(.78,2.59,-.19),.12),
 ((-.20,2.36,-.28),(-.36,2.55,-.34),(-.48,2.78,-.38),.12),
 ((.20,2.36,-.28),(.36,2.55,-.34),(.48,2.78,-.38),.12),
 ((-.15,2.48,.23),(-.22,2.67,.35),(-.30,2.86,.43),.11),
 ((.15,2.48,.23),(.22,2.67,.35),(.30,2.86,.43),.11)
]
for i,(a,b,c,r) in enumerate(hair_spikes):
    spike("Individually sculpted hair lock %02d"%i,a,c,r,hair)
    curve("Hair carved groove %02d"%i,[a,b,c],.008,hair_edge)
# Fringe frames the face instead of covering the eyes.
for i,(a,b,c) in enumerate([
 ((-.28,2.42,.25),(-.25,2.22,.37),(-.20,2.12,.37)),
 ((-.09,2.48,.31),(-.08,2.25,.40),(-.035,2.13,.37)),
 ((.10,2.48,.31),(.13,2.25,.40),(.18,2.13,.37)),
 ((.28,2.42,.25),(.30,2.25,.36),(.33,2.16,.32))
]):
    spike("Sculpted front fringe %02d"%i,a,c,.085,hair)

# Studio lighting, neutral backdrop, three-quarter camera.
world=bpy.data.worlds.new("Collector studio");bpy.context.scene.world=world
world.use_nodes=True;world.node_tree.nodes["Background"].inputs[0].default_value=(.045,.055,.075,1)
world.node_tree.nodes["Background"].inputs[1].default_value=.65
def area(name,loc,power,size,color):
    bpy.ops.object.light_add(type="AREA",location=loc);o=bpy.context.object;o.name=name
    o.data.energy=power;o.data.shape="DISK";o.data.size=size;o.data.color=color
    o.rotation_euler=(Vector((0,1.55,0))-o.location).to_track_quat("-Z","Y").to_euler()
area("Warm key softbox",(4,5,5),700,4,(1,.78,.61))
area("Cool fill",(-4,3,4),520,4,(.55,.72,1))
area("Hair rim",(0,4,-4),900,3,(1,.48,.22))
bpy.ops.object.camera_add(location=(3.8,2.75,7.2))
cam=bpy.context.object;cam.name="Goku collectible • hero angle"
cam.rotation_euler=(Vector((0,1.58,0))-cam.location).to_track_quat("-Z","Y").to_euler();cam.data.lens=55
scene=bpy.context.scene;scene.camera=cam

# Export only the miniature; studio objects stay out of the GLB.
bpy.ops.object.select_all(action="DESELECT")
for o in bpy.context.scene.objects:
    if o.type in {"MESH","CURVE"}:o.select_set(True)
bpy.context.view_layer.objects.active=next(o for o in bpy.context.scene.objects if o.type=="MESH")
output_path=os.path.abspath(os.path.join("public","assets","models","goku.glb"))
os.makedirs(os.path.dirname(output_path),exist_ok=True)
bpy.ops.export_scene.gltf(filepath=output_path,export_format="GLB",use_selection=True,export_apply=True,export_yup=False)
if not os.path.isfile(output_path) or os.path.getsize(output_path)<10000:
    raise RuntimeError("GLB export failed or produced an unexpectedly small file: "+output_path)
print("TABLETOP_GOKU_EXPORTED",output_path,os.path.getsize(output_path))
