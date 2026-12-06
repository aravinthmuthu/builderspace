#!/usr/bin/env python3
"""Reference machine: every number is calculated here from machine.json.

    python3 cnc/machine/design.py

Writes, into cnc/machine/out/:
  design.json        the worked calculations (also copied into the site as design.js)
  axes.ini           LinuxCNC axis parameters (a fragment, not a complete configuration)
  test_part.ngc      3-axis test program: square, circle and diamond grooves
  test_part.png      the program plotted back from the G-code text, as a check
"""
import json, math, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "out")
os.makedirs(OUT, exist_ok=True)
m = json.load(open(os.path.join(HERE, "machine.json")))
c, d, req, tr = m["cut"], m["drive"], m["requirements"], m["travel_mm"]
r3 = lambda x, n=3: float(f"{x:.{n}g}")          # round to n significant figures for display
calcs = []


def calc(cid, sub, title, explain, steps, result, verdict):
    calcs.append(dict(id=cid, sub=sub, title=title, explain=explain,
                      steps=[dict(label=a, how=b, value=v) for a, b, v in steps], result=result, verdict=verdict))


# ---------------------------------------------------------------- 1. the cut
feed_mm_min = c["rpm"] * c["flutes"] * c["chip_load_mm"]
feed = feed_mm_min / 60                                             # mm/s
mrr = c["axial_mm"] * c["radial_mm"] * feed                         # mm3/s
p_cut = mrr * c["specific_energy_J_mm3"]                            # W
v_cut = math.pi * c["tool_d_mm"] * c["rpm"] / 60 / 1000             # m/s at the cutting edge
f_cut = p_cut / v_cut                                               # N, tangential
f_design = f_cut * c["force_safety"]
calc("force", "M1", "How hard does the cutter push?",
     "Everything about the frame starts from the force of the cut. We pick the hardest cut the machine should make, work out how fast it removes metal, turn that into power, and turn power into force.",
     [("Feed rate", "spindle speed × number of flutes × chip per flute", f"{feed_mm_min:.0f} mm/min"),
      ("Metal removed per second", "depth of cut × width of cut × feed", f"{mrr:.0f} mm³/s"),
      ("Power at the cutter", f"metal removed × {c['specific_energy_J_mm3']} J per mm³ for aluminium", f"{p_cut:.0f} W"),
      ("Speed of the cutting edge", "π × tool diameter × spindle speed", f"{v_cut:.2f} m/s"),
      ("Cutting force", "power ÷ edge speed", f"{f_cut:.0f} N"),
      ("Design force", f"cutting force × {c['force_safety']} for dull tools and entry shocks", f"{f_design:.0f} N")],
     f"Design the machine for {f_design:.0f} N at the tool.",
     f"About the weight of a {f_design / 9.81:.0f} kg mass. Small, because aluminium is soft and the tool is 6 mm.")

# ---------------------------------------------------------------- 2. stiffness
budget = req["accuracy_mm"] * m["stiffness"]["deflection_share"]
k_req = f_design / (budget * 1000)                                   # N/µm
calc("stiffness", "M1", "How stiff must the machine be?",
     "A machine bends when the cutter pushes on it. If it bends too far, the part comes out wrong. We allow bending to use up only a share of the accuracy target and leave the rest for everything else that goes wrong.",
     [("Accuracy target", "from the requirements", f"{req['accuracy_mm']} mm"),
      ("Share allowed for bending", "a design choice", f"{m['stiffness']['deflection_share'] * 100:.0f}%"),
      ("Bending allowed at the tool", "target × share", f"{budget * 1000:.0f} µm"),
      ("Stiffness needed", "design force ÷ bending allowed", f"{k_req:.1f} N/µm")],
     f"The tool must not move more than {budget * 1000:.0f} µm under {f_design:.0f} N, which is {k_req:.1f} N/µm.",
     "This is the number the frame, rails, screws and spindle together have to meet. It is demanding for a benchtop machine, and has to be measured on the finished frame.")

# ---------------------------------------------------------------- 3. resolution and screw speed
steps_rev = d["motor_steps"] * d["microstep"]
steps_mm = steps_rev / d["lead_mm"]
res_um = 1000 / steps_mm
rapid = d["rapid_mm_min"] / 60                                       # mm/s
screw_rpm = d["rapid_mm_min"] / d["lead_mm"]
ncr = {}
for ax in "xyz":
    L = tr[ax] + d["screw_overhang_mm"]
    ncr[ax] = d["fixity_factor"] * d["screw_root_mm"] / L ** 2 * 1e7 * 0.8   # rpm, with 80% margin
