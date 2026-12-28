const logEl = document.getElementById('log');
const lumiDot = document.getElementById('lumi-dot');
const lumiStatus = document.getElementById('lumi-status');
const wsDot = document.getElementById('ws-dot');
const wsLabel = document.getElementById('ws-label');
const btnStart = document.getElementById('btn-start');
const btnStop = document.getElementById('btn-stop');
const btnRestart = document.getElementById('btn-restart');
const bbSection = document.getElementById('bb-section');
const bbDot = document.getElementById('bb-dot');
const bbStatusEl = document.getElementById('bb-status');
const btnBbStart = document.getElementById('btn-bb-start');
const btnBbStop = document.getElementById('btn-bb-stop');

const STATUS_LABELS = {
  unresponsive: 'Lumiverse is not responding.',
  stopped: 'Lumiverse is not running.',
  starting: 'Starting Lumiverse...',
  running: 'Lumiverse is running.',
  error: 'Something went wrong.',
};
const BB_STATUS_LABELS = {
  stopped: 'BananaBread is not running.',
  starting: 'Starting BananaBread...',
  running: 'BananaBread is running.',
  error: 'BananaBread had a problem.',
};

let ws, reconnectTimer, deadline, heartbeat;
let live = false;
const browserButton = document.getElementById('btn-browser');

function unavailable(label) {
  live = false;
  wsDot.className = 'ws-dot';
  wsLabel.textContent = label;
  lumiDot.className = bbDot.className = 'dot';
  lumiStatus.textContent = bbStatusEl.textContent = 'Status unknown';
  for (const button of [btnStart, btnStop, btnRestart, browserButton, btnBbStart, btnBbStop]) button.disabled = true;
}

function disconnect(socket, retry = true) {
  if (socket !== ws) return;
  ws = null;
  clearTimeout(deadline);
  clearInterval(heartbeat);
  socket.close();
  unavailable(retry ? 'disconnected' : 'unauthorized');
  if (retry) reconnectTimer = setTimeout(connect, 3000);
}

function connect() {
  clearTimeout(reconnectTimer);
  unavailable('checking');
  const socket = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + location.search);
  ws = socket;
  deadline = setTimeout(() => disconnect(socket), 10000);
  socket.onclose = e => disconnect(socket, e.code !== 1008);
  socket.onmessage = e => {
    if (socket !== ws) return;
    const msg = JSON.parse(e.data);
    if (msg.type === 'init' || msg.type === 'snapshot') {
      clearTimeout(deadline);
      clearInterval(heartbeat);
      live = true;
      wsDot.className = 'ws-dot connected';
      wsLabel.textContent = 'live';
      setStatus(msg.status);
      bbSection.style.display = msg.bbEnabled ? '' : 'none';
      setBbStatus(msg.bbStatus);
      if (msg.logs) { clearLog(); msg.logs.forEach(addLog); }
      heartbeat = setInterval(() => {
        send('refresh');
        deadline = setTimeout(() => disconnect(socket), 6000);
      }, 10000);
    } else if (live) {
      if (msg.type === 'status') setStatus(msg.data);
      if (msg.type === 'bb-status') setBbStatus(msg.data);
      if (msg.type === 'log') addLog(msg.data);
    }
  };
}

function resume() {
  if (document.hidden) return;
  if (ws) disconnect(ws);
  connect();
}
document.addEventListener('visibilitychange', resume);
window.addEventListener('offline', () => { if (ws) disconnect(ws); });
window.addEventListener('online', resume);
window.addEventListener('pageshow', e => { if (e.persisted) resume(); });
function send(action) {
  if (live && ws?.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ action }));
}
function openLumi() { window.open('http://' + location.hostname + ':7860', '_blank'); }
function clearLog() { logEl.innerHTML = ''; }

function setStatus(s) {
  browserButton.disabled = s !== 'running';
  lumiDot.className = 'dot ' + s;
  lumiStatus.textContent = STATUS_LABELS[s] || s;
  btnStart.disabled   = s !== 'stopped' && s !== 'error';
  btnStop.disabled    = s === 'stopped'  || s === 'error';
  btnRestart.disabled = s === 'stopped'  || s === 'error' || s === 'starting';
}

function setBbStatus(s) {
  bbDot.className = 'dot ' + s;
  bbStatusEl.textContent = BB_STATUS_LABELS[s] || s;
  btnBbStart.disabled = s === 'starting' || s === 'running';
  btnBbStop.disabled  = s === 'stopped'  || s === 'error';
}

function addLog(entry) {
  const now = new Date();
  const ts = [now.getHours(), now.getMinutes(), now.getSeconds()].map(n => String(n).padStart(2,'0')).join(':');
  const line = document.createElement('div');
  line.className = 'log-line ' + entry.level;
  line.innerHTML = '<span class="log-time">' + ts + '</span><span class="log-msg">' + esc(entry.msg) + '</span>';
  logEl.appendChild(line);
  logEl.scrollTop = logEl.scrollHeight;
}

function esc(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
connect();
