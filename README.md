# Build manuals

A website that teaches someone how a complex product is built, from idea to a working machine. The first product is a
5-axis CNC machine. The site is generic; each product is a folder.

    process/     how this project got here: decisions, what exists, what is checked, what is open
    cnc/         everything for the 5-axis CNC and nothing else: content, 3D model, sandbox, film, worked example, videos
    renderer/    everything generic: the website, the 3D explorer, the film engine and the build tools

To build the website:

    cd renderer && npm install && node tools/build-site.mjs      # -> renderer/out/site/

To add a product, add a folder beside `cnc/` with a `product.js` and rebuild. See `renderer/FRAMEWORK.md`.

The machine shown is an illustration, not a validated design. Nothing here has been reviewed by an engineer.

## Live

https://learningsimplified.ai/builderSpace/ is the gallery of builds; each product opens at /builderSpace/<folder> (the CNC at
/builderSpace/cnc). First live 6 Dec 2026. It is a static drop onto the learningsimplified Fly app, with no server change:

    renderer/out/site/*   ->  app/frontend/dist/builderSpace/
    out/site/index.html   ->  also app/frontend/dist/builderSpace.html (the server answers /builderSpace and /builderSpace/
                              with that file; the gallery adds the trailing slash, a product page removes it)

Stage those under a folder's `app/`, check no test window is open, then run `deploy/hot.sh <folder>` from the feynman repo.
The server does not answer byte-range requests, so the films may not play in Safari (iPhone, iPad, Mac).
