"""An empty winter uniform, in metres relative to the crest of the hook."""
from math import cos, exp, pi, sin, sqrt, tau

from make_curved_props import sweep


def locker_coat(t):
    t["asset"]("lockerCoat", 38)
    loft, mesh = t["loft"], t["mesh"]
    cloth, lapel, lining = "Winter serge", "Pressed serge", "Serge lining"
    trim, metal, wood = "Faded braid", "Uniform brass", "Beech hanger"
    cotton, wine, shade = "Shirt cotton", "Claret silk", "Tie underfold"
    t["MATERIALS"].update({
        cloth: ("344258", 9), lapel: ("46536a", 9), lining: ("171e2b", 9),
        trim: ("bc9e73", 9), metal: ("cba463", 3), wood: ("ad794e", 2),
        cotton: ("e1dcc8", 9), wine: ("903746", 9), shade: ("592637", 9),
    })

    def cord(name, path, radius, material, sides=6):
        return sweep(loft, name, path, radius, material, sides)

    # The wire curves around a 28 mm rail that runs along the hanger's X axis.
    hook = [(0, -.026 + .019*cos(a), .022*sin(a))
            for a in ((i-8)*pi/16 for i in range(21))]
    hook.extend([(0, -.051, .011), (0, -.065, 0), (0, -.117, 0)])
    cord("Curved hanger hook", hook, .005, metal, 8)
    cord("Spindle ferrule", [(0, -.084, 0), (0, -.116, 0)], .008, metal, 10)
    beam = []
    for x in (-.174, -.158, -.112, -.064, -.034, 0, .034, .064, .112, .158, .174):
        drop = .115 + .109*(abs(x)/.174)**1.17
        beam.append([(x, -drop + .02*cos(a), .011*sin(a))
                     for a in (i*tau/8 for i in range(8))])
    loft("Steam bent beech shoulders", beam, wood)

    # The cloth hangs from the shoulder points. Folds gather under the sleeves
    # and open toward the hem. Drop is measured down from the hook in metres.
    body = [
        (.154, .066, .032), (.166, .121, .044), (.184, .162, .054),
        (.197, .181, .059), (.224, .187, .067), (.267, .178, .071),
        (.321, .16, .073), (.396, .151, .068), (.467, .148, .062),
        (.518, .146, .059), (.559, .144, .058), (.604, .145, .056),
        (.65, .149, .057), (.713, .155, .054), (.783, .161, .052),
        (.837, .166, .054), (.866, .169, .055), (.87, .168, .054),
    ]

    def drape(drop, x, depth):
        free = min(1, max(0, (drop-.22)/.48))
        fold = .01*sin(66*x+drop*4) + .005*sin(105*x-drop*2)
        draw = .005*cos(81*drop+22*abs(x))*exp(-((drop-.54)/.095)**2)
        return depth + (free*fold + draw)*min(1, abs(x)*12) + .01*free

    def front(x, drop, relief=0):
        for low, high in zip(body, body[1:]):
            if high[0] >= drop:
                break
        u = max(0, min(1, (drop-low[0])/(high[0]-low[0])))
        w, d = [a+(b-a)*u for a, b in zip(low[1:], high[1:])]
        z = d*sqrt(max(0, 1-(x/w)**2))
        return x, -drop, drape(drop, x, z)+relief

    rings = []
    for drop, w, d in body:
        ring = []
        for i in range(44):
            a = tau*i/44
            x = w*sin(a)
            hem = max(0, (drop-.783)/.087)
            edge = (.01*sin(5*a+.8) + .006*sin(8*a) - .026*max(0, cos(a))**120)*hem
            ring.append((x, -drop-edge, drape(drop, x, d*cos(a))))
        rings.append(ring)
    rings.append([(x*.966, y+.002, z*.91) for x, y, z in rings[-1]])
    rings.append([(x*.96, y+.043, z*.9) for x, y, z in rings[-1]])
    loft("Blazer with rolled hem", rings, cloth)

    # Cross-sections of the folded cloth have a curved front and a flat return.
    # The same projection fits the shirt, braid and pockets to the underlying folds.
    def panel(name, rows, material, lift, bulge=.002, side=1):
        sections = []
        for drop, left, right in rows:
            ridge = [(u, 4*bulge*u*(1-u)) for u in (0, .25, .5, .75, 1)]
            strip = ridge + [(u, z-.003) for u, z in reversed(ridge)]
            sections.append([front(side*(left+(right-left)*u), drop, lift+z) for u, z in strip])
        loft(name, sections, material)

    # A hollow stand collar reveals the inside of the hanger at eye level.
    neck = []
    for h, rx, rz in [(.184, .079, .05), (.143, .072, .044), (.136, .071, .042),
                      (.136, .065, .037), (.151, .064, .036), (.18, .064, .038)]:
        neck.append([(rx*sin(i*tau/20), -h-.017*cos(i*tau/20), rz*cos(i*tau/20))
                     for i in range(20)])
    loft("Collar stand", neck, cotton)
    panel("White shirt front", [(.157, -.058, .058), (.185, -.074, .074),
          (.235, -.067, .067), (.32, -.052, .052), (.394, -.035, .035),
          (.481, -.003, .003)], cotton, .005)
    for s in (-1, 1):
        panel("Folded collar leaf", [(.152, .038, .064), (.173, .002, .076),
              (.21, .025, .063), (.251, .051, .054)], cotton, .019, .007, s)
        panel("Collar notch", [(.145, .068, .074), (.188, .063, .113),
              (.207, .058, .122), (.232, .054, .071)], lapel, .012, .004, s)
        edge = [(.217, .056, .069), (.241, .055, .135), (.304, .049, .106),
                (.389, .03, .064), (.463, .005, .027), (.497, -.004, .001)]
        panel("Notched lapel", edge, lapel, .015, .006, s)
        cord("Lapel piping", [front(x*s, drop, .016) for drop, _, x in edge],
             .0023, trim)
        panel("Slashed pocket", [(.649, .054, .126), (.653, .043, .136),
              (.665, .044, .137), (.672, .05, .133)], lining, .006, .003, s)
        panel("Pocket flap", [(.635, .045, .135), (.643, .041, .138),
              (.659, .043, .136), (.664, .051, .128)], lapel, .01, .004, s)
        cord("Pocket binding", [front(s*(.041+.097*u), .643, .011+.016*u*(1-u))
                                for u in (0, .25, .5, .75, 1)], .0018, trim)

    # A slack, striped tie sits between the shirt points and the lapels.
    panel("Four in hand", [(.174, -.025, .025), (.183, -.031, .03),
          (.209, -.016, .016), (.214, -.012, .012)], wine, .029, .008)
    panel("Silk blade", [(.208, -.014, .013), (.232, -.016, .014),
          (.261, -.018, .017), (.327, -.024, .022), (.382, -.026, .026),
          (.438, -.016, .016), (.476, -.002, .002)], wine, .013, .008)
    for drop, width in [(.265, .018), (.332, .023), (.391, .024)]:
        for dz, material in [(0, trim), (.01, shade)]:
            path = [front(u*width, drop+dz-.013*u, .014+.008*(1-u*u))
                    for u in (-1, -.5, 0, .5, 1)]
            cord("School tie stripe", path, .0024, material, 5)

    cord("Facing edge", [front(.012, h, .002) for h in (.49, .58, .65, .73, .8, .842)],
         .0023, lining)

    def button(x, drop, z, size):
        path = [(x, -drop, z+h*size) for h in (0, .29, .46, .6)]
        cord("Convex brass button", path, [size*k for k in (.76, 1, .93, .52)], metal, 10)

    for drop in (.505, .596, .687):
        button(-.003, drop, front(-.003, drop)[2], .011)

    # The shield has a stitched border, a dark field and a gold five-point star.
    def insignia(x, y, lift):
        return front(.107+x*.84, .407+y*.84, lift)

    def shield(scale, lift, material):
        outline = [(-.03, -.026), (0, -.032), (.03, -.026), (.027, .009),
                   (.018, .024), (0, .037), (-.018, .024), (-.027, .009)]
        loft("Embroidered shield", [[insignia(x*scale, y*scale, z)
                                     for x, y in outline] for z in (lift-.004, lift)], material)

    shield(1, .011, trim)
    shield(.83, .013, shade)
    star = []
    for j in range(10):
        angle, r = j*pi/5, .019 if j%2 == 0 else .008
        star.append(insignia(r*sin(angle), -.004-r*cos(angle), .017))
    mesh("Star on breast", star+[insignia(0, -.004, .018)],
         [(10, (j+1) % 10, j) for j in range(10)], trim)

    # Turn each flattened sleeve slightly forward below a softly crushed elbow.
    sleeve = [
        (.185, .157, .001, .01, .022), (.2, .168, .002, .03, .044),
        (.226, .175, .002, .041, .061), (.284, .176, .0, .045, .063),
        (.364, .176, -.008, .042, .058), (.455, .179, -.016, .037, .052),
        (.494, .18, -.017, .038, .051), (.515, .179, -.015, .033, .044),
        (.533, .177, -.009, .038, .052), (.549, .179, -.004, .033, .042),
        (.569, .175, .002, .038, .048), (.626, .174, .018, .033, .044),
        (.703, .167, .035, .031, .043), (.774, .158, .051, .031, .041),
        (.816, .155, .062, .034, .041), (.823, .155, .063, .034, .04),
        (.824, .155, .063, .029, .035), (.801, .155, .063, .026, .032),
    ]
    for s in (-1, 1):
        def section(drop, x, z, rx, rz):
            bent = min(1, max(0, (drop-.32)*2.2))
            row = []
            for i in range(16):
                a = i*tau/16
                crease = .003*sin(5*a+drop*9)
                dy = .01*sin(2*a+s)*exp(-((drop-.53)/.076)**2)
                row.append((s*(x+(rx+crease)*sin(a)), -drop+dy+s*.011*bent,
                            z+(rz+crease)*cos(a)+s*bent*.01))
            return row
        loft("Creased set-in sleeve", [section(*v) for v in sleeve], cloth)
        loft("Turned cuff", [section(h, .157, .056, .035, .044) for h in (.788, .796)], lapel)
        cuff = [section(h, .154, .065, rx, rz)
                for h, rx, rz in [(.804, .027, .032), (.835, .028, .034),
                                  (.835, .025, .031), (.813, .021, .027)]]
        loft("Shirt cuff", cuff, cotton)
        for h in (.753, .775):
            button(.175*s, h-.011*s, .08+s*.01, .006)
