"""Grand piano action. All measurements are metres in the game's local frame."""
import math

STEP = 2.255 / 52


def black_after(i):
    return 0 <= i < 51 and i % 7 not in (1, 4)


def keys(loft):
    """The notches leave the full throw clear of the black keys on both sides."""
    for i in range(52):
        centre = (i - 25.5) * STEP
        half = (STEP - .0026) / 2
        neck = STEP * .22 - .0013
        def section(y, inset, front, flare):
            edge = half - inset
            l = neck - inset if black_after(i-1) else edge
            r = neck - inset if black_after(i) else edge
            points = [(-l, .643), (r, .643)]
            if black_after(i):
                points += [(r, .894 + inset), (edge, .894 + inset)]
            points += [(edge, front-flare), (edge-flare, front),
                       (-edge+flare, front), (-edge, front-flare)]
            if black_after(i-1):
                points += [(-edge, .894 + inset), (-l, .894 + inset)]
            return [(centre+x, y, z) for x,z in points]
        # Stepped lip over a narrower tail, a worn radius along the playing edge.
        rows = [section(.904, .0005, 1.042, .002), section(.928, .0005, 1.042, .002),
                section(.930, 0, 1.047, .0025), section(.9376, 0, 1.047, .0025),
                section(.939, .0012, 1.0456, .0017)]
        yield loft("Ivory %02d" % (i+1), rows, "Ivory")
        if black_after(i):
            # The ebony front inclines back from the strike point.
            rows = []
            for y, wide, end in [(.902, .28, .888), (.942, .28, .888),
                                  (.978, .25, .878), (.9815, .208, .874)]:
                rows.append([(centre+STEP*(.5+s*wide), y, z)
                             for s,z in [(-1,.645), (1,.645), (1,end), (-1,end)]])
            yield loft("Ebony accidental", rows, "Ebony")


def finish_keys(objects):
    for ob in objects:
        ob.data.shade_smooth()
        ob.data.set_sharp_from_angle(angle=math.radians(50))
        ob.data.update()


def replace_originals(t):
    """One-time migration for the original box keybed. Keep other hand edits."""
    import bpy
    coll = bpy.data.collections["grand"]
    t["collection"] = coll
    t["root"] = next(o for o in coll.objects if o.type == "EMPTY")
    def ordered(mat):
        return sorted((o for o in coll.objects if o.type == "MESH" and
                       o.data.materials[0].name == mat), key=lambda o: o.name)
    white, black = ordered("Ivory"), ordered("Ebony")
    if len(white)!=52 or len(black)!=36 or any(len(o.data.vertices)!=8 for o in white+black):
        raise ValueError("Expected the original rectangular keys. Keep the edited piano.")
    for name in ["Ivory","Ebony"]:
        t["materials"][name] = bpy.data.materials[name]
    bank = {"Ivory": iter(white), "Ebony": iter(black)}
    for replacement in keys(t["loft"]):
        old = next(bank[replacement.data.materials[0].name])
        old.data = replacement.data
        # These two modifiers belonged to the old rectangular accidental.
        for mod in list(old.modifiers):
            if mod.type in ("BEVEL","WEIGHTED_NORMAL"):
                old.modifiers.remove(mod)
        bpy.data.objects.remove(replacement, do_unlink=True)
    finish_keys(white+black)
