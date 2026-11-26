"""Create the entrance notebook in the common prop collection (metres, Y up)."""

import bmesh


def notebook(tools):
    tools["asset"]("notebook", 2.45)
    palette = {
        "Claret bookcloth": ("834c47", 9), "Buckram spine": ("543f3d", 9),
        "Exposed binding board": ("a38766", 7), "Endpapers": ("a69472", 7),
        "Leaf edges": ("cdbd96", 7), "Gathering shadows": ("b09d7c", 7),
        "Borrower's label": ("ddcda9", 7), "Faded red rule": ("a88770", 7),
        "Archive ink": ("584d43", 7), "Vermilion stamp": ("9d584c", 7),
        "Maroon ribbon": ("ad584d", 9),
    }
    tools["MATERIALS"].update(palette)
    cloth, spine, board, end, leaf, shadow, paper, rule, ink, stamp, ribbon = palette
    vertices, faces, colours, lookup = [], [], [], {}

    def point(x, height, depth):
        pos = (round(x, 6), round(height, 6), round(depth, 6))
        if pos not in lookup:
            lookup[pos] = len(vertices)
            vertices.append(pos)
        return lookup[pos]

    def face(indices, colour):
        faces.append(tuple(indices))
        colours.append(colour)

    # The rounded case, page signatures and spine form one closed hull.
    # Include the corners of the paper label in the grid of the front board.
    xs = [-.185, -.178, -.155, -.146, -.139, -.13, -.105, .115, .172, .185]
    zs = [-.129, -.076, .019, .129]
    nx, nz = len(xs), len(zs)
    border = ([(i, 0) for i in range(nx)] + [(nx-1, j) for j in range(1, nz)]
              + [(i, nz-1) for i in range(nx-2, -1, -1)] + [(0, j) for j in range(nz-2, 0, -1)])
    crown = [-.003, .001, .002, -.001, -.003, 0, 0, 0, 0, 0]

    def shell_point(i, j, y, inset, front):
        x, z = xs[i], zs[j]
        if j in (0, nz-1):
            corner = .007 if i in (0, nx-1) else 0
            z = (1 if z > 0 else -1) * (abs(z)-inset-corner)
        return point(x-inset*max(0, x/.185), y+(crown[i] if front else 0), z)

    layers = [(0, .002, cloth), (.002, 0, cloth), (.006, 0, board),
              (.008, .004, end), (.011, .005, leaf), (.014, .004, leaf),
              (.015, .006, shadow), (.021, .004, leaf), (.022, .006, shadow),
              (.030, .004, leaf), (.031, .006, shadow), (.037, .005, leaf),
              (.039, .003, end), (.041, 0, board), (.045, 0, cloth)]
    previous = []
    for row, (height, inset, material) in enumerate(layers):
        ring = [shell_point(i, j, height, inset, row==len(layers)-1) for i,j in border]
        if previous:
            for k, (i, j) in enumerate(border):
                nxt = (k+1) % len(ring)
                colour = spine if max(i, border[nxt][0]) <= 2 else material
                face((previous[k],previous[nxt],ring[nxt],ring[k]), colour)
        previous = ring

    for front in (False, True):
        h, inset = (.045, 0) if front else (0, .002)
        for i in range(nx-1):
            for j in range(nz-1):
                if front and (i, j)==(6, 1):
                    continue
                quad = [shell_point(a,b,h,inset,front) for a,b in
                        [(i,j),(i+1,j),(i+1,j+1),(i,j+1)]]
                face(quad, spine if i<=3 else cloth)

    # Raised paper has a continuous border; ink and abrasion are face colours
    # on the same sheet, so the small print never flickers under the flashlight.
    grid_w, grid_h = 33, 13
    chars = [
        ["#####  #","    #  #","    #  #","       #","  #    #","  #    #","###### #"],
        ["#### #  ","#    #  ","#### ###","     #  ","######  ","#    #  ","######  "],
    ]
    label = {}
    for k, glyph in enumerate(chars):
        for j, row in enumerate(glyph):
            for i, pixel in enumerate(row):
                if pixel == "#":
                    label[4+11*k+i, j+3] = ink
    for i in range(26,30):
        for j in range(7,11):
            if i in (26,29) or j in (7,10):
                label[i,j] = stamp
    label[28,8] = stamp
    for i in range(25,30):
        label[i,4] = rule
    label[25,4] = ink
    label[26,4] = ink

    def grid(i,j):
        return point(xs[6]+(xs[7]-xs[6])*i/grid_w, .047,
                     zs[1]+(zs[2]-zs[1])*j/grid_h)

    for i in range(grid_w):
        for j in range(grid_h):
            colour = label.get((i,j),paper)
            if (i in (1,31) and 1<=j<=11) or (j in (1,11) and 1<=i<=31):
                colour = rule
            if (i<2 and j<2-i) or (i>=31 and j>11+(i==31)):
                colour = end
            face([grid(i,j),grid(i+1,j),grid(i+1,j+1),grid(i,j+1)],colour)
    edges = [[grid(i,0) for i in range(grid_w+1)], [grid(grid_w,j) for j in range(grid_h+1)],
             [grid(i,grid_h) for i in reversed(range(grid_w+1))], [grid(0,j) for j in reversed(range(grid_h+1))]]
    corners = [point(x,.045,z) for x,z in [(xs[6],zs[1]),(xs[7],zs[1]),(xs[7],zs[2]),(xs[6],zs[2])]]
    for n, edge in enumerate(edges):
        for a,b in zip(edge, edge[1:]):
            face([corners[n],a,b],end)
        face([corners[n],edge[-1],corners[(n+1)%4]],end)

    slots = list(dict.fromkeys([cloth]+colours))
    # Remove the construction grid from the lettering and flat board before
    # packing. Only direction changes and colour boundaries need geometry.
    bm = bmesh.new()
    points = [bm.verts.new(v) for v in vertices]
    for inds, name in zip(faces, colours):
        poly = bm.faces.new([points[i] for i in inds])
        poly.material_index = slots.index(name)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.normal_update()
    bmesh.ops.dissolve_limit(bm,angle_limit=.008,verts=list(bm.verts),edges=list(bm.edges),
                             delimit={"MATERIAL"},use_dissolve_boundaries=False)
    bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4])
    bm.verts.index_update()
    coordinates = [tuple(v.co) for v in bm.verts]
    indices = [tuple(v.index for v in f.verts) for f in bm.faces]
    materials = [f.material_index for f in bm.faces]
    bm.free()
    body = tools["mesh"]("Worn cloth journal | stamped Korean title", coordinates, indices, cloth)
    for name in slots[1:]:
        body.data.materials.append(tools["material"](name))
    for polygon, slot in zip(body.data.polygons, materials):
        polygon.material_index = slot

    # The ribbon bends down past the page block and ends in a swallowtail.
    # Model its cut edge as a small polygonal volume, visible from both sides.
    outline = [(.070,.020,.123),(.087,.020,.123),(.088,.017,.132),
               (.089,.007,.148),(.084,.004,.156),(.078,.007,.150),
               (.072,.004,.157),(.073,.011,.142)]
    tools["loft"]("Frayed vermilion bookmark", [outline,[(x,y+.002,z) for x,y,z in outline]], ribbon)
