# liaolc.github.io

Personal site of Lejun (Roy) Liao. Plain HTML and CSS with no build step.

| File | What it is |
| --- | --- |
| `index.html` | Home page: about, news, publications, teaching & service, awards |
| `blog.html` | Technical project write-ups (coming soon) |
| `personal.html` | Personal posts and side projects (coming soon) |
| `style.css` | All styling. Colors for both themes are at the top. |
| `site.js` | Lights on/off toggle and the fade-in |
| `files/` | CV and paper PDFs |

## Editing

- **News:** edit the `<aside class="log">` list at the top of `index.html`, newest first.
- **Publications:** copy a `<li class="pub">` block. Give it an `id` if the About paragraph links to it.
- **CV:** replace `files/cv.pdf` with a file of the same name.
- **Headshot:** put the image in `files/` and uncomment the `<img>` line in the header.

## Preview locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000.
