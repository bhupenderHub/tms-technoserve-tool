"""Build the locally authored V0.5 demonstration mould with Blender 4.3+."""

from math import cos, pi, sin
from pathlib import Path
import sys

import bpy
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)

def finish_material(name, color, metalness, roughness):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    material.diffuse_color = (*color, 1)
    shader = material.node_tree.nodes["Principled BSDF"]
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Metallic"].default_value = metalness
    shader.inputs["Roughness"].default_value = roughness
    return material

steel = finish_material("Brushed tool steel", (.35, .40, .46), .86, .38)
polished = finish_material("Polished machined steel", (.53, .57, .62), .93, .25)
insert = finish_material("Illustrative hardened insert", (.27, .32, .39), .93, .29)
dark = finish_material("Darkened metal", (.09, .125, .17), .82, .48)
bronze = finish_material("Guide bush finish", (.41, .245, .13), .86, .37)
polymer = finish_material("Ivory appliance polymer", (.72, .60, .40), 0, .47)

def cube(name, center, dimensions, material=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=center)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = dimensions
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if material:
        obj.data.materials.append(material)
    return obj

def cylinder(name, center, radius, depth, material=None, vertices=48):
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=vertices, radius=radius, depth=depth, location=center,
    )
    obj = bpy.context.object
    obj.name = name
    if material:
        obj.data.materials.append(material)
    return obj

def cut(obj, cutter):
    bpy.context.view_layer.objects.active = obj
    modifier = obj.modifiers.new("Machined pocket", "BOOLEAN")
    modifier.operation = "DIFFERENCE"
    modifier.object = cutter
    bpy.ops.object.modifier_apply(modifier=modifier.name)
    bpy.data.objects.remove(cutter, do_unlink=True)

def bevel(obj, width=.027, smooth=False):
    modifier = obj.modifiers.new("Machined bevel", "BEVEL")
    modifier.width = width
    modifier.segments = 2
    modifier.harden_normals = True
    if smooth:
        for face in obj.data.polygons:
            face.use_smooth = len(face.vertices) == 4
    modifier = obj.modifiers.new("Face weighted normals", "WEIGHTED_NORMAL")
    modifier.keep_sharp = True
    return obj

guides = [(-1.64, -1.27), (-1.64, 1.27), (1.64, -1.27), (1.64, 1.27)]
pins = [(-.54, -.52), (.54, -.52), (-.54, .52), (.54, .52), (0, -.84), (0, .84)]
fasteners = [(-1.5, 0), (1.5, 0), (0, -1.35), (0, 1.35)]

def bore(obj, x, y, z, radius, height, vertices=32):
    cut(obj, cylinder("Bore cutter", (x, y, z), radius, height, vertices=vertices))

def plate(name, z, width, length, thickness, material=steel):
    return cube(name, (0, 0, z), (width, length, thickness), material)

def sleeve(name, x, y, z, radius, inner, height, material):
    obj = cylinder(name, (x, y, z), radius, height, material)
    bore(obj, x, y, z, inner, height + .12, 48)
    return bevel(obj, .011, True)

def bolt(x, y, z, radius=.114):
    head = cylinder("Socket head fastener", (x, y, z), radius, .061, dark, 24)
    bore(head, x, y, z + .026, radius * .48, .052, 6)
    bevel(head, .008, True)

def layer(name, z, make):
    before = set(bpy.data.objects)
    make(z)
    parts = sorted(set(bpy.data.objects) - before, key=lambda obj: obj.name)
    bpy.ops.object.select_all(action="DESELECT")
    for obj in parts:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    # Bake modifiers before joining so each mesh retains its machined edges.
    bpy.ops.object.convert(target="MESH")
    bpy.ops.object.join()
    obj = bpy.context.object
    obj.name = name
    bpy.context.scene.cursor.location = (0, 0, z)
    bpy.ops.object.origin_set(type="ORIGIN_CURSOR")

def fixed_clamp(z):
    obj = plate("Fixed plate", z, 4.20, 3.54, .30)
    bore(obj, 0, 0, z, .34, .52, 48)
    for x, y in guides:
        bore(obj, x, y, z, .14, .53)
        bore(obj, x, y, z + .12, .205, .12)
    for x, y in fasteners:
        bore(obj, x, y, z + .137, .144, .095)
        bolt(x, y, z + .135)
    bevel(obj, .045)

def locating_ring(z):
    sleeve("Locating ring", 0, 0, z, .52, .322, .12, polished)
    sleeve("Register shoulder", 0, 0, z - .065, .42, .318, .055, steel)

def sprue(z):
    obj = cylinder("Sprue bushing", (0, 0, z), .215, .39, polished)
    bore(obj, 0, 0, z, .055, .52)
    bore(obj, 0, 0, z + .17, .122, .13)
    bevel(obj, .018, True)

