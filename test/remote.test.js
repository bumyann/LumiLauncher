const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');

function dashboard(t) {
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
  const sockets = [];
  const listeners = {};
  const elements = {};
  const document = {
    getElementById(id) { return elements[id] ??= { style: {} }; },
    addEventListener(key, fn) { listeners[key] = fn; },
  };
  class WebSocket {
    static OPEN = 1;
    readyState = 1;
    constructor() { sockets.push(this); }
    send(data) { this.sent = JSON.parse(data); }
    close() { this.readyState = 3; }
    init(status) {
      this.onmessage({ data: JSON.stringify({ type: 'init', status, logs: [], bbStatus: 'stopped' }) });
    }
  }
  vm.runInNewContext(fs.readFileSync(require.resolve('../remote'), 'utf8'), {
    document, window: document, WebSocket, location: new URL('http://localhost'),
    setTimeout, setInterval, clearTimeout, clearInterval,
  });
  return { sockets, listeners, elements };
}

test('waking a phone replaces stale connections and waits for current state', t => {
  const { sockets, listeners, elements } = dashboard(t);
  sockets[0].init('running');
  assert.equal(elements['btn-browser'].disabled, false);
  listeners.visibilitychange();
  assert.equal(elements['btn-browser'].disabled, true);
  sockets[1].init('starting');
  sockets[0].init('running');
  sockets[0].onclose({ code: 1006 });
  assert.equal(elements['lumi-status'].textContent, 'Starting Lumiverse...');
  assert.equal(elements['ws-label'].textContent, 'live');
});

test('silent connection disables controls and reconnects', t => {
  const { sockets, elements } = dashboard(t);
  sockets[0].init('running');
  t.mock.timers.tick(10000);
  assert.equal(sockets[0].sent.action, 'refresh');
  t.mock.timers.tick(6000);
  assert.equal(elements['ws-label'].textContent, 'disconnected');
  assert.equal(elements['btn-stop'].disabled, true);
  t.mock.timers.tick(3000);
  sockets[1].init('stopped');
  assert.equal(elements['btn-start'].disabled, false);
});
