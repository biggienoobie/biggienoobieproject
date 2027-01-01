import bpy, math, os
from mathutils import Vector
from math import sin, cos, pi

# High-poly chibi Goku collectible. Run with:
# blender -b -t 2 --python tools/3d/build_goku.py
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
for datablocks in (bpy.data.materials,): 
    pass

def mat(name, color, rough=.62, metal=0.0):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
    p=m.node_tree.nodes.get("Principled BSDF"); p.inputs["Base Color"].default_value=(*color,1)
    p.inputs["Roughness"].default_value=rough; p.inputs["Metallic"].default_value=metal
    return m
skin=mat("Skin • warm peach",(0.92,.56,.37),.48)
skin_light=mat("Skin highlights",(1,.70,.49),.5)
hair=mat("Hair • deep black",(0.018,.016,.02),.3)
hair_hi=mat("Hair edge sheen",(.075,.067,.08),.34)
orange=mat("Gi • vivid orange",(.9,.19,.018),.72)
orange_hi=mat("Gi seam highlights",(1,.34,.045),.68)
blue=mat("Undershirt • deep navy",(.018,.075,.24),.58)
blue_hi=mat("Boots and wristbands",(.025,.16,.48),.45)
gold=mat("Base trim • brushed gold",(.72,.42,.09),.28,.72)
red=mat("Boot lace red",(.55,.025,.02),.5)
white=mat("Eye whites",(.96,.88,.72),.34)
iris=mat("Dark brown eyes",(.12,.045,.02),.28)
black=mat("Ink details",(.025,.018,.02),.5)
rock=mat("Rock base",(.19,.22,.25),.9)

def finish(obj, material, sub=0):
    obj.data.materials.append(material)
    for p in obj.data.polygons:p.use_smooth=True
    if sub:
        mod=obj.modifiers.new("Sculpt-smooth subdivision","SUBSURF"); mod.levels=sub; mod.render_levels=sub
    return obj

def uv(name, loc, scale, material, seg=48, rings=32, sub=1):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=rings, location=loc)
    o=bpy.context.object; o.name=name; o.scale=scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(o,material,sub)

def cyl(name, loc, radius, depth, material, vertices=96, bevel=.04):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=loc)
    o=bpy.context.object;o.name=name;finish(o,material,1)
    if bevel:
        b=o.modifiers.new("Soft rounded edges","BEVEL");b.width=bevel;b.segments=4
        o.modifiers.new("Weighted corner normals","WEIGHTED_NORMAL")
    return o

def curve(name, points, radius, material, resolution=16):
    c=bpy.data.curves.new(name,"CURVE");c.dimensions="3D";c.resolution_u=24;c.bevel_depth=radius;c.bevel_resolution=5
    s=c.splines.new("BEZIER");s.bezier_points.add(len(points)-1)
    for p,co in zip(s.bezier_points,points):
        p.co=co;p.handle_left_type="AUTO";p.handle_right_type="AUTO"
    o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);o.data.materials.append(material);return o

def tapered_lock(name, points, radii, material):
    # Dense swept mesh with a rounded, tapered silhouette.
    verts=[];faces=[]; sides=24
    for i,pt in enumerate(points):
        center=Vector(pt)
        tangent=(Vector(points[min(i+1,len(points)-1)])-Vector(points[max(i-1,0)])).normalized()
        u=tangent.cross(Vector((0,0,1)))
        if u.length<.01:u=tangent.cross(Vector((0,1,0)))
        u.normalize();v=tangent.cross(u).normalized()
        for j in range(sides):
            a=2*pi*j/sides
            q=center+radii[i]*(u*cos(a)+v*sin(a));verts.append(tuple(q))
    for i in range(len(points)-1):
        for j in range(sides):
            a=i*sides+j;b=i*sides+(j+1)%sides
            faces.append((a,b,b+sides,a+sides))
    faces.append(tuple(range(sides-1,-1,-1)))
    start=(len(points)-1)*sides;faces.append(tuple(start+j for j in range(sides)))
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
    o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o);finish(o,material,2)
    return o

# Collector plinth: layered stone, machined gold rim, and individual rock facets.
cyl("Display base • stone",(0,.12,0),1.0,.22,rock,128,.07)
bpy.ops.mesh.primitive_torus_add(major_radius=.94,minor_radius=.035,major_segments=128,minor_segments=24,location=(0,.245,0))
finish(bpy.context.object,gold,1).name="Continuous gold base ring"
for i in range(12):
    a=2*pi*i/12
    uv("Rock facet %02d"%i,(.58*cos(a),.30,.58*sin(a)),(.28,.095,.23),rock,32,24,1)

