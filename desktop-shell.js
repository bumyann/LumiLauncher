const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

function registerShell(ipcMain, window, loadConfig) {
  const page = pathToFileURL(path.join(__dirname, 'index.html')).href;
  const contents = window.webContents;
  const trusted = e => e.sender === contents && e.senderFrame === contents.mainFrame &&
    e.senderFrame.url === page;
  let session;

  function close() {
    const current = session;
    session = null;
    current?.kill();
  }

  ipcMain.handle('shell-open', e => {
    if (!trusted(e)) throw new Error('Desktop only');
    if (session) return;
    const cwd = loadConfig().lumiversePath;
    if (!cwd || !fs.statSync(cwd, { throwIfNoEntry: false })?.isDirectory()) {
      throw new Error('Select your Lumiverse folder in Settings, then reopen this tab.');
    }
    const win = process.platform === 'win32';
    const executable = win
      ? path.join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe')
      : '/bin/bash';
    const proc = require('node-pty').spawn(executable, win ? ['-NoLogo'] : [], {
      cwd, name: 'xterm-256color', cols: 80, rows: 24, env: process.env,
    });
    session = proc;
    proc.onData(data => {
      if (session === proc) contents.send('shell-output', data);
    });
    proc.onExit(() => {
      if (session !== proc) return;
      session = null;
      contents.send('shell-output', null);
    });
  });
  ipcMain.on('shell-write', (e, data) => {
    if (trusted(e) && typeof data === 'string') session?.write(data);
  });
  ipcMain.on('shell-size', (e, cols, rows) => {
    if (trusted(e) && [cols, rows].every(n => Number.isInteger(n) && n > 0 && n <= 1000)) {
      session?.resize(cols, rows);
    }
  });
  contents.on('did-start-loading', close);
  contents.on('destroyed', close);
  return close;
}

module.exports = registerShell;
