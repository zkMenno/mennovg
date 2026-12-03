"""
Repeatable Blender 4.0 headless script that sculpts smooth, stylized Studio Ghibli / Solarpunk
hero `.glb` models for menno.vg and exports them into `src/assets/models/`.

Run with:
    blender --background --python scripts/blender/build_hero_assets.py
"""

import math
import os
import bpy

OUT_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "..", "src", "assets", "models")
)
os.makedirs(OUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, hex_color, roughness=0.78, metallic=0.0, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    r = int(hex_color[1:3], 16) / 255.0
    g = int(hex_color[3:5], 16) / 255.0
    b = int(hex_color[5:7], 16) / 255.0
    # sRGB to linear
    lin = tuple(((c + 0.055) / 1.055) ** 2.4 if c > 0.04045 else c / 12.92 for c in (r, g, b))
    bsdf.inputs["Base Color"].default_value = (*lin, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if emission:
        er = int(emission[1:3], 16) / 255.0
        eg = int(emission[3:5], 16) / 255.0
        eb = int(emission[5:7], 16) / 255.0
        elin = tuple(((c + 0.055) / 1.055) ** 2.4 if c > 0.04045 else c / 12.92 for c in (er, eg, eb))
        bsdf.inputs["Emission Color"].default_value = (*elin, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def shade_smooth(obj):
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.shade_smooth()
    obj.select_set(False)


def add_subsurf(obj, levels=2):
    mod = obj.modifiers.new(name="Subsurf", type="SUBSURF")
    mod.levels = levels
    mod.render_levels = levels


def add_bevel(obj, width=0.04, segments=3):
    mod = obj.modifiers.new(name="Bevel", type="BEVEL")
    mod.width = width
    mod.segments = segments


def build_dog():
    """
    Smooth, cozy stylized golden retriever / shepherd mix.
    Coordinate convention in Three.js after glTF export (+Y up, +Z forward):
      - Blender +Z -> glTF +Y (up)
      - Blender -Y -> glTF +Z (forward)
    We keep the wagging tail as a separate object named `Tail` pivoted at the rump so
    Three.js can wag it smoothly while rolling the whole body for belly rubs!
    """
    clear_scene()

    coat_main = make_mat("DogCoat", "#d8a45c", roughness=0.84)
    coat_cream = make_mat("DogCream", "#f3dcb0", roughness=0.86)
    coat_ear = make_mat("DogEar", "#b37c3b", roughness=0.84)
    nose_mat = make_mat("DogNose", "#2b211a", roughness=0.32)
    eye_mat = make_mat("DogEye", "#1f1814", roughness=0.18)
    collar_mat = make_mat("DogCollar", "#b8503c", roughness=0.65)
    tag_mat = make_mat("DogTag", "#e8c060", roughness=0.28, metallic=0.75)

    # Torso (elongated organic capsule along Y in Blender -> Z in Three.js)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=14, radius=1.0, location=(0, 0.0, 0.30))
    torso = bpy.context.active_object
    torso.name = "Torso"
    torso.scale = (0.20, 0.34, 0.17)
    torso.data.materials.append(coat_main)
    shade_smooth(torso)

    # Warm fluffy chest ruff
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=12, radius=1.0, location=(0, -0.24, 0.33))
    chest = bpy.context.active_object
    chest.name = "Chest"
    chest.scale = (0.17, 0.16, 0.16)
    chest.data.materials.append(coat_cream)
    shade_smooth(chest)

    # Neck
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.11, depth=0.20, location=(0, -0.28, 0.43))
    neck = bpy.context.active_object
    neck.name = "Neck"
    neck.rotation_euler = (math.radians(24), 0, 0)
    neck.data.materials.append(coat_main)
    shade_smooth(neck)

    # Red collar + brass tag
    bpy.ops.mesh.primitive_torus_add(
        major_radius=0.125, minor_radius=0.024, major_segments=20, minor_segments=10, location=(0, -0.29, 0.43)
    )
    collar = bpy.context.active_object
    collar.name = "Collar"
    collar.rotation_euler = (math.radians(26), 0, 0)
    collar.data.materials.append(collar_mat)
    shade_smooth(collar)

    bpy.ops.mesh.primitive_cylinder_add(vertices=14, radius=0.026, depth=0.012, location=(0, -0.42, 0.37))
    tag = bpy.context.active_object
    tag.name = "CollarTag"
    tag.rotation_euler = (math.radians(78), 0, 0)
    tag.data.materials.append(tag_mat)
    shade_smooth(tag)

    # Rounded head
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=14, radius=0.165, location=(0, -0.34, 0.55))
    head = bpy.context.active_object
    head.name = "Head"
    head.scale = (1.02, 1.08, 0.96)
    head.data.materials.append(coat_main)
    shade_smooth(head)

    # Soft cream snout
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=12, radius=0.095, location=(0, -0.49, 0.51))
    snout = bpy.context.active_object
    snout.name = "Snout"
    snout.scale = (0.86, 1.15, 0.78)
    snout.data.materials.append(coat_cream)
    shade_smooth(snout)

    # Glossy button nose
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.036, location=(0, -0.585, 0.535))
    nose = bpy.context.active_object
    nose.name = "Nose"
    nose.scale = (1.15, 0.85, 0.85)
    nose.data.materials.append(nose_mat)
    shade_smooth(nose)

    # Expressive dark eyes
    for side in (-1, 1):
        bpy.ops.mesh.primitive_uv_sphere_add(
            segments=12, ring_count=8, radius=0.024, location=(side * 0.078, -0.47, 0.585)
        )
        eye = bpy.context.active_object
        eye.name = f"Eye_{'L' if side < 0 else 'R'}"
        eye.data.materials.append(eye_mat)
        shade_smooth(eye)

    # Floppy golden retriever ears
    for side in (-1, 1):
        bpy.ops.mesh.primitive_uv_sphere_add(
            segments=14, ring_count=10, radius=0.10, location=(side * 0.165, -0.31, 0.50)
        )
        ear = bpy.context.active_object
        ear.name = f"Ear_{'L' if side < 0 else 'R'}"
        ear.scale = (0.42, 0.72, 1.28)
        ear.rotation_euler = (math.radians(8), side * math.radians(-18), side * math.radians(10))
        ear.data.materials.append(coat_ear)
        shade_smooth(ear)

    # Four cozy legs + rounded paws
    legs = [
        (-0.12, -0.20, "FrontL"),
        (0.12, -0.20, "FrontR"),
        (-0.12, 0.21, "BackL"),
        (0.12, 0.21, "BackR"),
    ]
    for lx, ly, label in legs:
        bpy.ops.mesh.primitive_cylinder_add(vertices=14, radius=0.052, depth=0.24, location=(lx, ly, 0.14))
        leg = bpy.context.active_object
        leg.name = f"Leg_{label}"
        leg.data.materials.append(coat_main)
        shade_smooth(leg)

        bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.056, location=(lx, ly - 0.02, 0.042))
        paw = bpy.context.active_object
        paw.name = f"Paw_{label}"
        paw.scale = (1.0, 1.25, 0.72)
        paw.data.materials.append(coat_cream)
        shade_smooth(paw)

    # Separate wagging tail pivoted at rump (0, 0.30, 0.34)
    bpy.ops.mesh.primitive_cone_add(vertices=14, radius1=0.055, radius2=0.018, depth=0.34, location=(0, 0.44, 0.44))
    tail = bpy.context.active_object
    tail.name = "Tail"
    tail.rotation_euler = (math.radians(-42), 0, 0)
    tail.data.materials.append(coat_cream)
    shade_smooth(tail)
    # Set Tail origin to rump pivot (0, 0.30, 0.34)
    bpy.context.scene.cursor.location = (0, 0.30, 0.34)
    bpy.context.view_layer.objects.active = tail
    tail.select_set(True)
    bpy.ops.object.origin_set(type="ORIGIN_CURSOR")
    tail.select_set(False)

    out_path = os.path.join(OUT_DIR, "dog.glb")
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        export_apply=True,
        export_materials="EXPORT",
    )
    print(f"Exported {out_path} ({os.path.getsize(out_path)} bytes)")


