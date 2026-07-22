# m2e-site

Marketing site for **Mission To Enceladus, Inc. (M2E)** — a subsidiary of Space Ocean Corp.

Static HTML/CSS/JS. No build step, no dependencies.

```
index.html      single page: hero, studio, game, gallery, values, signup, careers
thanks.html     signup confirmation (noindex)
styles.css      all styling; palette variables at the top of the file
script.js       sticky nav, scroll reveals, footer year
assets/         hero + gallery art, favicon, OG card
netlify.toml    publish dir, security headers, asset caching
```

## Local preview

Any static server works:

```bash
npx serve .
```

## Deploy (Netlify)

1. Push this folder to a GitHub repo.
2. Netlify → **Add new site → Import an existing project** → pick the repo.
3. Build command: *(leave empty)*. Publish directory: `.`
4. **Domain management → Add a custom domain** → point DNS at Netlify.

### Email signup

The form on `#signup` uses **Netlify Forms** (`data-netlify="true"`). It only
activates on a deployed Netlify site — submissions land under **Site → Forms →
`updates`**. Nothing to configure; a hidden honeypot field handles spam.

To forward submissions to an inbox: Netlify → Forms → Form notifications.

## Content sourced from the pitch deck

Public-facing material only. Deliberately **excluded** from the site: market
sizing, revenue/DAU projections, funding round and budget allocation, the
competitor comparison table, and infrastructure cost claims.

Gallery images are concept art and pre-alpha renders, labelled as such.

## Editing

- Colours: CSS custom properties in the `:root` block of `styles.css`.
- Email addresses (`hello@`, `careers@`) appear in `index.html` — update once the
  domain's mail is live.
- The canonical URL, OG image URLs, `robots.txt` and `sitemap.xml` all assume
  `https://m2e.games/`. Search and replace if the domain changes.
