# m2e-site

Marketing site for **Mission To Enceladus, Inc. (M2E)** — a subsidiary of Space Ocean Corp.

Static HTML/CSS/JS. No build step, no dependencies.

```
index.html      single page, in this order: Last Crew Out, the six rounds, trailer and prices,
                what's next and sign-up, Out There, the team, about M2E, careers
thanks.html     sign-up confirmation (noindex)
styles.css      all styling; palette variables at the top of the file
script.js       sticky nav, moving hero, trailer player, scroll reveals, footer year
assets/         pictures, logo, share card
netlify.toml    publish dir, security headers, asset caching
```

The page leads with the game you can play today, then what comes next, then the company.

## When something changes

- **Price:** search `index.html` for `$3.99`. It appears in the hero button, the "Start free" heading,
  the full-game card and the "Now" step of the timeline. The Buy Now box updates itself from itch.io.
- **Season 2 comes out:** change the "What's next" heading, the timeline, the full-game card and the
  "Season 2 pictures" note, and add its six rounds to the round list.
- **Steam page opens:** link it from the timeline and add a Steam button to the hero.
- **Someone joins or leaves:** edit the list under `id="team"` in `index.html`, and the 12 and 13 in
  its headline and last line. Ask before adding a name.
- **The moving hero:** `hero-loop*.mp4` is a silent 14-second loop recorded from the game's title screen
  (AV1, with H.264 for older browsers, and a tighter crop for phones). `hero-ship*.webp` is its first
  frame. Replace them together, so the still and the video line up.
- **Pictures:** give a new picture a new file name. Everything in `assets/` is cached for a year.
- **`styles.css` or `script.js`:** raise the `?v=` number in `index.html` and `thanks.html`, so
  visitors don't get an old copy.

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

The *Out There* pictures are concept art and pre-alpha renders, labeled as such. The *Last Crew Out*
pictures are frames from the game with its on-screen display hidden.

## Editing

- Colors: CSS custom properties in the `:root` block of `styles.css`.
- The canonical URL, OG image URLs, `robots.txt` and `sitemap.xml` all assume
  `https://m2e.games/`. Search and replace if the domain changes.
