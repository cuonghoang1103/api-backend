# cham.py: run this in Blender's Scripting tab on YOUR scene, then paste the printed line into the lesson page.
import bpy, json, math
out = {'units': 'm', 'parts': [], 'lights': [], 'camera': None}
for o in bpy.context.scene.objects:
    if o.type == 'MESH':
        z = [(o.matrix_world @ v.co).z for v in o.data.vertices]
        out['parts'].append({'name': o.name, 'size': [round(x, 2) for x in o.dimensions], 'low': round(min(z), 2), 'high': round(max(z), 2), 'x': round(o.matrix_world.translation.x, 2), 'y': round(o.matrix_world.translation.y, 2), 'material': o.active_material.name if o.active_material else None, 'bevel': any(m.type == 'BEVEL' for m in o.modifiers)})
    elif o.type == 'LIGHT':
        out['lights'].append({'name': o.name, 'kind': o.data.type, 'power': round(o.data.energy, 2)})
    elif o.type == 'CAMERA':
        out['camera'] = {'lens': round(o.data.lens, 1), 'tilt': round(math.degrees(o.rotation_euler.x), 1)}
line = 'HOUSE ' + json.dumps(out, separators=(',', ':'))
print(line)
bpy.context.window_manager.clipboard = line  # ready to paste into the lesson page