worst = min(ncr, key=ncr.get)
calc("screw", "M2", "Which screw, and how fine can it move?",
     "A ball screw turns the motor's rotation into straight-line motion. Its lead, the distance moved per turn, sets both how fine a step is and how fast the screw must spin. A long thin screw whips like a skipping rope if it spins too fast, so we check that too.",
     [("Steps per turn", "motor steps × microsteps", f"{steps_rev}"),
      ("Steps per millimetre", "steps per turn ÷ screw lead", f"{steps_mm:.0f}"),
      ("Smallest move", "1 ÷ steps per millimetre", f"{res_um:.1f} µm"),
      ("Screw speed at top speed", "rapid speed ÷ lead", f"{screw_rpm:.0f} rpm"),
      (f"Safe screw speed, longest axis ({worst.upper()})", "standard whip formula for a screw fixed at one end and supported at the other, with a 20% margin", f"{ncr[worst]:.0f} rpm")],
     f"A {d['screw_d_mm']} mm screw with {d['lead_mm']} mm lead gives {res_um:.1f} µm steps and runs at {screw_rpm:.0f} rpm.",
     ("Passes: " if screw_rpm < ncr[worst] else "FAILS: ") + f"the screw runs at {screw_rpm / ncr[worst] * 100:.0f}% of its safe speed, and one step is {res_um / (req['accuracy_mm'] * 1000) * 100:.0f}% of the accuracy target.")

# ---------------------------------------------------------------- 4. motor torque per axis
torque = {}
rows = []
j_screw = {ax: math.pi * 7850 * (d["screw_d_mm"] / 1000) ** 4 * ((tr[ax] + d["screw_overhang_mm"]) / 1000) / 32 for ax in "xyz"}
for ax in "xyz":
    mass = m["moving_mass_kg"][ax]
    f_acc = mass * d["accel_mm_s2"] / 1000
    f_wt = mass * 9.81 if ax == "z" else 0
    thrust = f_design + f_acc + d["friction_N"] + f_wt
    t_thrust = thrust * (d["lead_mm"] / 1000) / (2 * math.pi * d["efficiency"])
    alpha = (d["accel_mm_s2"] / 1000) / (d["lead_mm"] / 1000 / (2 * math.pi))
    t_inertia = (j_screw[ax] + d["rotor_inertia_kgm2"]) * alpha
    torque[ax] = dict(thrust=thrust, need=(t_thrust + t_inertia) * d["torque_safety"], raw=t_thrust + t_inertia)
    rows.append((f"{ax.upper()} axis", f"push {thrust:.0f} N" + (" including its own weight" if f_wt else "") + f", then × {d['torque_safety']} margin",
                 f"{torque[ax]['need']:.2f} N·m at {screw_rpm:.0f} rpm"))
t_max = max(t["need"] for t in torque.values())
calc("motor", "E2", "How strong must each motor be?",
     "Each motor has to push against the cut, speed up the moving parts, overcome friction, and on the vertical axis lift the weight. The screw turns that push into a twisting force on the motor. Stepper motors lose torque as they spin faster, so the figure that matters is torque at running speed, not the holding torque printed on the label.",
     [("Push needed", "design force + mass × acceleration + friction (+ weight on Z)", "per axis, below")] + rows,
     f"Choose motors that still give {t_max:.2f} N·m at {screw_rpm:.0f} rpm.",
     "Check this against the motor maker's torque-speed curve at your supply voltage. A motor's holding torque is usually several times higher than what it delivers at this speed.")

# ---------------------------------------------------------------- 5. spindle
p_spindle = p_cut * m["spindle"]["power_margin"]
calc("spindle", "M4", "How much spindle power?",
     "The spindle has to deliver the cutting power with room to spare, because small spindles give less than their rated power at low speed and heat up when run at their limit.",
     [("Power at the cutter", "from the first calculation", f"{p_cut:.0f} W"),
      ("Margin", "a design choice", f"× {m['spindle']['power_margin']}"),
      ("Rated power to look for", "cutter power × margin", f"{p_spindle:.0f} W or more")],
     f"A spindle rated {p_spindle:.0f} W or more, reaching at least {c['rpm']} rpm.",
     "Small tools need high speed more than high power, so check the speed range before the power rating.")

# ---------------------------------------------------------------- control parameters (LinuxCNC axis fragment)
axes = []
ini = ["# LinuxCNC axis parameters for the 3-axis milestone, generated from machine.json.",
       "# A FRAGMENT, not a complete configuration: it has no pin mapping or step timing, which depend on",
       "# the interface card. Generated, not yet run on LinuxCNC. Lengths in mm, speeds in mm/s.", ""]
