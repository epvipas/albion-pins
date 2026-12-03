# Shoulder Rehab: Right Shoulder Recovery

A mobile-first, installable web app (PWA) for personal reference while rehabilitating a right shoulder. It needs no build step, backend or account.

> **Disclaimer.** Educational reference only, based on a conversation summary. The diagnosis (rotator cuff-related shoulder pain) is **provisional, not confirmed**. It does not replace examination by a physiotherapist or clinician. Seek prompt help for any red-flag symptoms listed in the app.

## What's in it

| Tab | Contents |
|---|---|
| **Today** | Provisional diagnosis, current week and phase, today's exercises with tick boxes, pain before/after (0–10), morning-after check, night pain, notes, red-flag box |
| **Exercises** | 12 exercise cards (6 mobility, 6 strength): dose, starting position, steps, common errors, precautions, and a choice of demo videos |
| **Plan** | 8-week, 4-phase programme, weekly rhythm, progression rules |
| **Progress** | 8-week daily pain chart, weekly summary table and bars, functional milestones (coat, overhead, side reach, behind back, sleeping on right side), history, JSON/CSV export and JSON import |
| **More** | Gym guidance, clinical guide (differential, examination, imaging, injection, prediabetes, red flags), sleep and daily life, settings |

## Demo videos

Every YouTube ID in `js/data.js` was checked on 3 Dec 2026. YouTube's oEmbed endpoint confirmed it exists and can be embedded, and its thumbnail and auto-generated frames were reviewed to confirm the exercise and the demonstrator. Each option is labelled **Shirtless male**, **Male**, **Female** or **Mixed**.

* Settings has **"Show a shirtless male demonstrator first where one is available"** (on by default).
* On each exercise page you can pick any option and the app remembers it.
* For several exercises (pendulum, table slides, stick rotation, wall walks, isometric internal rotation, scaption, band internal rotation) no credible video with a shirtless demonstrator turned up. The best clinically accurate male demo is shown instead.

Shirtless options found:

| Exercise | Video | Channel |
|---|---|---|
| Cross-body stretch | Posterior Capsule and Rhomboid Stretch (`udHa1DL3aac`) | The Prehab Guys |
| Cross-body stretch | How to Properly Perform The Cross Body Stretch (`swvXpKN832E`) | The Prehab Guys |
| Isometric ER / band ER | Best Shoulder Pain Relief Exercises, Rotator Cuff Tendinopathy (`npIr82HHjXA`) | Physiotutors |
| Band external rotation | Top 3 Rotator Cuff Exercise Mistakes (`U1hIHwLsiq8`) | ATHLEAN-X |
| Serratus | Wall Slides for Serratus Anterior Activation (`oMSVe7PWJ3o`) | The Prehab Guys |
| Serratus | How to Fix Scapular Winging (`VCPp1DUypo0`) | ATHLEAN-X |
| Gym section | The Overhead Shoulder Pain Solution (`tcSB11crOis`), Rotator Cuff Stretches (`kL3cIDFUafU`) | ATHLEAN-X |

Channels can delete or make videos private at any time. If one stops playing, choose another option or edit `js/data.js`.

## Files

```
shoulder-rehab/
├── index.html              App shell
├── manifest.webmanifest    PWA manifest (relative paths, works in a sub-folder)
├── sw.js                   Service worker: offline app shell, cached thumbnails, downloaded clips
├── media/                  App-hosted clips (media/callum/) + BRIEF-callum-h3.md
├── css/app.css             Styles (navy/teal, mobile-first)
├── js/data.js              All content: exercises, videos, phases, milestones
├── js/app.js               App logic, hash router, tracker, charts, export/import
└── icons/                  192/512, maskable and Apple touch icons
```

## Run locally

Any static server works. Service workers need `http://localhost` or HTTPS, not `file://`.

```bash
cd shoulder-rehab
```

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000/>.

## Deploy on GitHub Pages

The app lives in the `shoulder-rehab/` folder of this repository and uses only relative paths, so it works from a sub-folder.

1. Merge the branch containing `shoulder-rehab/` into the branch you want to publish (e.g. `main`).
2. On GitHub, go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to *Deploy from a branch*, then choose the branch (e.g. `main`) and folder **`/ (root)`**. Save.
4. After a minute or two the app is at:
   `https://<your-username>.github.io/albion-pins/shoulder-rehab/`

GitHub Pages sites are public. The page itself contains health information, though your logs never leave your phone. If you'd prefer the app not to sit in this repo, copy the `shoulder-rehab/` folder into its own repository (e.g. `shoulder-rehab`) and publish that from `/ (root)`. It will then be at `https://<your-username>.github.io/shoulder-rehab/`. Free GitHub Pages needs a public repository.

### Updating

Edit the files, commit and push, and **bump `VERSION` in `sw.js`** (e.g. `srr-v1.4.0` → `srr-v1.4.1`). Without a bump, phones won't see an update.

On the phone:
* When the app is opened online (checked at most every 30 minutes), it downloads the new version in the background and shows an **Update available** banner. Tap **Update now**.
* Or go to **Settings → App updates → Check for updates**, which shows the installed version.
* Updating keeps logs, settings and downloaded clips. If new Callum clips were added, **Settings → Offline videos** will offer **Finish download**.

## Install on your phone

**iPhone (Safari)**
1. Open the Pages URL in **Safari**.
2. Tap **Share** (square with arrow) → **Add to Home Screen** → **Add**.
3. Launch it from the home-screen icon; it opens full-screen.

**Android (Chrome)**
1. Open the URL in **Chrome**.
2. Tap **⋮** → **Install app** (or **Add to Home screen**), or accept the install banner.

## Offline and data

* After the first visit, all app text, instructions, programme and tracker work **offline**. Video thumbnails you've already seen are cached.
* **YouTube videos need an internet connection.** They stream from YouTube and aren't downloaded, which YouTube's terms don't allow.
* **Callum's AI demo clips** (app-hosted, in `media/callum/`) can be saved for offline use: **Settings → Offline videos → Download Callum clips** (use Wi-Fi). The service worker then plays them from the device, with byte-range support so they work in iPhone Safari. **Remove downloads** frees the space. The app also asks the browser to keep this storage persistent, but iOS can still clear it if the app goes unused for weeks.
* Logs are saved in the browser's `localStorage` on that device only. Nothing is uploaded.
* **Data can be lost** if you clear Safari/Chrome website data, uninstall the app, use private browsing, or change phone. iOS may also clear storage for sites unused for several weeks. Use **Progress → Export JSON backup** regularly, and **Import JSON** to restore on a new device.
* **Export CSV** gives a spreadsheet of daily logs and milestones to share with your physio.

## Customising

All content is in `js/data.js`. To switch on Callum's clips once the files are in `media/callum/`, list their ids in `CALLUM_CLIPS` and set `CALLUM_INTRO = true`. Then bump `VERSION` in `sw.js`. Change doses, add exercises (give each a unique `id` and add it to a phase), or swap video IDs. Video `look` values: `shirtless`, `male`, `female`, `mixed`.
