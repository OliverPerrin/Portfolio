<h1 align="center">oliverperrin.com</h1>

<p align="center">Personal website of Oliver Perrin, machine learning engineer and founder of <a href="https://liminalml.com">LiminalML</a>.</p>

<p align="center"><a href="https://oliverperrin.com"><strong>Live site</strong></a></p>

---

## Run locally

This is a static website with no build step required.

```bash
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000).

## Pages

- `index.html` — Home
- `about.html` — About
- `projects.html` — Projects
- `experience.html` — Experience
- `contact.html` — Contact
- `writing/` — Essays, one folder per essay with its images (styles in `assets/writing.css`; equations are pre-rendered with KaTeX)

The site is built with vanilla HTML, CSS, and JavaScript. The homepage lazily loads LiminalML’s self-contained Studio runtime for the interactive LoRA, RoPE, and KV-cache scenes; see `assets/README.md` for source provenance. No build step or remote model service is required.

## Links

- [LinkedIn](https://www.linkedin.com/in/oliverperrin)
- [GitHub](https://github.com/OliverPerrin)
- [Email](mailto:oliver.t.perrin@gmail.com)

## LiminalML previews

The homepage links to the public LiminalML landing page, the RLHF article and the RoPE figure. Projects reuses the landing screenshot. LiminalML restricts iframe embedding, so visitors see local images and open the live pages by following the links.

The **Refresh LiminalML previews** GitHub Actions workflow runs daily at 09:23 UTC and can also be run manually from Actions. It captures signed-out pages with Chromium, checks for incomplete renders and commits changed PNGs to main for Netlify. Failed captures keep their previous images and flag the run for review. If a destination moves, update the paths in `scripts/liminal-previews.cjs` and the matching links in the HTML.
