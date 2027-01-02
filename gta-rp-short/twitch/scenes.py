# Twitch art in Blender (pip install bpy fonttools brotli): python scenes.py NAME OUT.png SCALE SAMPLES FONT_LATIN.woff2
import bpy, sys, math, random, os
from mathutils import Vector
from fontTools.ttLib import TTFont
name, out, scale, spp, font = sys.argv[1], sys.argv[2], float(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
ttf = out + '.ttf'; f = TTFont(font); f.flavor = None; f.save(ttf)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; C = S.collection; R = math.radians; random.seed(4)
PINK = (.86, .008, .10)

def mat(c, rough=.2, metal=0, coat=.6, emit=0, glass=0):
    m = bpy.data.materials.new('m'); m.use_nodes = True; b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); i = b.inputs
    i['Base Color'].default_value = (*c, 1); i['Roughness'].default_value = rough; i['Metallic'].default_value = metal; i['Coat Weight'].default_value = coat; i['Coat Roughness'].default_value = .04
    if emit: i['Emission Color'].default_value = (*c, 1); i['Emission Strength'].default_value = emit
    if glass: i['Transmission Weight'].default_value = glass; i['IOR'].default_value = 1.45
    return m
pink, dark, black = mat(PINK, .2), mat((.022, .014, .03), .25), mat((.006, .005, .009), .12)
white, chrome, neon = mat((.9, .87, .9), .25, emit=.22), mat((.85, .8, .86), .12, 1, 0), mat((1, .03, .16), .4, emit=7)
gem = mat((1, .05, .2), .03, 0, 1, glass=.75); soft = mat((.05, .03, .06), .7, 0, 0)

def obj(data, m, loc=(0, 0, 0), rot=(0, 0, 0), sc=1, par=None):
    o = bpy.data.objects.new('o', data); C.objects.link(o); o.location = loc; o.rotation_euler = [R(a) for a in rot]; o.scale = sc if hasattr(sc, '__len__') else (sc,) * 3
    if data and m: data.materials.clear(); data.materials.append(m)
    o.parent = par; return o
def prim(op, m, loc=(0, 0, 0), rot=(0, 0, 0), sc=1, par=None, bevel=0, smooth=True, **k):
    getattr(bpy.ops.mesh, 'primitive_' + op + '_add')(**k); o = bpy.context.object; o.location = loc; o.rotation_euler = [R(a) for a in rot]; o.scale = sc if hasattr(sc, '__len__') else (sc,) * 3
    o.data.materials.append(m); o.parent = par
    if bevel:
        bpy.context.view_layer.update(); o.data.transform(__import__('mathutils').Matrix.Diagonal((*o.scale, 1))); o.scale = (1, 1, 1)
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 5; b.limit_method = 'ANGLE'
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
        if bevel: o.modifiers.new('w', 'WEIGHTED_NORMAL').keep_sharp = True
    return o
def box(m, loc, size, bevel=.05, rot=(0, 0, 0), par=None): return prim('cube', m, loc, rot, size, par, bevel, size=1)
def cyl(m, loc, r, h, rot=(0, 0, 0), par=None, bevel=.02): return prim('cylinder', m, loc, rot, 1, par, bevel, vertices=96, radius=r, depth=h)
def tube(m, pts, r, par=None, cyc=False):
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 8; c.resolution_u = 24; s = c.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1); s.use_cyclic_u = cyc
    for b, p in zip(s.bezier_points, pts): b.co = p; b.handle_left_type = b.handle_right_type = 'AUTO'
    c.use_fill_caps = True; return obj(c, m, par=par)
def text(t, m, size, depth, loc, rot=(90, 0, 0), par=None, bevel=.035, side=None, space=1):
    c = bpy.data.curves.new('t', 'FONT'); c.font = bpy.data.fonts.load(ttf, check_existing=True); c.body = t; c.size = size; c.extrude = depth; c.bevel_depth = bevel; c.bevel_resolution = 5; c.resolution_u = 16; c.align_x = 'CENTER'; c.space_character = space
    o = obj(c, m, loc, rot, 1, par)
    if side:
        bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); C.objects.unlink(o); o = obj(me, m, loc, rot, 1, par); me.materials.append(side)
        for p in me.polygons: p.material_index = 0 if p.normal.z > .9 else 1
    return o
def empty(loc=(0, 0, 0), rot=(0, 0, 0), sc=1): return obj(None, None, loc, rot, sc)
def crystal(loc, s, rot):
    import bmesh; me = bpy.data.meshes.new('g'); b = bmesh.new(); n = 8
    top = [b.verts.new((.55 * math.cos(2 * math.pi * i / n), .55 * math.sin(2 * math.pi * i / n), .38)) for i in range(n)]
    mid = [b.verts.new((math.cos(2 * math.pi * (i + .5) / n), math.sin(2 * math.pi * (i + .5) / n), 0)) for i in range(n)]; low = b.verts.new((0, 0, -1.05)); b.faces.new(top)
    for i in range(n): j = (i + 1) % n; b.faces.new((top[i], mid[i], top[j])); b.faces.new((top[j], mid[i], mid[j])); b.faces.new((mid[i], low, mid[j]))
    bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(me); return obj(me, gem, loc, rot, s)
