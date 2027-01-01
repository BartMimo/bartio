"""Blaast de letters van Poedel op en maakt het badeendje. Gebruik:
taskpolicy -b nice -n 19 blender -b --factory-startup -t 5 -P tools/poedel-opblazen.py -- <bagel.ttf> <uitmap> [proef.png]
Schrijft vormen.bin (punten, normalen, driehoeken) en vormen.json (waar wat staat)."""
import bpy, sys, json, struct, math
from mathutils import Vector
a = sys.argv[sys.argv.index("--") + 1:]; FONT, UIT = a[0], a[1]
sc = bpy.context.scene; font = bpy.data.fonts.load(FONT)
def leeg():
    bpy.ops.object.select_all(action="SELECT"); bpy.ops.object.delete()
def toepas(o):
    d = bpy.context.evaluated_depsgraph_get(); m = bpy.data.meshes.new_from_object(o.evaluated_get(d)); n = bpy.data.objects.new(o.name + "x", m); sc.collection.objects.link(n); bpy.data.objects.remove(o); return n
def minder(o, tris):
    m = o.modifiers.new("t", "TRIANGULATE"); o = toepas(o); n = len(o.data.polygons)
    if n > tris:
        m = o.modifiers.new("d", "DECIMATE"); m.ratio = tris / n; o = toepas(o)
    m = o.modifiers.new("t", "TRIANGULATE"); return toepas(o)
leeg(); klaar = {}
for L in "poedl":
    c = bpy.data.curves.new(L, "FONT"); c.body = L; c.font = font; c.size = 3; c.extrude = 0.05; c.offset = 0.022 if L == "e" else 0.06; c.resolution_u = 16
    o = bpy.data.objects.new(L, c); sc.collection.objects.link(o); bpy.context.view_layer.update(); o = toepas(o)
    r = o.modifiers.new("r", "REMESH"); r.mode = "VOXEL"; r.voxel_size = 0.038; o = toepas(o)
    s = o.modifiers.new("s", "SMOOTH"); s.iterations = 3; o = toepas(o)
    k = o.modifiers.new("c", "CLOTH"); z = k.settings; z.quality = 6; z.mass = 0.2; z.tension_stiffness = z.compression_stiffness = 40; z.shear_stiffness = 20; z.bending_stiffness = 0.05; z.use_pressure = True; z.uniform_pressure_force = 14; z.shrink_min = -0.04; z.effector_weights.gravity = 0; z.air_damping = 6; k.collision_settings.use_collision = False; k.point_cache.frame_end = 32
    for f in range(1, 33): sc.frame_set(f)
    o = toepas(o); s = o.modifiers.new("s", "SMOOTH"); s.iterations = 1; s.factor = 0.4; o = toepas(o)
    o = minder(o, 7000); klaar[L] = o; print(L, len(o.data.vertices), tuple(round(x, 2) for x in o.dimensions), flush=True); sc.frame_set(1)
def bollen(naam, lijst, res=0.05):
    mb = bpy.data.metaballs.new(naam); mb.resolution = res; mb.threshold = 0.3
    for (x, y, z, r, sx, sy, sz) in lijst:
        e = mb.elements.new(type="ELLIPSOID"); e.co = (x, y, z); e.radius = r; e.size_x, e.size_y, e.size_z = sx, sy, sz
    o = bpy.data.objects.new(naam, mb); sc.collection.objects.link(o); bpy.context.view_layer.update(); return minder(toepas(o), 3600 if naam == "eend" else 700)
# Het eendje kijkt naar -x, z is omhoog
klaar["eend"] = bollen("eend", [(0.15, 0, 0.45, 1, 1.2, .92, .7), (0.95, 0, 0.72, .6, .8, .62, .5), (1.22, 0, 0.98, .36, .6, .5, .6), (-0.5, 0, 1.32, .9, .78, .74, .76), (-.3, 0, .9, .75, .62, .62, .6), (0.35, .56, .62, .6, 1, .42, .6), (0.35, -.56, .62, .6, 1, .42, .6)])
klaar["snavel"] = bollen("snavel", [(-1.0, 0, 1.24, .42, .8, .74, .34), (-1.16, 0, 1.3, .32, .7, .9, .24), (-1.1, 0, 1.12, .32, .62, .74, .24)], 0.03)
info, blok = {}, b""
for naam, o in klaar.items():
    m = o.data; P = [v.co for v in m.vertices]; lo = [min(p[i] for p in P) for i in range(3)]; hi = [max(p[i] for p in P) for i in range(3)]; letter = len(naam) == 1
    mid = [(lo[i] + hi[i]) / 2 if letter else 0 for i in range(3)]; maat = max(max(abs(hi[i] - mid[i]), abs(lo[i] - mid[i])) for i in range(3)); van = len(blok)
    for v in m.vertices:
        p = [(v.co[i] - mid[i]) / maat * 32767 for i in range(3)]; n = [v.normal[i] * 127 for i in range(3)]
        # Blender z omhoog -> three y omhoog
        blok += struct.pack("<4h4b", int(p[0]), int(p[2]), int(-p[1]), 0, int(n[0]), int(n[2]), int(-n[1]), 0)
    ix = len(blok); d = [i for f in m.polygons for i in f.vertices]; blok += struct.pack("<%dH" % len(d), *d); blok += b"\0" * (-len(blok) % 4)
    info[naam] = dict(van=van, punten=len(P), ix=ix, n=len(d), maat=maat, lo=[lo[i] - mid[i] for i in range(3)], hi=[hi[i] - mid[i] for i in range(3)], x=mid[0], y=mid[1])
open(UIT + "/vormen.bin", "wb").write(blok); json.dump(info, open(UIT + "/vormen.json", "w")); print("bytes", len(blok))
if len(a) > 2:
    x = 0
    for n in list("poedl") + ["eend"]:
        o = klaar[n]; o.location = (x + (1 if n == "eend" else 0), 0, 0); x += 2.1
        for p in o.data.polygons: p.use_smooth = True
    klaar["snavel"].location = klaar["eend"].location; mt = bpy.data.materials.new("m"); mt.use_nodes = True; b = mt.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (.9, .12, .06, 1); b.inputs["Roughness"].default_value = .25
    for o in klaar.values(): o.data.materials.append(mt)
    cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); sc.collection.objects.link(cam); cam.location = (5.4, -9.3, 12); cam.rotation_euler = (math.radians(40), 0, 0); cam.data.lens = 42; sc.camera = cam
    l = bpy.data.objects.new("l", bpy.data.lights.new("l", "AREA")); l.data.energy = 1500; l.data.size = 4; l.location = (0, 3, 9); l.rotation_euler = (-.3, -.5, 0); sc.collection.objects.link(l)
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.6, .7, .8, 1)
    sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = 8; sc.render.resolution_x = 1200; sc.render.resolution_y = 420; sc.render.filepath = a[2]; bpy.ops.render.render(write_still=True)
