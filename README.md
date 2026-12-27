# My Dentist — North Delhi Website

A production-ready, responsive, animated website built for **My Dentist** (North Delhi).

## Files
- [index.html](index.html) — Semantic HTML5 markup, SEO metadata, Open Graph tags, JSON-LD `Dentist` schema, and inline SVG iconography.
- [styles.css](styles.css) — Custom design system (`#FAF9F6` alabaster, `#0E2F2F` botanical slate, `#1A6B66` teal, `#C49B63` champagne gold), editorial serif + sans typography, scroll reveals, radiation meter animation, marquee ribbon, dark technology showcase, and full responsive layout.
- [app.js](app.js) — Live `IST` clinic open/closed status indicator, today highlight in schedule table, smooth scroll progress bar, parallax frames, animated stat counters, tab switcher, mobile navigation drawer, and accessible appointment booking modal with Sunday validation, instant reference summary, clipboard copy, and WhatsApp share.
- `assets/` — Custom generated editorial photography (`hero-clinic.jpg`, `smile-care.jpg`, `tech-xray.jpg`, `hygiene-suite.jpg`, `family-care.jpg`).

## Pre-Launch Configuration
Open [app.js](app.js) and update `CLINIC_CONFIG` at the top of the file:
```js
const CLINIC_CONFIG = {
  name: 'My Dentist',
  location: 'North Delhi, Delhi',
  address: 'Your full street address, North Delhi',
  phoneDisplay: '+91 98XXX XXXXX',
  whatsappNumber: '9198XXXXXXXX' // digits only with country code
};
```
Once updated, the address/phone automatically render in the Timings section and the booking confirmation's **Send via WhatsApp** button opens the clinic's chat directly with the pre-filled appointment summary.

## Preview & Deployment
- **Local preview:** Double-click `index.html` or serve with any static server (e.g. `npx serve my-dentist`).
- **Deploy:** Drag-and-drop the `my-dentist/` folder into Netlify Drop, Vercel, Cloudflare Pages, or GitHub Pages — zero build step required.
