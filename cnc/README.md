# cnc

Everything for the 5-axis CNC product. The renderer reads `product.js` and nothing else directly.

    product.js      the entry point: gathers everything below into one product
    pack.js         the content: milestones, stage notes, film scripts, subsystems, principles, method steps, the manual, narration
    components.js   the modelled parts, their typical specs and Indian supplier leads (checked 6 Dec 2026)
    sandbox.js      the virtual machine: six benches, the model behind them, and five fault-finding cases
    model.js        the 3D machine, shared by the explorer and the film
    film.js         the timeline of the film "3, 4 and 5 axes"
    media/          film.mp4 (reel), film-land.mp4 (landscape), and their poster frames; narration is recorded in
    machine/        the worked example
      machine.json    every input number
      design.py       calculations, LinuxCNC axis parameters, test G-code and its plot  ->  out/
      cad.py          parametric CAD layout (needs CadQuery)                            ->  out/
      out/            design.json, axes.ini, test_part.ngc, test_part.png, layout.step, layout.svg, masses.json

To change the machine: edit `machine/machine.json`, run `python3 machine/cad.py` then `python3 machine/design.py`,
and rebuild the site. To change the film: edit `film.js` or the `narration` in `pack.js`, then run
`../renderer/tools/build.sh film.js` (and again with `--format land`).
