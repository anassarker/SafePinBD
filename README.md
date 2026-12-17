# SafePin BD · সেফপিন

Bangladesh-only crowdsourced safety map (Bangla + English). Anyone can pin where
theft, snatching, harassment, accidents, suspicious activity, scams or unsafe
roads happened, and everyone else can see the risky areas and stay aware.

## Features (MVP)

- Full map of Bangladesh (OpenStreetMap, free) with colour-coded category pins
- Anonymous reporting: tap the map or use GPS, category, title, area, what
  happened, when, risk level
- Reports start "unverified"; 3+ "I saw this too" confirms make them
  community-confirmed; owner can mark verified/removed in Supabase
- "False report" flagging, auto-hidden after 5 flags
- Area Alert mode: while the site is open, warns with notification, vibration
  and a red banner when the user comes within 300 m to 2 km of a risky pin.
  Location never leaves the phone.
- Hotspot circles where 3+ reports cluster, search, category and time filters
- Old reports expire automatically per category (suspicious 7 days, accident
  14 days, harassment 30 days, theft/scam 90 days, unsafe road 180 days)
- Safety rules built in: no names, phone numbers or home addresses
  (phone-number pattern is blocked in the form and in the database)
- Emergency 999 button always visible

## Go live (owner steps, about 10 minutes)

1. Supabase: create a new project named `SafePinBD`, open SQL Editor, run
   `supabase/schema.sql`, then copy the Project URL and anon key into
   `config.js` and push. Until then the site runs in demo mode with labelled
   sample pins and device-only storage.
2. Cloudflare Pages: create a project from the GitHub repo `anassarker/SafePinBD`,
   production branch `main`, framework preset none, no build command,
   output directory `/` (root). Site goes live at `safepinbd.pages.dev`.

## Later phases

- Android app for background geofence alerts (a website cannot track location
  reliably after the browser is closed)
- Push alerts for a saved home/office area when a new report appears nearby
- Photo evidence with moderation queue, route safety check
