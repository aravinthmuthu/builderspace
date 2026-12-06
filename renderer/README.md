# Renderer

Everything here is generic. It knows nothing about CNC: it reads product folders and draws them.

    site/       the website: one page, one view at a time (welcome, watch, machine, sandbox, principles, process, build)
      index.html, site.js   layout and logic; renders whatever product it is given
      library.js            loads the products the build found; defines the product shape (read its header comment)
      process.js            the eight stages every hardware product goes through, shared by all products
      agents.js, sources.js drafting an outline for a product that has no folder yet ("Build something else")
      personas.js           audiences; kept for later, not shown in the current layout
    viewer/     the 3D explorer: loads a product's model.js and components.js
    engine/     the film engine: draws any moment of a film.js on demand (index.html, style.css, engine.js, kit.js)
    tools/
      build-site.mjs        product folders -> out/site/ (the publishable website)
      build.sh              a product's film.js -> rendered film with music, effects and narration -> <product>/media/
      render.mjs            frames and scene files (used by build.sh; also --stills and --only for checking)
      audio.py              music and sound effects, synthesized from the film's own events
      narrate.py            records the narration lines into one voice track
    STYLE.md                the visual style in a form you can paste into another tool
    FRAMEWORK.md            the product shape, the trust levels and the drafting agents in detail

## Run

    npm install                                   # three.js and the fonts
    node tools/build-site.mjs                     # every product folder beside this one -> out/site/
    node tools/build-site.mjs --local             # same, loading three.js from node_modules for offline testing

    tools/build.sh ../cnc/film.js                 # reel, 1080 x 1920
    tools/build.sh ../cnc/film.js --format land   # landscape, 1920 x 1080
    node tools/render.mjs ../cnc/film.js --stills 2,16,48    # look at frames before a full render
    node tools/render.mjs ../cnc/film.js --only 3            # redo one 6-second scene file

Films need Node 20+, Playwright's Chromium, ffmpeg, and Python 3 with numpy and scipy. A 60-second film takes
about half an hour per format on two cores without a GPU.

Narration needs `pip install kokoro-onnx soundfile` and the two Kokoro model files (`kokoro-v1.0.onnx`,
`voices-v1.0.bin`, from the kokoro-onnx project's GitHub releases) in a folder named by `KOKORO_DIR`.
Without them the film is built with music and effects only.

## How a product reaches the page

`build-site.mjs` copies each product folder into `out/site/<folder>/` and writes `out/site/products.js`, a list of
them. It writes `index.html`, the gallery (one card per product, then the builds they list as planned), and
`<folder>.html` for each product: the site page with `window.PRODUCT` set to that folder. `library.js` reads that list, adds the shared process stages, and turns each product's relative file names
into paths the page can load. `site.js` renders the product its page names (`window.PRODUCT`), else the first; the explorer is told which product to show by
the name of its frame. Nothing in `site/`, `viewer/` or `engine/` names a product.

## Writing a film

A film is one `film.js` in a product folder: camera keys, headers, callout labels, counter, rows, end card and sound
cues on a timeline, over a 3D model built by the product's `model.js`. The engine exposes `renderFrame(t)`, so
renders are repeatable and one scene can be redone without touching the rest. `../cnc/film.js` is the worked example.
