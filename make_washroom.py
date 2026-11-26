"""Load the editable fixture kit extracted from the original Seoryeong washroom."""
from pathlib import Path

import bpy
from mathutils import Vector


def washroom(tools):
    source = Path(__file__).with_name("washroom-fittings.blend")
    assets = {"washbasin": 3.15, "toilet": 4.15, "stallDoor": 5.4}
    with bpy.data.libraries.load(str(source), link=False) as (available, loaded):
        loaded.collections = [f"Seoryeong | {key}" for key in assets]

    for imported in loaded.collections:
        key = imported["fixture"]
        tools["asset"](key, assets[key])
        destination, anchor = tools["collection"], tools["root"]
        for ob in list(imported.objects):
            imported.objects.unlink(ob)
            destination.objects.link(ob)
            ob.parent = anchor
        bpy.data.collections.remove(imported)
        if key == "stallDoor":
            # The public side and the occupant both need a pull to close the door.
            for original in list(destination.objects):
                if original.get("source_part") not in ("Latch rose","Pull handle"):
                    continue
                inside=original.copy()
                inside.data=original.data.copy()
                inside.name=original.name+" | inside"
                for v in inside.data.vertices:
                    v.co.y=-v.co.y
                inside.data.flip_normals()
                inside.data.update()
                destination.objects.link(inside)
        if key != "washbasin":
            continue
        spindle=next(o for o in destination.objects if o.get("source_part")=="Chromed tap spindle")
        for v in spindle.data.vertices:
            if v.co.z<.85:
                v.co.z-=.008
        spindle.data.update()
        # Place each origin on the real spindle or waste flange. The source
        # opens with the three collections assembled in the same basin.
        for part,prefixes,pivot in (
            ("tapHandle",("Four-lobed","Cold index"),(-.1134,-.1479,.8946)),
            ("basinPlug",("Black rubber","Plug pull"),(0,-.3410,.6588)),
        ):
            children=[o for o in destination.objects if o.get("source_part","").startswith(prefixes)]
            tools["asset"](part,assets[key])
            part_root=tools["root"]
            part_root.location+=Vector(pivot)
            for child in children:
                destination.objects.unlink(child)
                tools["collection"].objects.link(child)
                child.parent=part_root
                child.location-=Vector(pivot)
