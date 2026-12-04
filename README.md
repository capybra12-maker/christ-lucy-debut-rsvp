# Christ Lucy Madayag De Guzman — Eighteenth Debut RSVP

Cinderella-themed RSVP web application with strict per-invitation seat limitations, smooth crystalline snowflake animations, and a built-in Host Portal.

## Event Details
- **Celebrant:** Christ Lucy Madayag De Guzman
- **Date:** Friday, January 8, 2027 (`8-Jan-27`)
- **Time:** 4:30 PM
- **Venue:** The Bella Plaza

## Features
- **Strict Seat Limitations:** Every invited guest or family has a fixed seat allocation (170 total seats: 160 Guest + 10 Family). Guests cannot confirm more seats than reserved on their invitation.
- **Smooth Cinderella Snowflakes:** Multi-layered 60fps HTML5 canvas snowflakes, bokeh motes, and twinkling stars with interactive cursor breeze and intensity toggle.
- **Host Portal:** Unlock with passcode `lucy2027` (configurable via `HOST_PASSCODE` when running `server.js`) to filter who is **Going (Confirmed)**, **Not Going (Declined)**, or **Pending**, assign tables, adjust seat limits, add/remove guests, and export CSV.
- **Static & Server Ready:** Runs as a full persistent Node.js app locally (`npm start`) and automatically falls back to browser `localStorage` for static GitHub Pages client previews.

## Run Locally
```bash
npm start
```
Then open `http://localhost:3000`.
