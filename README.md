# RIVEDAM website v2 (static)

Plain HTML, CSS and JavaScript. No build step and no external requests: fonts are self-hosted in `fonts/`. Upload the contents of this folder to any static host (Cloudflare Pages, Netlify, Vercel or similar). `404.html` is picked up automatically by Cloudflare Pages and Netlify.

Pages: `index.html` (Home), `rhowi.html`, `vordan.html`, `expertise.html`, `about.html`, `contact.html` (Book a demo), `404.html`.

## Before publishing: replace or confirm
| Item | Where | Status |
|---|---|---|
| Domain `https://www.rivedam.com` | `<head>` canonical/OG tags, `sitemap.xml`, `robots.txt` | Placeholder. Change it if the live domain differs. |
| Demo form | `contact.html`, `<form data-endpoint="">` | Front end only. Add a form-service URL to `data-endpoint`. Until then, submitting opens the visitor's email app with the request addressed to ask@rivedam.com. `?product=rhowi|vordan|both|expertise` preselects the interest. |
| `ask@rivedam.com` | footer, mobile menu, contact page, CTAs | Confirm the mailbox is live. |
| Privacy policy | not included | Needed before collecting personal data through the form. |
| Hero animation content | `index.html`, `rhowi.html`, `vordan.html` | Illustrative sample names, files and counts, labelled "Design concept, illustrative". |
| Product status | all product copy | Written as design intent ("designed to"). Update once release status is confirmed. |

## Hero animation
HTML/CSS/JS only (`js/main.js`, `initDemo`). It alternates a Rhowi scene and a Vordan scene on the homepage and loops a single scene on each product page. The tabs are clickable, a Pause button is provided, it pauses when off screen, and with `prefers-reduced-motion: reduce` it shows a static final frame with no auto-advance.