def cavity_plate(z):
    obj = plate("Cavity carrier", z, 3.87, 3.18, .55)
    bore(obj, 0, 0, z, 1.23, .8, 64)
    for x, y in guides:
        bore(obj, x, y, z, .177, .78)
    for x in (-1, 1):
        bore(obj, x * 1.88, 0, z, .071, .65)
    bevel(obj, .027)

def cavity_insert(z):
    obj = cylinder("Cavity insert", (0, 0, z), 1.21, .48, insert, 64)
    bore(obj, 0, 0, z - .23, 1.085, .34, 64)
    bore(obj, 0, 0, z - .13, .913, .24, 64)
    bore(obj, 0, 0, z, .065, .62)
    bevel(obj, .013, True)

def bushes(z):
    for x, y in guides:
        sleeve("Guide bush", x, y, z, .172, .114, .43, bronze)
        sleeve("Guide bush lip", x, y, z - .231, .211, .111, .048, bronze)

def core_plate(z):
    obj = plate("Moving core carrier", z, 3.89, 3.19, .39, dark)
    for x, y in pins:
        bore(obj, x, y, z, .052, .53, 20)
    for x, y in guides:
        bore(obj, x, y, z + .17, .145, .106)
    bevel(obj, .043)

def core_insert(z):
    for radius, depth, offset in [(1.08, .14, -.105), (.995, .095, -.007), (.887, .090, .083)]:
        obj = cylinder("Stepped core", (0, 0, z + offset), radius, depth, polished, 64)
        for x, y in pins:
            bore(obj, x, y, z + offset, .048, depth + .10, 20)
        bevel(obj, .017, True)
    sleeve("Core centre detail", 0, 0, z + .126, .285, .16, .048, polished)

def pillars(z):
    for x, y in guides:
        bevel(cylinder("Guide shoulder", (x, y, z - .202), .15, .115, dark), .013, True)
        bevel(cylinder("Guide pillar", (x, y, z + .109), .105, .65, polished), .027, True)

def ejector_plate(z):
    for offset, width, height, material in [(0, 2.85, .16, dark), (.108, 2.74, .10, steel)]:
        obj = plate("Ejector carrier and retainer", z + offset, width, 2.25, height, material)
        for x, y in pins:
            bore(obj, x, y, z + offset, .045, height + .10, 20)
        bevel(obj, .026)

def ejector_pins(z):
    for x, y in pins:
        bevel(cylinder("Ejector pin", (x, y, z), .041, .89, polished, 24), .007, True)
        bevel(cylinder("Retained pin head", (x, y, z - .421), .078, .057, dark, 24), .009, True)

def spacers(z):
    for x in (-1.55, 1.55):
        obj = cube("Spacer block", (x, 0, z), (.54, 3.18, .665), dark)
        for y in (-1.02, 1.02):
            bore(obj, x, y, z + .309, .123, .102)
            bolt(x, y, z + .316, .098)
        bevel(obj, .033)

def moving_clamp(z):
    obj = plate("Moving clamping plate", z, 4.16, 3.53, .285)
    for x, y in fasteners:
        bore(obj, x, y, z, .136, .47)
    bore(obj, 0, 0, z, .30, .49, 48)
    bevel(obj, .046)

def housing(z):
    obj = cylinder("Moulded appliance shell", (0, 0, z), 1.055, .28, polymer, 64)
    bore(obj, 0, 0, z + .13, .962, .31, 64)
    bore(obj, 0, 0, z, .237, .5, 40)
    bevel(obj, .015, True)
    sleeve("Centre boss", 0, 0, z + .028, .315, .237, .18, polymer)
    for index in range(6):
        angle = index * pi / 3
        direction = Vector((cos(angle), sin(angle)))
        x, y = direction * .68
        rib = cube("Moulded rib", (x, y, z - .014), (.55, .061, .105), polymer)
        rib.rotation_euler.z = angle
        bevel(rib, .012)
        x, y = direction * .742
        sleeve("Moulded boss", x, y, z + .008, .113, .046, .153, polymer)

for name, z, builder in [
    ("FixedClamp", .90, fixed_clamp), ("LocatingRing", 1.107, locating_ring),
    ("SprueBushing", .68, sprue), ("CavityPlate", .46, cavity_plate),
    ("CavityInsert", .466, cavity_insert), ("GuideBushes", .434, bushes),
    ("CorePlate", -.239, core_plate), ("CoreInsert", .042, core_insert),
    ("GuidePillars", -.05, pillars), ("EjectorPlate", -1.06, ejector_plate),
    ("EjectorPins", -.62, ejector_pins), ("SpacerBlocks", -.784, spacers),
    ("MovingClamp", -1.263, moving_clamp), ("PlasticHousing", .12, housing),
]:
    layer(name, z, builder)

target = Path(sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else "public/engineering/tms-concept.glb")
target.parent.mkdir(parents=True, exist_ok=True)
for obj in bpy.context.scene.objects:
    obj.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(target.resolve()), export_format="GLB", export_cameras=False, export_lights=False)
