require('dotenv').config();
const dns = require('dns');

// Monkey-patch dns.lookup for api.groq.com to bypass OS IPv6/getaddrinfo issues
const originalLookup = dns.lookup;
dns.lookup = function (hostname, options, callback) {
  if (typeof options === 'function') {
    callback = options;
    options = {};
  }

  if (hostname === 'api.groq.com') {
    console.log(`[DNS Monkeypatch] Intercepted lookup for ${hostname}`);
    dns.resolve4(hostname, (err, addresses) => {
      if (err || !addresses || addresses.length === 0) {
        console.error(`[DNS Monkeypatch] resolve4 failed:`, err);
        return originalLookup(hostname, options, callback);
      }
      console.log(`[DNS Monkeypatch] Resolved ${hostname} to IPv4:`, addresses);
      if (options.all) {
        const results = addresses.map(addr => ({ address: addr, family: 4 }));
        callback(null, results);
      } else {
        callback(null, addresses[0], 4);
      }
    });
    return;
  }

  return originalLookup(hostname, options, callback);
};

const express = require('express');
const cors = require('cors');
const grammarRoutes = require('../routes/grammar');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use('/api/grammar', grammarRoutes);

app.get('/', (req, res) => {
  res.json({ status: 'Backend running' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});