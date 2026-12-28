const http = require('node:http');

function probe(port, timeout = 2500) {
  return new Promise(resolve => {
    const req = http.get({ host: '127.0.0.1', port, path: '/', agent: false }, res => {
      res.resume();
      res.on('error', () => resolve(false));
      res.on('end', () => resolve(res.statusCode >= 200 && res.statusCode < 400));
    });
    const timer = setTimeout(() => req.destroy(new Error('Health check timed out')), timeout);
    req.on('error', () => resolve(false));
    req.on('close', () => clearTimeout(timer));
  });
}

// A slow setup can legitimately spend a while without a listening server.
function healthStatus(healthy, previous, elapsed) {
  if (healthy) return 'running';
  return previous === 'starting' && elapsed < 90000 ? 'starting' : 'unresponsive';
}

module.exports = { probe, healthStatus };