def build_ev():
    """
    Sleek, beveled Solarpunk compact EV hatchback (fits the carport footprint:
    width ~1.72, height ~1.36, length ~3.35, resting cleanly on y = 0).
    """
    clear_scene()

    body_mat = make_mat("EVBody", "#5a8f86", roughness=0.32, metallic=0.18)
    roof_mat = make_mat("EVRoof", "#2b333a", roughness=0.22, metallic=0.35)
    glass_mat = make_mat("EVGlass", "#c7e2ee", roughness=0.08, metallic=0.15)
    trim_mat = make_mat("EVTrim", "#262a2e", roughness=0.68, metallic=0.1)
    tire_mat = make_mat("EVTire", "#242527", roughness=0.82)
    rim_mat = make_mat("EVRim", "#d8dde2", roughness=0.26, metallic=0.72)
    headlight_mat = make_mat("EVHeadlight", "#fff6d8", roughness=0.1, emission="#fff2c2", emission_strength=2.2)
    taillight_mat = make_mat("EVTaillight", "#e85042", roughness=0.15, emission="#ff4b3a", emission_strength=1.8)

    # Lower sculpted chassis (Blender Y is car length: -Y = front, +Y = rear)
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0, 0.56))
    body = bpy.context.active_object
    body.name = "EV_Body"
    body.scale = (1.68, 3.28, 0.56)
    bpy.ops.object.transform_apply(scale=True)
    add_bevel(body, width=0.14, segments=4)
    add_subsurf(body, levels=1)
    body.data.materials.append(body_mat)
    shade_smooth(body)

    # Dark lower rocker skirt / bumper trim
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0, 0.27))
    skirt = bpy.context.active_object
    skirt.name = "EV_Skirt"
    skirt.scale = (1.64, 3.22, 0.14)
    bpy.ops.object.transform_apply(scale=True)
    add_bevel(skirt, width=0.05, segments=3)
    skirt.data.materials.append(trim_mat)
    shade_smooth(skirt)

    # Aerodynamic glass cabin greenhouse
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0.16, 1.02))
    cabin = bpy.context.active_object
    cabin.name = "EV_Cabin"
    cabin.scale = (1.42, 1.88, 0.50)
    bpy.ops.object.transform_apply(scale=True)
    # Taper top slightly for sleek hatchback profile
    for v in cabin.data.vertices:
        if v.co.z > 0:
            v.co.x *= 0.84
            if v.co.y < 0:
                v.co.y *= 0.70  # raked windshield
            else:
                v.co.y *= 0.84  # sleek hatchback rear
    add_bevel(cabin, width=0.10, segments=3)
    add_subsurf(cabin, levels=1)
    cabin.data.materials.append(glass_mat)
    shade_smooth(cabin)

    # Floating panoramic dark roof cap
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0.24, 1.25))
    roof = bpy.context.active_object
    roof.name = "EV_Roof"
    roof.scale = (1.16, 1.38, 0.08)
    bpy.ops.object.transform_apply(scale=True)
    add_bevel(roof, width=0.035, segments=3)
    roof.data.materials.append(roof_mat)
    shade_smooth(roof)

    # Sleek LED headlight bar (front is -Y in Blender -> +Z in Three.js)
    for side in (-1, 1):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(side * 0.56, -1.61, 0.62))
        hl = bpy.context.active_object
        hl.name = f"EV_Headlight_{'L' if side < 0 else 'R'}"
        hl.scale = (0.34, 0.08, 0.10)
        bpy.ops.object.transform_apply(scale=True)
        add_bevel(hl, width=0.03, segments=2)
        hl.data.materials.append(headlight_mat)
        shade_smooth(hl)

    # Full-width glowing rear tail light bar (+Y in Blender -> -Z in Three.js)
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 1.62, 0.68))
    tl = bpy.context.active_object
    tl.name = "EV_TailLight"
    tl.scale = (1.36, 0.07, 0.08)
    bpy.ops.object.transform_apply(scale=True)
    add_bevel(tl, width=0.025, segments=2)
    tl.data.materials.append(taillight_mat)
    shade_smooth(tl)

    # Side mirrors
    for side in (-1, 1):
        bpy.ops.mesh.primitive_uv_sphere_add(
            segments=12, ring_count=8, radius=0.08, location=(side * 0.86, -0.45, 0.88)
        )
        mir = bpy.context.active_object
        mir.name = f"EV_Mirror_{'L' if side < 0 else 'R'}"
        mir.scale = (1.15, 0.85, 0.68)
        mir.data.materials.append(body_mat)
        shade_smooth(mir)

    # Four sculpted wheels (tires + recessed alloy rims)
    wheel_positions = [
        (-0.82, -1.00, "FL"),
        (0.82, -1.00, "FR"),
        (-0.82, 1.00, "RL"),
        (0.82, 1.00, "RR"),
    ]
    for wx, wy, label in wheel_positions:
        bpy.ops.mesh.primitive_cylinder_add(
            vertices=24, radius=0.30, depth=0.20, location=(wx, wy, 0.30), rotation=(0, math.pi / 2, 0)
        )
        tire = bpy.context.active_object
        tire.name = f"EV_Tire_{label}"
        add_bevel(tire, width=0.04, segments=2)
        tire.data.materials.append(tire_mat)
        shade_smooth(tire)

        bpy.ops.mesh.primitive_cylinder_add(
            vertices=20, radius=0.19, depth=0.215, location=(wx, wy, 0.30), rotation=(0, math.pi / 2, 0)
        )
        rim = bpy.context.active_object
        rim.name = f"EV_Rim_{label}"
        rim.data.materials.append(rim_mat)
        shade_smooth(rim)

    out_path = os.path.join(OUT_DIR, "ev.glb")
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        export_apply=True,
        export_materials="EXPORT",
    )
    print(f"Exported {out_path} ({os.path.getsize(out_path)} bytes)")


if __name__ == "__main__":
    build_dog()
    build_ev()
