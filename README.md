# Portfolio

A plain HTML/CSS one-page portfolio. No build step: edit the files and push.

## Editing

- **Text and projects:** `index.html`. Every spot you will likely want to change is marked with an `<!-- EDIT: ... -->` comment.
- **Add a project:** copy one `<article class="card">...</article>` block in the Projects section and change its text.
- **Colors and fonts:** the variables at the top of `style.css`.
- **After changing `style.css`:** bump the `?v=` number on the stylesheet link in `index.html`, so visitors never get an old cached stylesheet with new HTML.

## Publishing

The site is served by GitHub Pages from the `main` branch. Every push to `main` goes live within a minute or two.

```
git add -A
git commit -m "Update site"
git push
```

The `CNAME` file (once added) holds the custom domain. Don't delete it, or the domain stops working.
