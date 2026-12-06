#!/usr/bin/env python3
"""CAD layout of the 3-axis milestone, generated from machine.json with CadQuery.

    python3 cnc/machine/cad.py

A LAYOUT model: overall sizes, travels and clearances are right for the settings, and space
is reserved for the tilting table. It has no fasteners, rails, screws or pockets yet, so it
is for checking proportions and estimating mass, not for manufacture.

Writes out/layout.step (assembly), out/layout.svg (line drawing) and out/masses.json.
Machine axes: X left-right, Y front-back (the operator stands at -Y), Z up. Units: mm.
"""
import json, os
import cadquery as cq
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "out"); os.makedirs(OUT, exist_ok=True)
m = json.load(open(os.path.join(HERE, "machine.json")))
tx, ty, tz = (m["travel_mm"][k] for k in "xyz")
RHO = 2.70e-6            # kg per mm3, aluminium

bed_x, bed_y = tx + 100, ty + 100
base_x, base_y = bed_x + 160, bed_y + 200
bed_top = 40
beam_under = bed_top + m["reserve_rotary_mm"] + tz + 60        # clearance for the tilting table, Z travel and the tool
beam_h, beam_d = 120, 60
side_x = bed_x / 2 + 50
up_bottom = 95

def box(sx, sy, sz, cx, cy, z0):
    return cq.Workplane("XY").box(sx, sy, sz, centered=(True, True, False)).translate((cx, cy, z0))

parts = {
    "base": box(base_x, base_y, 20, 0, 0, 0),
    "bed": box(bed_x, bed_y, 20, 0, 0, 20),
    "side_beam_left": box(40, base_y, 60, -side_x, 0, 20),
    "side_beam_right": box(40, base_y, 60, side_x, 0, 20),
    "upright_left": box(40, 100, beam_under + beam_h - up_bottom, -side_x, 0, up_bottom),
    "upright_right": box(40, 100, beam_under + beam_h - up_bottom, side_x, 0, up_bottom),
    "beam": box(2 * side_x - 40, beam_d, beam_h, 0, 0, beam_under),
    "x_carriage": box(160, 20, 200, 0, -(beam_d / 2 + 25), beam_under - 40),
    "z_plate": box(120, 15, tz + 150, 0, -(beam_d / 2 + 50), beam_under - 110),
    "spindle": cq.Workplane("XY").circle(32.5).extrude(200).translate((0, -(beam_d / 2 + 95), beam_under - 150)),
}
# the T-slots in the bed, so the drawing reads as a machine table
slots = cq.Workplane("XY")
for i in range(-2, 3):
    slots = slots.union(box(10, bed_y, 6, i * bed_x / 6, 0, bed_top - 6)) if i > -2 else box(10, bed_y, 6, i * bed_x / 6, 0, bed_top - 6)
parts["bed"] = parts["bed"].cut(slots)

colors = {"base": (0.12, 0.12, 0.14), "bed": (0.5, 0.52, 0.56), "spindle": (0.8, 0.82, 0.85)}
assy = cq.Assembly(name="reference_machine_3_axis")
for name, shape in parts.items():
    assy.add(shape, name=name, color=cq.Color(*colors.get(name, (0.2, 0.21, 0.24))))
assy.save(os.path.join(OUT, "layout.step"))

vol = {k: v.val().Volume() for k, v in parts.items()}
kg = {k: round(v * RHO, 2) for k, v in vol.items() if k != "spindle"}
moving = {
    "z": kg["z_plate"],
    "x": kg["z_plate"] + kg["x_carriage"],
    "y": kg["z_plate"] + kg["x_carriage"] + kg["beam"] + kg["upright_left"] + kg["upright_right"],
}
json.dump(dict(parts=kg, structure_moving_kg={k: round(v, 1) for k, v in moving.items()}, assumed_total_kg=m["moving_mass_kg"],
               envelope=dict(width=base_x, depth=base_y, height=beam_under - 110 + tz + 150, beam_clearance=beam_under - bed_top),
               note="Structure only, as solid aluminium blocks. Motors, spindle, rails and screws are extra."),
          open(os.path.join(OUT, "masses.json"), "w"), indent=1)

comp = assy.toCompound()
cq.exporters.export(comp, os.path.join(OUT, "layout.svg"), opt=dict(width=760, height=620, marginLeft=30, marginTop=30, showAxes=False,
    projectionDir=(1.0, -1.6, 0.9), strokeWidth=1.1, strokeColor=(95, 214, 227), hiddenColor=(70, 74, 80), showHidden=False))
# the exporter picks its own "up", which comes out inverted for this view: turn the drawing the right way round
svg_path = os.path.join(OUT, "layout.svg")
svg = open(svg_path).read()
i = svg.index("<g"); j = svg.rindex("</svg>")
open(svg_path, "w").write(svg[:i] + '<g transform="rotate(180 380 310)">' + svg[i:j] + "</g>" + svg[j:])
print("envelope", base_x, "x", base_y, "x", beam_under + beam_h, "mm | structure moving mass", moving, "| assumed", m["moving_mass_kg"])