for j, ax in enumerate("xyz"):
    lo, hi = (-tr[ax], 0) if ax == "z" else (0, tr[ax])
    a = dict(axis=ax.upper(), joint=j, scale=steps_mm, max_vel=round(rapid, 1), max_acc=d["accel_mm_s2"], min=lo, max=hi,
             home_seq=0 if ax == "z" else 1)
    axes.append(a)
    ini += [f"[AXIS_{a['axis']}]", f"MAX_VELOCITY = {a['max_vel']}", f"MAX_ACCELERATION = {a['max_acc']}", f"MIN_LIMIT = {lo}", f"MAX_LIMIT = {hi}", "",
            f"[JOINT_{j}]", "TYPE = LINEAR", f"SCALE = {steps_mm:.0f}", f"MAX_VELOCITY = {a['max_vel']}", f"MAX_ACCELERATION = {a['max_acc']}",
            f"MIN_LIMIT = {lo}", f"MAX_LIMIT = {hi}", "HOME = 0", f"HOME_SEQUENCE = {a['home_seq']}", ""]
open(os.path.join(OUT, "axes.ini"), "w").write("\n".join(ini))

# ---------------------------------------------------------------- 3-axis test program
tp = m["test_part"]
z, sz = -tp["depth_mm"], tp["safe_z_mm"]
slot_power = c["tool_d_mm"] * tp["depth_mm"] * feed * c["specific_energy_J_mm3"]
plunge = feed_mm_min / 3
g = ["( 3-axis test pattern: square, circle and diamond grooves )",
     "( Generated from machine.json. Not yet run on a machine. )",
     f"( Stock {tp['stock_mm'][0]} x {tp['stock_mm'][1]} x {tp['stock_mm'][2]} mm aluminium. Work zero: centre of the top face. )",
     f"( Tool: {c['tool_d_mm']} mm {c['flutes']}-flute end mill. Grooves {tp['depth_mm']} mm deep, cut on the centre line. )",
     "( First run: with no tool, then above the part, at reduced feed. )",
     "G21 G90 G17 G40 G49 G54", f"S{c['rpm']} M3", "G4 P3", f"G0 Z{sz}"]
def groove(name, pts):
    g.append(f"( {name} )"); g.append(f"G0 X{pts[0][0]:.3f} Y{pts[0][1]:.3f}"); g.append(f"G1 Z{z:.3f} F{plunge:.0f}")
    for i, (x, y) in enumerate(pts[1:] + pts[:1]):
        g.append(f"G1 X{x:.3f} Y{y:.3f}" + (f" F{feed_mm_min:.0f}" if i == 0 else ""))
    g.append(f"G0 Z{sz}")
h = tp["square_mm"] / 2
groove("square: checks scaling on X and Y", [(-h, -h), (h, -h), (h, h), (-h, h)])
r = tp["circle_d_mm"] / 2
g += ["( circle: shows backlash where an axis reverses )", f"G0 X{r:.3f} Y0.000", f"G1 Z{z:.3f} F{plunge:.0f}", f"G2 X{r:.3f} Y0.000 I{-r:.3f} J0.000 F{feed_mm_min:.0f}", f"G0 Z{sz}"]
q = tp["diamond_mm"] / 2
groove("diamond: both axes moving together", [(q, 0), (0, q), (-q, 0), (0, -q)])
g += ["G0 Z25", "M5", "G0 X0 Y0", "M2"]
open(os.path.join(OUT, "test_part.ngc"), "w").write("\n".join(g) + "\n")

# plot it back from the text, with a separate little reader, to check what was written
def backplot(text):
    x = y = zz = 0.0; mode = 0; cuts, rapids = [], []
    for line in text.splitlines():
        line = re.sub(r"\(.*?\)", "", line).strip()
        if not line: continue
        w = dict((k, float(v)) for k, v in re.findall(r"([XYZIJ])(-?\d+\.?\d*)", line))
        gs = [int(v) for v in re.findall(r"G(\d+)(?![\d.])", line)]
        for v in gs:
            if v in (0, 1, 2, 3): mode = v
        if not any(k in w for k in "XYZ"): continue
        nx, ny, nz = w.get("X", x), w.get("Y", y), w.get("Z", zz)
        if mode in (2, 3) and ("I" in w or "J" in w):
            cx, cy = x + w.get("I", 0), y + w.get("J", 0); rad = math.hypot(x - cx, y - cy)
            a0 = math.atan2(y - cy, x - cx); a1 = math.atan2(ny - cy, nx - cx)
            if mode == 2: a1 = a1 - 2 * math.pi if a1 >= a0 else a1
            else: a1 = a1 + 2 * math.pi if a1 <= a0 else a1
            pts = [(cx + rad * math.cos(a0 + (a1 - a0) * t / 72), cy + rad * math.sin(a0 + (a1 - a0) * t / 72)) for t in range(73)]
            cuts.append(pts)
        else:
            (cuts if (mode == 1 and zz < 0 and nz < 0) else rapids).append([(x, y), (nx, ny)])
        x, y, zz = nx, ny, nz
    return cuts, rapids
