const { app, BrowserWindow, Menu, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

function backupDir() {
  const d = path.join(app.getPath('documents'), 'Yawmiyat-Backups');
  fs.mkdirSync(d, { recursive: true });
  return d;
}
function today() {
  const t = new Date();
  return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
}
function prune(d) {
  const files = fs.readdirSync(d).filter((n) => /^backup-\d{4}-\d{2}-\d{2}\.json$/.test(n)).sort();
  while (files.length > 60) fs.unlinkSync(path.join(d, files.shift()));
  const months = fs.readdirSync(d).filter((n) => /^monthly-\d{4}-\d{2}\.json$/.test(n)).sort();
  while (months.length > 24) fs.unlinkSync(path.join(d, months.shift()));
}
ipcMain.handle('bk-save', (e, text) => {
  try {
    const d = backupDir();
    const f = path.join(d, 'backup-' + today() + '.json');
    fs.writeFileSync(f, String(text), 'utf8');
    fs.writeFileSync(path.join(d, 'monthly-' + today().slice(0, 7) + '.json'), String(text), 'utf8');
    prune(d);
    return { ok: true, dir: d, file: path.basename(f) };
  } catch (err) {
    return { ok: false, error: String((err && err.message) || err) };
  }
});
ipcMain.handle('bk-info', () => {
  try {
    const d = backupDir();
    return { dir: d, files: fs.readdirSync(d).filter((n) => /^backup-/.test(n)).sort() };
  } catch (e) {
    return { dir: '', files: [] };
  }
});

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 860,
    title: 'يوميات المحلات',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true }
  });
  Menu.setApplicationMenu(null);
  win.loadFile('index.html');
}
app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
