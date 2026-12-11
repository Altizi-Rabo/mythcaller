# Sådan sætter du Mythcaller op på GitHub (ca. 10 minutter)

## 1. Lav et repository
1. Log ind på github.com og tryk **New repository** (det grønne "+" øverst til højre).
2. Navn: `mythcaller`. Vælg **Public** (gratis GitHub Pages kræver det på en gratis konto).
3. Tryk **Create repository**.

## 2. Læg filerne op
1. Pak zip-filen ud.
2. På repo-siden: tryk **uploading an existing file** (eller **Add file → Upload files**).
3. Træk ALT indholdet af mappen ind (`index.html`, `version.json`, `.nojekyll`, `README.md`, mapperne `itch` og `tools`). `.nojekyll` er skjult på nogle computere; den er ikke kritisk.
4. Tryk **Commit changes**.

## 3. Slå GitHub Pages til
1. Gå til **Settings → Pages**.
2. Under **Build and deployment**: Source = **Deploy from a branch**, Branch = **main**, mappe = **/ (root)**. Tryk **Save**.
3. Efter 1-2 minutter står der et link øverst: `https://DIT-NAVN.github.io/mythcaller/`. Det er spillet, og det link kan du sende til dine venner.

## 4. Når der kommer en opdatering
1. Erstat `index.html` med den nye (Add file → Upload files → træk den ind → Commit).
2. Ret versionsnummeret i `version.json` OG i `index.html` (eller kør `python tools/release.py patch "hvad er nyt"`, så gør den begge dele). Claude kan også gøre det for dig.
3. Alle der har spillet åbent får en besked: **"Mythcaller 0.9.1 is out! Update now"**. Den dukker aldrig op midt i en run.

## 5. itch.io (valgfrit)
1. Åbn `itch/index.html` og skift `YOUR-GITHUB-NAME` ud med dit GitHub-navn.
2. Zip filen (kun den ene fil) og upload den på itch.io som et **HTML**-projekt ("This file will be played in the browser").
3. Den skal kun uploades én gang: itch-siden viser altid den nyeste version fra GitHub.

## 6. Desktop-clienten (Mythcaller.exe)
Der er to måder at få den på:

**A. Den færdige version (klar nu)**
`Mythcaller-Windows-0.9.0.zip` er en færdigbygget client. Pak den ud et sted (f.eks. `C:\Spil\Mythcaller`) og start `Mythcaller.exe`.
- Første gang siger Windows måske "Windows protected your PC". Tryk **More info → Run anyway**.
- Åbn `config.json` i mappen i Notesblok og skift `YOUR-GITHUB-NAME` ud med dit GitHub-navn. Så opdaterer clienten sig selv fra GitHub, hver gang den starter.

**B. Lad GitHub bygge den (med installer)**
1. Når filerne ligger på GitHub: gå til fanen **Actions**.
2. Vælg **Build desktop client** → **Run workflow**.
3. Efter ca. 5 minutter ligger `Mythcaller Setup.exe` (installer med genvej på skrivebordet) og en portable `.exe` under **Artifacts**.
4. Husk først at skifte `YOUR-GITHUB-NAME` i `client/config.json`, så de byggede versioner også opdaterer sig selv.

Clienten skal kun hentes én gang. Når du lægger en ny `index.html` op og hæver versionen, henter den selv opdateringen næste gang man starter den.