# Wide crouched stance and baggy gi trousers.
for side in (-1,1):
    x=side*.34
    thigh=uv("Orange trouser • thigh",(x,.68,.0),(.34,.38,.34),orange,64,48,2);thigh.rotation_euler[2]=side*.18
    shin=uv("Orange trouser • cuff",(side*.56,.49,.08),(.27,.26,.29),orange,64,48,2)
    # Boot body, cuff, sole, toe and gold trim.
    uv("Boot • blue leather",(side*.58,.31,.23),(.27,.22,.38),blue_hi,64,48,2)
    uv("Boot • rounded toe",(side*.58,.27,.48),(.27,.17,.22),blue_hi,64,48,2)
    uv("Boot • gold cuff",(side*.56,.49,.08),(.28,.075,.30),gold,48,32,1)
    uv("Boot • sole",(side*.58,.16,.31),(.28,.065,.38),black,48,32,1)
    for k in range(3):
        curve("Red boot lace",[(side*.58-.13,.34,.43+k*.055),(side*.58,.37,.48+k*.055),(side*.58+.13,.34,.43+k*.055)],.018,red,12)
    # Trouser folds as raised curved seams.
    for j in range(3):
        curve("Trouser fold",[(x-side*.19,.88-j*.09,.24),(x,.82-j*.09,.32),(x+side*.17,.75-j*.09,.25)],.012,orange_hi,12)

# Torso, undershirt, gi jacket panels, belt and knot.
uv("Torso • navy undershirt",(0,1.12,0),(.43,.48,.31),blue,64,48,2)
uv("Gi jacket • left panel",(-.20,1.18,.08),(.30,.48,.31),orange,64,48,2)
uv("Gi jacket • right panel",(.20,1.18,.08),(.30,.48,.31),orange,64,48,2)
uv("Orange gi • lower hem",(0,.83,.02),(.47,.13,.34),orange,64,40,2)
cyl("Blue belt",(0,.84,.01),.43,.10,blue_hi,96,.045)
uv("Belt knot",(0,.84,.37),(.12,.12,.07),blue_hi,48,32,1)
for side in (-1,1):
    # Arms bend forward into a compact, dynamic pose.
    uv("Sleeve",(side*.48,1.35,.02),(.24,.30,.25),orange,56,40,2).rotation_euler[2]=side*.42
    uv("Forearm",(side*.58,1.08,.24),(.17,.25,.18),skin,56,40,2)
    uv("Wristband",(side*.59,.91,.24),(.19,.09,.19),blue_hi,48,32,1)
    uv("Fist",(side*.59,.78,.28),(.18,.17,.17),skin,56,40,2)
    for j in range(3):
        curve("Finger crease",[(side*.59-.09,.78-j*.045,.42),(side*.59,.75-j*.045,.445),(side*.59+.09,.78-j*.045,.42)],.009,skin_light,10)
# Collar and cloth folds.
curve("Gi collar left",[(0,1.55,.23),(-.13,1.34,.34),(-.03,1.13,.37)],.055,blue_hi)
curve("Gi collar right",[(0,1.55,.23),(.13,1.34,.34),(.03,1.13,.37)],.055,blue_hi)
for side in (-1,1):
    curve("Gi fabric fold",[(side*.12,1.43,.34),(side*.20,1.25,.385),(side*.16,1.08,.37)],.014,orange_hi)

# Oversized head with cheek/jaw volumes and ears.
uv("Head • sculpted face",(0,2.02,.04),(.61,.62,.49),skin,96,72,2)
for side in (-1,1):
    uv("Ear",(side*.57,2.02,.02),(.14,.20,.13),skin,48,32,2)
    uv("Ear inner",(side*.625,2.03,.105),(.055,.105,.025),skin_light,32,24,1)
# Brow ridge and large expressive eyes.
for side in (-1,1):
    uv("Eye white",(side*.205,2.09,.477),(.145,.18,.065),white,64,48,2)
    uv("Iris",(side*.19,2.08,.535),(.072,.105,.025),iris,48,32,2)
    uv("Pupil",(side*.19,2.08,.557),(.035,.065,.014),black,40,28,1)
    uv("Eye glint",(side*.16,2.13,.572),(.022,.028,.012),white,24,16,1)
    curve("Strong eyebrow",[(side*.34,2.31,.47),(side*.21,2.36,.51),(side*.08,2.31,.51)],.045,black)
# Nose, smile, cheek accents and chin.
uv("Nose",(0,1.99,.53),(.055,.07,.045),skin_light,40,28,2)
curve("Mouth",[(-.13,1.84,.49),(0,1.81,.53),(.13,1.84,.49)],.018,black)
for side in (-1,1):
    for j in range(2):
        curve("Cheek line",[(side*.32,1.94-j*.05,.48),(side*.39,1.96-j*.05,.45)],.009,skin_light,10)

