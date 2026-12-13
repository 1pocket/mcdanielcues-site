# McDaniel Cues website

The website for McDaniel Billiards & Classic Cues LLC at <https://mcdanielcues.com>.

It is a plain static site: HTML, one stylesheet, one small script. There is no build step, framework, or package to install. Netlify publishes the `mcdaniel-billiards-v15` folder exactly as it is.

**Before the first publish of this redesign, read [REVIEW-BEFORE-PUBLISHING.md](REVIEW-BEFORE-PUBLISHING.md).** It lists the facts, wording, and Netlify settings that need your decision.

## Deployment

- Hosted on Netlify, deployed from GitHub.
- Publish directory: `mcdaniel-billiards-v15` (set in `netlify.toml`).
- A push to `main` deploys the live site. To preview safely, push a branch and open a pull request. Netlify builds a *Deploy Preview* with its own URL, and forms work there too.

## What's where

```
netlify.toml                    Publish folder, redirects for retired pages, security headers
tools/make-image-sizes.sh       Makes web-sized copies of a photo (see "Adding photographs")
mcdaniel-billiards-v15/
  index.html                    Home: hero, featured work, legacy, craftsmanship, people, collector inquiries
  cues.html                     The Cues: photo studies of each cue design, and "Marks of a McDaniel"
  our-story.html                The full history, with a timeline
  privacy.html                  Privacy notice (draft, needs your approval)
  thanks/index.html             Shown after someone sends the inquiry form
  404.html                      Shown for any address that doesn't exist
  robots.txt, sitemap.xml       For search engines
  favicon.ico
  assets/css/style.css          All styling (colors and typefaces are set at the top: ebony and ivory, Libre Caslon and Jost)
  assets/js/script.js           Mobile menu, photo viewer, footer year, form button
  assets/img/                   Photographs, icons, social-sharing image
```

Each page carries its own copy of the header and footer. If you change a menu item, phone number, or email address, update it on every page. A search across the folder for the old text finds every copy.

## Editing text

Open the page in any text editor and change the words between the tags. Keep the curly quotes and apostrophes (’ “ ”) consistent with the surrounding text.

## Adding photographs

1. Put the original photo in `mcdaniel-billiards-v15/assets/img/` (or a subfolder).
2. Make web-sized copies (requires ImageMagick; on a Mac: `brew install imagemagick`):

   ```bash
   tools/make-image-sizes.sh mcdaniel-billiards-v15/assets/img/my-photo.jpg
   ```

   This writes `my-photo-400.jpg` and `my-photo-800.jpg`, plus `my-photo-lg.jpg` when the original is bigger than 1600 px. The script never changes the original. The copies are only resized and compressed, never cropped, color-corrected, or retouched.
3. Copy an existing photo block from `cues.html` and change the file names, the `alt` text (what the photo shows, for people who can't see it), and the `data-caption` (the line shown in the photo viewer).

The photos added in December 2026 (Bill at the lathe, Bill with cues in progress, the first lathe, the Kelly Foundry, the two cue collectors show photos, and Chase at the table) are cropped copies, made before step 2. The camera originals are not on the site. They stay in the Google Drive folder "mcdanielsitephotos". Cropping is the only change: nothing is retouched.

Any link with `data-lightbox="some-group"` opens in the photo viewer. Photos that share a group can be paged through with the arrow keys or by swiping.

## Collector inquiry form

The form on the home page uses **Netlify Forms**. Netlify finds the form when the site deploys (because of `data-netlify="true"`) and stores submissions under the form name `collector-inquiry`. The hidden `bot-field` is a spam trap for bots, and Netlify also filters submissions with Akismet. After a successful submission, visitors see `thanks/index.html`.

To change the email subject line of submission notifications, edit the hidden `subject` field in the form.

See REVIEW-BEFORE-PUBLISHING.md for the Netlify settings to check.

## Redirects

`netlify.toml` permanently redirects retired addresses:

| Old address | Now goes to |
|---|---|
| `/drops`, `/drops/…` | `/cues` |
| `/stories`, `/stories.html` | `/our-story` |
| `/thanks.html` | `/thanks/` |

Old links to sections of the home page (`/#contact`, `/#join`, `/#team`, `/#gallery`, `/#story`) are sent to the matching new section by `script.js`.

## Analytics

Google Analytics (property `G-5DCJTC9J7Y`) is included in the `<head>` of every page.

## Checking changes before publishing

- Open the pages in a browser (double-click `index.html`, or run `python3 -m http.server` inside `mcdaniel-billiards-v15` and visit <http://localhost:8000>).
- Check a phone-sized window as well as a full-size one.
- Forms only work on Netlify (a Deploy Preview or the live site), not locally.
