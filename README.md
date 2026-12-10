# Christ Lucy Madayag De Guzman — Eighteenth Debut RSVP

Cinderella-themed RSVP web application with strict per-invitation seat limitations, smooth crystalline snowflake animations, and a built-in Host Portal.

## Event Details
- **Celebrant:** Christ Lucy Madayag De Guzman
- **Date:** Friday, January 8, 2027 (`8-Jan-27`)
- **Time:** 4:30 PM
- **Venue:** The Bella Plaza

## Features
- **Strict Seat Limitations:** Every invited guest or party has a fixed seat allocation (156 total reserved seats). Guests cannot confirm more seats than reserved on their invitation.
- **Smooth Cinderella Snowflakes:** Multi-layered 60fps HTML5 canvas snowflakes, bokeh motes, and twinkling stars with interactive cursor breeze and intensity toggle.
- **Host Portal:** Unlock with passcode `lucy2027` (configurable via `HOST_PASSCODE` when running `server.js`) to filter who is **Going (Confirmed)**, **Not Going (Declined)**, or **Pending**, assign tables, adjust seat limits, add/remove guests, and export CSV.
- **Static & Server Ready:** Runs as a full persistent Node.js app locally (`npm start`) and automatically falls back to browser `localStorage` for static GitHub Pages client previews.

## Run Locally
```bash
npm start
```
Then open `http://localhost:3000`.

## Connect Supabase (Live Multi-Device Sync on GitHub Pages)
To make guest RSVPs from any phone appear live in the Host Portal on your device:
1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste the contents of `setup/supabase-setup.sql`, and click **Run**.
3. Go to **Project Settings → API**, copy your **Project URL** and **anon/publishable key**, paste them into `public/supabase-config.js`, and push to GitHub (`main` and `gh-pages`).
