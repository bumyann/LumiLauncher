const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { probe, healthStatus } = require('../health');

test('an HTTP check requires a successful response and times out on a hang', async t => {
  let mode = 200;
  const server = http.createServer((req, res) => {
    if (mode) res.writeHead(mode).end('page');
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const port = server.address().port;
  assert.equal(await probe(port), true);
  mode = 503;
  assert.equal(await probe(port), false);
  mode = null;
  assert.equal(await probe(port, 100), false);
});

test('startup grace, lost response and recovery', () => {
  assert.equal(healthStatus(false, 'starting', 5000), 'starting');
  assert.equal(healthStatus(false, 'starting', 90000), 'unresponsive');
  assert.equal(healthStatus(false, 'running', 5000), 'unresponsive');
  assert.equal(healthStatus(true, 'unresponsive', 100000), 'running');
});