cuts, rapids = backplot("\n".join(g))
import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
fig, axp = plt.subplots(figsize=(6, 6), dpi=130); fig.patch.set_facecolor("#15161a"); axp.set_facecolor("#15161a")
s2 = tp["stock_mm"][0] / 2
axp.add_patch(plt.Rectangle((-s2, -tp["stock_mm"][1] / 2), tp["stock_mm"][0], tp["stock_mm"][1], fill=False, ec="#8d9299", lw=1))
for seg in rapids: axp.plot(*zip(*seg), color="#8d9299", lw=0.6, ls=":")
for seg in cuts: axp.plot(*zip(*seg), color="#5fd6e3", lw=c["tool_d_mm"] * 1.15, solid_capstyle="round", alpha=0.35); axp.plot(*zip(*seg), color="#5fd6e3", lw=1.2)
axp.set_aspect("equal"); axp.set_xlim(-48, 48); axp.set_ylim(-48, 48)
axp.tick_params(colors="#8d9299", labelsize=8); [sp.set_color("#3a3d42") for sp in axp.spines.values()]
axp.set_xlabel("X, mm", color="#8d9299"); axp.set_ylabel("Y, mm", color="#8d9299")
fig.savefig(os.path.join(OUT, "test_part.png"), bbox_inches="tight"); plt.close(fig)
xs = [p[0] for s_ in cuts for p in s_]; ys = [p[1] for s_ in cuts for p in s_]
check_plot = dict(cut_moves=len(cuts), x=[min(xs), max(xs)], y=[min(ys), max(ys)], inside_stock=max(map(abs, xs + ys)) + c["tool_d_mm"] / 2 <= s2)

# ---------------------------------------------------------------- CAD masses, if cad.py has been run
masses = None
mp = os.path.join(OUT, "masses.json")
if os.path.exists(mp):
    masses = json.load(open(mp))
    sm, am = masses["structure_moving_kg"], masses["assumed_total_kg"]
    masses["rows"] = [[ax.upper(), sm[ax], am[ax], round(am[ax] - sm[ax], 1)] for ax in "xyz"]
    tight = [ax.upper() for ax in "xyz" if sm[ax] > 0.7 * am[ax]]
    masses["verdict"] = (f"On {' and '.join(tight)}, the structure alone uses most of the assumed moving mass, before the spindle, motors and rails are added. "
                         "Either lighten those parts or raise the assumed mass and recalculate the motors.") if tight else "The structure leaves room for the bought-in parts on every axis."

design = dict(
    name=m["name"], status=m["status"],
    assumptions=[
        ("Largest part", f"about a {req['part_cube_mm']} mm cube", "Small enough for a lab bench or a first build"),
        ("Materials", req["materials"], "Steel would need a much heavier and costlier machine"),
        ("Target accuracy", f"{req['accuracy_mm']} mm", "A typical figure for a careful small machine; not yet agreed"),
        ("Travel", f"X {tr['x']} · Y {tr['y']} · Z {tr['z']} mm", "Covers the part with room for the tilting table later"),
        ("Hardest cut", f"{c['tool_d_mm']} mm tool, {c['axial_mm']} mm deep, {c['radial_mm']} mm wide, in aluminium", "Sets the design force"),
        ("Target cost", "Not set", "Needed before parts can be chosen")],
    calcs=calcs,
    axes=axes,
    test=dict(feed=round(feed_mm_min), plunge=round(plunge), depth=tp["depth_mm"], slot_power=round(slot_power), design_power=round(p_cut), check=check_plot,
              measures=[["Square", "Side lengths on X and on Y", "Scaling error on each axis"], ["Circle", "Roundness, and flats at the four quadrants", "Backlash where an axis reverses"],
                        ["Diamond", "Straightness of the 45° sides", "How well two axes move together"]]),
    masses=masses,
    files=[dict(name="machine.json", what="Every input number. Change one and regenerate everything.", kind="settings"),
           dict(name="layout.step", what="CAD layout of the 3-axis machine, to open in FreeCAD, Fusion or SolidWorks.", kind="CAD"),
           dict(name="axes.ini", what="LinuxCNC axis parameters. A fragment, not a complete configuration.", kind="control"),
           dict(name="test_part.ngc", what="G-code for the square, circle and diamond test pattern.", kind="CAM")],
    numbers=dict(design_force=round(f_design), stiffness=r3(k_req), budget_um=round(budget * 1000), steps_mm=round(steps_mm), res_um=r3(res_um, 2),
                 screw_rpm=round(screw_rpm), torque=r3(t_max, 2), spindle_w=round(p_spindle)))
json.dump(design, open(os.path.join(OUT, "design.json"), "w"), indent=1, ensure_ascii=False)
print(json.dumps(design["numbers"]), "| plot check", check_plot, "| slot power", round(slot_power), "W vs design", round(p_cut), "W")
