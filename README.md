# Halls website

Static site for SwiftByte LLC and Halls. No application framework, build service, or runtime dependencies are required. Google Analytics (Firebase project `meetandeatpsu`, stream `G-ZE55755C93`) runs through `/analytics.js` on every page, reporting the path without the query string. `/download.html` has its own copy that also tags poster QR scans (`/download?p=<poster>`). `/meetandeat/open/` deliberately has no analytics (its CSP blocks connections). Keep the privacy policy's “The Site” section in sync.

## Preview and validate

```sh
python3 scripts/preview.py
node --test tests/*.test.mjs
```

Open http://127.0.0.1:4173. `scripts/preview.py` serves the repo root from any working directory, disables caching, and supports byte-range requests. Plain `python3 -m http.server` doesn't support ranges, so Safari won't play the promo video with it. The main product page is available at both `/` and `/meetandeat/`. Shared hall, dish and transit links retain their existing paths.

The authoritative homepage is `index.html`. `/meetandeat/index.html` is a generated mirror (only its canonical/og:url differ); after editing the homepage run `node scripts/sync-mirror.mjs`, and the tests fail if you forget.

Every page shares `styles.css`. `site.js` (all pages) handles the mobile menu, scroll reveals, the pinned dining story, stat counters, the promo video and the scan-to-download panel shown on desktops without an app store (`/download.html` sends those desktops to `/#get`). `motion.js` is the homepage's motion layer, built on GSAP + ScrollTrigger vendored in `vendor/` (GSAP 3.13, free under GreenSock's standard license): the hero entrance, masked headline reveals, the six-apps orbit, parallax, clip-path transitions, scroll-reactive marquees and hover tilt. The page is complete without it. `meetandeat/route-diagram.mjs` runs the CATA route diagram on `/` and `/meetandeat/cata/`.

The pages under `/meetandeat/` exist for shared links and universal-link fallbacks; the homepage doesn't link to them, and everything they show is also on the homepage. Assets are documented in [docs/assets.md](docs/assets.md).

## Content and assets

See [feature sources](docs/feature-sources.md) and [site assets](docs/assets.md). The page describes Halls 1.4.3 (App Store, December 2, 2026), with the dedicated Pro promotion removed. Android has its own store link and is explicitly described as having potentially different features.

The privacy policy (effective October 19, 2026) reflects the app as audited on September 30, plus Google Analytics on the website: no accounts, Google Analytics for Firebase as the only automatic collection (screen views and `Analytics.logTransaction` purchase events), and on-device-only HealthKit writes, location, meal history and BTChat. Update it, and the App Store privacy label and Google Play Data safety form, whenever the app starts collecting something new.

## Universal links

See [deep-link release notes](docs/deep-links.md). An association file alone cannot enable links: the signed iOS app must also include the `applinks` entitlement and URL routing changes.

After publishing, run:

```sh
node scripts/check-association.mjs https://swiftbyte.app
```

This checks Apple's documented requirements (HTTPS, status 200, no redirects, valid JSON with the app ID) on the site, then checks that Apple's associated-domains CDN, which is what devices read, serves the same file. Apple refreshes the CDN within about 24 hours of a change. Apple doesn't require a specific Content-Type, so GitHub Pages serving the file as `application/octet-stream` is fine.

Production assets live in `assets/`. Unused source copies, intermediate renders, videos, and superseded images have been removed; only referenced web assets remain. `/.well-known/apple-app-site-association` (no extension, as Apple requires) declares universal links and shared web credentials; it has no App Clip entries. Existing `/meetandeat/` paths and `meetandeat://` URLs remain for compatibility.

“Get the app” links use `/download.html`, which automatically redirects iOS to the App Store, Android to Google Play, and desktop to the homepage.
