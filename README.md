# deeplabs.me

Deep Patel's website. Plain HTML, CSS and JavaScript with no build step.

- `index.html`: the home page
- Failure modes, one folder each: `magnets/`, `airship/`, `organism/`, `farm/`, `rocket/`
- Thought experiments, one folder each: `orbit/`, `vacuum/`
- `site.css`: all styling
- `js/site.js`: the interactive figures. `js/organism.js`: the organism. `js/data.js`: results exported from the simulations
- `img/`: pictures rendered from the simulations
- `feed.xml` and `sitemap.xml`

To add a page, copy one of those folders, change the text, and add it to `index.html`, `feed.xml` and `sitemap.xml`.
After changing CSS or JavaScript, raise the `?v=` number where the file is linked.

To see it locally, run `python -m http.server 8123` in this folder and open http://localhost:8123.

Every push to `main` goes live in a minute or two. `CNAME` holds the domain, so don't delete it.
