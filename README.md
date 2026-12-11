# Mythcaller

A survivors-style 3D roguelite that runs in the browser. Pick a hero and a spec, survive the horde, beat the zone boss and grow stronger between runs.

**Play:** `https://YOUR-GITHUB-NAME.github.io/mythcaller/`

## How updates work

- The whole game is one file, `index.html`, hosted for free with GitHub Pages.
- `version.json` holds the newest version number.
- While someone plays, the game checks `version.json` every 10 minutes and a few seconds after start. If the number is higher than its own, it shows **"Mythcaller x.y.z is out! Update now"**. One click loads the new version. It never interrupts a run.
- Anyone who opens the link fresh always gets the newest version.

## Releasing an update

1. Replace `index.html` with the new build.
2. Run `python tools/release.py patch "What is new"` to bump the version in both files.
3. Commit and push. GitHub Pages publishes it within a minute or two.

## itch.io

Upload `itch/index.html` (zipped) to itch.io once as an HTML game. It shows the GitHub Pages version inside itch.io, so the itch.io page updates by itself whenever you push to GitHub. Remember to change `GAME_URL` in that file first.

## Desktop client (Windows)

The `client` folder holds a small Electron app that plays the game in its own window instead of a browser tab.

- On start it reads `version.json` from GitHub Pages and downloads the newest `index.html` if there is one, then plays it.
- Without internet it plays the newest copy it already has. three.js is bundled, so it works fully offline.
- Saves stay in the client and do not depend on the browser.
- Set your GitHub Pages address in `client/config.json` (or in a `config.json` next to `Mythcaller.exe`).

To build it, open the **Actions** tab and run **Build desktop client**. It produces `Mythcaller Setup x.y.z.exe` (installer) and `Mythcaller-Portable-x.y.z.exe`. Pushing a tag such as `v0.9.1` builds it and attaches it to a GitHub release.
