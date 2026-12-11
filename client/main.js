// Mythcaller desktop client.
// On start it checks version.json on GitHub Pages. If there is a newer build it downloads index.html
// into the user's data folder and plays that copy. Offline it plays the newest copy it has.
// The game always runs from local files, so saves stay in one place whether you are online or not.
const { app, BrowserWindow, Menu, shell, net } = require('electron');
const path = require('path');
const fs = require('fs');

const CDN = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
const bundled = path.join(__dirname, 'game');
let cfg = { updateUrl: '' };
try { cfg = Object.assign(cfg, JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8'))); } catch (e) {}
// A config.json next to the .exe overrides the built-in one (handy for testing).
try { cfg = Object.assign(cfg, JSON.parse(fs.readFileSync(path.join(path.dirname(process.execPath), 'config.json'), 'utf8'))); } catch (e) {}

if (process.env.MYTHCALLER_UPDATE_URL) cfg.updateUrl = process.env.MYTHCALLER_UPDATE_URL;

const cmp = (a, b) => { const A = String(a).split('.').map(Number), B = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { if ((A[i] || 0) !== (B[i] || 0)) return (A[i] || 0) > (B[i] || 0) ? 1 : -1; } return 0; };
const readVer = dir => { try { return JSON.parse(fs.readFileSync(path.join(dir, 'version.json'), 'utf8')).version; } catch (e) { return '0.0.0'; } };

function fetchText(url, ms) {
  return new Promise((res, rej) => {
    const req = net.request({ url: url + (url.includes('?') ? '&' : '?') + 't=' + Date.now(), cache: 'no-cache' });
    let data = '', done = false;
    const timer = setTimeout(() => { if (!done) { done = true; try { req.abort(); } catch (e) {} rej(new Error('timeout')); } }, ms);
    req.on('response', r => {
      if (r.statusCode !== 200) { clearTimeout(timer); done = true; return rej(new Error('HTTP ' + r.statusCode)); }
      r.on('data', c => data += c);
      r.on('end', () => { if (!done) { done = true; clearTimeout(timer); res(data); } });
    });
    req.on('error', e => { if (!done) { done = true; clearTimeout(timer); rej(e); } });
    req.end();
  });
}

// Makes a downloaded or bundled index.html use the local copy of three.js, so it also works offline.
const localize = html => html.split(CDN).join('three.min.js');

async function prepareGame(setStatus) {
  const cache = path.join(app.getPath('userData'), 'game');
  fs.mkdirSync(cache, { recursive: true });
  if (!fs.existsSync(path.join(cache, 'three.min.js'))) fs.copyFileSync(path.join(bundled, 'three.min.js'), path.join(cache, 'three.min.js'));
  // Start from whichever local copy is newest: the one inside the app or the last downloaded one.
  if (cmp(readVer(bundled), readVer(cache)) > 0 || !fs.existsSync(path.join(cache, 'index.html'))) {
    fs.writeFileSync(path.join(cache, 'index.html'), localize(fs.readFileSync(path.join(bundled, 'index.html'), 'utf8')));
    fs.copyFileSync(path.join(bundled, 'version.json'), path.join(cache, 'version.json'));
  }
  const url = (cfg.updateUrl || '').replace(/\/?$/, '/');
  if (url.startsWith('http') && !url.includes('YOUR-GITHUB-NAME')) {
    try {
      const remote = JSON.parse(await fetchText(url + 'version.json', 5000));
      if (remote.version && cmp(remote.version, readVer(cache)) > 0) {
        setStatus('Downloading Mythcaller ' + remote.version + '…');
        const html = await fetchText(url + 'index.html', 30000);
        if (html.includes('GAME_VERSION') && html.length > 50000) {
          fs.writeFileSync(path.join(cache, 'index.html'), localize(html));
          fs.writeFileSync(path.join(cache, 'version.json'), JSON.stringify(remote, null, 2));
        }
      }
    } catch (e) { /* offline or GitHub unreachable: play the local copy */ }
  }
  return path.join(cache, 'index.html');
}

function createWindow() {
  Menu.setApplicationMenu(null);
  const win = new BrowserWindow({
    width: 1600, height: 900, minWidth: 960, minHeight: 600, show: false,
    backgroundColor: '#0d0a0f', title: 'Mythcaller', icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { contextIsolation: true, sandbox: true, backgroundThrottling: false }
  });
  win.loadFile(path.join(__dirname, 'splash.html'));
  win.once('ready-to-show', () => win.show());
  const setStatus = t => win.webContents.executeJavaScript(`document.getElementById('t').textContent=${JSON.stringify(t)}`).catch(() => {});
  prepareGame(setStatus).then(file => win.loadFile(file)).catch(() => win.loadFile(path.join(bundled, 'index.html')));
  win.on('page-title-updated', e => e.preventDefault());
  // F11 toggles fullscreen, F5 reloads (and so picks up a downloaded update on next start).
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    if (input.key === 'F5') { win.reload(); e.preventDefault(); }
  });
  // Links (if any) open in the normal browser, never inside the game window.
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