# Hair cap, then a fan of individually swept, tapered high-density locks.
uv("Hair cap",(0,2.43,-.015),(.64,.36,.53),hair,96,64,2)
locks=[
 ((-.38,2.55,.22),(-.64,2.86,.13),(-.87,3.18,.02)),
 ((-.20,2.63,.18),(-.35,3.02,.10),(-.43,3.48,-.02)),
 ((-.04,2.66,.12),(-.02,3.08,.08),(.02,3.57,-.04)),
 ((.14,2.63,.16),(.32,3.00,.10),(.51,3.40,-.02)),
 ((.34,2.55,.16),(.65,2.84,.08),(.88,3.16,-.05)),
 ((-.45,2.39,-.08),(-.74,2.55,-.12),(-.98,2.75,-.18)),
 ((.45,2.39,-.08),(.74,2.55,-.12),(.98,2.75,-.18)),
 ((-.28,2.42,-.34),(-.48,2.65,-.42),(-.62,2.91,-.48)),
 ((.28,2.42,-.34),(.48,2.65,-.42),(.62,2.91,-.48)),
 ((-.22,2.59,.34),(-.35,2.82,.48),(-.43,3.03,.53)),
 ((.22,2.59,.34),(.35,2.82,.48),(.43,3.03,.53))]
for i,(a,b,c) in enumerate(locks):
    tapered_lock("Sculpted hair spike %02d"%i,[a,b,c],[.19,.145,.004],hair)
# Four distinct fringe locks frame the face.
for i,(a,b,c) in enumerate([
 ((-.39,2.57,.39),(-.30,2.31,.53),(-.22,2.17,.54)),
 ((-.13,2.63,.44),(-.08,2.35,.57),(-.04,2.18,.57)),
 ((.13,2.63,.44),(.17,2.36,.57),(.22,2.19,.54)),
 ((.37,2.55,.36),(.40,2.34,.49),(.44,2.24,.43))]):
    tapered_lock("Front fringe lock %02d"%i,[a,b,c],[.13,.10,.003],hair)
# Fine specular grooves in the hair.
for a,b,c in locks[1:5]:
    curve("Hair carved highlight",[a,b,c],.009,hair_hi,12)

# Studio setup for preview renders and GLB.
world=bpy.context.scene.world
if world is None: world=bpy.data.worlds.new("Studio world");bpy.context.scene.world=world
world.use_nodes=True;world.node_tree.nodes["Background"].inputs[0].default_value=(.055,.065,.085,1)
world.node_tree.nodes["Background"].inputs[1].default_value=.55
def area(name,loc,power,size,color):
    bpy.ops.object.light_add(type="AREA",location=loc);o=bpy.context.object;o.name=name;o.data.energy=power;o.data.shape="DISK";o.data.size=size;o.data.color=color;o.rotation_euler=(Vector((0,1.5,0))-o.location).to_track_quat("-Z","Y").to_euler()
area("Key softbox",(4,6,6),850,5,(1,.82,.67))
area("Cool fill",(-4,3,4),600,4,(.55,.72,1))
area("Rim light",(0,4,-4),1000,3,(1,.58,.32))
bpy.ops.object.camera_add(location=(4.8,3.0,8.5));cam=bpy.context.object;cam.name="Goku • three-quarter camera";cam.rotation_euler=(Vector((0,1.75,0))-cam.location).to_track_quat("-Z","Y").to_euler();cam.data.lens=55
scene=bpy.context.scene;scene.camera=cam;scene.render.engine="BLENDER_EEVEE_NEXT";scene.eevee.taa_render_samples=64
scene.render.resolution_x=1024;scene.render.resolution_y=1024;scene.render.resolution_percentage=100
scene.render.image_settings.file_format="PNG";scene.render.filepath="//goku-preview.png"
# Apply smooth shading and export the complete model, preserving the studio render setup outside export selection.
bpy.ops.object.select_all(action="DESELECT")
for o in bpy.context.scene.objects:
    if o.type in {"MESH","CURVE"}:o.select_set(True)
bpy.context.view_layer.objects.active=next(o for o in bpy.context.scene.objects if o.type=="MESH")
output_path=os.path.abspath(os.path.join("public","assets","models","goku.glb"))
os.makedirs(os.path.dirname(output_path),exist_ok=True)
bpy.ops.export_scene.gltf(filepath=output_path,export_format="GLB",use_selection=True,export_apply=True,export_yup=True)
if not os.path.isfile(output_path) or os.path.getsize(output_path)<10000:
    raise RuntimeError("GLB export failed or produced an unexpectedly small file: "+output_path)
print("HIGH_POLY_GOKU_EXPORTED",output_path,os.path.getsize(output_path))
