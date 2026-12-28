# nha.py: a small house in five steps. Open Blender > Scripting > Open > Run.
# Each step is a function, so you can run up to the step you are on: change LAST below.
import bpy, bmesh, math
LAST = 5

def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def box(name, size, place, turn=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=place, rotation=turn)
    o = bpy.context.object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return o

# Step 1: one box becomes the walls. The box sits ON the ground, so its centre is half its height.
def step_1():
    box('Walls', (4, 3, 2.2), (0, 0, 1.1))

# Step 2: cut the top in half and lift the middle edge, then lay two roof slabs that hang over the walls.
def step_2():
    walls = bpy.data.objects['Walls']
    bm = bmesh.new()
    bm.from_mesh(walls.data)
    cut = [e for e in bm.edges if abs(e.verts[0].co.x - e.verts[1].co.x) < 0.01 and abs(e.verts[0].co.y - e.verts[1].co.y) > 1]
    bmesh.ops.subdivide_edges(bm, edges=cut, cuts=1)
    for v in bm.verts:
        if abs(v.co.y) < 0.01 and v.co.z > 1:
            v.co.z += 1.5
    bm.to_mesh(walls.data)
    bm.free()
    slope = math.atan2(1.5, 1.5)
    for name, side in (('Roof front', -1), ('Roof back', 1)):
        half = math.hypot(1.5, 1.5) + 0.4
        middle = half / 2
        box(name, (4.7, half, 0.16), (0, side * (middle * math.cos(slope) - 0.02), 3.7 - middle * math.sin(slope) + 0.09), (-side * slope, 0, 0))
    box('Roof ridge', (4.8, 0.3, 0.3), (0, 0, 3.75), (slope, 0, 0))

# Step 3: small parts give the house its scale. A door is about as tall as a person.
def step_3():
    box('Door', (0.8, 0.12, 1.5), (-0.9, -1.52, 0.75))
    box('Step', (1.2, 0.5, 0.12), (-0.9, -1.75, 0.06))
    for i, x in enumerate((0.45, 1.35)):
        box(f'Window {i + 1}', (0.62, 0.1, 0.72), (x, -1.52, 1.25))
        box(f'Sill {i + 1}', (0.78, 0.2, 0.07), (x, -1.56, 0.86))
    box('Chimney', (0.45, 0.45, 1.3), (1.2, 0.55, 3.5))
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=4.2, depth=0.2, location=(0, 0, -0.1))
    bpy.context.object.name = 'Ground'
    for i, (x, y, h) in enumerate(((-2.9, -1.3, 2.1), (3.0, 0.9, 1.8), (2.75, -1.6, 0.9))):
        if h > 1:
            bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.12, depth=h * 0.5, location=(x, y, h * 0.25))
            bpy.context.object.name = f'Trunk {i + 1}'
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=h * 0.38, location=(x, y, h * 0.72 if h > 1 else h * 0.3))
        bpy.context.object.name = f'Leaves {i + 1}'

COLOURS = {'Walls': 'F3E6D2', 'Roof': 'B4573B', 'Door': '2F6B66', 'Step': 'CDBFA8', 'Window': 'F2C063', 'Sill': 'FFFFFF', 'Chimney': '9A8472', 'Ground': '9DB57C', 'Trunk': '7A5A42', 'Leaves': '5E8C5A'}

def linear(code):
    # A hex colour is written for screens; Blender mixes light in linear values.
    parts = [int(code[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in parts] + [1]

# Step 4: one simple material per kind of part, plus a tiny bevel so edges can catch light.
def step_4():
    for kind, code in COLOURS.items():
        m = bpy.data.materials.new(kind)
        m.use_nodes = True
        shader = m.node_tree.nodes['Principled BSDF']
        shader.inputs['Base Color'].default_value = linear(code)
        shader.inputs['Roughness'].default_value = 0.75
        if kind == 'Window':
            shader.inputs['Emission Color'].default_value = linear(code)
            shader.inputs['Emission Strength'].default_value = 0.35
        for o in bpy.data.objects:
            if o.type == 'MESH' and o.name.split(' ')[0] == kind:
                o.data.materials.append(m)
                if kind not in ('Ground', 'Leaves', 'Trunk'):
                    b = o.modifiers.new('Soft edge', 'BEVEL')
                    b.width = 0.03
                    b.segments = 3
                else:
                    for p in o.data.polygons:
                        p.use_smooth = kind != 'Ground'

# Step 5: a warm sun from the upper left, a dim blue sky to fill the shadow, and a long lens from the corner.
def step_5():
    sun = bpy.data.objects.new('Sun', bpy.data.lights.new('Sun', 'SUN'))
    sun.data.energy = 3.2
    sun.data.angle = math.radians(6)
    sun.data.color = (1, 0.93, 0.82)
    sun.rotation_euler = (math.radians(48), 0, math.radians(-38))
    world = bpy.data.worlds.new('Sky')
    world.use_nodes = True
    world.node_tree.nodes['Background'].inputs['Color'].default_value = (0.62, 0.74, 0.95, 1)
    world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.55
    bpy.context.scene.world = world
    eye = bpy.data.objects.new('Camera', bpy.data.cameras.new('Camera'))
    eye.data.lens = 85
    eye.location = (13.5, -17.5, 10.5)
    eye.rotation_euler = (math.radians(66.5), 0, math.radians(37.6))
    for o in (sun, eye):
        bpy.context.scene.collection.objects.link(o)
    bpy.context.scene.camera = eye

STEPS = [step_1, step_2, step_3, step_4, step_5]
if __name__ == '__main__':
    clear()
    for step in STEPS[:LAST]:
        step()