def area(loc, to, size, power, col=(1, 1, 1), sy=None):
    l = bpy.data.lights.new('l', 'AREA'); l.energy = power; l.color = col; l.size = size
    if sy: l.shape = 'RECTANGLE'; l.size_y = sy
    o = obj(l, None, loc); o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False; return o
def cam(loc, to, lens, W, H, fstop=0, focus=None, shift=(0, 0)):
    c = bpy.data.cameras.new('c'); c.lens = lens; c.shift_x, c.shift_y = shift; o = obj(c, None, loc); o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); S.camera = o
    if fstop: c.dof.use_dof = True; c.dof.aperture_fstop = fstop; c.dof.focus_distance = (Vector(focus or to) - Vector(loc)).length
    S.render.resolution_x, S.render.resolution_y = W, H; S.render.resolution_percentage = int(scale * 100)
def studio(glow=(0, 0), wall=5, power=900, floor=True, key=(-4, -6, 6)):
    if floor: prim('plane', mat((.012, .006, .016), .16, 0, .3), size=80)
    prim('plane', mat((.06, .01, .035), .8, 0, 0), (0, wall, 0), (90, 0, 0), size=80)
    gx, gz = glow; area((gx, wall - 2.2, gz), (gx, wall, gz), 1.6, power * .3, (1, .02, .16))
    area(key, (0, 0, 1), 3, 620, (1, .93, .95)); area((6, -1, 3.5), (0, 0, 1), 1.2, 700, (1, .05, .25), 5); area((-7, 1.5, 3), (0, 0, 1), 1.2, 420, (.55, .12, 1), 5); area((0, 2.5, 7), (0, 0, .8), 6, 380, (1, .6, .7), 1)

if name == 'shapka':
    studio((.3, 1.2), 4.5, 1300)
    text('WILDEZ', white, 2.5, .36, (0, 0, .06), (90, 0, 0), bevel=.05, side=pink)
    for p, s, r in [((-4.9, -.9, .42), .42, (118, 0, 30)), ((-5.7, .6, .6), .62, (112, 20, 80)), ((4.9, -1.1, .36), .36, (115, 0, -50)), ((5.75, .5, .7), .7, (114, -15, 10)), ((-4.1, -1.9, .2), .2, (117, 0, 120)), ((3.6, -1.7, .24), .24, (116, 0, 200))]: crystal(p, s, r)
    cam((-1.1, -13.5, 2.1), (0, 0, 1.15), 42, 1200, 480, 1.2, (0, -.4, 1))
elif name == 'avatar':
    studio((0, 1.1), 4, 1100)
    text('W', white, 3.1, .5, (-.05, 0, .07), (90, 0, -16), bevel=.07, side=pink)
    cam((0, -11, 1.9), (0, 0, 1.12), 92, 800, 800)
elif name == 'zastavka':
    studio((2.3, 1.8), 4.5, 1300); e = empty((2.35, 0, 1.62), (-8, 0, -28), 1.12)
    tube(dark, [(1.18 * math.cos(R(a)), 0, .1 + 1.38 * math.sin(R(a))) for a in range(-14, 195, 16)], .105, e); tube(pink, [(1.04 * math.cos(R(a)), 0, .1 + 1.24 * math.sin(R(a))) for a in range(35, 146, 11)], .13, e)
    for s in (-1, 1):
        cyl(pink, (s * 1.22, 0, -.25), .56, .3, (0, 90, 0), e, .08); cyl(black, (s * 1.385, 0, -.25), .4, .06, (0, 90, 0), e, .02); prim('torus', soft, (s * 1.0, 0, -.25), (0, 90, 0), 1, e, major_radius=.42, minor_radius=.17, major_segments=96, minor_segments=32); prim('torus', neon, (s * 1.415, 0, -.25), (0, 90, 0), 1, e, major_radius=.3, minor_radius=.018, major_segments=96, minor_segments=12)
    tube(dark, [(-1.25, -.35, -.5), (-1.12, -.85, -.85), (-.62, -1.12, -1.0)], .035, e); prim('uv_sphere', black, (-.55, -1.14, -1.01), (0, 0, 0), (.17, .12, .12), e, segments=48, ring_count=24)
    cam((-.4, -12, 2.1), (.4, 0, 1.75), 46, 1920, 1080)
