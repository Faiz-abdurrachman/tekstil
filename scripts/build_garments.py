"""
REKA KAIN — Parametric Tailored 3D Garment Generator v5 (Blender 5.2+ LTS)
Anatomic Horizontal-Slope Tailored Shoulder Yoke + Tangent Set-In Sleeve Cap Edition.

Generates 4 tailored, UV-clean GLB garment models with uniform vertical grainline UV
and standard material slots:
  - mat_batik_body         (front-left & back panels)
  - mat_batik_body_right   (front-right panel — enables live real-time Sanggit alignment toggle!)
  - mat_batik_sleeves      (sleeves — switchable to solid combo fabric!)
  - mat_batik_collar_cuff  (collar, cuffs, lapel trim — switchable to solid combo fabric!)
  - mat_trim               (buttons, subtle accents)

Run:
  blender --background --python scripts/build_garments.py
"""

import math
import os
import bpy
import bmesh
from mathutils import Matrix, Vector

OUT_DIR = os.path.abspath("public/models")
PREVIEW_DIR = os.path.abspath(".playwright-mcp/model-previews")
SAMPLE_TEX = os.path.abspath("public/samples/wahyu-tumurun.jpg")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(PREVIEW_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_material(name, base_color, roughness=0.84, metallic=0.0):
    mat = bpy.data.materials.new(name=name)
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (*base_color, 1.0)
        bsdf.inputs["Roughness"].default_value = roughness
        bsdf.inputs["Metallic"].default_value = metallic
    return mat


def create_standard_materials():
    return {
        "body": make_material("mat_batik_body", (0.85, 0.78, 0.68), roughness=0.84),
        "body_right": make_material("mat_batik_body_right", (0.85, 0.78, 0.68), roughness=0.84),
        "sleeves": make_material("mat_batik_sleeves", (0.83, 0.76, 0.66), roughness=0.84),
        "collar_cuff": make_material("mat_batik_collar_cuff", (0.80, 0.72, 0.62), roughness=0.86),
        "trim": make_material("mat_trim", (0.16, 0.11, 0.08), roughness=0.42, metallic=0.06),
    }


def smooth_and_solidify(obj, thickness=0.0040, subdiv=0):
    for poly in obj.data.polygons:
        poly.use_smooth = True
    if thickness > 0:
        sol = obj.modifiers.new("Solidify", "SOLIDIFY")
        sol.thickness = thickness
        sol.offset = -1.0
        sol.use_even_offset = True
    if subdiv > 0:
        sub = obj.modifiers.new("Subsurf", "SUBSURF")
        sub.levels = subdiv
        sub.render_levels = subdiv
    bpy.context.view_layer.objects.active = obj
    for mod in list(obj.modifiers):
        bpy.ops.object.modifier_apply(modifier=mod.name)


def lerp(a, b, t):
    return a + (b - a) * t


def eval_profile(profile, t):
    if t <= profile[0][0]:
        return profile[0][1], profile[0][2]
    for i in range(len(profile) - 1):
        t0, rx0, ry0 = profile[i]
        t1, rx1, ry1 = profile[i + 1]
        if t <= t1:
            u = (t - t0) / max(1e-6, (t1 - t0))
            u_s = u * u * (3.0 - 2.0 * u)
            return lerp(rx0, rx1, u_s), lerp(ry0, ry1, u_s)
    return profile[-1][1], profile[-1][2]


def build_torso_panel(
    name,
    mat,
    z_bottom,
    z_top,
    profile,
    theta_start,
    theta_end,
    uv_mode="front",
    uv_scale=1.16,
    n_u=18,
    n_v=28,
    hem_ripple=0.007,
    neck_dip_front=0.032,
    shoulder_drop=0.018,
    open_front_v_gap=0.0,
    thickness=0.0040,
):
    """
    Builds an anatomically tailored torso panel:
    - Full natural chest/armscye width up to tv ~ 0.90 (no steep bottle-neck cone!)
    - Real gentle 15-deg shoulder yoke slope across tv = 0.90..1.00 from outer shoulder to collar rim.
    """
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    grid = []
    for iv in range(n_v + 1):
        tv = iv / n_v
        z_base = lerp(z_bottom, z_top, tv)
        rx, ry = eval_profile(profile, tv)
        row = []
        for iu in range(n_u + 1):
            tu = iu / n_u
            theta = lerp(theta_start, theta_end, tu)

            ripple_amp = hem_ripple * ((1.0 - tv) ** 1.8)
            ripple = ripple_amp * math.sin(theta * 6.0 + 0.4)

            front_factor = max(0.0, -math.sin(theta))
            chest_bump = 0.014 * front_factor * math.exp(-((tv - 0.64) ** 2) / 0.036)

            r_x = rx + ripple
            r_y = ry + ripple + chest_bump

            x = r_x * math.cos(theta)
            y = r_y * math.sin(theta)

            z = z_base
            if tv > 0.80:
                top_w = ((tv - 0.80) / 0.20) ** 1.4
                side_factor = abs(math.cos(theta))
                # Gentle natural outer-shoulder curve
                z -= shoulder_drop * (side_factor ** 1.5) * top_w
                # Clean front neckline dip
                if front_factor > 0.06:
                    z -= neck_dip_front * (front_factor ** 2.0) * (top_w ** 1.25)
                # Subtle back neckline dip
                back_factor = max(0.0, math.sin(theta))
                if back_factor > 0.30:
                    z -= 0.008 * (back_factor ** 2.0) * top_w

            if open_front_v_gap > 0.0 and front_factor > 0.55:
                gap_shift = open_front_v_gap * (0.35 + 0.65 * (1.0 - tv))
                if x >= 0:
                    x += gap_shift
                else:
                    x -= gap_shift

            v = bm.verts.new((x, y, z))
            row.append((v, x, y, z))
        grid.append(row)

    bm.verts.ensure_lookup_table()
    for iv in range(n_v):
        for iu in range(n_u):
            v00 = grid[iv][iu]
            v10 = grid[iv][iu + 1]
            v11 = grid[iv + 1][iu + 1]
            v01 = grid[iv + 1][iu]
            try:
                f = bm.faces.new((v00[0], v10[0], v11[0], v01[0]))
                for loop in f.loops:
                    co = loop.vert.co
                    if uv_mode == "front":
                        u_coord = 0.5 + co.x * uv_scale
                        v_coord = (co.z - z_bottom) * uv_scale
                    else:
                        u_coord = 0.5 - co.x * uv_scale
                        v_coord = (co.z - z_bottom) * uv_scale
                    loop[uv_layer].uv = (u_coord, v_coord)
            except ValueError:
                pass

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    obj.data.materials.append(mat)
    bpy.context.collection.objects.link(obj)
    smooth_and_solidify(obj, thickness=thickness, subdiv=1)
    return obj


def build_sleeve(
    name,
    mat,
    side=1,
    shoulder_pos=(0.184, -0.004, 0.628),
    length=0.55,
    angle_deg=14.5,
    r_shoulder=(0.074, 0.070),
    r_cuff=(0.049, 0.045),
    flare_end=False,
    tuck_shoulder=True,
    uv_scale=1.16,
    n_ring=36,
    n_len=36,
    thickness=0.0036,
):
    """
    Builds a set-in tailored sleeve using a fixed physical 9.5 cm ellipsoidal shoulder cap
    mathematically matched to the torso's outer shoulder seam so short, 3/4, and long sleeves
    all flow seamlessly from collar -> shoulder yoke -> outer deltoid -> arm with ZERO step!
    """
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    sx, sy, sz = shoulder_pos[0] * side, shoulder_pos[1], shoulder_pos[2]
    ang = math.radians(angle_deg)
    dir_v = Vector((math.sin(ang) * side, -0.036, -math.cos(ang))).normalized()

    ref = Vector((0.0, 1.0, 0.0))
    u_axis = dir_v.cross(ref).normalized()
    v_axis = u_axis.cross(dir_v).normalized()
    if u_axis.z < 0:
        u_axis = -u_axis

    dome_len_m = 0.095  # Consistent physical deltoid cap across short/3-4/long sleeves
    dome_zone = min(0.42, dome_len_m / max(0.15, length))

    rings = []
    for il in range(n_len + 1):
        t = il / n_len

        if tuck_shoulder:
            if t < dome_zone:
                u = t / dome_zone  # 0 at inner shoulder seam -> 1 at outer deltoid
                # Quarter-ellipsoid shoulder dome seamlessly enclosing the shoulder corner
                cap_scale = 0.18 + 0.82 * math.sqrt(max(0.0, 1.0 - (1.0 - u) ** 2))
                ease = (1.0 - u) ** 1.45
                # Sweep inward & upward along the exact 16-deg shoulder yoke slope
                inward_x = -0.052 * side * ease
                slope_lift_z = 0.022 * ease
                center = Vector((sx + inward_x, sy, sz + slope_lift_z)) + dir_v * (length * t)
            else:
                cap_scale = 1.0
                center = Vector((sx, sy, sz)) + dir_v * (length * t)
        else:
            center = Vector((sx, sy, sz)) + dir_v * (length * t)
            cap_scale = 1.0

        t_arm = max(0.0, (t - dome_zone * 0.65) / max(0.1, 1.0 - dome_zone * 0.65)) if tuck_shoulder else t
        if flare_end:
            rx = lerp(r_shoulder[0], r_cuff[0], t_arm) * (1.0 + 0.12 * (t_arm ** 2)) * cap_scale
            ry = lerp(r_shoulder[1], r_cuff[1], t_arm) * (1.0 + 0.12 * (t_arm ** 2)) * cap_scale
        else:
            rx = lerp(r_shoulder[0], r_cuff[0], t_arm ** 0.85) * cap_scale
            ry = lerp(r_shoulder[1], r_cuff[1], t_arm ** 0.85) * cap_scale

        ring = []
        for ir in range(n_ring):
            theta = (2.0 * math.pi * ir) / n_ring
            cos_t = math.cos(theta)
            sin_t = math.sin(theta)
            radial = u_axis * (rx * cos_t) + v_axis * (ry * sin_t)
            pt = center + radial
            v = bm.verts.new(pt)
            ring.append((v, theta, t))
        rings.append(ring)

    bm.verts.ensure_lookup_table()
    circumference = 2.0 * math.pi * ((r_shoulder[0] + r_cuff[0]) * 0.5)

    for il in range(n_len):
        for ir in range(n_ring):
            ir_next = (ir + 1) % n_ring
            v00 = rings[il][ir]
            v10 = rings[il][ir_next]
            v11 = rings[il + 1][ir_next]
            v01 = rings[il + 1][ir]
            try:
                f = bm.faces.new((v00[0], v10[0], v11[0], v01[0]))
                for loop in f.loops:
                    for cand_v, th, tl in (v00, v10, v11, v01):
                        if loop.vert == cand_v:
                            u_c = (th / (2.0 * math.pi)) * circumference * uv_scale
                            v_c = (1.0 - tl) * length * uv_scale
                            loop[uv_layer].uv = (u_c, v_c)
                            break
            except ValueError:
                pass

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    obj.data.materials.append(mat)
    bpy.context.collection.objects.link(obj)
    smooth_and_solidify(obj, thickness=thickness)
    return obj


def build_cuff_band(
    name,
    mat,
    side=1,
    shoulder_pos=(0.192, -0.004, 0.594),
    sleeve_length=0.53,
    band_length=0.058,
    angle_deg=14.5,
    radius=(0.051, 0.047),
    uv_scale=1.16,
):
    ang = math.radians(angle_deg)
    dir_v = Vector((math.sin(ang) * side, -0.038, -math.cos(ang))).normalized()
    start = Vector((shoulder_pos[0] * side, shoulder_pos[1], shoulder_pos[2])) + dir_v * (
        sleeve_length - band_length * 0.72
    )
    return build_sleeve(
        name=name,
        mat=mat,
        side=side,
        shoulder_pos=(start.x * side, start.y, start.z),
        length=band_length,
        angle_deg=angle_deg,
        r_shoulder=(radius[0] + 0.003, radius[1] + 0.003),
        r_cuff=(radius[0] + 0.0025, radius[1] + 0.0025),
        tuck_shoulder=False,
        uv_scale=uv_scale,
        n_ring=32,
        n_len=6,
        thickness=0.0046,
    )


def build_shirt_collar(
    name,
    mat,
    z_neck=0.684,
    r_neck_x=0.088,
    r_neck_y=0.082,
    front_dip=0.026,
    style="spread",
    uv_scale=1.16,
):
    """Builds a symmetrical tailored collar seated flush onto the torso neckline with zero gap."""
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    n_seg = 44
    if style == "spread":
        a_start = math.radians(-84.0)
        a_end = math.radians(264.0)
        profile_pts = [
            (0.000, -0.003, -0.014),  # Seated well inside neckline rim
            (0.030, 0.002, 0.024),    # Crisp upright collar stand
            (0.056, 0.018, 0.008),    # Smooth fold-over turn
            (0.084, 0.030, -0.020),   # Tailored spread points resting on chest
        ]
    else:
        a_start = math.radians(-85.0)
        a_end = math.radians(265.0)
        profile_pts = [
            (0.000, -0.003, -0.014),
            (0.018, 0.000, 0.012),
            (0.036, -0.001, 0.030),
        ]

    grid = []
    for ip, (s_len, r_off, z_off) in enumerate(profile_pts):
        row = []
        for i in range(n_seg + 1):
            t = i / n_seg
            ang = lerp(a_start, a_end, t)
            tip_dist = min(t, 1.0 - t)
            point_drop = (
                0.020 * max(0.0, 1.0 - tip_dist * 6.0)
                if (style == "spread" and ip >= 2)
                else 0.0
            )
            front_f = max(0.0, -math.sin(ang))
            neck_curve_z = z_neck - front_dip * (front_f ** 2.0)
            rx = r_neck_x + r_off
            ry = r_neck_y + r_off
            x = rx * math.cos(ang)
            y = ry * math.sin(ang)
            z = neck_curve_z + z_off - point_drop
            v = bm.verts.new((x, y, z))
            row.append((v, t, s_len))
        grid.append(row)

    bm.verts.ensure_lookup_table()
    for ip in range(len(profile_pts) - 1):
        for i in range(n_seg):
            v00 = grid[ip][i]
            v10 = grid[ip][i + 1]
            v11 = grid[ip + 1][i + 1]
            v01 = grid[ip + 1][i]
            try:
                f = bm.faces.new((v00[0], v10[0], v11[0], v01[0]))
                for loop in f.loops:
                    for cv, tu, sl in (v00, v10, v11, v01):
                        if loop.vert == cv:
                            loop[uv_layer].uv = (tu * 0.55 * uv_scale, sl * 2.2 * uv_scale)
                            break
            except ValueError:
                pass

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    obj.data.materials.append(mat)
    bpy.context.collection.objects.link(obj)
    smooth_and_solidify(obj, thickness=0.0044)
    return obj


def build_outer_lapel_band(name, mat, z_bottom, z_top, profile, uv_scale=1.16):
    """Builds a continuous flush kimono/cardigan trim framing the open front and back collar."""
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")

    pts = []
    steps = 24
    # Left front edge going UP
    for i in range(steps + 1):
        tv = i / steps
        z = lerp(z_bottom, z_top - 0.024, tv)
        _, ry = eval_profile(profile, tv)
        gap = 0.036 * (0.35 + 0.65 * (1.0 - tv))
        front_b = 0.014 * math.exp(-((tv - 0.64) ** 2) / 0.036)
        pts.append(
            (
                Vector((-gap - 0.014, -(ry + front_b + 0.003), z)),
                Vector((-0.034, 0.004, 0.0)),
            )
        )

    # Flush continuous back-neck collar rim
    for i in range(1, 19):
        t = i / 19.0
        ang = lerp(math.radians(196), math.radians(-16), t)
        # Keep smooth horseshoe behind the neck (+Y) seated into the torso neckline
        r_x = 0.094
        r_y = 0.086
        p = Vector((r_x * math.cos(ang), r_y * math.sin(ang), z_top - 0.024))
        pts.append((p, Vector((0.0, 0.005, 0.034))))

    # Right front edge going DOWN
    for i in range(steps + 1):
        tv = 1.0 - (i / steps)
        z = lerp(z_bottom, z_top - 0.024, tv)
        _, ry = eval_profile(profile, tv)
        gap = 0.036 * (0.35 + 0.65 * (1.0 - tv))
        front_b = 0.014 * math.exp(-((tv - 0.64) ** 2) / 0.036)
        pts.append(
            (
                Vector((gap + 0.014, -(ry + front_b + 0.003), z)),
                Vector((0.034, 0.004, 0.0)),
            )
        )

    rows = []
    cum_len = 0.0
    for idx, (p, off) in enumerate(pts):
        if idx > 0:
            cum_len += (p - pts[idx - 1][0]).length
        v0 = bm.verts.new(p)
        v1 = bm.verts.new(p + off)
        rows.append((v0, v1, cum_len))

    bm.verts.ensure_lookup_table()
    for i in range(len(rows) - 1):
        v0a, v1a, la = rows[i]
        v0b, v1b, lb = rows[i + 1]
        try:
            f = bm.faces.new((v0a, v0b, v1b, v1a))
            for loop in f.loops:
                if loop.vert == v0a:
                    loop[uv_layer].uv = (0.0, la * uv_scale)
                elif loop.vert == v0b:
                    loop[uv_layer].uv = (0.0, lb * uv_scale)
                elif loop.vert == v1b:
                    loop[uv_layer].uv = (0.12, lb * uv_scale)
                else:
                    loop[uv_layer].uv = (0.12, la * uv_scale)
        except ValueError:
            pass

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    obj.data.materials.append(mat)
    bpy.context.collection.objects.link(obj)
    smooth_and_solidify(obj, thickness=0.0050)
    return obj


def build_buttons(name, mat, positions, radius=0.0068):
    bm = bmesh.new()
    for pos in positions:
        mat_xform = Matrix.Translation(pos) @ Matrix.Scale(0.36, 4, (0, 1, 0))
        bmesh.ops.create_icosphere(bm, subdivisions=2, radius=radius, matrix=mat_xform)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    for p in obj.data.polygons:
        p.use_smooth = True
    obj.data.materials.append(mat)
    bpy.context.collection.objects.link(obj)
    return obj


def build_placket_strip(name, mat, z_bottom, z_top, profile, width=0.024, top_offset=0.056, uv_scale=1.16):
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    steps = 26
    rows = []
    for i in range(steps + 1):
        tv_p = i / steps
        z = lerp(z_bottom, z_top - top_offset, tv_p)
        tv_torso = (z - z_bottom) / max(1e-5, (z_top - z_bottom))
        _, ry = eval_profile(profile, tv_torso)
        chest_b = 0.014 * math.exp(-((tv_torso - 0.64) ** 2) / 0.036)
        y = -(ry + chest_b + 0.0022)
        vl = bm.verts.new((-width * 0.5, y, z))
        vr = bm.verts.new((width * 0.5, y, z))
        rows.append((vl, vr))
    bm.verts.ensure_lookup_table()
    for i in range(steps):
        vla, vra = rows[i]
        vlb, vrb = rows[i + 1]
        f = bm.faces.new((vla, vra, vrb, vlb))
        for loop in f.loops:
            co = loop.vert.co
            loop[uv_layer].uv = (0.5 + co.x * uv_scale, (co.z - z_bottom) * uv_scale)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.data.materials.append(mat)
    bpy.context.collection.objects.link(obj)
    smooth_and_solidify(obj, thickness=0.0024)
    return obj


def center_and_export(filename):
    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    min_z = min((o.matrix_world @ Vector(b)).z for o in meshes for b in o.bound_box)
    max_z = max((o.matrix_world @ Vector(b)).z for o in meshes for b in o.bound_box)
    mid_z = (min_z + max_z) * 0.5
    for o in meshes:
        o.location.z -= mid_z

    out_path = os.path.join(OUT_DIR, filename)
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        use_selection=False,
        export_apply=True,
        export_normals=True,
        export_texcoords=True,
        export_materials="EXPORT",
    )
    size_kb = os.path.getsize(out_path) / 1024.0
    print(f"[OK] Exported {out_path} ({size_kb:.1f} KB, {len(meshes)} meshes)")


