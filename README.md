# McDaniel Cues Website

This is the static marketing site for McDaniel Cues.

## Development
- Pure static HTML/CSS/JS.
- No build step required.

## Deployment
- Hosted on Netlify.
- Continuous deployment from GitHub → Netlify.
- Publish directory: `mcdaniel-billiards-v15`

## Notes
- Push to `main` branch = automatic deploy.

- McDanielCues.com Patch — Monthly Drops

WHAT THIS ZIP IS
- This is a “patch” update meant to be merged into your EXISTING site files.
- It adds a Monthly Drops section (homepage) + a /drops/ page + a simple data file to manage drops.

FILES INCLUDED
- index.html (updated)  ✅ overwrite your current index.html
- drops/index.html      ✅ new
- assets/js/drops.js    ✅ new
- assets/css/drops.css  ✅ new
- assets/data/drops.json✅ new (edit this to publish drops)

DEPLOY (recommended)
1) Download & unzip
2) Upload the contents into your existing website folder
3) Allow it to overwrite index.html
4) Confirm these URLs work:
   - https://mcdanielcues.com/#drops
   - https://mcdanielcues.com/drops/

PUBLISH A DROP
- Edit: assets/data/drops.json
- Update nextDrop date/time + add cues with status:
  - "upcoming"
  - "available"
  - "sold"

NOTE
- “Request to Buy” buttons send an email to orders@mcdanielcues.com with a prefilled template.