else:
    W, H = 640, 240
    if name == 'pc':
        studio((1.9, 1.4), 4, 1000); e = empty((1.75, 0, 0), (0, 0, 32))
        box(dark, (0, 0, .06), (1.2, 2.3, .1), .03, par=e); box(dark, (0, 0, 2.42), (1.2, 2.3, .1), .03, par=e); box(black, (.56, 0, 1.24), (.06, 2.3, 2.3), .01, par=e); box(black, (0, 1.12, 1.24), (1.15, .06, 2.3), .01, par=e); box(dark, (0, 0, .35), (1.1, 2.2, .5), .02, par=e)
        for x in (-.55, .55): box(dark, (x, -1.1, 1.24), (.08, .08, 2.3), .02, par=e)
        for z in (.75, 1.42, 2.06):
            prim('torus', neon, (0, -1.08, z), (90, 0, 0), 1, e, major_radius=.28, minor_radius=.028, major_segments=72, minor_segments=12); cyl(black, (0, -1.06, z), .08, .06, (90, 0, 0), e)
            for k in range(7): a = 2 * math.pi * k / 7; box(soft, (.16 * math.cos(a), -1.05, z + .16 * math.sin(a)), (.2, .012, .1), .004, (25, -math.degrees(a), 0), e)
        box(pink, (-.1, .0, 1.05), (.5, 1.7, .22), .04, par=e); box(white, (-.36, .0, 1.05), (.02, 1.2, .05), .005, par=e); box(black, (.45, .3, 1.55), (.1, 1.4, 1.5), .01, par=e)
        for y in (-.15, 0, .15, .3): box(neon, (.3, y - .35, 1.75), (.12, .04, .5), .01, par=e)
        cyl(chrome, (.25, .5, 1.72), .22, .25, (0, 90, 0), e); prim('torus', neon, (.11, .5, 1.72), (0, 90, 0), 1, e, major_radius=.19, minor_radius=.02)
        area((1.75, -.1, 2.3), (1.75, 0, 0), .5, 18, (1, .2, .4)); cam((0, -9, 2.0), (.25, 0, 1.12), 35, W, H)
    elif name == 'donat':
        studio((1.9, 1.3), 4, 1000); c = bpy.data.curves.new('h', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = .16; c.bevel_depth = .26; c.bevel_resolution = 12; c.resolution_u = 32; c.offset = -.2; s = c.splines.new('BEZIER'); s.use_cyclic_u = True; s.bezier_points.add(3)
        for b, (p, l, r) in zip(s.bezier_points, [((0, -1), (.35, -.62), (-.35, -.62)), ((-1.05, .35), (-1.05, -.1), (-1.05, .95)), ((0, .55), (-.2, 1.0), (.2, 1.0)), ((1.05, .35), (1.05, .95), (1.05, -.1))]): b.handle_left_type = b.handle_right_type = 'FREE'; b.co = (*p, 0); b.handle_left = (*l, 0); b.handle_right = (*r, 0)
        obj(c, pink, (1.75, 0, 1.33), (90, 8, -20), 1.18)
        for p, r in [((3.3, -.3, .07), (0, 0, 0)), ((3.34, -.27, .21), (0, 0, 0)), ((3.28, -.32, .35), (0, 0, 0)), ((.55, -1.0, .07), (0, 0, 0)), ((3.0, -1.1, .36), (78, 0, 25))]:
            q = empty(p, r); cyl(chrome, (0, 0, 0), .36, .12, par=q, bevel=.025); prim('torus', pink, (0, 0, .06), (0, 0, 0), 1, q, major_radius=.26, minor_radius=.018)
        cam((0, -9, 1.9), (.25, 0, 1.12), 35, W, H)
    elif name == 'redux':
        import bmesh; studio((1.9, 1.5), 4, 1000); e = empty((1.9, 0, 1.45), (12, -18, 24), 1.3)
        def tri(pts, m):
            me = bpy.data.meshes.new('p'); me.from_pydata(pts, [], [(0, 1, 2)]); o = obj(me, m, par=e); o.modifiers.new('s', 'SOLIDIFY').thickness = .07; b = o.modifiers.new('b', 'BEVEL'); b.width = .02; b.segments = 4
        N, T = (1.25, 0, .55), (-1.0, 0, -.1); tri([N, (-1.3, 0, .35), (-.45, 0, -.12)], white); tri([N, (-.45, 0, -.12), (-.38, .28, -.72)], pink); tri([N, (-.1, -.03, -.28), (.55, -.05, -.72)], white)
        cam((0, -9, 1.9), (.25, 0, 1.12), 35, W, H)
S.render.engine = 'CYCLES'; S.cycles.samples = spp; S.cycles.use_denoising = True; S.cycles.max_bounces = 8; S.cycles.sample_clamp_indirect = 6; S.render.threads_mode = 'FIXED'; S.render.threads = int(os.environ.get('T', 4))
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.02, .004, .018, 1)
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - High Contrast'; S.view_settings.exposure = .3
S.render.filepath = out; bpy.ops.render.render(write_still=True)