def render_preview(name, mats):
    if os.path.exists(SAMPLE_TEX):
        img = bpy.data.images.load(SAMPLE_TEX)
        for key in ("body", "body_right", "sleeves", "collar_cuff"):
            mat = mats[key]
            nt = mat.node_tree
            tex_node = nt.nodes.new("ShaderNodeTexImage")
            tex_node.image = img
            bsdf = nt.nodes.get("Principled BSDF")
            nt.links.new(tex_node.outputs["Color"], bsdf.inputs["Base Color"])

    scene = bpy.context.scene
    scene.render.engine = "BLENDER_WORKBENCH"
    scene.display.shading.light = "STUDIO"
    scene.display.shading.color_type = "TEXTURE"
    scene.world = bpy.data.worlds.new("World")
    scene.world.color = (0.97, 0.95, 0.92)

    meshes = [o for o in scene.objects if o.type == "MESH"]
    top_z = max((o.matrix_world @ Vector(b)).z for o in meshes for b in o.bound_box)

    cam_data = bpy.data.cameras.new("Cam")
    cam_obj = bpy.data.objects.new("Cam", cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    # 1. Full Front Preview
    scene.render.resolution_x = 640
    scene.render.resolution_y = 768
    cam_obj.location = (0.0, -1.62, 0.04)
    cam_obj.rotation_euler = (math.radians(88.5), 0.0, 0.0)
    scene.render.filepath = os.path.join(PREVIEW_DIR, f"{name}.png")
    bpy.ops.render.render(write_still=True)

    # 2. Zoomed Shoulder & Collar Seam Close-up Preview
    scene.render.resolution_x = 640
    scene.render.resolution_y = 420
    cam_obj.location = (0.0, -0.78, top_z - 0.13)
    cam_obj.rotation_euler = (math.radians(88.5), 0.0, 0.0)
    scene.render.filepath = os.path.join(PREVIEW_DIR, f"{name}-closeup.png")
    bpy.ops.render.render(write_still=True)


# 1. KEMEJA LENGAN PANJANG
def generate_kemeja_panjang():
    clear_scene()
    mats = create_standard_materials()
    # True anatomic tailored shirt profile: full shoulder width up to tv=0.91, gentle 16-deg yoke to tv=1.00!
    profile = [
        (0.00, 0.210, 0.122),
        (0.32, 0.196, 0.116),
        (0.68, 0.212, 0.128),
        (0.89, 0.208, 0.116),
        (0.94, 0.178, 0.100),
        (0.975, 0.132, 0.088),
        (1.00, 0.088, 0.080),
    ]
    z0, z1 = 0.0, 0.70
    build_torso_panel("body_front_left", mats["body"], z0, z1, profile, -math.pi, -math.pi / 2, uv_mode="front", hem_ripple=0.006, neck_dip_front=0.032, shoulder_drop=0.016)
    build_torso_panel("body_front_right", mats["body_right"], z0, z1, profile, -math.pi / 2, 0.0, uv_mode="front", hem_ripple=0.006, neck_dip_front=0.032, shoulder_drop=0.016)
    build_torso_panel("body_back", mats["body"], z0, z1, profile, 0.0, math.pi, uv_mode="back", hem_ripple=0.006, neck_dip_front=0.032, shoulder_drop=0.016)

    sh_pos = (0.184, -0.004, 0.628)
    build_sleeve("sleeve_right", mats["sleeves"], side=1, shoulder_pos=sh_pos, length=0.56, angle_deg=14.5, r_shoulder=(0.074, 0.070), r_cuff=(0.049, 0.045))
    build_sleeve("sleeve_left", mats["sleeves"], side=-1, shoulder_pos=sh_pos, length=0.56, angle_deg=14.5, r_shoulder=(0.074, 0.070), r_cuff=(0.049, 0.045))
    build_cuff_band("cuff_right", mats["collar_cuff"], side=1, shoulder_pos=sh_pos, sleeve_length=0.56, band_length=0.058, angle_deg=14.5, radius=(0.051, 0.047))
    build_cuff_band("cuff_left", mats["collar_cuff"], side=-1, shoulder_pos=sh_pos, sleeve_length=0.56, band_length=0.058, angle_deg=14.5, radius=(0.051, 0.047))

    build_shirt_collar("collar", mats["collar_cuff"], z_neck=0.692, r_neck_x=0.088, r_neck_y=0.082, front_dip=0.026, style="spread")
    build_placket_strip("placket", mats["body"], z0, z1, profile, top_offset=0.052)

    btn_pos = []
    for bz in [0.13, 0.23, 0.33, 0.43, 0.53, 0.625]:
        tv = (bz - z0) / (z1 - z0)
        _, ry = eval_profile(profile, tv)
        chest_b = 0.014 * math.exp(-((tv - 0.64) ** 2) / 0.036)
        btn_pos.append((0.0, -(ry + chest_b + 0.0064), bz))
    build_buttons("buttons", mats["trim"], btn_pos, radius=0.0068)

    center_and_export("kemeja-panjang.glb")
    render_preview("kemeja-panjang", mats)


# 2. KEMEJA LENGAN PENDEK
def generate_kemeja_pendek():
    clear_scene()
    mats = create_standard_materials()
    profile = [
        (0.00, 0.212, 0.123),
        (0.32, 0.200, 0.118),
        (0.68, 0.214, 0.128),
        (0.89, 0.208, 0.116),
        (0.94, 0.178, 0.100),
        (0.975, 0.132, 0.088),
        (1.00, 0.088, 0.080),
    ]
    z0, z1 = 0.0, 0.69
    build_torso_panel("body_front_left", mats["body"], z0, z1, profile, -math.pi, -math.pi / 2, uv_mode="front", hem_ripple=0.006, neck_dip_front=0.032, shoulder_drop=0.016)
    build_torso_panel("body_front_right", mats["body_right"], z0, z1, profile, -math.pi / 2, 0.0, uv_mode="front", hem_ripple=0.006, neck_dip_front=0.032, shoulder_drop=0.016)
    build_torso_panel("body_back", mats["body"], z0, z1, profile, 0.0, math.pi, uv_mode="back", hem_ripple=0.006, neck_dip_front=0.032, shoulder_drop=0.016)

    sh_pos = (0.184, -0.004, 0.619)
    build_sleeve("sleeve_right", mats["sleeves"], side=1, shoulder_pos=sh_pos, length=0.285, angle_deg=18.5, r_shoulder=(0.075, 0.071), r_cuff=(0.068, 0.064))
    build_sleeve("sleeve_left", mats["sleeves"], side=-1, shoulder_pos=sh_pos, length=0.285, angle_deg=18.5, r_shoulder=(0.075, 0.071), r_cuff=(0.068, 0.064))
    build_cuff_band("cuff_right", mats["collar_cuff"], side=1, shoulder_pos=sh_pos, sleeve_length=0.285, band_length=0.032, angle_deg=18.5, radius=(0.070, 0.066))
    build_cuff_band("cuff_left", mats["collar_cuff"], side=-1, shoulder_pos=sh_pos, sleeve_length=0.285, band_length=0.032, angle_deg=18.5, radius=(0.070, 0.066))

    build_shirt_collar("collar", mats["collar_cuff"], z_neck=0.682, r_neck_x=0.088, r_neck_y=0.082, front_dip=0.026, style="spread")
    build_placket_strip("placket", mats["body"], z0, z1, profile, top_offset=0.052)

    btn_pos = []
    for bz in [0.13, 0.23, 0.33, 0.43, 0.53, 0.615]:
        tv = (bz - z0) / (z1 - z0)
        _, ry = eval_profile(profile, tv)
        chest_b = 0.014 * math.exp(-((tv - 0.64) ** 2) / 0.036)
        btn_pos.append((0.0, -(ry + chest_b + 0.0064), bz))
    build_buttons("buttons", mats["trim"], btn_pos, radius=0.0068)

    center_and_export("kemeja-pendek.glb")
    render_preview("kemeja-pendek", mats)


# 3. OUTER MODERN / KIMONO
def generate_outer_modern():
    clear_scene()
    mats = create_standard_materials()
    profile = [
        (0.00, 0.240, 0.138),
        (0.40, 0.230, 0.132),
        (0.70, 0.232, 0.132),
        (0.90, 0.222, 0.120),
        (0.945, 0.188, 0.104),
        (0.978, 0.138, 0.092),
        (1.00, 0.094, 0.084),
    ]
    z0, z1 = -0.06, 0.70
    build_torso_panel("body_front_left", mats["body"], z0, z1, profile, -math.pi, -math.pi / 2 - 0.09, uv_mode="front", hem_ripple=0.011, neck_dip_front=0.020, shoulder_drop=0.018, open_front_v_gap=0.036)
    build_torso_panel("body_front_right", mats["body_right"], z0, z1, profile, -math.pi / 2 + 0.09, 0.0, uv_mode="front", hem_ripple=0.011, neck_dip_front=0.020, shoulder_drop=0.018, open_front_v_gap=0.036)
    build_torso_panel("body_back", mats["body"], z0, z1, profile, 0.0, math.pi, uv_mode="back", hem_ripple=0.011, neck_dip_front=0.020, shoulder_drop=0.018)

    sh_pos = (0.194, -0.004, 0.625)
    build_sleeve("sleeve_right", mats["sleeves"], side=1, shoulder_pos=sh_pos, length=0.43, angle_deg=21.0, r_shoulder=(0.086, 0.080), r_cuff=(0.084, 0.078), flare_end=True)
    build_sleeve("sleeve_left", mats["sleeves"], side=-1, shoulder_pos=sh_pos, length=0.43, angle_deg=21.0, r_shoulder=(0.086, 0.080), r_cuff=(0.084, 0.078), flare_end=True)
    build_cuff_band("cuff_right", mats["collar_cuff"], side=1, shoulder_pos=sh_pos, sleeve_length=0.43, band_length=0.044, angle_deg=21.0, radius=(0.096, 0.088))
    build_cuff_band("cuff_left", mats["collar_cuff"], side=-1, shoulder_pos=sh_pos, sleeve_length=0.43, band_length=0.044, angle_deg=21.0, radius=(0.096, 0.088))

    build_outer_lapel_band("lapel_band", mats["collar_cuff"], z0, z1, profile)

    center_and_export("outer-modern.glb")
    render_preview("outer-modern", mats)


# 4. TUNIK / DRESS MODERN
def generate_tunik_dress():
    clear_scene()
    mats = create_standard_materials()
    profile = [
        (0.00, 0.302, 0.180),
        (0.26, 0.252, 0.150),
        (0.50, 0.180, 0.114),
        (0.76, 0.198, 0.124),
        (0.91, 0.190, 0.108),
        (0.955, 0.156, 0.092),
        (0.982, 0.116, 0.082),
        (1.00, 0.082, 0.074),
    ]
    z0, z1 = -0.28, 0.68
    build_torso_panel("body_front_left", mats["body"], z0, z1, profile, -math.pi, -math.pi / 2, uv_mode="front", uv_scale=0.96, hem_ripple=0.015, neck_dip_front=0.020, shoulder_drop=0.016)
    build_torso_panel("body_front_right", mats["body_right"], z0, z1, profile, -math.pi / 2, 0.0, uv_mode="front", uv_scale=0.96, hem_ripple=0.015, neck_dip_front=0.020, shoulder_drop=0.016)
    build_torso_panel("body_back", mats["body"], z0, z1, profile, 0.0, math.pi, uv_mode="back", uv_scale=0.96, hem_ripple=0.015, neck_dip_front=0.020, shoulder_drop=0.016)

    sh_pos = (0.168, -0.004, 0.614)
    build_sleeve("sleeve_right", mats["sleeves"], side=1, shoulder_pos=sh_pos, length=0.46, angle_deg=14.5, r_shoulder=(0.066, 0.062), r_cuff=(0.052, 0.048))
    build_sleeve("sleeve_left", mats["sleeves"], side=-1, shoulder_pos=sh_pos, length=0.46, angle_deg=14.5, r_shoulder=(0.066, 0.062), r_cuff=(0.052, 0.048))
    build_cuff_band("cuff_right", mats["collar_cuff"], side=1, shoulder_pos=sh_pos, sleeve_length=0.46, band_length=0.042, angle_deg=14.5, radius=(0.054, 0.050))
    build_cuff_band("cuff_left", mats["collar_cuff"], side=-1, shoulder_pos=sh_pos, sleeve_length=0.46, band_length=0.042, angle_deg=14.5, radius=(0.054, 0.050))

    build_shirt_collar("mandarin_collar", mats["collar_cuff"], z_neck=0.674, r_neck_x=0.082, r_neck_y=0.076, front_dip=0.018, style="mandarin")

    btn_pos = []
    for bz in [0.51, 0.565, 0.62]:
        tv = (bz - z0) / (z1 - z0)
        _, ry = eval_profile(profile, tv)
        chest_b = 0.014 * math.exp(-((tv - 0.64) ** 2) / 0.036)
        btn_pos.append((0.0, -(ry + chest_b + 0.006), bz))
    build_buttons("buttons", mats["trim"], btn_pos, radius=0.0064)

    center_and_export("tunik-dress.glb")
    render_preview("tunik-dress", mats)


if __name__ == "__main__":
    generate_kemeja_panjang()
    generate_kemeja_pendek()
    generate_outer_modern()
    generate_tunik_dress()
    print("=== ALL 4 REKA KAIN 3D GARMENTS (v6 FLUSH TANGENT SHOULDERS) GENERATED ===")
