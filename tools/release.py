"""Bump the game version in both index.html and version.json.

Usage (from the repo folder):
    python tools/release.py            # 0.9.0 -> 0.9.1
    python tools/release.py minor      # 0.9.1 -> 0.10.0
    python tools/release.py 1.0.0      # set an exact version
    python tools/release.py patch "New zone: Hellheim"   # with update notes
Then commit and push. Everyone who has the game open sees "Update now".
"""
import json, re, sys, datetime, pathlib

root = pathlib.Path(__file__).resolve().parent.parent
vj, html = root / "version.json", root / "index.html"
data = json.loads(vj.read_text(encoding="utf-8"))
major, minor, patch = (int(x) for x in data["version"].split("."))
arg = sys.argv[1] if len(sys.argv) > 1 else "patch"
if re.fullmatch(r"\d+\.\d+\.\d+", arg):
    new = arg
elif arg == "major":
    new = f"{major + 1}.0.0"
elif arg == "minor":
    new = f"{major}.{minor + 1}.0"
else:
    new = f"{major}.{minor}.{patch + 1}"
data["version"] = new
data["date"] = datetime.date.today().isoformat()
if len(sys.argv) > 2:
    data["notes"] = sys.argv[2]
vj.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
src = html.read_text(encoding="utf-8")
src, n1 = re.subn(r"const GAME_VERSION='[^']*'", f"const GAME_VERSION='{new}'", src)
src, n2 = re.subn(r'<span id="verTxt">v[^<]*</span>', f'<span id="verTxt">v{new}</span>', src)
html.write_text(src, encoding="utf-8")
print(f"Version is now {new} (index.html updated: {n1 and n2 and 'yes' or 'CHECK MANUALLY'})")
